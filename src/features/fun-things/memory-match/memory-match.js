import { SHOP_KEY, BONUS_GOLD_KEY } from '../../shop/catalog.mjs';
import { PET_BONUS_XP_KEY } from '../../pet-home/pet-progress.mjs';

const STORAGE_KEY = 'flashcards';
const SETS_STORAGE_KEY = 'flashcardSets';
const SCORES_STORAGE_KEY = 'memoryMatchScores';
const extension = Boolean(globalThis.chrome?.runtime?.id && globalThis.chrome?.storage?.sync);

const setSelect = document.querySelector('#set-select');
const startButton = document.querySelector('#start-button');
const setupStatus = document.querySelector('#setup-status');
const board = document.querySelector('#game-board');
const gameStatus = document.querySelector('#game-status');
const pairsCount = document.querySelector('#pairs-count');
const movesCount = document.querySelector('#moves-count');
const cardsCount = document.querySelector('#cards-count');
const timer = document.querySelector('#timer');
const bestScore = document.querySelector('#best-score');
const rewardDialog = document.querySelector('#reward-dialog');
const rewardXP = document.querySelector('#reward-xp');
const rewardGold = document.querySelector('#reward-gold');
const rewardClose = document.querySelector('#reward-close');

let sets = [];
let deck = [];
let flipped = [];
let matchedPairs = 0;
let moves = 0;
let locked = false;
let timerId = null;
let startedAt = 0;
let elapsedMilliseconds = 0;
let roundId = 0;

function randomBetween(minimum, maximum) {
  return minimum + Math.floor(Math.random() * (maximum - minimum + 1));
}

function completionRewards(cardTotal) {
  const progress = Math.max(0, Math.min(8, cardTotal - 2));
  const minimumGold = Math.floor(1 + progress * 4 / 8);
  const maximumGold = Math.floor(1 + progress * 6 / 8);
  const minimumXP = Math.floor(1 + progress * 9 / 8);
  const maximumXP = Math.floor(1 + progress * 14 / 8);
  return {
    gold: randomBetween(minimumGold, maximumGold),
    xp: randomBetween(minimumXP, maximumXP),
  };
}

async function saveCompletionRewards({ xp, gold }) {
  if (extension) {
    const [xpSaved, shopSaved] = await Promise.all([
      chrome.storage.local.get(PET_BONUS_XP_KEY),
      chrome.storage.local.get(SHOP_KEY),
    ]);
    const syncedShop = shopSaved[SHOP_KEY] === undefined
      ? (await chrome.storage.sync.get(SHOP_KEY))[SHOP_KEY]
      : undefined;
    const currentXP = Number.isFinite(Number(xpSaved[PET_BONUS_XP_KEY]))
      ? Math.max(0, Math.floor(Number(xpSaved[PET_BONUS_XP_KEY]))) : 0;
    const currentShop = shopSaved[SHOP_KEY] ?? syncedShop;
    const savedShop = currentShop && typeof currentShop === 'object' ? currentShop : {};
    const currentGold = Number.isFinite(Number(savedShop[BONUS_GOLD_KEY]))
      ? Math.max(0, Math.floor(Number(savedShop[BONUS_GOLD_KEY]))) : 0;
    const nextXP = currentXP + xp;
    const nextShop = { ...savedShop, [BONUS_GOLD_KEY]: currentGold + gold };
    await chrome.storage.local.set({
      [PET_BONUS_XP_KEY]: nextXP,
      [SHOP_KEY]: nextShop,
    });
    const savedRewards = await chrome.storage.local.get([PET_BONUS_XP_KEY, SHOP_KEY]);
    if (savedRewards[PET_BONUS_XP_KEY] !== nextXP ||
        savedRewards[SHOP_KEY]?.[BONUS_GOLD_KEY] !== nextShop[BONUS_GOLD_KEY]) {
      throw new Error('Extension reward storage verification failed.');
    }

    // Keep a localStorage copy as well so rewards remain available to pages
    // running outside the extension storage API.
    localStorage.setItem(PET_BONUS_XP_KEY, String(nextXP));
    localStorage.setItem(SHOP_KEY, JSON.stringify(nextShop));
    if (Number(localStorage.getItem(PET_BONUS_XP_KEY)) !== nextXP ||
        parseJson(localStorage.getItem(SHOP_KEY), {})[BONUS_GOLD_KEY] !== nextShop[BONUS_GOLD_KEY]) {
      throw new Error('Local reward storage verification failed.');
    }
    return;
  }

  const currentXP = Number(localStorage.getItem(PET_BONUS_XP_KEY));
  const currentShop = parseJson(localStorage.getItem(SHOP_KEY), {});
  const currentGold = Number(currentShop?.[BONUS_GOLD_KEY]);
  const nextXP = (Number.isFinite(currentXP) ? Math.max(0, Math.floor(currentXP)) : 0) + xp;
  const nextShop = {
    ...(currentShop && typeof currentShop === 'object' ? currentShop : {}),
    [BONUS_GOLD_KEY]: (Number.isFinite(currentGold) ? Math.max(0, Math.floor(currentGold)) : 0) + gold,
  };
  localStorage.setItem(PET_BONUS_XP_KEY, String(nextXP));
  localStorage.setItem(SHOP_KEY, JSON.stringify(nextShop));
  if (Number(localStorage.getItem(PET_BONUS_XP_KEY)) !== nextXP ||
      parseJson(localStorage.getItem(SHOP_KEY), {})[BONUS_GOLD_KEY] !== nextShop[BONUS_GOLD_KEY]) {
    throw new Error('Local reward storage verification failed.');
  }
}

