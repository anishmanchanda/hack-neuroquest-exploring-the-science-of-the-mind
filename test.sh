#!/bin/sh
cd -P "$(dirname "$0")" || exit 1
exec node --preserve-symlinks --preserve-symlinks-main --test test/*.test.js
