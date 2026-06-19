// Grab the canvas and its drawing context
const canvas = document.getElementById("gameCanvas") as HTMLCanvasElement;
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
const statusText = document.getElementById("status") as HTMLParagraphElement;
const undoBtn = document.getElementById("undoBtn") as HTMLButtonElement;

const COLS = 7;
const ROWS = 6;
const CELL_SIZE = 100;

type Player = "red" | "yellow" | null;

// The board: 6 rows x 7 columns, starts empty
let board: Player[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(null));

let currentPlayer: Player = "red";
let gameOver = false;

// History of moves, for the "reversal" undo feature
interface Move {
  row: number;
  col: number;
  player: Player;
}
let moveHistory: Move[] = [];

// Draw the entire board from scratch
function drawBoard() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const x = col * CELL_SIZE + CELL_SIZE / 2;
      const y = row * CELL_SIZE + CELL_SIZE / 2;

      ctx.beginPath();
      ctx.arc(x, y, 40, 0, Math.PI * 2);

      const cell = board[row][col];
      if (cell === "red") {
        ctx.fillStyle = "#e63946";
      } else if (cell === "yellow") {
        ctx.fillStyle = "#e2b714";
      } else {
        ctx.fillStyle = "#ffffff";
      }

      ctx.fill();
      ctx.strokeStyle = "#1a1a2e";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
}

// Find the lowest empty row in a column (gravity effect)
function getAvailableRow(col: number): number {
  for (let row = ROWS - 1; row >= 0; row--) {
    if (board[row][col] === null) {
      return row;
    }
  }
  return -1; // column is full
}

// Check if the last move created a 4-in-a-row
function checkWin(row: number, col: number, player: Player): boolean {
  const directions = [
    [0, 1],   // horizontal
    [1, 0],   // vertical
    [1, 1],   // diagonal down-right
    [1, -1],  // diagonal down-left
  ];

  for (const [dRow, dCol] of directions) {
    let count = 1;

    // check forward direction
    count += countInDirection(row, col, dRow, dCol, player);
    // check backward direction
    count += countInDirection(row, col, -dRow, -dCol, player);

    if (count >= 4) {
      return true;
    }
  }

  return false;
}

function countInDirection(row: number, col: number, dRow: number, dCol: number, player: Player): number {
  let count = 0;
  let r = row + dRow;
  let c = col + dCol;

  while (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
    count++;
    r += dRow;
    c += dCol;
  }

  return count;
}

// Handle a click on the canvas
canvas.addEventListener("click", (event) => {
  if (gameOver) return;

  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const col = Math.floor(x / CELL_SIZE);

  const row = getAvailableRow(col);
  if (row === -1) {
    statusText.textContent = "Column full! Try another.";
    return;
  }

  board[row][col] = currentPlayer;
  moveHistory.push({ row, col, player: currentPlayer });

  drawBoard();

  if (checkWin(row, col, currentPlayer)) {
const winner: "red" | "yellow" = currentPlayer === "red" ? "red" : "yellow";
statusText.textContent = `${winner.toUpperCase()} Wins! 🎉`;
    gameOver = true;
    return;
  }

  // Switch turns
  currentPlayer = currentPlayer === "red" ? "yellow" : "red";
  statusText.textContent = `${currentPlayer === "red" ? "Red" : "Yellow"}'s Turn`;
});

// The "Reversal" mechanic — undo the last move
undoBtn.addEventListener("click", () => {
  if (moveHistory.length === 0) return;

  const lastMove = moveHistory.pop()!;
  board[lastMove.row][lastMove.col] = null;

  currentPlayer = lastMove.player;
  gameOver = false;

  statusText.textContent = `${currentPlayer === "red" ? "Red" : "Yellow"}'s Turn (Move Undone)`;
  drawBoard();
});

// Initial draw
drawBoard();