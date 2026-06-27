// Rendering: builds the grid DOM cells and the word checklist.

export function renderGrid(container, puzzle, onCellActivate) {
  container.innerHTML = "";
  const { size, grid } = puzzle;
  container.style.setProperty("--cols", size);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "cell";
      cell.dataset.row = r;
      cell.dataset.col = c;
      cell.textContent = grid[r][c];
      cell.addEventListener("click", () => onCellActivate(cell));
      container.appendChild(cell);
    }
  }
}

export function renderChecklist(listEl, words, foundSet) {
  listEl.innerHTML = "";
  words.forEach((entry, i) => {
    const li = document.createElement("li");
    li.textContent = entry.word;
    li.dataset.index = i;
    if (foundSet.has(i)) li.classList.add("found");
    listEl.appendChild(li);
  });
}

export function markChecklistFound(listEl, index) {
  const li = listEl.querySelector(`li[data-index="${index}"]`);
  if (li) li.classList.add("found");
}

export function clearHighlights(container) {
  container.querySelectorAll(".cell.selected")
    .forEach(c => c.classList.remove("selected"));
}

export function highlightCells(container, cells, className) {
  cells.forEach(([r, c]) => {
    const el = container.querySelector(
      `.cell[data-row="${r}"][data-col="${c}"]`
    );
    if (el) el.classList.add(className);
  });
}