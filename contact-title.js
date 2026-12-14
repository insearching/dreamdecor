(function () {
  function applyEnglishContactTitle() {
    if (document.documentElement.lang === 'uk') return;
    const heading = document.querySelector('.contact h2');
    if (heading) heading.textContent = 'Your vision. Our creativity.';
  }

  applyEnglishContactTitle();
  document.querySelector('#languageToggle')?.addEventListener('click', applyEnglishContactTitle);
})();
