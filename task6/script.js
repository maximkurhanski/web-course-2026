const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const scoreDisplay = document.getElementById('score-display');
const gameOverDiv = document.getElementById('game-over');
const finalScoreSpan = document.getElementById('final-score');
const restartBtn = document.getElementById('restart-btn');

const gridSize = 20; // 20x20 cells
const cellSize = canvas.width / gridSize; // 20px per cell

let snake = [];
let direction = { x: 1, y: 0 }; // moving right initially
let nextDirection = { x: 1, y: 0 };
let apple = { x: 0, y: 0 };
let score = 0;
let gameOver = false;

let lastMoveTime = 0;
const moveInterval = 150; // move every 150ms

function initGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    gameOver = false;
    gameOverDiv.classList.add('hidden');
    scoreDisplay.textContent = `score: ${score}`;
    spawnApple();
}

function spawnApple() {
    let newApple;
    let isOccupied = true;
    while (isOccupied) {
        newApple = {
            x: Math.floor(Math.random() * gridSize),
            y: Math.floor(Math.random() * gridSize)
        };
        isOccupied = snake.some(segment => segment.x === newApple.x && segment.y === newApple.y);
    }
    apple = newApple;
}

function checkCollision(head) {
    if (head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize) {
        return true;
    }
    for (let i = 0; i < snake.length - 1; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            return true;
        }
    }
    return false;
}

function update() {
    if (gameOver) return;

    direction = nextDirection;

    const head = snake[0];
    const newHead = {
        x: head.x + direction.x,
        y: head.y + direction.y
    };

    if (checkCollision(newHead)) {
        gameOver = true;
        finalScoreSpan.textContent = `score: ${score}`;
        gameOverDiv.classList.remove('hidden');
        return;
    }

    snake.unshift(newHead);

    if (newHead.x === apple.x && newHead.y === apple.y) {
        score++;
        scoreDisplay.textContent = `score: ${score}`;
        spawnApple();
    } else {
        snake.pop();
    }
}

function draw() {
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(apple.x * cellSize, apple.y * cellSize, cellSize, cellSize);

    ctx.fillStyle = '#2ecc71';
    snake.forEach((segment, index) => {
        if (index === 0) {
            ctx.fillStyle = '#27ae60';
        } else {
            ctx.fillStyle = '#2ecc71';
        }
        ctx.fillRect(segment.x * cellSize, segment.y * cellSize, cellSize - 1, cellSize - 1);
    });
}

function gameLoop(currentTime) {
    if (lastMoveTime === 0) {
        lastMoveTime = currentTime;
    }

    const deltaTime = currentTime - lastMoveTime;

   if (deltaTime >= moveInterval) {
        update();
        lastMoveTime = currentTime;
    }

    draw();

    requestAnimationFrame(gameLoop);
}

document.addEventListener('keydown', (e) => {
    if (gameOver) return;

    const key = e.key;
    let newDir = null;

    if (key === 'ArrowUp' && direction.y === 0) {
        newDir = { x: 0, y: -1 };
    } else if (key === 'ArrowDown' && direction.y === 0) {
        newDir = { x: 0, y: 1 };
    } else if (key === 'ArrowLeft' && direction.x === 0) {
        newDir = { x: -1, y: 0 };
    } else if (key === 'ArrowRight' && direction.x === 0) {
        newDir = { x: 1, y: 0 };
    }

    if (newDir) {
        nextDirection = newDir;
    }
});

restartBtn.addEventListener('click', () => {
    initGame();
    lastMoveTime = 0; 
});

initGame();
requestAnimationFrame(gameLoop);