const destinations = [
  ['home', 'HOME', '../pet-home/pet-home.html'],
  ['focus', 'FOCUS', '../pomodoro/pomodoro.html'],
  ['todo', 'TODO', '../todo/todo.html'],
  ['shop', 'SHOP', '../shop/shop.html'],
  ['feed', 'FEED', '../feed/feed.html'],
  ['flashcards', 'FLASH CARDS', '../fun-things/flashcards/flashcards.html'],
  ['games', 'GAMES', '../fun-things/fun-things.html'],
  ['start', 'BACK', '../../../index.html'],
];

const menu = document.querySelector('.main-menu');
const page = menu.dataset.page;

// Home already supplies the menu when the Focus timer is embedded.
if (page !== 'focus' || window.self === window.top) {
  for (const [id, label, path] of destinations) {
    const link = document.createElement('a');
    link.href = new URL(path, import.meta.url);
    link.dataset.destination = id;
    if (id === page) link.setAttribute('aria-current', 'page');

    const icon = document.createElement('span');
    icon.className = 'main-menu-icon';
    icon.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.textContent = label;
    link.append(icon, text);
    menu.append(link);
  }
  menu.hidden = false;
}
