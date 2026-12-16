
/* =====================================
   MYSTIC TILES - PUZZLE GAME
===================================== */

/* ===== 1. HTML ELEMENTS ===== */

const welcomeScreen = document.getElementById("welcomeScreen");
const levelScreen = document.getElementById("levelScreen");
const gameScreen = document.getElementById("gameScreen");

const startGameBtn = document.getElementById("startGameBtn");

const easyBtn = document.getElementById("easyBtn");
const moderateBtn = document.getElementById("moderateBtn");
const hardBtn = document.getElementById("hardBtn");

const board = document.getElementById("board");
const movesDisplay = document.getElementById("moves");
const timerDisplay = document.getElementById("timer");

const levelTitle = document.getElementById("levelTitle");
const levelDescription = document.getElementById("levelDescription");
const message = document.getElementById("message");

const shuffleBtn = document.getElementById("shuffleBtn");
const restartBtn = document.getElementById("restartBtn");
const backBtn = document.getElementById("backBtn");


/* ===== 2. GAME SETTINGS ===== */

const difficulties = {
    easy: {
        size: 3,
        title: "EASY MODE",
        description: "A simple challenge to warm up your mind.",
        shuffleMoves: 45
    },

    moderate: {
        size: 4,
        title: "MODERATE MODE",
        description: "Think carefully and arrange the tiles.",
        shuffleMoves: 120
    },

    hard: {
        size: 5,
        title: "HARD MODE",
        description: "A serious challenge for puzzle masters!",
        shuffleMoves: 250
    }
};

let currentDifficulty = "easy";
let size = 3;
let tiles = [];

let moves = 0;
let seconds = 0;
let timer = null;

let gameStarted = false;
let gameWon = false;


/* ===== 3. WELCOME SCREEN ===== */

startGameBtn.addEventListener("click", function () {

    welcomeScreen.hidden = true;
    levelScreen.hidden = false;
    gameScreen.hidden = true;

});


/* ===== 4. SELECT DIFFICULTY ===== */

easyBtn.addEventListener("click", function () {
    startGame("easy");
});

moderateBtn.addEventListener("click", function () {
    startGame("moderate");
});

hardBtn.addEventListener("click", function () {
    startGame("hard");
});


function startGame(level) {

    currentDifficulty = level;

    size = difficulties[level].size;

    levelTitle.textContent = difficulties[level].title;

    levelDescription.textContent =
        difficulties[level].description;

    document.querySelectorAll(".difficulty-buttons button")
        .forEach(button => button.classList.remove("active"));

    if (level === "easy") {
        easyBtn.classList.add("active");
    }

    if (level === "moderate") {
        moderateBtn.classList.add("active");
    }

    if (level === "hard") {
        hardBtn.classList.add("active");
    }

    welcomeScreen.hidden = true;
    levelScreen.hidden = true;
    gameScreen.hidden = false;

    shuffleBoard();
}


/* ===== 5. CREATE SOLVED BOARD ===== */

function createSolvedBoard() {

    const totalTiles = size * size;

    const solved = [];

    for (let i = 1; i < totalTiles; i++) {
        solved.push(i);
    }

    solved.push(0);

    return solved;
}


/* ===== 6. DRAW PUZZLE BOARD ===== */

function drawBoard() {

    board.innerHTML = "";

    board.style.setProperty("--board-size", size);

    tiles.forEach((number, index) => {

        const tile = document.createElement("button");

        tile.type = "button";

        tile.classList.add("tile");

        if (number === 0) {

            tile.classList.add("empty");
            tile.disabled = true;
            tile.setAttribute("aria-label", "Empty space");

        } else {

            tile.textContent = number;

            tile.setAttribute("aria-label", "Tile " + number);

            tile.addEventListener("click", function () {
                moveTile(index);
            });

        }

        board.appendChild(tile);

    });

}


/* ===== 7. FIND EMPTY TILE ===== */

function getEmptyIndex() {

    return tiles.indexOf(0);

}


/* ===== 8. CHECK VALID MOVEMENT ===== */

