(function () {
  const picker = document.querySelector('#languagePicker');
  const trigger = document.querySelector('#languageTrigger');
  const menu = document.querySelector('#languageMenu');
  const select = document.querySelector('#languageSelect');
  const current = document.querySelector('#languageCurrent');
  if (!picker || !trigger || !menu || !select || !current) return;

  const storedLanguage = localStorage.getItem('dreamdecor-language');
  if (storedLanguage && select.querySelector(`option[value="${storedLanguage}"]`)) {
    select.value = storedLanguage;
  }

  let closeTimer;
  const finishClose = () => {
    menu.hidden = true;
    menu.classList.remove('is-open', 'is-closing');
  };
  const close = (restoreFocus = false) => {
    clearTimeout(closeTimer);
    if (!menu.hidden) {
      menu.classList.remove('is-open');
      menu.classList.add('is-closing');
      closeTimer = setTimeout(finishClose, 220);
    }
    trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) trigger.focus();
  };
  const sync = () => {
    current.textContent = select.value.toUpperCase() === 'UK' ? 'UA' : select.value.toUpperCase();
    menu.querySelectorAll('[role="option"]').forEach(option => {
      const selected = option.dataset.locale === select.value;
      option.setAttribute('aria-selected', String(selected));
    });
  };
  const open = () => {
    clearTimeout(closeTimer);
    menu.hidden = false;
    menu.classList.remove('is-closing');
    trigger.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => menu.classList.add('is-open'));
    menu.querySelector(`[data-locale="${select.value}"]`)?.focus();
  };

  trigger.addEventListener('click', () => menu.hidden ? open() : close());
  menu.querySelectorAll('[data-locale]').forEach(option => option.addEventListener('click', () => {
    select.value = option.dataset.locale;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    sync();
    close(true);
  }));
  menu.addEventListener('keydown', event => {
    const options = [...menu.querySelectorAll('[role="option"]')];
    const index = options.indexOf(document.activeElement);
    if (event.key === 'Escape') { event.preventDefault(); close(true); }
    if (event.key === 'ArrowDown') { event.preventDefault(); options[(index + 1) % options.length].focus(); }
    if (event.key === 'ArrowUp') { event.preventDefault(); options[(index - 1 + options.length) % options.length].focus(); }
    if (event.key === 'Home') { event.preventDefault(); options[0].focus(); }
    if (event.key === 'End') { event.preventDefault(); options.at(-1).focus(); }
  });
  document.addEventListener('click', event => { if (!picker.contains(event.target)) close(); });
  select.addEventListener('change', sync);
  sync();
})();
