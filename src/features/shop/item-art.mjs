// Small, code-drawn pixel illustrations share the room's palette and dark outlines.
const drawings = {
  apple: `
    <path fill="#cf8064" d="M5 7h14v3h2v9h-3v3H6v-3H3v-9h2z"/>
    <path stroke="none" fill="#aa5c50" d="M18 11h2v7h-3v3H7v-2h8v-3h3z"/>
    <path stroke="none" fill="#f4c39a" d="M6 9h5v2H8v4H5v-4h1z"/>
    <path fill="#627c4f" d="M11 3h2v5h-2zM13 2h5v3h-5z"/>`,
  tee: `
    <path fill="#a8bbcd" d="M7 4h3v3h4V4h3l6 5-4 5-2-2v10H7V12l-2 2-4-5z"/>
    <path stroke="none" fill="#778fa9" d="M18 9h3l-2 3-3-2v11H8v-2h5v-7h3V8h2z"/>
    <path stroke="none" fill="#dce8e8" d="M7 5h2v3h4v2H8V8H6V6h1z"/>`,
  cap: `
    <path fill="#88a86c" d="M5 7h3V4h9v3h3v10H4V7z"/>
    <path stroke="none" fill="#668759" d="M16 5v3h3v6h-4v-3h1z"/>
    <path stroke="none" fill="#bacc96" d="M9 5h5v2h-4v2H6V8h3z"/>
    <path fill="#d7e6c7" d="M4 15h18v4H2v-3h2z"/>
    <path stroke="none" fill="#a6bd8a" d="M4 17h17v1H4z"/>`,
  cookie: `
    <path fill="#cf9d7c" d="M7 3h10v3h4v14h-4v3H7v-3H3V6h4z"/>
    <path stroke="none" fill="#ad7859" d="M18 8h2v11h-4v3H8v-2h6v-3h4z"/>
    <path stroke="none" fill="#eac299" d="M8 4h6v2H8v2H5V7h3z"/>
    <path fill="#87664f" d="M7 8h3v3H7zM13 12h3v3h-3zM7 17h3v3H7zM16 6h3v3h-3z"/>`,
  overalls: `
    <path fill="#a8bbcd" d="M5 3h4v7h6V3h4v20h-6v-7h-2v7H5z"/>
    <path stroke="none" fill="#778fa9" d="M16 4h2v18h-4v-2h2v-6h-2v-2h2zM6 20h4v2H6z"/>
    <path stroke="none" fill="#dce8e8" d="M6 4h2v5H6zM6 13h2v5H6z"/>
    <path fill="#f0d69f" d="M7 10h2v2H7zM15 10h2v2h-2z"/>
    <path fill="#bdd7d5" d="M10 12h4v3h-4z"/>`,
  beanie: `
    <path fill="#cf9d7c" d="M5 9h3V5h8v4h3v12H5z"/>
    <path stroke="none" fill="#ad7859" d="M14 6h1v4h3v6h-4z"/>
    <path stroke="none" fill="#eac299" d="M9 6h4v2h-2v2H8V9h1zM6 11h2v4H6z"/>
    <path fill="#f0d69f" d="M10 1h4v4h-4zM3 16h18v6H3z"/>
    <path stroke="none" fill="#d1ae6f" d="M4 20h16v1H4zM8 18h1v2H8zM12 18h1v2h-1zM16 18h1v2h-1z"/>`,
  cake: `
    <path fill="#cf8064" d="M4 9h16v12H4z"/>
    <path stroke="none" fill="#aa5c50" d="M17 12h2v8H5v-1h12z"/>
    <path fill="#f9f5e7" d="M3 8h18v5H3zM4 16h16v3H4z"/>
    <path stroke="none" fill="#e5c6aa" d="M4 11h16v1H4zM5 17h14v1H5z"/>
    <path fill="#cf8064" d="M10 3h5v5h-5z"/>
    <path stroke="none" fill="#f4c39a" d="M11 4h2v2h-2z"/>
    <path fill="#627c4f" d="M12 1h2v3h-2z"/>`,
  sweater: `
    <path fill="#bdd7d5" d="M7 4h3v3h4V4h3l6 5-3 6-3-2v9H7v-9l-3 2-3-6z"/>
    <path stroke="none" fill="#8bb3b4" d="M18 8h2l2 1-2 4-4-3v11H8v-2h5v-7h3V8z"/>
    <path stroke="none" fill="#e3eee5" d="M7 5h2v3h3v2H8V8H5V7h2z"/>
    <path fill="#f9f5e7" d="M7 14h10v3H7z"/>
    <path stroke="none" fill="#d4dbc6" d="M8 15h8v1H8z"/>`,
  wizard: `
    <path fill="#a8bbcd" d="M11 2h3v4h3v6h3v8H5v-6h3V7h3z"/>
    <path stroke="none" fill="#778fa9" d="M13 5h1v2h2v6h3v6h-5v-3h2v-3h-3z"/>
    <path stroke="none" fill="#dce8e8" d="M11 7h2v3h-2v4H9V8h2z"/>
    <path fill="#d0a8f8" d="M2 20h20v3H2z"/>
    <path stroke="none" fill="#ad86cc" d="M3 21h18v1H3z"/>
    <path fill="#f0d69f" d="M12 10h3v3h-3zM7 17h3v3H7z"/>`,
  crown: `
    <path fill="#e8c469" d="M3 5h3v4h3V3h6v6h3V5h3v16H3z"/>
    <path stroke="none" fill="#c99543" d="M13 4h1v6h4v-2h2v11H4v-2h13v-4h-4z"/>
    <path stroke="none" fill="#fff0a4" d="M4 6h1v4h5V4h2v7H7v2H4z"/>
    <path fill="#cf8064" d="M10 14h4v4h-4z"/>
    <path stroke="none" fill="#f4c39a" d="M11 15h2v1h-2z"/>
    <path fill="#fff0a4" d="M4 19h16v2H4z"/>`,
};
export function illustration(item) {
  const wrapper = document.createElement('span');
  wrapper.className = 'item-art';
  wrapper.setAttribute('aria-hidden', 'true');
  // All SVG markup comes from the fixed catalog above, never saved/user data.
  wrapper.innerHTML = `<svg viewBox="0 0 24 26" xmlns="http://www.w3.org/2000/svg"><g stroke="#454b3f" stroke-width="1" stroke-linejoin="miter">${drawings[item.icon]}</g></svg>`;
  return wrapper;
}
