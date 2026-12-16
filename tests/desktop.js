// SPDX-License-Identifier: GPL-3.0-or-later
// GNOME Shell automation module. Only use in the private headless test session.
import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {sleep} from 'resource:///org/gnome/shell/ui/scripting.js';

function check(value, message) {
    if (!value)
        throw new Error(`GAMELOCK: ${message}`);
}

async function until(predicate, message) {
    for (let i = 0; i < 60; i++) {
        const result = predicate();
        if (result)
            return result;
        await sleep(50);
    }
    throw new Error(`GAMELOCK: timeout: ${message}`);
}

async function openWindow(id) {
    Gio.Subprocess.new(['xmessage', '-name', id, '-timeout', '30', id], Gio.SubprocessFlags.NONE);
    return until(() => global.get_window_actors().map(a => a.meta_window)
        .find(w => w?.get_wm_class_instance() === id), id);
}

async function focus(win) {
    win.activate(global.get_current_time());
    await until(() => global.display.focus_window === win, 'focus');
}

export async function run() {
    const uuid = 'gamelock@dhphases.github.io';
    check(GLib.getenv('WAYLAND_DISPLAY') === 'gamelock-test' &&
        GLib.getenv('GSETTINGS_BACKEND') === 'keyfile', 'wrong session');
    const lock = await until(() => Main.extensionManager.lookup(uuid)?.stateObj, 'startup');
    Main.overview.hide();
    await until(() => !Main.overview.visible, 'overview');
    check(Main.layoutManager.monitors.length === 3, 'monitor count');
    const other = await openWindow('ordinary');
    const game = await openWindow('steam_app_1808500');
    await focus(game);
    const active = () => lock._barriers.length === 4 && lock._barriers.every(b => b.is_active());
    const released = () => !lock._barriers.length && !lock._overlayId;
    check(released(), 'windowed lock');
    game.move_to_monitor(1);
    game.make_fullscreen();
    await until(() => active() && lock._monitor.index === 1 && lock._overlayId, 'fullscreen');
    const seat = global.stage.context.get_backend().get_default_seat();
    const pointer = seat.create_virtual_device(Clutter.InputDeviceType.POINTER_DEVICE);
    const {x, y, width} = lock._monitor;
    const move = async (dx, dy) => {
        pointer.notify_relative_motion(GLib.get_monotonic_time(), dx, dy);
        await sleep(90);
        return global.get_pointer()[0];
    };
    seat.warp_pointer(x + 150, y + 100);
    await sleep(100);
    check(await move(40, 10) === x + 190, 'in-monitor movement');
    for (const dx of [-360, -360, width + 400, 360, -width - 400])
        check(await move(dx, 0) === (dx < 0 ? x : x + width - 1), 'horizontal escape');
    check(await move(35, 20) === x + 35, 'diagonal motion from edge');
    global.display.emit('overlay-key');
    await sleep(100);
    check(!Main.overview.visible, 'Super leaked');
    for (let i = 0; i < 10; i++) {
        const previous = [...lock._barriers];
        await focus(other);
        check(released() && previous.every(b => !b.is_active()), 'stale barriers');
        if (!i)
            check(await move(-150, 0) < x, 'pointer trapped after switch');
        await focus(game);
        await until(active, 'reacquire');
    }
    lock._settings.set_string('games', '730');
    await until(released, 'removed game');
    lock._settings.set_boolean('all-steam', true);
    lock._settings.set_boolean('block-super', false);
    await until(() => active() && !lock._overlayId, 'settings');
    lock._settings.set_string('monitor', 'NONEXISTENT');
    check(active() && lock._monitor.index === 1, 'missing connector fallback');
    game.move_to_monitor(2);
    await until(() => active() && lock._monitor.index === 2, 'monitor change');
    Gio.Subprocess.new(['gnome-extensions', 'prefs', uuid], Gio.SubprocessFlags.NONE);
    const prefs = await until(() => global.get_window_actors().map(a => a.meta_window)
        .find(w => w?.get_title() === 'GameLock'), 'preferences');
    prefs.delete(global.get_current_time());
    await sleep(400);
    await focus(game);
    lock._settings.set_boolean('block-super', true);
    await until(() => active() && lock._overlayId, 'before disable');
    Main.extensionManager.disableExtension(uuid);
    await until(released, 'disable');
    global.display.emit('overlay-key');
    await until(() => Main.overview.visible, 'Super restored');
    print('GAMELOCK PASS: pointer, focus cycles, settings, monitors, preferences, cleanup');
}
