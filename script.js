const difficultySettings = {
  easy: {
    goal: 10,
    time: 30,
    spawnRate: 900,
    pollutionChance: 0.18,
    description: "Easy mode: relaxed pace, lower goal, more time."
  },
  normal: {
    goal: 15,
    time: 25,
    spawnRate: 700,
    pollutionChance: 0.26,
    description: "Normal mode: balanced timer, faster spawns, higher goal."
  },
  hard: {
    goal: 20,
    time: 20,
    spawnRate: 520,
    pollutionChance: 0.35,
    description: "Hard mode: fast spawns, less time, and more pollution."
  }
};

const milestoneMessages = [
  { score: 5, message: "Nice start! You are collecting momentum." },
  { score: 10, message: "Halfway there. Keep the water clean." },
  { score: 15, message: "Great job. Communities are getting closer to clean water." }
];

const gameArea = document.getElementById("game-area");
const startBtn = document.getElementById("start-btn");
const playAgainBtn = document.getElementById("play-again-btn");
const difficultyButtons = document.querySelectorAll(".difficulty-btn");
const scoreDisplay = document.getElementById("score");
const goalDisplay = document.getElementById("goal");
const timeLeftDisplay = document.getElementById("time-left");
const missesDisplay = document.getElementById("misses");
const modeDescription = document.getElementById("mode-description");
const milestoneMessage = document.getElementById("milestone-message");
const endScreen = document.getElementById("end-screen");
const endTitle = document.getElementById("end-title");
const endText = document.getElementById("end-text");

let currentMode = "easy";
let score = 0;
let misses = 0;
let timeLeft = difficultySettings[currentMode].time;
let gameRunning = false;
let spawnInterval = null;
let countdownInterval = null;
let milestoneTracker = new Set();

function updateModeUI() {
  const settings = difficultySettings[currentMode];
  goalDisplay.textContent = settings.goal;
  timeLeftDisplay.textContent = settings.time;
  modeDescription.textContent = settings.description;

  difficultyButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === currentMode);
  });
}

difficultyButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (gameRunning) return;
    currentMode = button.dataset.mode;
    updateModeUI();
  });
});

function resetGameStats() {
  const settings = difficultySettings[currentMode];
  score = 0;
  misses = 0;
  timeLeft = settings.time;
  milestoneTracker = new Set();
  scoreDisplay.textContent = score;
  missesDisplay.textContent = misses;
  timeLeftDisplay.textContent = timeLeft;
  goalDisplay.textContent = settings.goal;
  milestoneMessage.textContent = "Catch the clean drops and avoid pollution.";
  gameArea.innerHTML = "";
  endScreen.classList.add("hidden");
}

function playTone(frequency, duration) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  const audioContext = new AudioContextClass();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  gainNode.gain.setValueAtTime(0.08, audioContext.currentTime);
  oscillator.start();

  setTimeout(() => {
    oscillator.stop();
    audioContext.close();
  }, duration);
}

function startGame() {
  resetGameStats();
  gameRunning = true;

  const settings = difficultySettings[currentMode];

  spawnInterval = setInterval(() => {
    spawnItem();
  }, settings.spawnRate);

  countdownInterval = setInterval(() => {
    timeLeft -= 1;
    timeLeftDisplay.textContent = timeLeft;

    if (timeLeft <= 0) {
      endGame();
    }
  }, 1000);
}

function endGame() {
  gameRunning = false;
  clearInterval(spawnInterval);
  clearInterval(countdownInterval);
  gameArea.innerHTML = "";

  const goal = difficultySettings[currentMode].goal;

  if (score >= goal) {
    endTitle.textContent = "You Win!";
    endText.textContent = `You finished with ${score} points and reached the goal of ${goal}.`;
    milestoneMessage.textContent = "Mission complete. Clean water wins.";
    playTone(700, 180);
  } else {
    endTitle.textContent = "Time's Up";
    endText.textContent = `You scored ${score}. The goal was ${goal}. Try again and collect more clean water drops.`;
    milestoneMessage.textContent = "Good try. Restart and go again.";
    playTone(250, 220);
  }

  endScreen.classList.remove("hidden");
}

function spawnItem() {
  if (!gameRunning) return;

  const item = document.createElement("div");
  const isPollution = Math.random() < difficultySettings[currentMode].pollutionChance;

  if (isPollution) {
    item.className = "pollution";
    item.setAttribute("aria-label", "pollution");
  } else {
    item.className = "drop";
    item.textContent = "💧";
    item.setAttribute("aria-label", "water drop");
  }

  const areaWidth = gameArea.clientWidth - 50;
  const areaHeight = gameArea.clientHeight - 50;
  const left = Math.max(0, Math.random() * areaWidth);
  const top = Math.max(0, Math.random() * areaHeight);

  item.style.left = `${left}px`;
  item.style.top = `${top}px`;

  item.addEventListener("click", () => {
    if (!gameRunning) return;

    if (isPollution) {
      score = Math.max(0, score - 1);
      milestoneMessage.textContent = "Pollution clicked. Score dropped by 1.";
      playTone(220, 150);
    } else {
      score += 1;
      milestoneMessage.textContent = "Clean water collected. Nice.";
      playTone(540, 120);
      checkMilestones();
    }

    scoreDisplay.textContent = score;
    item.remove();

    if (score >= difficultySettings[currentMode].goal) {
      endGame();
    }
  });

  gameArea.appendChild(item);

  setTimeout(() => {
    if (item.parentNode && gameRunning) {
      item.remove();
      if (!isPollution) {
        misses += 1;
        missesDisplay.textContent = misses;
      }
    }
  }, Math.max(900, difficultySettings[currentMode].spawnRate + 800));
}

function checkMilestones() {
  milestoneMessages.forEach((milestone) => {
    if (score >= milestone.score && !milestoneTracker.has(milestone.score)) {
      milestoneTracker.add(milestone.score);
      milestoneMessage.textContent = milestone.message;
    }
  });
}

startBtn.addEventListener("click", () => {
  if (gameRunning) return;
  startGame();
});

playAgainBtn.addEventListener("click", () => {
  startGame();
});

updateModeUI();
