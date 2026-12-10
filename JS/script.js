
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

const LEADERBOARD_ENDPOINT = '/.netlify/functions/leaderboard';
const NAME_REGEX = /^[A-Za-z0-9]{5}$/;

let activeSession = null;
let leaderboardEntries = [];
let selectedAvatarId = null;
let leaderboardReturnOverlay = null;
let isSubmittingSession = false;
let sessionLoadToken = 0;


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
    const finalScore = score;
    gameOverSound.play();
    musicSound.pause();
    inputStepDirection = { x: 0, y: 0 };
    isGameRunning = false;
    speedSlider.disabled = false;
    snakeArr = [{ x: 13, y: 15 }];
    score = 0;
    bgMusicAlreadyPlayed = false;
    scoreBox.innerHTML = 'Score: ' + score;
    handleGameOver(finalScore);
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
hiscoreval = 0;
hiScore.innerHTML = 'Hi-Score: 0';

const speedSlider = document.getElementById('speedSlider');
const speedLabel = document.getElementById('speedLabel');
const muteBtn = document.getElementById('muteBtn');
const leaderboardBtn = document.getElementById('leaderboardBtn');
const activePlayerBadge = document.getElementById('activePlayerBadge');
const activePlayerAvatar = document.getElementById('activePlayerAvatar');
const activePlayerName = document.getElementById('activePlayerName');

const sessionLoaderOverlay = document.getElementById('sessionLoaderOverlay');
const sessionLoaderSpinner = document.getElementById('sessionLoaderSpinner');
const sessionLoaderStatus = document.getElementById('sessionLoaderStatus');
const sessionLoaderActions = document.getElementById('sessionLoaderActions');
const retrySessionLoadBtn = document.getElementById('retrySessionLoadBtn');

const sessionOverlay = document.getElementById('sessionOverlay');
const sessionForm = document.getElementById('sessionForm');
const playerNameInput = document.getElementById('playerNameInput');
const avatarGrid = document.getElementById('avatarGrid');
const sessionError = document.getElementById('sessionError');
const startSessionBtn = document.getElementById('startSessionBtn');
const setupRanksBtn = document.getElementById('setupRanksBtn');

const gameOverOverlay = document.getElementById('gameOverOverlay');
const gameOverScoreText = document.getElementById('gameOverScoreText');
const gameOverStatus = document.getElementById('gameOverStatus');
const playAgainBtn = document.getElementById('playAgainBtn');
const gameOverRanksBtn = document.getElementById('gameOverRanksBtn');
const endSessionBtn = document.getElementById('endSessionBtn');

const leaderboardOverlay = document.getElementById('leaderboardOverlay');
const closeLeaderboardBtn = document.getElementById('closeLeaderboardBtn');
const leaderboardStatus = document.getElementById('leaderboardStatus');
const leaderboardList = document.getElementById('leaderboardList');

function generateSessionId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return 'sess-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
}

function isAnyOverlayOpen() {
  return (
    !sessionLoaderOverlay.hidden ||
    !sessionOverlay.hidden ||
    !gameOverOverlay.hidden ||
    !leaderboardOverlay.hidden
  );
}

function isComboTaken(name, avatarId) {
  if (!NAME_REGEX.test(name) || avatarId === null) {
    return false;
  }
  const nameLower = name.toLowerCase();
  return leaderboardEntries.some(
    entry => entry.name.toLowerCase() === nameLower && entry.avatarId === avatarId
  );
}

async function fetchLeaderboard() {
  try {
    const res = await fetch(LEADERBOARD_ENDPOINT, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error('HTTP ' + res.status);
    }
    const data = await res.json();
    if (Array.isArray(data.entries)) {
      leaderboardEntries = data.entries;
      return { ok: true, entries: leaderboardEntries };
    }
    return { ok: false, entries: leaderboardEntries };
  } catch {
    return { ok: false, entries: leaderboardEntries };
  }
}

function renderAvatarGrid() {
  avatarGrid.innerHTML = '';
  const currentName = playerNameInput.value.trim();

  for (let i = 0; i < AVATAR_COUNT; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'avatar-option';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-label', getAvatarName(i));
    btn.setAttribute('aria-checked', String(selectedAvatarId === i));

    const taken = isComboTaken(currentName, i);
    if (taken) {
      btn.disabled = true;
      btn.classList.add('avatar-taken');
      btn.title = getAvatarName(i) + ' (taken for ' + currentName.toUpperCase() + ')';
      if (selectedAvatarId === i) {
        selectedAvatarId = null;
        btn.setAttribute('aria-checked', 'false');
      }
    } else {
      btn.title = getAvatarName(i);
    }

    btn.appendChild(createAvatarSvg(i, 'avatar-svg'));
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      selectedAvatarId = i;
      sessionError.textContent = '';
      renderAvatarGrid();
    });
    avatarGrid.appendChild(btn);
  }
}

