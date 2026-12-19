#!/bin/sh
# Compatibility check only. rustc has no support for AnTT clauses.
set -eu
cd "$(dirname "$0")"
if [ -z "${RUSTUP_TOOLCHAIN:-}" ] && command -v rustup >/dev/null; then
    export RUSTUP_TOOLCHAIN=nightly-2026-08-15
fi
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
sed '/^#!\[dialect(Rust)\]/d; /^#\[total\]/d; /^    ensures /d' src/main.rt > "$dir/main.rs"
rustc --edition 2024 --test "$dir/main.rs" -o "$dir/tests"
"$dir/tests"
rustc --edition 2024 "$dir/main.rs" -o "$dir/game"
[ "${1:-}" = --test ] || python3 serve.py "$dir/game"
