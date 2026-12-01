import { illustration } from './item-art.mjs';
import { ITEMS, SHOP_KEY, TEST_GOLD_AMOUNT } from './catalog.mjs';
import { requestShop } from './shop-store.mjs';
import { KEY } from '../pomodoro/timer.mjs';
import { PET_BONUS_XP_KEY, PET_XP_BASELINE_KEY } from '../pet-home/pet-progress.mjs';

const list = document.getElementById('shop-items');
const status = document.getElementById('shop-status');
const testGoldButton = document.getElementById('shop-test-gold');
testGoldButton.textContent = `+${TEST_GOLD_AMOUNT} TEST GOLD`;
let filter = 'all';
let state;
let busy = false;
let refreshVersion = 0;
function text(tag, className, value) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = value;
  return element;
}
function render() {
  document.getElementById('shop-level').textContent = `Lv. ${state?.level ?? '—'}`;
  document.getElementById('shop-gold').textContent = state?.gold ?? '—';
  testGoldButton.disabled = !state || busy;
  const cards = ITEMS.filter(item => filter === 'all' || item.category === filter).map(item => {
    const locked = state && state.level < item.level;
    const count = state?.inventory[item.id] ?? 0;
    const owned = item.category !== 'food' && count > 0;
    const affordable = state && state.gold >= item.price;
    const card = document.createElement('li');
    card.className = 'item-card';
    card.dataset.locked = String(Boolean(locked));
    const details = document.createElement('div');
    const heading = text('div', 'item-heading', '');
    heading.append(text('h2', '', item.name), text('span', 'item-level', locked ? `LOCKED · Lv. ${item.level}` : `Lv. ${item.level}`));
    details.append(heading, text('p', 'item-description', item.description));
    if (count) details.append(text('p', 'item-owned', `IN YOUR BAG: ${count}`));
    const buy = text('button', 'item-buy', '');
    buy.type = 'button';
    buy.dataset.item = item.id;
    const label = !state ? 'UNAVAILABLE' : owned ? 'OWNED' : locked ? `LEVEL ${item.level} NEEDED` : !affordable ? 'NEED GOLD' : 'BUY';
    buy.append(text('span', '', label), text('span', '', `${item.price} G`));
    buy.disabled = !state || busy || owned || locked || !affordable;
    buy.setAttribute('aria-label', `${item.name}, ${item.price} gold. ${label}.`);
    details.append(buy);
    card.append(illustration(item), details);
    return card;
  });
  list.replaceChildren(...cards);
}
async function refresh() {
  const version = ++refreshVersion;
  try {
    const next = await requestShop();
    if (version !== refreshVersion || busy) return;
    state = next;
    render();
    status.textContent = 'Find a little something. Scroll to browse.';
  } catch (error) {
    if (version !== refreshVersion || busy) return;
    // Stop purchases against a stale balance if storage is unavailable.
    state = null;
    render();
    status.textContent = 'Purchases unavailable. Reload the extension or reopen the Shop to retry.';
    console.warn('Could not load Shop balance:', error);
  }
}
list.addEventListener('click', async event => {
  const button = event.target.closest('button[data-item]');
  if (!button || button.disabled || busy) return;
  const id = button.dataset.item;
  busy = true;
  ++refreshVersion;
  render();
  status.textContent = 'Adding to your bag...';
  try {
    state = await requestShop('buy', id);
    status.textContent = `${ITEMS.find(item => item.id === id).name} added to your bag!`;
  } catch (error) {
    status.textContent = error.message;
    // Reload current affordability after another tab spends gold or changes level.
    try { state = await requestShop(); } catch { state = null; }
  } finally {
    busy = false;
    render();
    // Preserve keyboard position after rebuilding the purchased row.
    const next = list.querySelector(`button[data-item="${id}"]`);
    if (next && !next.disabled) next.focus({ preventScroll: true });
    else list.closest('.shop-shelf').focus({ preventScroll: true });
  }
});
testGoldButton.addEventListener('click', async () => {
  if (testGoldButton.disabled || busy) return;
  busy = true;
  ++refreshVersion;
  render();
  status.textContent = 'Adding test gold...';
  try {
    state = await requestShop('addTestGold');
    status.textContent = `${TEST_GOLD_AMOUNT} test gold added!`;
  } catch (error) {
    status.textContent = error.message;
    try { state = await requestShop(); } catch { state = null; }
  } finally {
    busy = false;
    render();
  }
});
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  filter = button.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(tab => tab.setAttribute('aria-pressed', String(tab === button)));
  render();
  document.querySelector('.shop-shelf').scrollTop = 0;
}));
const relevant = [KEY, SHOP_KEY, PET_BONUS_XP_KEY, PET_XP_BASELINE_KEY];
if (globalThis.chrome?.runtime?.id) {
  chrome.storage.onChanged.addListener(changes => {
    if (relevant.some(key => key in changes) && !busy) refresh();
  });
} else {
  window.addEventListener('storage', event => {
    if ((event.key === null || relevant.includes(event.key)) && !busy) refresh();
  });
}
window.addEventListener('focus', () => { if (!busy) refresh(); });
render();
refresh();
