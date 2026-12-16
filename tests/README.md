# Release checks

`make verify` tests game identifiers, checks schema syntax, builds the ZIP
and verifies the file allowlist, contents, metadata and checksum. To compare a
downloaded release with the matching checkout, run `python3 tests/package.py DIR`
with both the ZIP and SHA256SUMS in DIR. The source checks flag some sensitive
APIs for review; they cannot establish that arbitrary code is safe.

On GNOME Shell 50 with Xwayland, `xmessage`, `dbus-run-session`, Bash and
`gnome-extensions`, run `make desktop-test`. This runs an isolated headless
Shell with temporary settings, three virtual monitors and simulated game
windows. It checks confinement, focus cycling, monitor changes, settings,
preferences, Super handling and cleanup. It does not launch a real game.
Run only on trusted code: the temporary session is not a security sandbox.

## Manual checks

Use a separate GNOME 50 Wayland session with at least two displays. Install the built ZIP and enable the extension as described in the README.

1. Verify a normal desktop app and an unlisted game can cross monitors.
2. Start a matching fullscreen game. In a menu, try fast diagonal moves, repeated outward moves and moving back in from each edge. Movement within the screen should feel unchanged.
3. Press Super alone. The overview should stay closed. Alt+Tab to another app and verify both Super and movement across monitors work again.
4. Switch back with the pointer on another monitor. Verify it returns to the game. Move the game to a different display and check the new boundaries.
5. Try a second game ID, opt into all Steam games, and toggle fullscreen-only and Super suppression separately. Remove an ID and verify it no longer matches with all-games mode off.
6. Disable GameLock while the game is active. Check there are no remaining barriers or blocked shortcuts.
