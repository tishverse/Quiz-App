const KEY = 'quizverse:theme';

export function getTheme() {
  try { return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'; } catch { return 'dark'; }
}

export function setTheme(t) {
  try { localStorage.setItem(KEY, t); } catch { /* ignore */ }
  document.documentElement.dataset.theme = t;
  document.documentElement.style.colorScheme = t;
}