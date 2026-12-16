// SPDX-License-Identifier: GPL-3.0-or-later
// Match window identifiers, never mutable window titles or process names.
export function matchesGame(list, allSteam, ...identifiers) {
    const games = new Set(list.split(',').map(value => value.trim().toLowerCase())
        .filter(Boolean).map(value => /^\d+$/.test(value) ? `steam_app_${value}` : value));

    return identifiers.some(id => {
        const name = id?.toLowerCase() ?? '';
        return games.has(name) || (allSteam && /^steam_app_[1-9]\d*$/.test(name));
    });
}
