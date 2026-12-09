/**
 * clues.js — Coordinate system constants, clue tracking, and deduction feedback.
 */
(function (FC) {
  const GRID_COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const GRID_ROWS = [1, 2, 3, 4, 5, 6];

  function formatCoord(colIndex, rowIndex) {
    const col = GRID_COLS[colIndex];
    const row = GRID_ROWS[rowIndex];
    if (!col || !row) return '';
    return `${col}${row}`;
  }

  function parseCoord(coord) {
    if (!coord || coord.length < 2) return null;
    const col = coord[0].toUpperCase();
    const row = Number(coord.slice(1));
    const colIndex = GRID_COLS.indexOf(col);
    const rowIndex = GRID_ROWS.indexOf(row);
    if (colIndex === -1 || rowIndex === -1) return null;
    return { col, row, colIndex, rowIndex };
  }

  function getIncorrectFeedback(selectedCoord, targetCoord, levelClues) {
    const sel = parseCoord(selectedCoord);
    const tgt = parseCoord(targetCoord);
    if (!sel || !tgt) {
      return 'Select a valid coordinate on the 8×6 grid before confirming.';
    }

    const colMatch = sel.col === tgt.col;
    const rowMatch = sel.row === tgt.row;

    if (!colMatch && !rowMatch) {
      return `${selectedCoord} does not match the clues. Re-check both your column (A–H, West→East) and row (1–6, North→South) hints in the Journal.`;
    }

    if (colMatch && !rowMatch) {
      return `${selectedCoord} is close, but one of your row clues rules it out. Review the North/South and row constraints carefully.`;
    }

    if (!colMatch && rowMatch) {
      return `${selectedCoord} doesn't satisfy every clue — double-check your column and East/West offset hints (East moves right, West moves left).`;
    }

    return `${selectedCoord} is incorrect. Check all ${levelClues.length} clues together.`;
  }

  FC.clues = {
    GRID_COLS,
    GRID_ROWS,
    formatCoord,
    parseCoord,
    getIncorrectFeedback,
  };
})((window.FC = window.FC || {}));
