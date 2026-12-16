// SPDX-License-Identifier: GPL-3.0-or-later
import {matchesGame} from '../games.js';

const cases = [
    [true, '1808500, 2073850', false, null, 'steam_app_2073850'],
    [true, '1808500', false, 'steam_app_1808500', null],
    [true, '  MyGame.exe , ', false, 'MYGAME.EXE'],
    [false, '1808500', false, 'steam_app_18085001'],
    [false, ', ', false, null, ''],
    [false, '1808500', false, 'steam_app_730'],
    [true, '', true, 'Steam_App_730'],
    [false, '', true, 'steam_app_0'],
    [false, '', true, 'steam_app_730_helper'],
    [false, '', true, 'steam', 'Steam'],
];
for (const [expected, ...args] of cases) {
    if (matchesGame(...args) !== expected)
        throw new Error(`Unexpected match: ${JSON.stringify(args)}`);
}
print(`${cases.length} matching checks passed`);
