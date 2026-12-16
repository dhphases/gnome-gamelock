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
    [false, '1808500', false, null, null],
    [false, '.*', false, 'steam_app_1808500'],
    [false, 'MyGame', false, 'MyGame Helper'],
    [false, '', true, 'steam_app_730\nother'],
    [false, '', true, 'steam_app_-1'],
    [false, '', true, 'steam_app_７３０'],
    [false, '123, 123', false, 'steam_app_0123'],
    [false, '', true, 'steam_app_' + '9'.repeat(10000) + 'x'],
    [true, '  , 730, ,730,', false, 'other', 'steam_app_730'],
    [true, '730, MyGame', true, 'mygame'],
    [true, 'Example.Game+Beta', false, 'example.game+beta'],
    [false, 'Example.Game+Beta', false, 'exampleXgamebeta'],
];
for (const [expected, ...args] of cases) {
    if (matchesGame(...args) !== expected)
        throw new Error(`Unexpected match: ${JSON.stringify(args)}`);
}
print(`${cases.length} matching checks passed`);
