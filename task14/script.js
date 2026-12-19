let secretCode = "";
let attemptsHistory = [];
let isGameOver = false;

const userInput = document.getElementById("user-input");
const checkBtn = document.getElementById("check-btn");
const newGameBtn = document.getElementById("new-game-btn");
const historyList = document.getElementById("history-list");
const attemptsCounter = document.getElementById("attempts-counter");
const errorMessage = document.getElementById("error-message");

function getDeclension(n, forms) {
    if (n === 1) return forms[0];
    if (n >= 2 && n <= 4) return forms[1];
    return forms[2];
}

function render() {
    historyList.innerHTML = "";
    attemptsHistory.forEach(item => {
        const li = document.createElement("li");
        li.textContent = `${item.guess} — ${item.bulls} ${getDeclension(item.bulls, ['бык', 'быка', 'быков'])}, ${item.cows} ${getDeclension(item.cows, ['корова', 'коровы', 'коров'])}`;
        historyList.appendChild(li);
    });
    attemptsCounter.textContent = `Попыток: ${attemptsHistory.length}`;
    if (isGameOver) {
        userInput.disabled = true;
        checkBtn.disabled = true;
    }
    else {
        userInput.disabled = false;
        checkBtn.disabled = false;
    }
}

function startNewGame() {
    secretCode = generateSecretNumber();
    attemptsHistory = [];
    isGameOver = false;
    errorMessage.style.color = "#dc3545";
    errorMessage.textContent = "";
    userInput.value = "";
    render();
}

function handleCheck() {
    if (isGameOver) return;
    let guess = userInput.value;
    let validationError = validateInput(guess);
    if (validationError) {
        errorMessage.textContent = validationError;
        return;
    }
    errorMessage.textContent = "";

    let result = countBullsAndCows(secretCode, guess);
    attemptsHistory.push({
        guess: guess,
        bulls: result.bulls,
        cows: result.cows
    });
    if (result.bulls === CODE_LENGTH) {
        isGameOver = true;
        errorMessage.style.color = "green";
        errorMessage.textContent = `Победа! Угадано за ${attemptsHistory.length} попыток. Загаданное число было ${secretCode}`;
    }

    userInput.value = "";
    render();
}

checkBtn.addEventListener("click", handleCheck);
userInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        handleCheck();
    }
});
newGameBtn.addEventListener("click", startNewGame);

startNewGame();
