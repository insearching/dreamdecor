(function () {
  const form = document.querySelector('#quoteForm');
  const input = form?.elements.phone;
  if (!form || !input || !window.intlTelInput) return;

  const iti = window.intlTelInput(input, {
    initialCountry: 'us',
    nationalMode: true,
    separateDialCode: true,
    strictMode: true,
    loadUtils: () => import('https://cdn.jsdelivr.net/npm/intl-tel-input@25.12.3/build/js/utils.js')
  });

  input.autocomplete = 'tel';
  input.inputMode = 'tel';
  input.removeAttribute('pattern');

  const syncValidity = () => {
    if (!input.value.trim() || iti.isValidNumber()) {
      input.setCustomValidity('');
    } else {
      input.setCustomValidity('Please enter a valid phone number.');
    }
  };

  input.addEventListener('input', syncValidity);
  input.addEventListener('blur', syncValidity);
  input.addEventListener('countrychange', syncValidity);

  form.addEventListener('submit', () => {
    syncValidity();
    if (input.value.trim() && iti.isValidNumber()) input.value = iti.getNumber();
  });

  form.addEventListener('reset', () => {
    window.setTimeout(() => {
      iti.setNumber('');
      input.setCustomValidity('');
    }, 0);
  });

  window.dreamDecorPhone = iti;
})();
