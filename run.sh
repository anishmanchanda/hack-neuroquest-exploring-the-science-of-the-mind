#!/bin/sh
set -eu
cd -P "$(dirname "$0")" || exit 1
# Package only the public project files. Leave local caches and build notes out.
python3 -m zipfile -c source.zip README.md SUBMISSION.md DISCLOSURES.md REUSED.md LICENSE package.json index.html style.css run.sh test.sh src bench tools docs results test
exec python3 -m http.server "${PORT:-8000}" --bind 127.0.0.1
