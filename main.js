// Game variables
let grid = [];
let score = 0;
let level = 1;
let lives = 3;
let gameActive = false;
let currentSequence = [];
let playerSequence = [];
let isShowingSequence = false;
let isWaitingForInput = false;

// Grid size changes with level (3x3 start, 4x4 at level 3, etc.)
let gridSize = 3;

// DOM elements
const gridContainer = document.getElementById('grid');
const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const livesEl = document.getElementById('lives');
const gameStatus = document.getElementById('gameStatus');
const feedbackEl = document.getElementById('feedback');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');

// Helper: Update lives display (hearts)
function updateLivesDisplay() {
    let hearts = '';
    for (let i = 0; i < lives; i++) {
        hearts += '❤️ ';
    }
    livesEl.textContent = hearts.trim() || '💀';
}

// Helper: Update score display
function updateScoreDisplay() {
    scoreEl.textContent = score;
}

// Helper: Update level display with animation
function updateLevelDisplay() {
    levelEl.textContent = level;
    levelEl.classList.add('level-up');
    setTimeout(() => {
        levelEl.classList.remove('level-up');
    }, 300);
}

// Helper: Create grid based on current gridSize
function createGrid() {
    gridContainer.innerHTML = '';
    gridContainer.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;
    
    const totalCells = gridSize * gridSize;
    grid = [];
    
    for (let i = 0; i < totalCells; i++) {
        const cell = document.createElement('div');
        cell.className = 'grid-cell';
        cell.dataset.index = i;
        cell.addEventListener('click', () => handleCellClick(i));
        gridContainer.appendChild(cell);
        grid.push(cell);
    }
}

// Helper: Flash a specific cell
function flashCell(index, duration = 300) {
    if (!grid[index]) return;
    grid[index].classList.add('flash');
    setTimeout(() => {
        grid[index].classList.remove('flash');
    }, duration);
}

// Helper: Show sequence to player
async function showSequence() {
    isShowingSequence = true;
    gameStatus.textContent = '👀 Watch carefully...';
    gameStatus.className = 'status watch';
    
    // Disable clicking during sequence
    isWaitingForInput = false;
    
    for (let i = 0; i < currentSequence.length; i++) {
        await new Promise(resolve => {
            flashCell(currentSequence[i], 400);
            setTimeout(resolve, 500);
        });
    }
    
    isShowingSequence = false;
    isWaitingForInput = true;
    gameStatus.textContent = '🎯 Your turn! Click the squares in order';
    gameStatus.className = 'status input';
    feedbackEl.innerHTML = 'Remember the sequence! Click them one by one...';
}

// Helper: Check if player completed sequence correctly
function checkPlayerSequence() {
    // Check if player matched so far
    for (let i = 0; i < playerSequence.length; i++) {
        if (playerSequence[i] !== currentSequence[i]) {
            // Wrong!
            handleWrongAnswer();
            return;
        }
    }
    
    // If completed full sequence
    if (playerSequence.length === currentSequence.length) {
        // Correct!
        handleCorrectAnswer();
    }
}

// Handle correct answer
function handleCorrectAnswer() {
    // Calculate points based on sequence length
    const pointsEarned = currentSequence.length * 10;
    score += pointsEarned;
    updateScoreDisplay();
    
    feedbackEl.innerHTML = `✅ Correct! +${pointsEarned} points`;
    gameStatus.textContent = '🎉 Great memory! Next round...';
    
    // Level up system
    level++;
    updateLevelDisplay();
    
    // Increase grid size at certain levels
    if (level === 3 && gridSize === 3) {
        gridSize = 4;
        feedbackEl.innerHTML += '<br>🌟 Level 3 reached! Grid expands to 4x4! 🌟';
        createGrid();
    } else if (level === 6 && gridSize === 4) {
        gridSize = 5;
        feedbackEl.innerHTML += '<br>🔥 Level 6 reached! Grid expands to 5x5! 🔥';
        createGrid();
    }
    
    // Generate next sequence (longer by 1)
    const totalCells = gridSize * gridSize;
    const nextIndex = Math.floor(Math.random() * totalCells);
    currentSequence.push(nextIndex);
    playerSequence = [];
    
    // Show new sequence after short delay
    setTimeout(() => {
        showSequence();
    }, 1500);
}

// Handle wrong answer
function handleWrongAnswer() {
    lives--;
    updateLivesDisplay();
    
    // Visual feedback on wrong answer
    feedbackEl.innerHTML = `❌ Wrong! You lost a life. The correct sequence was: ${currentSequence.map(i => `[${Math.floor(i/gridSize)+1},${i%gridSize+1}]`).join(' → ')}`;
    gameStatus.textContent = '💔 Wrong answer!';
    
    // Show correct sequence as feedback
    let flashIndex = 0;
    function flashNext() {
        if (flashIndex < currentSequence.length) {
            flashCell(currentSequence[flashIndex], 400);
            flashIndex++;
            setTimeout(flashNext, 500);
        } else {
            // After showing sequence, reset round or game over
            if (lives <= 0) {
                gameOver();
            } else {
                // Reset current round (same sequence again)
                playerSequence = [];
                setTimeout(() => {
                    showSequence();
                }, 1500);
            }
        }
    }
    setTimeout(flashNext, 500);
}

// Game over
function gameOver() {
    gameActive = false;
    isWaitingForInput = false;
    isShowingSequence = false;
    gameStatus.textContent = '💀 GAME OVER 💀';
    gameStatus.className = 'status waiting';
    feedbackEl.innerHTML = `Final score: ${score} | Reached level: ${level} | Press Start to play again!`;
    startBtn.textContent = '🎮 Play Again';
    startBtn.disabled = false;
}

// Handle cell click during input phase
function handleCellClick(index) {
    if (!gameActive || isShowingSequence || !isWaitingForInput) {
        // Visual feedback that clicking is disabled
        if (!gameActive) {
            feedbackEl.innerHTML = '⏳ Press "Start Game" first!';
        } else if (isShowingSequence) {
            feedbackEl.innerHTML = '👁️ Wait! Watch the sequence first...';
        }
        return;
    }
    
    // Add to player sequence
    playerSequence.push(index);
    
    // Visual feedback for click
    grid[index].classList.add('correct-click');
    setTimeout(() => {
        grid[index].classList.remove('correct-click');
    }, 200);
    
    // Check if correct so far
    checkPlayerSequence();
}

// Reset game
function resetGame() {
    gameActive = false;
    isShowingSequence = false;
    isWaitingForInput = false;
    score = 0;
    level = 1;
    lives = 3;
    gridSize = 3;
    currentSequence = [];
    playerSequence = [];
    
    updateScoreDisplay();
    updateLevelDisplay();
    updateLivesDisplay();
    
    createGrid();
    
    gameStatus.textContent = '✨ Game reset. Press Start! ✨';
    gameStatus.className = 'status waiting';
    feedbackEl.innerHTML = 'Ready to test your working memory?';
    startBtn.textContent = '🎮 Start Game';
    startBtn.disabled = false;
}

// Start game
function startGame() {
    resetGame();
    
    gameActive = true;
    
    // Generate first random cell
    const totalCells = gridSize * gridSize;
    const firstIndex = Math.floor(Math.random() * totalCells);
    currentSequence = [firstIndex];
    playerSequence = [];
    
    // Show sequence
    showSequence();
}

// Event listeners
startBtn.addEventListener('click', () => {
    if (gameActive) {
        // If game is active, reset first
        resetGame();
    }
    startGame();
});

resetBtn.addEventListener('click', () => {
    resetGame();
});

// Initialize grid on page load
createGrid();
resetGame();