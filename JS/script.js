
// Game Constants and Variables:-
const SPEED_STOPS = [6, 9, 12, 15];
let inputStepDirection = { x: 0, y: 0 };
let speed = SPEED_STOPS[2];
let isGameRunning = false;
let lastPaintTime = 0;
let snakeArr = [{ x: 13, y: 15 }];
let food = { x: 7, y: 10 };
let bgMusicAlreadyPlayed = false;
let score = 0;
let hiscoreval = 0;

const foodAppearMinCoordinateValue = 2;
const foodAppearMaxCoordinateValue = 18;
const grdMin = 1;
const grdMax = 20;
const foodSound = new Audio('Assets/food.mp3');
const gameOverSound = new Audio('Assets/gameover.mp3');
const moveSound = new Audio('Assets/move.mp3');
const musicSound = new Audio('Assets/music.mp3');
const allSounds = [foodSound, gameOverSound, moveSound, musicSound];
let isMuted = false;


// Game Functions:-
function main(ctime) {
  window.requestAnimationFrame(main);
  if ((ctime - lastPaintTime) / 1000 < 1 / speed) {
    return;
  }
  lastPaintTime = ctime;
  gameEngine();

}


function Collides(snake) {
  // Into itself:-
  for (let index = 1; index < snakeArr.length; index++) {
    if (snake[index].x === snake[0].x && snake[index].y === snake[0].y) {
      return true;
    }
  }
  // Into wall:-
  if (snake[0].x > grdMax || snake[0].x < grdMin || snake[0].y > grdMax || snake[0].y < grdMin) {
    return true;
  }

}


function generateFoodPosition(snake) {
  const occupied = new Set(snake.map(segment => `${segment.x},${segment.y}`));
  const available = [];
  for (let x = foodAppearMinCoordinateValue; x <= foodAppearMaxCoordinateValue; x++) {
    for (let y = foodAppearMinCoordinateValue; y <= foodAppearMaxCoordinateValue; y++) {
      if (!occupied.has(`${x},${y}`)) {
        available.push({ x, y });
      }
    }
  }
  if (available.length === 0) {
    return null;
  }
  return available[Math.floor(Math.random() * available.length)];
}


function gameEngine() {
  let ateFood = false;

  // When food is eaten, increment the score and grow the snake:-
  if (snakeArr[0].x === food.x && snakeArr[0].y === food.y) {
    foodSound.play();
    score += 1;
    if (score > hiscoreval) {
      hiscoreval = score;
      localStorage.setItem('hiScore', JSON.stringify(hiscoreval));
      hiScore.innerHTML = 'Hi-Score: ' + hiscoreval;
    }
    scoreBox.innerHTML = 'Score: ' + score;
    snakeArr.unshift({ x: snakeArr[0].x + inputStepDirection.x, y: snakeArr[0].y + inputStepDirection.y });
    ateFood = true;
  }

  // Moving the snake:-
  for (let i = snakeArr.length - 2; i >= 0; i--) {
    snakeArr[i + 1] = { ...snakeArr[i] };
  }
  snakeArr[0].x += inputStepDirection.x;
  snakeArr[0].y += inputStepDirection.y;

  // Part 1: Updating the snake array:-
  if (Collides(snakeArr)) {
    gameOverSound.play();
    musicSound.pause();
    inputStepDirection = { x: 0, y: 0 };
    isGameRunning = false;
    speedSlider.disabled = false;
    alert('Game over, press any key to play again.');
    snakeArr = [{ x: 13, y: 15 }];
    score = 0;
    bgMusicAlreadyPlayed = false;
    scoreBox.innerHTML = 'Score: ' + score;
  } else if (ateFood) {
    food = generateFoodPosition(snakeArr) ?? food;
  }

  // Part 2: Render the snake:-
  board.innerHTML = '';
  snakeArr.forEach((e, index) => {
    snakeElement = document.createElement('div');
    snakeElement.style.gridRowStart = e.y;
    snakeElement.style.gridColumnStart = e.x;
    if (index == 0) {
      snakeElement.classList.add('snakeHead');
    }
    else {
      snakeElement.classList.add('snakeBody');
    }
    board.appendChild(snakeElement);
  })

  // Part 3: Render the food:-
  foodElement = document.createElement('div');
  foodElement.style.gridRowStart = food.y;
  foodElement.style.gridColumnStart = food.x;
  foodElement.classList.add('food');
  board.appendChild(foodElement);
}


// Main Logic of the game:-
let hiscore = localStorage.getItem('hiScore');
if (hiscore === null) {
  hiscoreval = 0;
  localStorage.setItem('hiScore', JSON.stringify(hiscoreval));
}
else {
  hiscoreval = JSON.parse(hiscore);
  hiScore.innerHTML = 'Hi-Score: ' + hiscore;
}

const speedSlider = document.getElementById('speedSlider');
const speedLabel = document.getElementById('speedLabel');
const muteBtn = document.getElementById('muteBtn');

function syncMuteButton() {
  allSounds.forEach(sound => {
    sound.muted = isMuted;
  });
  muteBtn.setAttribute('aria-pressed', String(isMuted));
  muteBtn.setAttribute('aria-label', isMuted ? 'Unmute sound' : 'Mute sound');
}

muteBtn.addEventListener('click', () => {
  isMuted = !isMuted;
  syncMuteButton();
});
muteBtn.addEventListener('pointerup', () => {
  muteBtn.blur();
});

function syncSpeedFromSlider() {
  const stop = Number(speedSlider.value);
  speed = SPEED_STOPS[stop - 1] ?? SPEED_STOPS[2];
  speedLabel.textContent = 'SPEED: ' + stop;
  speedSlider.setAttribute('aria-valuetext', 'Speed ' + stop + ' of 4');
  speedSlider.style.setProperty('--attr-min', speedSlider.min || '1');
  speedSlider.style.setProperty('--attr-max', speedSlider.max || '4');
  speedSlider.style.setProperty('--control-value', String(stop));
}

syncSpeedFromSlider();
speedSlider.addEventListener('input', () => {
  if (isGameRunning) {
    return;
  }
  syncSpeedFromSlider();
});
speedSlider.addEventListener('pointerup', () => {
  speedSlider.blur();
});

window.requestAnimationFrame(main);
window.addEventListener('keydown', e => {
  if (e.target === speedSlider || (e.target === muteBtn && (e.key === 'Enter' || e.key === ' '))) {
    return;
  }
  isGameRunning = true;
  speedSlider.disabled = true;
  inputStepDirection = { x: 0, y: 1 }           // Start the game.
  if (bgMusicAlreadyPlayed === false) {
    bgMusicAlreadyPlayed = true;
    musicSound.play();
  }
  moveSound.play();

  switch (e.key) {
    case 'ArrowUp':
      inputStepDirection.x = 0;
      inputStepDirection.y = -1;
      break;

    case 'ArrowDown':
      inputStepDirection.x = 0;
      inputStepDirection.y = 1;
      break;

    case 'ArrowRight':
      inputStepDirection.x = 1;
      inputStepDirection.y = 0;
      break;

    case 'ArrowLeft':
      inputStepDirection.x = -1;
      inputStepDirection.y = 0;
      break;


    default:
      break;
  }
});