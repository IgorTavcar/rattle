# A native engine with a browser interface

The [supported target](../rattle/README.md#limitations) is x86-64 Linux. A Linux host can run the engine locally while the browser runs HTML, CSS and JavaScript. The browser cannot load a Linux executable as WebAssembly.

For a small game, keep the board, collision rules, scoring and next piece in the native process. Have a loopback server translate each browser action to one line on stdin and return one snapshot from stdout. Keep only one request in flight so a gravity tick cannot overtake a key press. Flush after each snapshot. Send diagnostics to stderr.

- [Stdin implementation](../rattle/library/std/src/io/input.rt) shows how read_line locks and shares its buffer.
- [Stream implementations](../rattle/library/std/src/io/streams.rt) cover writes and flushing.
- Use deterministic action sequences to test the engine separately from focus, keyboard, touch and rendering.
- Keep the proof boundary explicit. A verified engine contract covers only the behavior it specifies. A Python adapter, JavaScript renderer and browser event handling require their own tests. A rustc compatibility run gives runtime evidence only.

## Games in real time

[Tetris](../rattle/examples/tetris/README.md) extends this pattern for input at 60 frames a second.

- Let the page count frames and send `tick` as an action, so the engine has no clock and tests stay deterministic.
- Batch what happens while a request is in flight into one line of actions. One line in gives one snapshot out.
- Set `protocol_version = "HTTP/1.1"`, `wbufsize = -1` and `disable_nagle_algorithm = True` on the Python handler, and use `ThreadingHTTPServer` with a lock. A single-threaded server would hang on a second kept-alive connection. Round trips took about 2 ms.
- Handle key repeat in the page, since the delay of the operating system's repeat varies.
