"""Verify an extension ZIP without executing or extracting its contents."""
import hashlib
import json
from pathlib import Path
import re
import sys
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[1]
UUID = 'gamelock@dhphases.github.io'
SCHEMA = 'org.gnome.shell.extensions.gamelock'
FILES = {'LICENSE', 'metadata.json', 'extension.js', 'prefs.js', 'games.js',
         f'schemas/{SCHEMA}.gschema.xml'}


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def check(path):
    with ZipFile(path) as archive:
        names = archive.namelist()
        require(len(names) == len(FILES) and set(names) == FILES,
                'Unexpected, missing or duplicate ZIP entries')
        require(not archive.comment, 'Unexpected archive comment')
        for entry in archive.infolist():
            name = entry.filename
            require(not entry.extra and not entry.comment, f'Extra metadata: {name}')
            require(entry.external_attr >> 28 == 8, f'Not a regular file: {name}')
            source = (ROOT / name).read_bytes()
            require(entry.file_size == len(source) and archive.read(entry) == source,
                    f'Differs from checkout: {name}')
            if name.endswith('.js'):
                # Tripwire for review, not a sandbox or general secret scanner.
                forbidden = (rb'\b(?:eval|Function|fetch|XMLHttpRequest|imports)\b|'
                             rb'\bimport\s*\(|gi://(?:Soup|GioUnix)|Gio\.(?:File|Socket|'
                             rb'Subprocess|DBus)|GLib\.(?:getenv|spawn|file_)')
                require(not re.search(forbidden, source), f'Review privileged API: {name}')
        metadata = json.loads(archive.read('metadata.json'))
        require(metadata['uuid'] == UUID and metadata['settings-schema'] == SCHEMA,
                'Incorrect identity or schema')
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    require(path.with_name('SHA256SUMS').read_text() == f'{digest}  {path.name}\n',
            'Invalid checksum manifest')
    print('Package matches source, metadata checks and SHA-256 manifest')


if __name__ == '__main__':
    check(Path(sys.argv[1]) / f'{UUID}.shell-extension.zip')
