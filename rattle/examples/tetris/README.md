# Tetris

The rules run in a native process, written in Rattle's Rust dialect. `serve.py` passes batches of actions to it from the browser, and `web/` only draws the result and reads the keys.

It has a 10 by 20 board with four hidden rows above it, shuffled bags of seven pieces, SRS turns with wall kicks, hold, a landing guide, five pieces of preview, and a lock delay of 30 frames that up to 15 moves can restart. A level lasts ten lines. Lines score 100, 300, 500 or 800 times the level, a soft drop 1 for each row, and a hard drop 2. T-spins and combos score nothing extra.

## Playing

With a [built compiler](../../README.md#building-from-source), from `rattle/`:

```sh
bazel build //examples/tetris
python3 examples/tetris/serve.py bazel-bin/examples/tetris/tetris
```

Without one, `./preview.sh` removes the contracts, runs the tests and the game with `rustc`, and proves nothing. `./preview.sh --test` only runs the tests. Either way the game is at http://127.0.0.1:18348. One server holds one game, so use one tab.

## What the contracts say

| Function | Promise |
|---|---|
| `full` | It is true exactly if a row has no empty cell. It never panics, and it ends. |
| `settle` | It drops the full rows, keeps the others in order, and puts as many blank rows on top. |
| `points` | It follows the table above. |
| `gravity` | A piece always takes at least one frame to fall by a row. |

[`specs/Lib.antt`](specs/Lib.antt) also proves of the specification that settling keeps the board's height (`settle-height`) and leaves no full row (`settle-clean`). `./check-spec.sh` checks that file alone, with `antt`. Moving, turning, dealing, `serve.py` and the JavaScript have tests or were tried by hand, but have no contracts.

## Status

`bazel build //examples/tetris` passes, so Rattle has proved these contracts, and that the program has no undefined behavior. The tests pass natively with `bazel test //examples/tetris:tetris_test`. Outside `full` and `gravity`, nothing rules out a panic or an endless loop.
