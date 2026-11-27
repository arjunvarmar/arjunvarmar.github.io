const root = document.documentElement;
const language = document.getElementById('language');
const theme = document.getElementById('theme');
const localTranslation = document.querySelector('main [data-fr]');
function applyLanguage(fr) {
  root.lang = fr ? 'fr' : 'en';
  language.textContent = fr ? 'English' : 'Français';
  theme.setAttribute('aria-label', fr ? 'Mode sombre' : 'Dark mode');
  document.querySelectorAll('[data-fr]').forEach(el => {
    el.dataset.en ??= el.textContent;
    el.textContent = fr ? el.dataset.fr : el.dataset.en;
  });
  document.querySelectorAll('[data-alt-fr]').forEach(img => {
    img.dataset.altEn ??= img.alt;
    img.alt = fr ? img.dataset.altFr : img.dataset.altEn;
  });
}
function translatedPage(url) {
  const target = new URL('https://translate.google.com/translate');
  target.search = new URLSearchParams({sl:'auto',tl:'fr',u:new URL(url.pathname + url.search + url.hash, 'https://arjunvarmar.github.io').href});
  return target.href;
}
language.onclick = () => {
  const fr = root.lang !== 'fr';
  localStorage.setItem('portfolio-language', fr ? 'fr' : 'en');
  if (fr && !localTranslation) location.assign(translatedPage(new URL(location.href)));
  else applyLanguage(fr);
};
applyLanguage(localStorage.getItem('portfolio-language') === 'fr' && !!localTranslation);
document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || root.lang !== 'fr') return;
  const url = new URL(link.href);
  if (url.origin === location.origin && /^\/(projects|cv|publications|\d{4})(\/|$)/.test(url.pathname)) {
    event.preventDefault();
    location.assign(translatedPage(url));
  }
});
function applyTheme(value) {
  root.dataset.theme = value;
  theme.setAttribute('aria-pressed', String(value === 'dark'));
}
applyTheme(localStorage.getItem('portfolio-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
theme.onclick = () => {
  const value = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('portfolio-theme', value);
  applyTheme(value);
};
