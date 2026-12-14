(function () {
  function applyEnglishWorkTitle() {
    if (document.documentElement.lang === 'uk') return;
    const heading = document.querySelector('.work h2');
    if (heading) heading.innerHTML = 'Every celebration<br><em>tells a story.</em>';
  }

  applyEnglishWorkTitle();
  document.querySelector('#languageToggle')?.addEventListener('click', applyEnglishWorkTitle);
})();
