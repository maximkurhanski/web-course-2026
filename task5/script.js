let sequence = [];
let playerSequence = [];
let level = 0;
let isShowingSequence = false;
let isGameActive = false;
let timers = [];

const sectors = document.querySelectorAll('.sector');
const startBtn = document.getElementById('start-btn');
const levelDisplay = document.getElementById('level-display');
const statusMessage = document.getElementById('status-message');
const gameBoard = document.querySelector('.game-board');

const delay = (ms) => new Promise(resolve => {
    const timer = setTimeout(resolve, ms);
    timers.push(timer);
});

function clearAllTimers() {
    console.log(`Очищаю таймеров: ${timers.length}`);
    timers.forEach(timer => clearTimeout(timer));
    timers = [];
}

function addRandomStep() {
    const randomIndex = Math.floor(Math.random() * 4);
    sequence.push(randomIndex);
}

async function playSequence() {
    isShowingSequence = true;
    playerSequence = [];
    gameBoard.classList.add('disabled');
    statusMessage.textContent = 'Смотрите внимательно...';

    for (let i = 0; i < sequence.length; i++) {
        const sectorIndex = sequence[i];
        const sector = sectors[sectorIndex];

        sector.classList.add('active');
        await delay(500);

        sector.classList.remove('active');
        await delay(200);
    }

    isShowingSequence = false;
    gameBoard.classList.remove('disabled');
    statusMessage.textContent = 'Ваш ход!';
}

function handleSectorClick(event) {
    if (!isGameActive || isShowingSequence) return;

    const clickedIndex = parseInt(event.target.dataset.index);
    playerSequence.push(clickedIndex);

    const sector = event.target;
    sector.classList.add('active');
    setTimeout(() => sector.classList.remove('active'), 200);

    const currentStepIndex = playerSequence.length - 1;
    if (playerSequence[currentStepIndex] !== sequence[currentStepIndex]) {
        handleGameOver();
        return;
    }

    if (playerSequence.length === sequence.length) {
        level++;
        levelDisplay.textContent = level;

        addRandomStep();

        const nextRoundTimer = setTimeout(() => {
            playSequence();
        }, 1000);
        timers.push(nextRoundTimer);
    }
}

function handleGameOver() {
    isGameActive = false;
    isShowingSequence = false;
    clearAllTimers();

    gameBoard.classList.add('disabled');
    statusMessage.textContent = `Игра окончена! Вы дошли до уровня ${level}`;

    levelDisplay.textContent = level;
}

function startGame() {
    clearAllTimers();
    sequence = [];
    playerSequence = [];
    level = 0;
    isGameActive = true;
    isShowingSequence = false;

    levelDisplay.textContent = level;
    gameBoard.classList.remove('disabled');
    statusMessage.textContent = 'Игра началась!';

    level++;
    levelDisplay.textContent = level;
    addRandomStep();
    playSequence();
}

sectors.forEach(sector => {
    sector.addEventListener('click', handleSectorClick);
});

startBtn.addEventListener('click', startGame);