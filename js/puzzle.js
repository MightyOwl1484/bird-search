// Puzzle generator: places bird names in a grid along one of 8 directions,
// fills remaining cells with random uppercase letters. Returns a puzzle object
// describing the grid plus the list of placed words (with their start/end coords).

import { BIRDS } from "./data.js";

export const DIFFICULTY = {
  easy:   { size: 12, count: 8 },
  medium: { size: 15, count: 12 },
  hard:   { size: 18, count: 16 }
};

// 8 unit directions as [dr, dc]: rows increase downward, columns rightward.
const DIRECTIONS = [
  [0, 1],   // right
  [0, -1],  // left
  [1, 0],   // down
  [-1, 0],  // up
  [1, 1],   // down-right
  [1, -1],  // down-left
  [-1, 1],  // up-right
  [-1, -1]  // up-left
];

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function randInt(n) {
  return Math.floor(Math.random() * n);
}

function inBounds(size, r, c) {
  return r >= 0 && r < size && c >= 0 && c < size;
}

// Try to place `word` on `grid` along direction [dr,dc] starting at (r,c).
// Returns true and writes letters if successful; returns false on conflict.
function tryPlace(grid, size, word, r, c, dr, dc) {
  const cells = [];
  for (let i = 0; i < word.length; i++) {
    const rr = r + dr * i;
    const cc = c + dc * i;
    if (!inBounds(size, rr, cc)) return null;
    const existing = grid[rr][cc];
    if (existing !== "" && existing !== word[i]) return null;
    cells.push([rr, cc]);
  }
  return cells;
}

export function generatePuzzle(difficultyKey) {
  const cfg = DIFFICULTY[difficultyKey] || DIFFICULTY.medium;
  const size = cfg.size;
  const count = Math.min(cfg.count, BIRDS.length);

  const grid = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => "")
  );

  // Choose words: pick ones that physically fit the grid (length <= size).
  const candidates = shuffle(BIRDS.filter(w => w.length <= size));
  const placed = [];

  let idx = 0;
  let attempts = 0;
  const maxAttempts = count * 60;

  while (placed.length < count && idx < candidates.length && attempts < maxAttempts) {
    const word = candidates[idx];
    idx++;
    attempts++;

    let placedHere = false;
    for (let t = 0; t < 40 && !placedHere; t++) {
      const dir = DIRECTIONS[randInt(DIRECTIONS.length)];
      const r = randInt(size);
      const c = randInt(size);
      const cells = tryPlace(grid, size, word, r, c, dir[0], dir[1]);
      if (!cells) continue;
      cells.forEach(([rr, cc], i) => { grid[rr][cc] = word[i]; });
      placed.push({
        word,
        start: [cells[0][0], cells[0][1]],
        end:   [cells[cells.length - 1][0], cells[cells.length - 1][1]]
      });
      placedHere = true;
    }
  }

  // Fill empties with random uppercase letters.
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === "") {
        grid[r][c] = String.fromCharCode(65 + randInt(26));
      }
    }
  }

  return { size, grid, words: placed };
}