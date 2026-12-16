# GameLock

Keep the mouse on your game's monitor when you open an inventory, loot a container, or move items between slots. **Alt+Tab** to use your other screens. Switch back to resume the lock.

GameLock is a GNOME Shell 50 extension for multi-monitor Wayland desktops. It uses Mutter's pointer barriers at the screen edges. It doesn't wrap the game, change mouse sensitivity, or require Gamescope, Proton tweaks, or Steam launch options.

## Install

1. Download **`gamelock@dhphases.github.io.shell-extension.zip`** from [Releases](https://github.com/dhphases/gnome-gamelock/releases/latest). Choose the extension ZIP, not GitHub's source archive.
2. From the download directory, run:

   ```sh
   gnome-extensions install gamelock@dhphases.github.io.shell-extension.zip
   ```

3. **Log out of GNOME and back in.** Then enable GameLock:

   ```sh
   gnome-extensions enable gamelock@dhphases.github.io
   ```

4. Launch your game normally. Start with an inventory screen and try moving the pointer across each edge. Check that Alt+Tab releases it.

For an upgrade, disable the old version, use `gnome-extensions install --force` with the new ZIP, then repeat step 3. To verify the ZIP before installing, download `SHA256SUMS` beside it and run `sha256sum -c SHA256SUMS`.

## Configure

Open **Extensions → GameLock → Settings** or run `gnome-extensions prefs gamelock@dhphases.github.io`.

| Setting | Default | What it does |
|---|---|---|
| Steam IDs or window classes | `1808500` (ARC Raiders) | Comma-separated list. Numeric IDs match `steam_app_<id>`. Classes match exactly, ignoring case. |
| Include all detected Steam games | Off | Also match any window with a `steam_app_` class followed by a positive numeric ID. No Steam library scan. |
| Fullscreen only | On | Turn off for games GNOME treats as windowed. The boundary always covers the **monitor**, not the window. |
| Block Super from opening Activities | On | Suppress the standalone Windows key while locked. Super shortcuts remain available. |
| Fullscreen monitor connector | Blank | Follow the game's monitor. Optionally enter a connector such as `DP-1` to move a fullscreen window once. Missing connectors are ignored. |

**Adding games:** For example, `1808500, 2073850` selects ARC Raiders and THE FINALS if they expose the corresponding Steam classes. For an Xwayland game that uses a different identifier, run `xprop WM_CLASS`, click the game window and add either quoted value without quotes. Avoid generic classes shared by unrelated apps.

## Compatibility and limitations

- Targets GNOME Shell 50 on Wayland. The original implementation was used in ARC Raiders via Proton. The configurable package was tested with simulated game windows on a three-monitor GNOME 50.1 session. Other titles and desktop versions are not verified.
- Only the focused, matching normal window activates GameLock. Dialogs, launchers with other identifiers and the Activities overview are excluded. When focus returns from another monitor, the pointer is moved to the game monitor's center if necessary.
- If nothing happens, check `gnome-extensions info gamelock@dhphases.github.io`, verify the window class, and try turning off **Fullscreen only**. Native Wayland windows may use application IDs rather than Steam identifiers.
- This is a local GNOME extension. It does not read game memory, record input, or send telemetry. It runs in GNOME Shell and uses its window and pointer APIs.

## Disable or remove

```sh
gnome-extensions disable gamelock@dhphases.github.io
gnome-extensions uninstall gamelock@dhphases.github.io
```

## Development

With GNU Make, GJS, GLib schema tools, GNU coreutils and Info-ZIP installed, run `make check` for schema and matching tests or `make pack` to produce the extension and checksum in `dist/`. Test desktop behavior in a separate session using [the test checklist](tests/README.md).

Please [report issues](https://github.com/dhphases/gnome-gamelock/issues) with your GNOME version, game, window mode and reproduction steps. Remove personal information from any logs.

Licensed under [GPL-3.0-or-later](LICENSE). Independent community project; not affiliated with GNOME, Valve or Embark Studios.
