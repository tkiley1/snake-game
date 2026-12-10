'use strict';

const CELL = 20;
const COLS = 20;
const ROWS = 20;
const TICK_MS = 110;

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const hint = document.getElementById('hint');

let snake, dir, nextDir, food, score, best, running, paused, loopHandle;

function loadBest() {
  try { return Number(localStorage.getItem('snake-best') || 0); } catch { return 0; }
}
function saveBest(v) {
  try { localStorage.setItem('snake-best', String(v)); } catch { /* ignore */ }
}

function reset() {
  snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  dir = { x: 1, y: 0 };
  nextDir = dir;
  score = 0;
  best = loadBest();
  running = true;
  paused = false;
  placeFood();
  scoreEl.textContent = score;
  bestEl.textContent = best;
  overlay.style.display = 'none';
}

function placeFood() {
  let pos;
  do {
    pos = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
  } while (snake.some((s) => s.x === pos.x && s.y === pos.y));
  food = pos;
}

function tick() {
  if (!running || paused) return;
  dir = nextDir;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  const hitWall = head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS;
  const hitSelf = snake.some((s) => s.x === head.x && s.y === head.y);

  if (hitWall || hitSelf) {
    gameOver();
    return;
  }

  snake.unshift(head);
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    if (score > best) {
      best = score;
      bestEl.textContent = best;
      saveBest(best);
    }
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function draw() {
  ctx.fillStyle = '#0b1f16';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // food
  ctx.fillStyle = '#ffd166';
  ctx.shadowColor = '#ffd166';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL / 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // snake
  snake.forEach((seg, i) => {
    ctx.fillStyle = i === 0 ? '#9effbd' : '#2d9a56';
    ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
  });
}

function gameOver() {
  running = false;
  overlayTitle.textContent = `Game Over — ${score} pts`;
  hint.textContent = 'Press R to play again';
  overlay.style.display = 'flex';
}

function togglePause() {
  if (!running) return;
  paused = !paused;
  if (paused) {
    overlayTitle.textContent = 'Paused';
    hint.textContent = 'Press Space to resume';
    overlay.style.display = 'flex';
  } else {
    overlay.style.display = 'none';
  }
}

const KEY_DIRS = {
  ArrowUp: { x: 0, y: -1 }, w: { x: 0, y: -1 }, W: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 }, s: { x: 0, y: 1 }, S: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, a: { x: -1, y: 0 }, A: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }, d: { x: 1, y: 0 }, D: { x: 1, y: 0 },
};

document.addEventListener('keydown', (e) => {
  if (e.key === ' ') {
    e.preventDefault();
    togglePause();
    return;
  }
  if ((e.key === 'r' || e.key === 'R') && !running) {
    reset();
    draw();
    return;
  }
  const d = KEY_DIRS[e.key];
  if (!d) return;
  e.preventDefault();
  // prevent reversing directly into itself
  if (d.x === -dir.x && d.y === -dir.y) return;
  nextDir = d;
});

document.getElementById('btn-play').addEventListener('click', () => {
  document.getElementById('intro').style.display = 'none';
  document.getElementById('game').style.display = 'block';
  reset();
  draw();
  if (loopHandle) clearInterval(loopHandle);
  loopHandle = setInterval(tick, TICK_MS);
});
