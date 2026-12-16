UUID := gamelock@dhphases.github.io
SCHEMA := schemas/org.gnome.shell.extensions.gamelock.gschema.xml
ZIP := $(UUID).shell-extension.zip
FILES := metadata.json extension.js games.js prefs.js $(SCHEMA) LICENSE

.PHONY: check pack
check:
	glib-compile-schemas --strict --dry-run schemas
	gjs -m tests/matching.js

pack: check
	mkdir -p dist
	@set -eu; tmp=$$(mktemp -d); trap 'rm -rf "$$tmp"' EXIT; \
		cp --parents $(FILES) "$$tmp"; \
		cd "$$tmp"; \
		touch -t 200001010000 $(FILES); \
		zip -Xq "$$PWD/$(ZIP)" $(FILES); \
		mv "$(ZIP)" "$(CURDIR)/dist/"
	cd dist && sha256sum $(ZIP) > SHA256SUMS