function renderLeaderboardRows(online) {
  leaderboardList.innerHTML = '';

  if (!online && leaderboardEntries.length === 0) {
    leaderboardStatus.textContent = 'LEADERBOARD UNAVAILABLE OFFLINE.';
    return;
  }

  if (leaderboardEntries.length === 0) {
    leaderboardStatus.textContent = 'NO SCORES YET. BE THE FIRST!';
    return;
  }

  leaderboardStatus.textContent = online
    ? 'GLOBAL TOP 20 (PERSONAL BESTS)'
    : 'OFFLINE - SHOWING CACHED SCORES';

  leaderboardEntries.forEach((entry, index) => {
    const li = document.createElement('li');
    li.className = 'leaderboard-row';
    if (
      activeSession &&
      entry.name.toLowerCase() === activeSession.name.toLowerCase() &&
      entry.avatarId === activeSession.avatarId
    ) {
      li.classList.add('is-self');
    }

    const rankEl = document.createElement('span');
    rankEl.className = 'lb-rank';
    rankEl.textContent = '#' + (index + 1);

    const avatarEl = document.createElement('span');
    avatarEl.className = 'lb-avatar';
    avatarEl.appendChild(createAvatarSvg(entry.avatarId, 'avatar-svg'));

    const nameEl = document.createElement('span');
    nameEl.className = 'lb-name';
    nameEl.textContent = entry.name.toUpperCase();

    const scoreEl = document.createElement('span');
    scoreEl.className = 'lb-score';
    scoreEl.textContent = String(entry.score);

    li.appendChild(rankEl);
    li.appendChild(avatarEl);
    li.appendChild(nameEl);
    li.appendChild(scoreEl);
    leaderboardList.appendChild(li);
  });
}

async function openLeaderboard(returnToOverlay = null) {
  leaderboardReturnOverlay = returnToOverlay;
  if (returnToOverlay) {
    returnToOverlay.hidden = true;
  }
  leaderboardOverlay.hidden = false;
  leaderboardStatus.textContent = 'LOADING...';
  leaderboardList.innerHTML = '';

  const { ok } = await fetchLeaderboard();
  renderLeaderboardRows(ok);
  closeLeaderboardBtn.focus();
}

function closeLeaderboard() {
  leaderboardOverlay.hidden = true;
  if (leaderboardReturnOverlay) {
    leaderboardReturnOverlay.hidden = false;
    leaderboardReturnOverlay = null;
  }
}

function updateActivePlayerBadge() {
  if (!activeSession) {
    activePlayerBadge.hidden = true;
    activePlayerAvatar.innerHTML = '';
    activePlayerName.textContent = '';
    return;
  }
  activePlayerAvatar.innerHTML = '';
  activePlayerAvatar.appendChild(createAvatarSvg(activeSession.avatarId, 'avatar-svg'));
  activePlayerName.textContent = activeSession.name.toUpperCase();
  activePlayerBadge.hidden = false;
}

function resetSessionHiScore() {
  hiscoreval = 0;
  hiScore.innerHTML = 'Hi-Score: ' + hiscoreval;
}

async function openSessionSetup() {
  const token = ++sessionLoadToken;
  activeSession = null;
  selectedAvatarId = null;
  playerNameInput.value = '';
  sessionError.textContent = '';
  resetSessionHiScore();
  updateActivePlayerBadge();
  gameOverOverlay.hidden = true;
  leaderboardOverlay.hidden = true;
  sessionOverlay.hidden = true;

  sessionLoaderOverlay.hidden = false;
  sessionLoaderOverlay.setAttribute('aria-busy', 'true');
  sessionLoaderSpinner.hidden = false;
  sessionLoaderStatus.textContent = 'SYNCING TOP 20...';
  sessionLoaderActions.hidden = true;

  const { ok } = await fetchLeaderboard();
  if (token !== sessionLoadToken) {
    return;
  }

  sessionLoaderOverlay.setAttribute('aria-busy', 'false');

  if (!ok) {
    sessionLoaderSpinner.hidden = true;
    sessionLoaderStatus.textContent = 'COULD NOT LOAD GLOBAL LEADERBOARD.';
    sessionLoaderActions.hidden = false;
    retrySessionLoadBtn.focus();
    return;
  }

  sessionLoaderOverlay.hidden = true;
  renderAvatarGrid();
  sessionOverlay.hidden = false;
  playerNameInput.focus();
}

