// SPDX-License-Identifier: GPL-3.0-or-later
import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class GameLockPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();
        const page = new Adw.PreferencesPage();
        window.add(page);

        const games = new Adw.PreferencesGroup({
            title: 'Games',
            description: 'Separate Steam app IDs or exact window classes with commas. ' +
                'Example: 1808500, 2073850. Clear the list to remove all individual matches.',
        });
        const behavior = new Adw.PreferencesGroup({
            title: 'While the game has focus',
            description: 'Alt+Tab releases the pointer. Leave the connector blank to use the game’s current monitor.',
        });
        page.add(games);
        page.add(behavior);

        const bind = (group, row, key, property) => {
            group.add(row);
            settings.bind(key, row, property, Gio.SettingsBindFlags.DEFAULT);
        };
        bind(games, new Adw.EntryRow({title: 'Steam IDs or window classes'}), 'games', 'text');
        bind(games, new Adw.SwitchRow({
            title: 'Include all detected Steam games',
            subtitle: 'Matches steam_app_ followed by a positive numeric ID.',
        }), 'all-steam', 'active');
        bind(behavior, new Adw.SwitchRow({
            title: 'Fullscreen only',
            subtitle: 'When off, the pointer stays on the monitor, not inside the window.',
        }), 'fullscreen-only', 'active');
        bind(behavior, new Adw.SwitchRow({
            title: 'Block Super from opening Activities',
            subtitle: 'Other keyboard shortcuts remain available.',
        }), 'block-super', 'active');
        bind(behavior, new Adw.EntryRow({
            title: 'Fullscreen monitor connector (e.g. DP-1)',
        }), 'monitor', 'text');
    }
}
