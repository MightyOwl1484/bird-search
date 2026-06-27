// Game controller: wires difficulty select + New Game button, owns the puzzle
// state, handles click-start/click-end selection, validates the chosen line
// against the placed words, runs a timer, persists best-time in localStorage,
// detects a win, and shows the win banner.

import { generatePuzzle, DIFFICULTY } from "./puzzle.js";
import {
  renderGrid,
  renderChecklist,
  markChecklistFound,
  clearHighlights,
  highlightCells
} from "./render.js";

const gridEl = document.getElementById("grid");
const checklistEl = document.getElementById("checklist");
const difficultyEl = document.getElementById("difficulty");
const newGameBtn = document.getElementById("newGameBtn");
const timerEl = document.getElementById("timer");
const bestEl = document.getElementById("best");
const bannerEl = document.getElementById("banner");

const state = {
  difficulty: "medium",
  puzzle: null,
  found: new Set(),       // indices of found words
  path: [],               // array of [r,c] for the in-progress selection
  startTime: 0,
  elapsedMs: 0,
  timerId: null,
  solved: false
};

function bestTimeKey(diff) {
  return `birdSearch.best.${diff}`;
}

function formatTime(ms) {
  const totalSec = Math.floor(ms / 1000);
  const m = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function loadBest() {
  const v = parseInt(localStorage.getItem(bestTimeKey(state.difficulty)), 10);
  bestEl.textContent = isNaN(v) ? "\u2014" : formatTime(v);
}

function saveBest(ms) {
  const cur = parseInt(localStorage.getItem(bestTimeKey(state.difficulty)), 10);
  if (isNaN(cur) || ms < cur) {
    localStorage.setItem(bestTimeKey(state.difficulty), String(ms));
  }
}

function startTimer() {
  state.startTime = Date.now() - state.elapsedMs;
  if (state.timerId) clearInterval(state.timerId);
  state.timerId = setInterval(() => {
    state.elapsedMs = Date.now() - state.startTime;
    timerEl.textContent = formatTime(state.elapsedMs);
  }, 250);
}

function stopTimer() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function showBanner(msg, isWin = false) {
  bannerEl.textContent = msg;
  bannerEl.classList.toggle("win", isWin);
  bannerEl.classList.remove("hidden");
}

function hideBanner() {
  bannerEl.classList.add("hidden");
}

function selectFromCell(cell) {
  if (state.solved) return;
  const r = Number(cell.dataset.row);
  const c = Number(cell.dataset.col);
  const path = state.path; // array of [r,c]

  // No path yet: start one.
  if (path.length === 0) {
    state.path = [[r, c]];
    cell.classList.add("selected");
    return;
  }

  const last = path[path.length - 1];
  const prev = path.length >= 2 ? path[path.length - 2] : null;

  // Click the same as the last cell: ignore.
  if (last[0] === r && last[1] === c) return;

  // Click the previous cell: undo the last step.
  if (prev && prev[0] === r && prev[1] === c) {
    const removed = path.pop();
    const el = gridEl.querySelector(
      `.cell[data-row="${removed[0]}"][data-col="${removed[1]}"]`
    );
    if (el) el.classList.remove("selected");
    state.path = path;
    return;
  }

  // Must be a straight-line extension (one step in the same direction).
  if (path.length >= 2) {
    const drr = last[0] - path[path.length - 2][0];
    const dcc = last[1] - path[path.length - 2][1];
    const nrr = r - last[0];
    const ncc = c - last[1];
    // Same direction and unit length only.
    const sameDir =
      Math.sign(drr) === Math.sign(nrr) &&
      Math.sign(dcc) === Math.sign(ncc) &&
      Math.abs(nrr) <= 1 && Math.abs(ncc) <= 1;
    if (!sameDir) {
      // Restart a fresh selection from this cell.
      clearHighlights(gridEl);
      state.path = [[r, c]];
      cell.classList.add("selected");
      return;
    }
  } else {
    // First extension: must be one of the 8 unit directions.
    const nrr = r - last[0];
    const ncc = c - last[1];
    if (Math.abs(nrr) > 1 || Math.abs(ncc) > 1 ||
        (nrr === 0 && ncc === 0)) {
      // Too far: treat as a restart.
      clearHighlights(gridEl);
      state.path = [[r, c]];
      cell.classList.add("selected");
      return;
    }
  }

  // Valid extension: add it.
  path.push([r, c]);
  state.path = path;
  cell.classList.add("selected");

  // Check for a match against the bird list.
  const letters = path.map(([rr, cc]) => state.puzzle.grid[rr][cc]).join("");
  const reversed = letters.split("").reverse().join("");
  const idx = state.puzzle.words.findIndex(
    (w, i) =>
      (w.word === letters || w.word === reversed) &&
      !state.found.has(i)
  );

  if (idx !== -1) {
    // Match: freeze the path as a found bird.
    path.forEach(([rr, cc]) => {
      const el = gridEl.querySelector(
        `.cell[data-row="${rr}"][data-col="${cc}"]`
      );
      if (el) { el.classList.remove("selected"); el.classList.add("found-cell"); }
    });
    state.found.add(idx);
    markChecklistFound(checklistEl, idx);
    state.path = [];
    if (state.found.size === state.puzzle.words.length) {
      winGame();
    }
  }
}

function winGame() {
  state.solved = true;
  stopTimer();
  saveBest(state.elapsedMs);
  loadBest();
  showBanner(`Solved in ${formatTime(state.elapsedMs)}!`, true);
}

function newGame() {
  state.difficulty = difficultyEl.value;
  state.puzzle = generatePuzzle(state.difficulty);
  state.found = new Set();
  state.path = [];
  state.elapsedMs = 0;
  state.solved = false;
  timerEl.textContent = "00:00";
  hideBanner();
  loadBest();
  renderGrid(gridEl, state.puzzle, selectFromCell);
  renderChecklist(checklistEl, state.puzzle.words, state.found);
  startTimer();
}

newGameBtn.addEventListener("click", newGame);
difficultyEl.addEventListener("change", newGame);

// Escape cancels an in-progress selection.
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && state.path.length) {
    clearHighlights(gridEl);
    state.path = [];
  }
});

window.addEventListener("beforeunload", stopTimer);

newGame();