function isAdjacent(index1, index2) {

    const row1 = Math.floor(index1 / size);
    const col1 = index1 % size;

    const row2 = Math.floor(index2 / size);
    const col2 = index2 % size;

    const rowDifference = Math.abs(row1 - row2);
    const colDifference = Math.abs(col1 - col2);

    return (
        rowDifference + colDifference === 1
    );

}


/* ===== 9. MOVE TILE ===== */

function moveTile(index) {

    if (gameWon) return;

    const emptyIndex = getEmptyIndex();

    if (!isAdjacent(index, emptyIndex)) {

        message.textContent = "You can only move a tile next to the empty space!";

        return;
    }

    startTimer();

    /* Swap tiles */

    [tiles[index], tiles[emptyIndex]] =
        [tiles[emptyIndex], tiles[index]];

    moves++;

    movesDisplay.textContent = moves;

    message.textContent = "Great! Keep solving the puzzle.";

    drawBoard();

    checkWin();

}


/* ===== 10. TIMER ===== */

function startTimer() {

    if (gameStarted || gameWon) return;

    gameStarted = true;

    timer = setInterval(function () {

        seconds++;

        updateTimer();

    }, 1000);

}


function stopTimer() {

    clearInterval(timer);

    timer = null;

}


function updateTimer() {

    const minutes = Math.floor(seconds / 60);

    const remainingSeconds = seconds % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0");

}


/* ===== 11. RESET GAME STATS ===== */

function resetStats() {

    stopTimer();

    moves = 0;
    seconds = 0;

    gameStarted = false;
    gameWon = false;

    movesDisplay.textContent = "0";

    timerDisplay.textContent = "00:00";

    message.classList.remove("win");

    message.textContent = "Move the tiles and solve the puzzle!";

}


/* ===== 12. SHUFFLE PUZZLE ===== */

function shuffleBoard() {

    resetStats();

    tiles = createSolvedBoard();

    const shuffleMoves = difficulties[currentDifficulty].shuffleMoves;

    let previousEmptyIndex = -1;

    for (let i = 0; i < shuffleMoves; i++) {

        const emptyIndex = getEmptyIndex();

        const possibleMoves = [];

        for (let j = 0; j < tiles.length; j++) {

            if (
                isAdjacent(j, emptyIndex) &&
                j !== previousEmptyIndex
            ) {
                possibleMoves.push(j);
            }

        }

        const randomIndex =
            possibleMoves[
                Math.floor(Math.random() * possibleMoves.length)
            ];

        previousEmptyIndex = emptyIndex;

        [tiles[randomIndex], tiles[emptyIndex]] =
            [tiles[emptyIndex], tiles[randomIndex]];

    }

    /* Make sure puzzle is not already solved */

    if (checkSolvedWithoutMessage()) {
        shuffleBoard();
        return;
    }

    drawBoard();

}


/* ===== 13. CHECK SOLVED BOARD ===== */

function checkSolvedWithoutMessage() {

    for (let i = 0; i < tiles.length - 1; i++) {

        if (tiles[i] !== i + 1) {
            return false;
        }

    }

    return tiles[tiles.length - 1] === 0;

}


/* ===== 14. WIN CONDITION ===== */

function checkWin() {

    if (!checkSolvedWithoutMessage()) {
        return;
    }

    gameWon = true;

    stopTimer();

    message.classList.add("win");

    message.textContent =
        "✦ EXCELLENT! YOU SOLVED THE PUZZLE! ✦";

}


/* ===== 15. SHUFFLE BUTTON ===== */

shuffleBtn.addEventListener("click", function () {

    shuffleBoard();

});


/* ===== 16. RESTART BUTTON ===== */

restartBtn.addEventListener("click", function () {

    shuffleBoard();

});


/* ===== 17. CHANGE DIFFICULTY ===== */

backBtn.addEventListener("click", function () {

    stopTimer();

    gameScreen.hidden = true;
    levelScreen.hidden = false;

});


/* ===== 18. INITIAL SCREEN ===== */

welcomeScreen.hidden = false;
levelScreen.hidden = true;
gameScreen.hidden = true;




