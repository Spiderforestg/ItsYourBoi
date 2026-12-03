import { createBrickBreaker, stepBrickBreaker, PADDLE_Y, PADDLE_WIDTH, BALL_RADIUS } from './brick-engine.mjs';

const board = document.querySelector('.brick-board');
const context = board.getContext('2d');
const start = document.querySelector('.brick-start');
const pause = document.querySelector('.brick-pause');
const score = document.querySelector('.brick-score');
const lives = document.querySelector('.brick-lives');
const message = document.querySelector('.brick-message');
const keys = new Set();
let state = createBrickBreaker();
let active = false;
let frame;
let previousTime;
const brickColors = [
  ['#dbab85', '#a26e58', '#805143'],
  ['#ebcb9e', '#bc9470', '#966f51'],
  ['#b7c698', '#8aa173', '#677d59'],
  ['#9fb888', '#627c4f', '#465e3f'],
];

function render() {
  context.fillStyle = '#edf1d9';
  context.fillRect(0, 0, board.width, board.height);
  for (const brick of state.bricks) {
    const [highlight, face, shade] = brickColors[brick.row];
    context.fillStyle = face;
    context.fillRect(brick.x, brick.y, brick.width, brick.height);
    context.fillStyle = highlight;
    context.fillRect(brick.x + 1, brick.y + 1, brick.width - 3, 2);
    context.fillStyle = shade;
    context.fillRect(brick.x + 1, brick.y + brick.height - 2, brick.width - 1, 2);
    context.fillRect(brick.x + brick.width - 2, brick.y + 2, 2, brick.height - 3);
  }
  context.fillStyle = '#454b3f';
  const paddleX = Math.round(state.paddle);
  context.fillRect(paddleX, PADDLE_Y, PADDLE_WIDTH, 6);
  const ballX = Math.round(state.ball.x) - BALL_RADIUS;
  const ballY = Math.round(state.ball.y) - BALL_RADIUS;
  const diameter = BALL_RADIUS * 2;
  context.fillRect(ballX + 1, ballY, diameter - 2, diameter);
  context.fillRect(ballX, ballY + 1, diameter, diameter - 2);
  context.fillStyle = '#bacda9';
  context.fillRect(paddleX + 2, PADDLE_Y + 1, PADDLE_WIDTH - 4, 2);
  context.fillRect(ballX + 1, ballY + 1, 2, 2);
  score.textContent = state.score;
  lives.textContent = state.lives;
  const text = { ready: 'Left / Right or A / D · Space to launch', running: 'Break all bricks! Space to pause.', paused: 'Paused · Space to resume', serve: 'Ball lost! Space to launch again.', over: 'Game over! Try again.', won: 'All bricks cleared. You win!' }[state.status];
  if (message.textContent !== text) message.textContent = text;
  start.textContent = ['ready', 'serve'].includes(state.status) ? (state.status === 'serve' ? 'LAUNCH' : 'START') : 'RESTART';
  pause.disabled = !['running', 'paused'].includes(state.status);
  pause.textContent = state.status === 'paused' ? 'RESUME' : 'PAUSE';
}

function animate(time) {
  if (!active) return;
  const dt = previousTime === undefined ? 0 : (time - previousTime) / 1000;
  previousTime = time;
  const input = Number(keys.has('ArrowRight') || keys.has('d')) - Number(keys.has('ArrowLeft') || keys.has('a'));
  state = stepBrickBreaker(state, input, dt);
  render();
  frame = requestAnimationFrame(animate);
}

function launch() {
  if (!['ready', 'serve'].includes(state.status)) state = createBrickBreaker();
  state = { ...state, status: 'running' };
  previousTime = undefined;
  render(); board.focus();
}

function togglePause() {
  if (!['running', 'paused'].includes(state.status)) return;
  state = { ...state, status: state.status === 'running' ? 'paused' : 'running' };
  keys.clear(); previousTime = undefined;
  render();
}

start.addEventListener('click', launch);
pause.addEventListener('click', togglePause);
const keyName = event => event.key.length === 1 ? event.key.toLowerCase() : event.key;
document.addEventListener('keydown', event => {
  if (!active || event.altKey || event.ctrlKey || event.metaKey) return;
  const key = keyName(event);
  if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(key)) { event.preventDefault(); keys.add(key); }
  if (event.code === 'Space' && event.target.tagName !== 'BUTTON') {
    event.preventDefault();
    if (event.repeat) return;
    if (['ready', 'serve', 'won', 'over'].includes(state.status)) launch(); else togglePause();
  }
});
document.addEventListener('keyup', event => keys.delete(keyName(event)));
function suspend() {
  keys.clear();
  if (active && state.status === 'running') togglePause();
}
window.addEventListener('blur', suspend);
document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); });

export function openBrickBreaker() {
  cancelAnimationFrame(frame);
  state = createBrickBreaker(); active = true; keys.clear(); previousTime = undefined;
  render(); board.focus();
  frame = requestAnimationFrame(animate);
}

export function closeBrickBreaker() {
  active = false; keys.clear(); cancelAnimationFrame(frame);
}
