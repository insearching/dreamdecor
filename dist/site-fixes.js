function applyRequestedHeroCopy() {
  const isUkrainian = document.documentElement.lang === 'uk';
  const title = document.querySelector('.hero h1');
  const text = document.querySelector('.hero-text');
  const button = document.querySelector('.hero .button');
  const navButton = document.querySelector('.nav-cta');
  if (title) title.textContent = isUkrainian ? 'Dream Decor by Uliana' : 'Dream Decor by Uliana';
  if (text) text.textContent = isUkrainian ? 'Красивий декор для моментів, про які ви мрієте.' : 'Beautiful decor for the moments you dream of.';
  if (button) button.textContent = isUkrainian ? 'Запросити пропозицію' : 'Request a quote';
  if (navButton) navButton.textContent = isUkrainian ? 'Запросити пропозицію' : 'Request a quote';
}

applyRequestedHeroCopy();
document.querySelector('#languageToggle')?.addEventListener('click', () => requestAnimationFrame(applyRequestedHeroCopy));