async function handleGameOver(finalScore) {
  gameOverScoreText.textContent = 'SCORE: ' + finalScore;
  gameOverStatus.textContent = 'SAVING SCORE...';
  gameOverOverlay.hidden = false;
  playAgainBtn.focus();

  if (!activeSession) {
    gameOverStatus.textContent = 'NO ACTIVE SESSION.';
    return;
  }

  const shouldSubmit =
    !activeSession.hasSubmitted || finalScore > activeSession.bestScore;

  if (!shouldSubmit) {
    gameOverStatus.textContent =
      'SESSION BEST: ' + activeSession.bestScore + ' (NOT BEATEN)';
    return;
  }

  try {
    gameOverStatus.textContent = 'SAVING & VERIFYING SCORE...';
    const res = await fetch(LEADERBOARD_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: activeSession.name,
        avatarId: activeSession.avatarId,
        score: finalScore,
        sessionId: activeSession.sessionId,
      }),
    });
    let data = {};
    try {
      data = await res.json();
    } catch {
      data = {};
    }
    if (Array.isArray(data.entries)) {
      leaderboardEntries = data.entries;
    }

    if (!res.ok) {
      gameOverStatus.textContent = data.error || 'COULD NOT SAVE SCORE.';
      return;
    }

    activeSession.hasSubmitted = true;
    if (finalScore > activeSession.bestScore) {
      activeSession.bestScore = finalScore;
    }

    if (data.updated) {
      gameOverStatus.textContent = 'SAVED TO GLOBAL TOP 20!';
    } else {
      gameOverStatus.textContent = 'SCORE DID NOT REACH TOP 20.';
    }
  } catch {
    gameOverStatus.textContent = 'OFFLINE - SCORE NOT SYNCED.';
  }
}

playerNameInput.addEventListener('input', () => {
  const cleaned = playerNameInput.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  if (playerNameInput.value !== cleaned) {
    playerNameInput.value = cleaned;
  }
  sessionError.textContent = '';
  renderAvatarGrid();
});

sessionForm.addEventListener('submit', async e => {
  e.preventDefault();
  if (isSubmittingSession) return;

  const name = playerNameInput.value.trim().toUpperCase();
  if (!NAME_REGEX.test(name)) {
    sessionError.textContent = 'TAG MUST BE EXACTLY 5 ALPHANUMERIC CHARS.';
    playerNameInput.focus();
    return;
  }
  if (selectedAvatarId === null || selectedAvatarId < 0 || selectedAvatarId >= AVATAR_COUNT) {
    sessionError.textContent = 'PLEASE PICK 1 OF THE 30 AVATARS.';
    return;
  }

  isSubmittingSession = true;
  startSessionBtn.disabled = true;
  sessionError.textContent = 'CHECKING LEADERBOARD...';

  const { ok } = await fetchLeaderboard();

  isSubmittingSession = false;
  startSessionBtn.disabled = false;

  if (!ok) {
    sessionError.textContent = 'COULD NOT VERIFY LEADERBOARD. TRY AGAIN.';
    return;
  }

  const taken = isComboTaken(name, selectedAvatarId);
  renderAvatarGrid();

  if (taken) {
    sessionError.textContent = 'NAME + AVATAR COMBO ALREADY ON TOP 20!';
    return;
  }

  activeSession = {
    name,
    avatarId: selectedAvatarId,
    sessionId: generateSessionId(),
    bestScore: 0,
    hasSubmitted: false,
  };
  sessionError.textContent = '';
  updateActivePlayerBadge();
  sessionOverlay.hidden = true;
});

setupRanksBtn.addEventListener('click', () => {
  openLeaderboard(sessionOverlay);
});

gameOverRanksBtn.addEventListener('click', () => {
  openLeaderboard(gameOverOverlay);
});

leaderboardBtn.addEventListener('click', () => {
  if (isGameRunning) return;
  if (!sessionLoaderOverlay.hidden && sessionLoaderOverlay.getAttribute('aria-busy') === 'true') {
    return;
  }
  if (!leaderboardOverlay.hidden) {
    closeLeaderboard();
    return;
  }
  const currentOverlay = !sessionLoaderOverlay.hidden
    ? sessionLoaderOverlay
    : !sessionOverlay.hidden
      ? sessionOverlay
      : !gameOverOverlay.hidden
        ? gameOverOverlay
        : null;
  openLeaderboard(currentOverlay);
});

retrySessionLoadBtn.addEventListener('click', () => {
  openSessionSetup();
});

closeLeaderboardBtn.addEventListener('click', closeLeaderboard);

playAgainBtn.addEventListener('click', () => {
  gameOverOverlay.hidden = true;
});

endSessionBtn.addEventListener('click', () => {
  openSessionSetup();
});

openSessionSetup();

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
  if (e.key === 'Escape' && !leaderboardOverlay.hidden) {
    closeLeaderboard();
    return;
  }
  if (!activeSession || isAnyOverlayOpen()) {
    return;
  }
  if (e.target === speedSlider || (e.target === muteBtn && (e.key === 'Enter' || e.key === ' '))) {
    return;
  }
  const arrowKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  if (!arrowKeys.includes(e.key)) {
    return;
  }
  e.preventDefault();
  isGameRunning = true;
  speedSlider.disabled = true;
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