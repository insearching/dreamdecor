(function () {
  function applyEnglishContactCopy() {
    if (document.documentElement.lang === 'uk') return;
    const copy = document.querySelector('.contact-copy > p:not(.eyebrow)');
    if (copy) copy.textContent = 'Tell us a little about your event and we’ll be in touch with the next thoughtful step.';
  }

  applyEnglishContactCopy();
  document.querySelector('#languageToggle')?.addEventListener('click', applyEnglishContactCopy);
})();
