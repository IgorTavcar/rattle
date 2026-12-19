const el = id => document.getElementById(id);
// I, O, T, S, Z, J, L
const colors = ["", "#45c4d6", "#f3c64b", "#b07ae8", "#6cc455", "#e8585a", "#5b86ee", "#ee9440"];
const shapes = ["", [[0,0],[1,0],[2,0],[3,0]], [[0,0],[1,0],[0,1],[1,1]], [[1,0],[0,1],[1,1],[2,1]],
  [[1,0],[2,0],[0,1],[1,1]], [[0,0],[1,0],[1,1],[2,1]], [[0,0],[0,1],[1,1],[2,1]], [[2,0],[0,1],[1,1],[2,1]]];
const FRAME = 1000 / 60;
// Milliseconds before a held key repeats, and between repeats.
const REPEAT_AFTER = 160, REPEAT_EVERY = 34;
const FLASH = 220;

const board = el("board").getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let state = "ready", snapshot, waiting = false;
let actions = [], frames = 0, last = 0, flash;
let generation = 0;
const held = new Map();
let best = 0;
try { best = Number(localStorage.getItem("tetris-best")) || 0; } catch {}
el("best").textContent = best.toLocaleString("en");

function block(c, x, y, size, color) {
  c.fillStyle = color;
  c.fillRect(x + 1, y + 1, size - 2, size - 2);
  c.fillStyle = "#ffffff40";
  c.fillRect(x + 1, y + 1, size - 2, size * .12);
  c.fillStyle = "#00000038";
  c.fillRect(x + 1, y + size - 1 - size * .12, size - 2, size * .12);
}

function drawBoard(now) {
  const size = 40, cells = snapshot.cells;
  board.clearRect(0, 0, 400, 800);
  board.fillStyle = "#1a2726";
  for (let x = 1; x < 10; x++) board.fillRect(x * size - .5, 0, 1, 800);
  for (let y = 1; y < 20; y++) board.fillRect(0, y * size - .5, 400, 1);
  cells.forEach((cell, i) => {
    const x = i % 10 * size, y = Math.floor(i / 10) * size;
    if (cell === 8) {
      board.strokeStyle = "#8fa09d";
      board.lineWidth = 2;
      board.strokeRect(x + 4, y + 4, size - 8, size - 8);
    } else if (cell) block(board, x, y, size, colors[cell]);
  });
  if (flash) {
    const left = 1 - (now - flash.start) / FLASH;
    if (left <= 0) flash = undefined;
    else {
      board.fillStyle = `rgba(255,255,255,${.8 * left})`;
      for (const y of flash.rows) board.fillRect(0, y * size, 400, size);
    }
  }
}

function drawPieces(id, kinds, faded) {
  const canvas = el(id), c = canvas.getContext("2d"), size = 32;
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.globalAlpha = faded ? .35 : 1;
  kinds.forEach((kind, i) => {
    for (const [x, y] of shapes[kind] || []) block(c, x * size, i * 100 + y * size + 8, size, colors[kind]);
  });
}

function setState(next) {
  state = next;
  held.clear();
  actions = [];
  frames = 0;
  const text = {ready: ["Tetris", "Play"], paused: ["Paused", "Resume"], over: ["Game over", "Play again"],
    error: ["Engine stopped", "Reload"]}[state];
  el("cover").hidden = !text;
  el("pause").hidden = state !== "running";
  el("restart").hidden = state !== "paused";
  el("status").textContent = text ? text[0] : "Playing";
  if (text) {
    el("title").textContent = text[0];
    el("play").textContent = text[1];
  }
}

function show(data) {
  const [score, lines, level, over, holding, canHold, next, cleared, cells] = data;
  snapshot = {cells};
  if (cleared.length && !still.matches) flash = {rows: cleared, start: performance.now()};
  el("score").textContent = score.toLocaleString("en");
  el("lines").textContent = lines;
  el("level").textContent = level;
  if (score > best) {
    best = score;
    el("best").textContent = best.toLocaleString("en");
    try { localStorage.setItem("tetris-best", best); } catch {}
  }
  drawPieces("next", next);
  drawPieces("hold", [holding], !canHold);
  if (over && state === "running") setState("over");
}

// One request at a time. Whatever happens meanwhile goes into the next batch.
async function send(batch) {
  const mine = generation;
  waiting = true;
  try {
    const response = await fetch("/step", {method: "POST", headers: {"X-Tetris": "1"}, body: batch.join(" ")});
    if (!response.ok) throw Error(response.statusText);
    const data = await response.json();
    if (mine === generation) show(data);
  } catch {
    setState("error");
  }
  waiting = false;
}

function loop(now) {
  requestAnimationFrame(loop);
  // A stalled page loses time instead of dropping the piece at once.
  const passed = Math.min(now - last, 100);
  last = now;
  if (state === "running") {
    frames += passed / FRAME;
    for (const [action, key] of held) {
      while (now >= key.next) {
        // After a stall, don't replay every repeat that was missed.
        actions.push(action);
        key.next = Math.max(key.next + REPEAT_EVERY, now - REPEAT_EVERY);
      }
    }
    if (!waiting && (actions.length || frames >= 1)) {
      const ticks = Math.min(Math.floor(frames), 12);
      frames -= Math.floor(frames);
      const batch = actions.splice(0, 60);
      for (let i = 0; i < ticks; i++) batch.push("tick");
      send(batch);
    }
  }
  if (snapshot) drawBoard(now);
}

function start() {
  generation++;
  flash = undefined;
  setState("running");
  actions = ["reset " + (1 + Math.floor(Math.random() * 999999998))];
}

function press(action) {
  if (state !== "running" || held.has(action)) return;
  actions.push(action);
  if (["left", "right", "down"].includes(action)) {
    // The last direction wins.
    if (action === "left") held.delete("right");
    if (action === "right") held.delete("left");
    held.set(action, {next: performance.now() + (action === "down" ? REPEAT_EVERY : REPEAT_AFTER)});
  }
}

function togglePause() {
  if (state === "running") setState("paused");
  else if (state === "paused") setState("running");
}

el("play").onclick = () => {
  if (state === "error") location.reload();
  else if (state === "paused") setState("running");
  else start();
  el("play").blur();
};
el("restart").onclick = () => { start(); el("restart").blur(); };
el("pause").onclick = () => { togglePause(); el("play").focus(); };

const keys = {ArrowLeft: "left", ArrowRight: "right", ArrowDown: "down", ArrowUp: "turn", KeyX: "turn",
  KeyZ: "back", KeyC: "hold", ShiftLeft: "hold", Space: "drop"};
addEventListener("keydown", event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.code === "KeyP" || event.code === "Escape") {
    if (!event.repeat) togglePause();
    return;
  }
  const action = keys[event.code];
  // Outside a game, Space and Enter belong to the focused button.
  if (!action || state !== "running") return;
  event.preventDefault();
  if (!event.repeat) press(action);
});
addEventListener("keyup", event => held.delete(keys[event.code]));

for (const button of document.querySelectorAll("[data-action]")) {
  const action = button.dataset.action;
  button.onpointerdown = event => { event.preventDefault(); press(action); };
  button.onpointerup = button.onpointercancel = button.onpointerleave = () => held.delete(action);
  // A click with no pointer comes from a keyboard or a screen reader.
  button.onclick = event => { if (event.detail === 0) { press(action); held.delete(action); } };
}

const pauseGame = () => { if (state === "running") setState("paused"); };
addEventListener("blur", pauseGame);
document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });

setState("ready");
el("play").focus();
requestAnimationFrame(loop);
