const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const messageEl = document.getElementById("message");

const COLS = 24;
const ROWS = 16;
const CELL = canvas.width / COLS;
const TICK_BASE = 140;

const COLORS = {
  bg: "#9cb86a",
  snake: "#1a2410",
  snakeHead: "#0d1408",
  food: "#1a2410",
  wall: "#4a5c28",
  bonus: "#2d5016",
};

const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

let snake = [];
let direction = "right";
let nextDirection = "right";
let food = null;
let bonus = null;
let bonusTimer = 0;
let walls = [];
let score = 0;
let level = 1;
let tickMs = TICK_BASE;
let lastTick = 0;
let running = false;
let paused = false;
let gameOver = false;
let animationId = null;

function padScore(n) {
  return String(n).padStart(3, "0");
}

function setMessage(text) {
  messageEl.textContent = text;
}

function buildWalls(lvl) {
  const w = [];
  if (lvl >= 2) {
    for (let x = 8; x <= 15; x++) w.push({ x, y: 7 });
  }
  if (lvl >= 3) {
    for (let y = 4; y <= 11; y++) {
      if (y !== 8) w.push({ x: 12, y });
    }
  }
  if (lvl >= 4) {
    w.push({ x: 4, y: 4 }, { x: 19, y: 4 }, { x: 4, y: 11 }, { x: 19, y: 11 });
  }
  return w;
}

function cellKey(c) {
  return `${c.x},${c.y}`;
}

function isBlocked(pos, ignoreTail = false) {
  if (pos.x < 0 || pos.x >= COLS || pos.y < 0 || pos.y >= ROWS) return true;
  if (walls.some((w) => w.x === pos.x && w.y === pos.y)) return true;
  const body = ignoreTail ? snake.slice(0, -1) : snake;
  return body.some((s) => s.x === pos.x && s.y === pos.y);
}

function randomFreeCell() {
  let attempts = 0;
  while (attempts < 200) {
    const cell = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS),
    };
    if (!isBlocked(cell)) return cell;
    attempts++;
  }
  return { x: 0, y: 0 };
}

function resetGame() {
  snake = [
    { x: 6, y: 8 },
    { x: 5, y: 8 },
    { x: 4, y: 8 },
  ];
  direction = "right";
  nextDirection = "right";
  score = 0;
  level = 1;
  tickMs = TICK_BASE;
  walls = buildWalls(level);
  food = randomFreeCell();
  bonus = null;
  bonusTimer = 0;
  gameOver = false;
  paused = false;
  running = false;
  scoreEl.textContent = padScore(score);
  levelEl.textContent = String(level);
  setMessage("Premi 5");
  draw();
}

function startGame() {
  if (gameOver) resetGame();
  running = true;
  paused = false;
  setMessage("Snake II");
  lastTick = performance.now();
  if (!animationId) loop(performance.now());
}

function togglePause() {
  if (!running || gameOver) return;
  paused = !paused;
  setMessage(paused ? "Pausa" : "Snake II");
}

function levelUp() {
  level += 1;
  levelEl.textContent = String(level);
  walls = buildWalls(level);
  tickMs = Math.max(55, TICK_BASE - (level - 1) * 12);
  setMessage(`Livello ${level}`);
}

function spawnBonus() {
  if (bonus || Math.random() > 0.35) return;
  bonus = randomFreeCell();
  bonusTimer = 80;
}

function eatFood(isBonus) {
  if (isBonus) {
    score += 50;
    bonus = null;
    bonusTimer = 0;
  } else {
    score += 10;
    spawnBonus();
  }
  scoreEl.textContent = padScore(score);

  if (score > 0 && score % 50 === 0) levelUp();

  if (!isBonus) {
    food = randomFreeCell();
    if (isBlocked(food)) endGame();
  }
}

function endGame() {
  gameOver = true;
  running = false;
  setMessage("Game over · 5");
}

function step() {
  direction = nextDirection;
  const head = snake[0];
  const dir = DIRS[direction];
  const newHead = { x: head.x + dir.x, y: head.y + dir.y };

  const willGrow =
    (food && newHead.x === food.x && newHead.y === food.y) ||
    (bonus && newHead.x === bonus.x && newHead.y === bonus.y);

  if (isBlocked(newHead, willGrow)) {
    endGame();
    return;
  }

  snake.unshift(newHead);

  if (food && newHead.x === food.x && newHead.y === food.y) {
    eatFood(false);
  } else if (bonus && newHead.x === bonus.x && newHead.y === bonus.y) {
    eatFood(true);
  } else {
    snake.pop();
  }

  if (bonusTimer > 0) {
    bonusTimer -= 1;
    if (bonusTimer === 0) bonus = null;
  }
}

function drawCell(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x * CELL), Math.floor(y * CELL), Math.ceil(CELL), Math.ceil(CELL));
}

function draw() {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  walls.forEach((w) => drawCell(w.x, w.y, COLORS.wall));

  if (food) drawCell(food.x, food.y, COLORS.food);
  if (bonus) drawCell(bonus.x, bonus.y, COLORS.bonus);

  snake.forEach((seg, i) => {
    drawCell(seg.x, seg.y, i === 0 ? COLORS.snakeHead : COLORS.snake);
  });

  if (paused && running) {
    ctx.fillStyle = "rgba(156, 184, 106, 0.75)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = COLORS.snake;
    ctx.font = "bold 8px Tahoma, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PAUSA", canvas.width / 2, canvas.height / 2 + 3);
  }

  if (gameOver) {
    ctx.fillStyle = "rgba(156, 184, 106, 0.8)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = COLORS.snake;
    ctx.font = "bold 7px Tahoma, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);
  }
}

function loop(now) {
  animationId = requestAnimationFrame(loop);

  if (running && !paused && !gameOver) {
    if (now - lastTick >= tickMs) {
      step();
      lastTick = now;
    }
  }

  draw();
}

function setDirection(dir) {
  if (!DIRS[dir]) return;
  if (snake.length > 1 && dir === OPPOSITE[direction]) return;
  nextDirection = dir;
  if (!running && !gameOver) startGame();
}

document.querySelectorAll(".pad[data-dir]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const dir = btn.dataset.dir;
    if (dir === "start") {
      if (gameOver) resetGame();
      startGame();
      return;
    }
    setDirection(dir);
  });
});

document.getElementById("btn-pause").addEventListener("click", togglePause);
document.getElementById("btn-restart").addEventListener("click", () => {
  resetGame();
  startGame();
});

document.addEventListener("keydown", (e) => {
  const keyMap = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    "8": "up",
    "2": "down",
    "4": "left",
    "6": "right",
  };

  if (keyMap[e.key]) {
    e.preventDefault();
    setDirection(keyMap[e.key]);
    return;
  }

  if (e.key === "5" || e.key === "Enter") {
    e.preventDefault();
    if (gameOver) resetGame();
    startGame();
    return;
  }

  if (e.key === " " || e.key === "p" || e.key === "P") {
    e.preventDefault();
    togglePause();
  }

  if (e.key === "c" || e.key === "C" || e.key === "Escape") {
    e.preventDefault();
    resetGame();
  }
});

resetGame();
loop(performance.now());
