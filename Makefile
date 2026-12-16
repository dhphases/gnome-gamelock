UUID := gamelock@dhphases.github.io
SCHEMA := schemas/org.gnome.shell.extensions.gamelock.gschema.xml
ZIP := $(UUID).shell-extension.zip
FILES := metadata.json extension.js games.js prefs.js $(SCHEMA) LICENSE

.PHONY: check pack verify desktop-test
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

verify: pack
	python3 tests/package.py dist

desktop-test: verify
	bash tests/desktop.sh dist