async function showCompletionReward(cardTotal) {
  const rewards = completionRewards(cardTotal);
  rewardXP.textContent = `+${rewards.xp} XP`;
  rewardGold.textContent = `+${rewards.gold} GOLD`;
  try {
    await saveCompletionRewards(rewards);
  } catch (error) {
    console.error('Could not save memory match rewards:', error);
    gameStatus.textContent += ' Rewards could not be saved.';
  }
  rewardDialog.showModal();
}

function createCard(title, description) {
  return { title: String(title).trim(), description: String(description).trim() };
}

function parseJson(value, fallback) {
  if (value === null || value === undefined) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function parseCards(stored) {
  if (Array.isArray(stored)) {
    return stored
      .filter(card => card && card.title && card.description)
      .map(card => createCard(card.title, card.description));
  }
  if (typeof stored !== 'string' || !stored.trim()) return [];
  return stored.split(/\r?\n/).flatMap(line => {
    const separator = line.indexOf(',');
    if (separator < 1) return [];
    const title = line.slice(0, separator).trim();
    const description = line.slice(separator + 1).trim();
    return title && description ? [createCard(title, description)] : [];
  });
}

function parseSets(stored) {
  if (!Array.isArray(stored)) return [];
  return stored
    .filter(set => set && set.name)
    .map((set, index) => ({
      id: set.id || `set-${index}`,
      name: set.name,
      cards: parseCards(set.cards),
    }));
}

async function loadSets() {
  try {
    let storedSets;
    let legacy;
    if (extension) {
      const saved = await chrome.storage.sync.get([SETS_STORAGE_KEY, STORAGE_KEY]);
      storedSets = saved[SETS_STORAGE_KEY];
      legacy = saved[STORAGE_KEY];
    } else {
      storedSets = parseJson(localStorage.getItem(SETS_STORAGE_KEY), null);
      const rawLegacy = localStorage.getItem(STORAGE_KEY);
      legacy = parseJson(rawLegacy, rawLegacy);
    }

    sets = parseSets(storedSets);
    if (!sets.length && legacy) {
      sets = [{ id: 'my-flashcards', name: 'My Flashcards', cards: parseCards(legacy) }];
    }
    renderSetOptions();
  } catch (error) {
    console.error('Could not load flashcards for memory match:', error);
    setupStatus.textContent = 'Could not load your flashcards.';
    startButton.disabled = true;
  }
}

function renderSetOptions() {
  setSelect.replaceChildren();
  const playableSets = sets.filter(set => set.cards.length >= 2);
  if (!playableSets.length) {
    const option = new Option('No sets with 2+ cards found', '');
    setSelect.add(option);
    startButton.disabled = true;
    setupStatus.textContent = 'Create at least two flashcards to play.';
    return;
  }
  for (const set of playableSets) {
    setSelect.add(new Option(`${set.name} · ${set.cards.length} cards`, set.id));
  }
  setupStatus.textContent = '';
  updateBestScore();
}

function readScores() {
  const scores = parseJson(localStorage.getItem(SCORES_STORAGE_KEY), {});
  return scores && typeof scores === 'object' ? scores : {};
}

function formatTime(milliseconds) {
  const minutes = Math.floor(milliseconds / 60000);
  const remainder = milliseconds % 60000;
  const wholeSeconds = Math.floor(remainder / 1000);
  const hundredths = Math.floor((remainder % 1000) / 10);
  return `${String(minutes).padStart(2, '0')}:${String(wholeSeconds).padStart(2, '0')}:${String(hundredths).padStart(2, '0')}`;
}

function updateBestScore() {
  const score = readScores()[setSelect.value];
  bestScore.textContent = score && Number.isFinite(score.time)
    ? `${score.cards} / ${formatTime(score.time)}`
    : '—';
}

function updateTimer() {
  elapsedMilliseconds = Date.now() - startedAt;
  timer.textContent = formatTime(elapsedMilliseconds);
}

function startTimer() {
  window.clearInterval(timerId);
  startedAt = Date.now();
  elapsedMilliseconds = 0;
  timer.textContent = formatTime(elapsedMilliseconds);
  timerId = window.setInterval(updateTimer, 10);
}

function stopTimer() {
  window.clearInterval(timerId);
  timerId = null;
  updateTimer();
}

function saveScore(setId, cards) {
  const scores = readScores();
  const previous = scores[setId];
  const score = { cards, time: elapsedMilliseconds };
  if (!previous || score.time < previous.time) {
    try {
      scores[setId] = score;
      localStorage.setItem(SCORES_STORAGE_KEY, JSON.stringify(scores));
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function startGame() {
  const selectedSet = sets.find(set => set.id === setSelect.value);
  if (!selectedSet || selectedSet.cards.length < 2) return;
  const cards = selectedSet.cards.slice(0, 10);
  roundId += 1;
  deck = shuffle(cards.flatMap((card, index) => [
    { pair: index, kind: 'title', text: card.title },
    { pair: index, kind: 'description', text: card.description },
  ]));
  flipped = [];
  matchedPairs = 0;
  moves = 0;
  locked = false;
  startTimer();
  cardsCount.textContent = String(cards.length);
  pairsCount.textContent = `0/${cards.length}`;
  movesCount.textContent = '0';
  gameStatus.textContent = `Match ${cards.length} titles to their descriptions.`;
  renderBoard();
}

function renderBoard() {
  board.replaceChildren();
  deck.forEach((card, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `memory-card ${card.kind}`;
    button.dataset.index = index;
    button.setAttribute('aria-label', 'Hidden memory card');
    const content = document.createElement('span');
    content.className = 'card-content';
    content.textContent = card.text;
    button.append(content);
    button.addEventListener('click', () => revealCard(index, button));
    board.append(button);
  });
}

function revealCard(index, button) {
  if (locked || flipped.some(card => card.index === index) || button.classList.contains('matched')) return;
  button.classList.add('flipped');
  button.setAttribute('aria-label', deck[index].text);
  flipped.push({ index, button });
  if (flipped.length < 2) return;

  moves += 1;
  movesCount.textContent = String(moves);
  locked = true;
  const [first, second] = flipped;
  if (deck[first.index].pair === deck[second.index].pair && deck[first.index].kind !== deck[second.index].kind) {
    first.button.classList.add('matched');
    second.button.classList.add('matched');
    matchedPairs += 1;
    pairsCount.textContent = `${matchedPairs}/${deck.length / 2}`;
    flipped = [];
    locked = false;
    if (matchedPairs === deck.length / 2) {
      stopTimer();
      const isNewBest = saveScore(setSelect.value, deck.length / 2);
      updateBestScore();
      gameStatus.textContent = `Complete: ${deck.length / 2} cards in ${formatTime(elapsedMilliseconds)} (${moves} moves)${isNewBest ? ' — NEW BEST!' : ''}`;
      showCompletionReward(deck.length / 2);
    }
  } else {
    gameStatus.textContent = 'Not a match — try again.';
    const currentRound = roundId;
    window.setTimeout(() => {
      if (currentRound !== roundId) return;
      first.button.classList.remove('flipped');
      second.button.classList.remove('flipped');
      first.button.setAttribute('aria-label', 'Hidden memory card');
      second.button.setAttribute('aria-label', 'Hidden memory card');
      flipped = [];
      locked = false;
    }, 850);
  }
}

startButton.addEventListener('click', startGame);
setSelect.addEventListener('change', updateBestScore);
rewardClose.addEventListener('click', () => rewardDialog.close());
loadSets();
