import { createSnake, turnSnake, stepSnake, SIZE } from './snake-engine.mjs';

const board = document.querySelector('.snake-board');
const context = board.getContext('2d');
const pause = document.querySelector('.snake-pause');
const start = document.querySelector('.snake-start');
let state = createSnake();
let active = false;
let timer;

function render() {
  const cell = board.width / SIZE;
  context.fillStyle = '#edf1d9';
  context.fillRect(0, 0, board.width, board.height);
  context.fillStyle = '#e0e7cf';
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    if ((x + y) % 2 === 0) context.fillRect(x * cell, y * cell, cell, cell);
  }
  if (state.food) {
    const x = state.food.x * cell + 2;
    const y = state.food.y * cell + 2;
    context.fillStyle = '#b76b4d';
    context.fillRect(x, y, cell - 4, cell - 4);
    context.fillStyle = '#e6af7c';
    context.fillRect(x + 1, y + 1, 3, 2);
    context.fillStyle = '#934e42';
    context.fillRect(x + 1, y + cell - 6, cell - 5, 2);
  }
  state.snake.forEach((part, i) => {
    const x = part.x * cell + 1;
    const y = part.y * cell + 1;
    context.fillStyle = i === 0 ? '#343b36' : '#627c4f';
    context.fillRect(x, y, cell - 2, cell - 2);
    context.fillStyle = i === 0 ? '#677b59' : '#99ae78';
    context.fillRect(x + 1, y + 1, cell - 5, 2);
    context.fillStyle = '#454f3e';
    context.fillRect(x + 1, y + cell - 4, cell - 3, 2);
  });
  document.querySelector('.snake-score').textContent = state.score;
  document.querySelector('.snake-message').textContent = {
    ready: 'Eat snacks. Avoid walls and yourself!', running: 'Arrows / WASD to move · Space to pause',
    paused: 'Paused. Press RESUME to continue.', over: 'Game over! Press RESTART to try again.', won: 'You filled the board. You win!',
  }[state.status];
  pause.disabled = !['running', 'paused'].includes(state.status);
  pause.textContent = state.status === 'paused' ? 'RESUME' : 'PAUSE';
  start.textContent = state.status === 'ready' ? 'START' : 'RESTART';
}

function schedule() {
  clearInterval(timer);
  if (state.status === 'running') timer = setInterval(() => {
    state = stepSnake(state);
    if (state.status !== 'running') clearInterval(timer);
    render();
  }, 150);
}

function startGame() {
  state = { ...createSnake(), status: 'running' };
  schedule(); render(); board.focus();
}

function togglePause() {
  if (!['running', 'paused'].includes(state.status)) return;
  state = { ...state, status: state.status === 'running' ? 'paused' : 'running' };
  schedule(); render();
}

start.addEventListener('click', startGame);
pause.addEventListener('click', togglePause);
document.addEventListener('keydown', event => {
  if (!active || event.altKey || event.ctrlKey || event.metaKey) return;
  const direction = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' }[event.key.length === 1 ? event.key.toLowerCase() : event.key];
  if (direction) { event.preventDefault(); state = turnSnake(state, direction); }
  if (event.code === 'Space' && event.target.tagName !== 'BUTTON') {
    event.preventDefault();
    if (event.repeat) return;
    if (state.status === 'ready') startGame(); else togglePause();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.status === 'running') togglePause();
});
window.addEventListener('blur', () => {
  if (state.status === 'running') togglePause();
});

export function openSnake() {
  active = true;
  state = createSnake();
  clearInterval(timer);
  render(); board.focus();
}

export function closeSnake() {
  active = false;
  clearInterval(timer);
  state = createSnake();
}
