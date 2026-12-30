const live = document.getElementById('a11y-live');
let last = '';
export function announce(text) {
  if (!text || text === last) return;
  last = text;
  live.textContent = '';
  setTimeout(() => { live.textContent = text; }, 20);
}
