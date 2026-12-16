// SPDX-License-Identifier: GPL-3.0-or-later
import GObject from 'gi://GObject';
import Meta from 'gi://Meta';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import {matchesGame} from './games.js';

export default class GameLock extends Extension {
    enable() {
        this._barriers = [];
        this._overlayId = 0;
        this._monitor = null;
        this._window = null;
        this._placed = new WeakSet();
        this._settings = this.getSettings();
        this._changed = this._settings.connect('changed', (_settings, key) => {
            if (key === 'monitor')
                this._placed = new WeakSet();
            this._release();
            this._sync();
        });

        global.display.connectObject(
            'notify::focus-window', () => this._focusChanged(),
            'window-entered-monitor', (_display, _index, window) => {
                if (window === this._window)
                    this._sync();
            }, this);
        Main.layoutManager.connectObject('monitors-changed', () => {
            this._release();
            this._sync();
        }, this);
        Main.overview.connectObject(
            'showing', () => this._release(),
            'hidden', () => this._sync(), this);
        this._focusChanged();
    }

    disable() {
        this._settings.disconnect(this._changed);
        this._settings = null;
        global.display.disconnectObject(this);
        Main.layoutManager.disconnectObject(this);
        Main.overview.disconnectObject(this);
        this._window?.disconnectObject(this);
        this._window = null;
        this._placed = null;
        this._release();
    }

    _focusChanged() {
        this._window?.disconnectObject(this);
        this._release();
        this._window = global.display.focus_window;
        // Xwayland may set WM_CLASS after the window has received focus.
        this._window?.connectObject(
            'notify::wm-class', () => this._sync(),
            'notify::fullscreen', () => this._sync(),
            'unmanaged', () => {
                this._window = null;
                this._release();
            }, this);
        this._sync();
    }

    _sync() {
        const win = this._window;
        if (!win || win !== global.display.focus_window || Main.overview.visible ||
            win.get_window_type() !== Meta.WindowType.NORMAL ||
            (this._settings.get_boolean('fullscreen-only') && !win.is_fullscreen()) ||
            !matchesGame(this._settings.get_string('games'), this._settings.get_boolean('all-steam'),
                win.get_wm_class(), win.get_wm_class_instance())) {
            this._release();
            return;
        }

        // Place the fullscreen game once. Respect subsequent manual moves.
        if (win.is_fullscreen() && !this._placed.has(win)) {
            const manager = global.backend.get_monitor_manager();
            const connector = this._settings.get_string('monitor').trim();
            const target = connector ? manager.get_monitor_for_connector(connector) : -1;
            this._placed.add(win);
            if (target >= 0 && win.get_monitor() !== target)
                win.move_to_monitor(target);
        }

        const monitor = Main.layoutManager.monitors[win.get_monitor()];
        if (monitor === this._monitor)
            return;
        this._release();
        if (!monitor)
            return;

        try {
            this._monitor = monitor;
            const {x, y, width, height} = monitor;
            const right = x + width - 1;
            const bottom = y + height - 1;
            const [px, py] = global.get_pointer();
            if (px < x || px > right || py < y || py > bottom) {
                global.stage.context.get_backend().get_default_seat().warp_pointer(
                    x + Math.floor(width / 2), y + Math.floor(height / 2));
            }

            // Mutter tests the entire motion vector, including its parallel
            // component. Block only the outward direction, even on diagonals.
            const dir = Meta.BarrierDirection;
            const horizontal = dir.POSITIVE_X | dir.NEGATIVE_X;
            const vertical = dir.POSITIVE_Y | dir.NEGATIVE_Y;
            for (const [x1, y1, x2, y2, directions] of [
                [x, y, x, bottom, dir.POSITIVE_X | vertical],
                [right, y, right, bottom, dir.NEGATIVE_X | vertical],
                [x, y, right, y, dir.POSITIVE_Y | horizontal],
                [x, bottom, right, bottom, dir.NEGATIVE_Y | horizontal],
            ]) {
                this._barriers.push(new Meta.Barrier({
                    backend: global.backend, x1, y1, x2, y2, directions,
                }));
            }

            // Suppress Super alone, not shortcuts. Never write desktop settings.
            const id = this._settings.get_boolean('block-super') &&
                GObject.signal_handler_find(global.display, {signalId: 'overlay-key'});
            if (id) {
                GObject.signal_handler_block(global.display, id);
                this._overlayId = id;
            }
        } catch (error) {
            this._release();
            console.error('GameLock: could not activate focus lock', error);
        }
    }

    _release() {
        this._monitor = null;
        if (this._overlayId && GObject.signal_handler_is_connected(global.display, this._overlayId))
            GObject.signal_handler_unblock(global.display, this._overlayId);
        this._overlayId = 0;
        for (const barrier of this._barriers)
            barrier.destroy();
        this._barriers = [];
    }
}
