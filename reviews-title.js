(function () {
  function applyEnglishReviewsTitle() {
    if (document.documentElement.lang === 'uk') return;
    const heading = document.querySelector('.reviews h2');
    if (heading) heading.textContent = 'What our clients say';
  }

  applyEnglishReviewsTitle();
  document.querySelector('#languageToggle')?.addEventListener('click', applyEnglishReviewsTitle);
})();
