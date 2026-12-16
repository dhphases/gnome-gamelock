# Security

GameLock runs inside GNOME Shell. Only install builds from sources you trust.
Compare the release ZIP with a trusted source checkout using the instructions
in [tests/README.md](tests/README.md). A checksum from the same download page
detects corruption but does not independently authenticate a publisher.

Window classes are application-provided hints, not proof of identity. Another
app can advertise the same class. Keep fullscreen-only mode enabled and use
specific game IDs to minimize accidental matches. Alt+Tab releases the lock
on focus change. To turn it off, run `gnome-extensions disable gamelock@dhphases.github.io`.

Report suspected security issues privately to the maintainer using GitHub's
private vulnerability reporting option when available. Otherwise open an issue
requesting a private contact channel without including sensitive details.
Do not post tokens, full desktop logs, private paths or unredacted screenshots.
