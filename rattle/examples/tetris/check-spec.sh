#!/bin/sh
# Check the mathematical model independently of Rattle's MIR obligations.
set -eu
cd "$(dirname "$0")"
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
mkdir "$dir/src"
cp specs/Lib.antt "$dir/src/"
lib=$(realpath ../../../antt/lib)
printf '{"name":"tetris","mounts":{"std":"%s","native":"%s/native"},"native-extensions":["nat"]}\n' "$lib" "$lib" > "$dir/antt-project.json"
"${ANTT:-../../build/cargo/release/antt}" check "$dir/src"
