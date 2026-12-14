(function () {
  const form = document.querySelector('#quoteForm');
  if (!form) return;

  // Set this to the deployed Google Apps Script web-app URL before publishing.
  const inquiryEndpoint = window.DREAMDECOR_INQUIRY_ENDPOINT || '';
  const maxUploadBytes = 8 * 1024 * 1024;

  const choices = {
    en: {
      required: 'Please complete this field.',
      email: 'Please enter a valid email address.',
      phone: 'Please enter a valid phone number.',
      select: 'Please select an option.',
      number: 'Please use digits only.',
      url: 'Please enter a valid URL.',
      sent: 'Thank you — your inquiry is ready for the owner workflow.',
      sending: 'Sending your inquiry…',
      processingTitle: 'Sending your inquiry',
      processingMessage: 'Please wait while we send your details to DreamDecor.',
      sendError: 'We could not send your inquiry. Please try again or email us directly.',
      button: 'Send inquiry',
      fields: {
        name: 'Your name', email: 'Email address', type: 'What are you planning?', message: 'A few details', photos: 'Inspiration files', phone: 'Phone number', contact_method: 'Preferred contact method', language: 'Preferred language', date: 'Event date', time: 'Event start time', venue: 'Venue name or address', guests: 'Estimated guests', tables: 'Number of tables', budget: 'Estimated decor budget', links: 'Pinterest, Instagram, or other inspiration links', source: 'How did you hear about us?'
      },
      placeholders: { phone: '708-927-1517', venue: 'Address within Chicago area', links: 'https://…' },
      types: ['Please select option', 'Weddings', 'Bridal showers', 'Wedding ceremonies', 'Church wedding decor', 'Anniversaries', 'Birthday parties', 'Baptisms & christenings', 'First communions', 'Baby showers', 'Gender reveal parties', 'Graduation parties', 'Corporate events', 'Proposals', 'Private celebrations', 'Other special occasions'],
      contact: ['Please select your contact method', 'Text message', 'Phone call', 'Email'],
      languages: ['Please select your language', 'English', 'Ukrainian', 'Other language'],
      sources: ['Please select your option', 'Instagram', 'Facebook', 'Google', 'TikTok', 'Recommendation / referral', 'Returning client', 'Other'],
      budgets: ['Please select your budget', '$500–$999', '$1,000–$1,499', '$1,500–$2,499', '$2,500–$4,999', '$5,000–$9,999', '$10,000+', 'Flexible — open to suggestions'],
      setting: 'Event setting', decor: 'Decor interests'
    },
    uk: {
      required: 'Будь ласка, заповніть це поле.',
      email: 'Вкажіть коректну електронну адресу.',
      phone: 'Вкажіть коректний номер телефону.',
      select: 'Будь ласка, виберіть варіант.',
      number: 'Використовуйте лише цифри.',
      url: 'Вкажіть коректне посилання.',
      sent: 'Дякуємо — ваша заявка готова для опрацювання власницею.',
      sending: 'Надсилаємо вашу заявку…',
      processingTitle: 'Надсилаємо вашу заявку',
      processingMessage: 'Будь ласка, зачекайте, поки ми надішлемо ваші дані DreamDecor.',
      sendError: 'Не вдалося надіслати заявку. Спробуйте ще раз або напишіть нам на email.',
      button: 'Надіслати заявку',
      fields: {
        name: 'Ваше ім’я', email: 'Електронна пошта', type: 'Що ви плануєте?', message: 'Кілька деталей', photos: 'Файли для натхнення', phone: 'Номер телефону', contact_method: 'Бажаний спосіб зв’язку', language: 'Бажана мова', date: 'Дата події', time: 'Час початку', venue: 'Місце або адреса', guests: 'Орієнтовна кількість гостей', tables: 'Кількість столів', budget: 'Орієнтовний бюджет декору', links: 'Посилання на Pinterest, Instagram або інші джерела', source: 'Як ви про нас дізналися?'
      },
      placeholders: { phone: '708-927-1517', venue: 'Адреса в межах Чикаго', links: 'https://…' },
      types: ['Будь ласка, виберіть варіант', 'Весілля', 'Передвесільна вечірка', 'Весільна церемонія', 'Оформлення церкви', 'Річниця', 'День народження', 'Хрестини', 'Перше причастя', 'Свято майбутньої мами', 'Вечірка з розкриття статі дитини', 'Випускний', 'Корпоративна подія', 'Пропозиція руки й серця', 'Приватне святкування', 'Інша особлива подія'],
      contact: ['Будь ласка, виберіть спосіб зв’язку', 'Повідомлення', 'Телефонний дзвінок', 'Електронна пошта'],
      languages: ['Будь ласка, виберіть мову', 'Англійська', 'Українська', 'Інша мова'],
      sources: ['Будь ласка, виберіть варіант', 'Instagram', 'Facebook', 'Google', 'TikTok', 'Рекомендація', 'Постійний клієнт', 'Інше'],
      budgets: ['Будь ласка, виберіть бюджет', '$500–$999', '$1,000–$1,499', '$1,500–$2,499', '$2,500–$4,999', '$5,000–$9,999', '$10,000+', 'Гнучкий бюджет — відкриті до пропозицій'],
      setting: 'Формат події', decor: 'Який декор вас цікавить'
    }
  };

  choices.es = {
    ...choices.en,
    required: 'Completa este campo.', email: 'Introduce un correo electrónico válido.', phone: 'Introduce un número de teléfono válido.', select: 'Selecciona una opción.', number: 'Usa solo dígitos.', url: 'Introduce una URL válida.', sent: 'Gracias — tu consulta está lista para ser revisada.', sending: 'Enviando tu consulta…', processingTitle: 'Enviando tu consulta', processingMessage: 'Espera mientras enviamos tus datos a DreamDecor.', sendError: 'No hemos podido enviar tu consulta. Inténtalo de nuevo o escríbenos directamente.', notConfigured: 'El envío de consultas aún no está configurado. Escríbenos directamente por correo.', tooLarge: 'Mantén todos los archivos subidos por debajo de 8 MB en total.', successEyebrow: 'Consulta recibida', successTitle: 'Tu consulta se ha enviado correctamente.', successMessage: 'Gracias. DreamDecor revisará tus datos y se pondrá en contacto contigo pronto.', button: 'Enviar consulta',
    fields: { name: 'Tu nombre', email: 'Correo electrónico', type: '¿Qué estás organizando?', message: 'Algunos detalles', photos: 'Archivos de inspiración', phone: 'Número de teléfono', contact_method: 'Forma de contacto preferida', language: 'Idioma preferido', date: 'Fecha del evento', time: 'Hora de inicio', venue: 'Nombre o dirección del lugar', guests: 'Número aproximado de invitados', tables: 'Número de mesas', budget: 'Presupuesto estimado', links: 'Enlaces de Pinterest, Instagram u otras inspiraciones', source: '¿Cómo nos conociste?' },
    placeholders: { phone: '708-927-1517', message: 'Fecha, ambiente, número de invitados…', date: 'Selecciona la fecha', time: 'Selecciona la hora', venue: 'Dirección dentro del área de Chicago', links: 'https://…' },
    types: ['Selecciona una opción', ...window.DREAMDECOR_TRANSLATIONS.es.types], contact: ['Selecciona tu forma de contacto', 'Mensaje', 'Llamada telefónica', 'Correo electrónico'], languages: ['Selecciona tu idioma', 'Español', 'Inglés', 'Ucraniano', 'Otro idioma'], sources: ['Selecciona una opción', ...window.DREAMDECOR_TRANSLATIONS.es.sources], budgets: ['Selecciona tu presupuesto', ...window.DREAMDECOR_TRANSLATIONS.es.budgets.slice(1)], setting: 'Lugar del evento', decor: 'Intereses de decoración'
  };
  choices.pl = {
    ...choices.en,
    required: 'Wypełnij to pole.', email: 'Wpisz poprawny adres e-mail.', phone: 'Wpisz poprawny numer telefonu.', select: 'Wybierz opcję.', number: 'Używaj tylko cyfr.', url: 'Wpisz poprawny adres URL.', sent: 'Dziękujemy — Twoje zapytanie jest gotowe do obsługi.', sending: 'Wysyłamy Twoje zapytanie…', processingTitle: 'Wysyłamy Twoje zapytanie', processingMessage: 'Poczekaj, aż wyślemy Twoje dane do DreamDecor.', sendError: 'Nie udało się wysłać zapytania. Spróbuj ponownie lub napisz do nas bezpośrednio.', notConfigured: 'Wysyłanie zapytań nie jest jeszcze skonfigurowane. Napisz do nas bezpośrednio.', tooLarge: 'Łączny rozmiar przesłanych plików nie może przekraczać 8 MB.', successEyebrow: 'Zapytanie otrzymane', successTitle: 'Twoje zapytanie zostało pomyślnie wysłane.', successMessage: 'Dziękujemy. DreamDecor przejrzy Twoje dane i wkrótce się z Tobą skontaktuje.', button: 'Wyślij zapytanie',
    fields: { name: 'Imię i nazwisko', email: 'Adres e-mail', type: 'Co planujesz?', message: 'Kilka szczegółów', photos: 'Pliki inspiracji', phone: 'Numer telefonu', contact_method: 'Preferowana forma kontaktu', language: 'Preferowany język', date: 'Data wydarzenia', time: 'Godzina rozpoczęcia', venue: 'Nazwa lub adres miejsca', guests: 'Przybliżona liczba gości', tables: 'Liczba stołów', budget: 'Szacowany budżet dekoracji', links: 'Linki do Pinteresta, Instagrama lub inspiracji', source: 'Jak nas znalazłaś/znalazłeś?' },
    placeholders: { phone: '708-927-1517', message: 'Data, nastrój, liczba gości…', date: 'Wybierz datę', time: 'Wybierz godzinę', venue: 'Adres w okolicach Chicago', links: 'https://…' },
    types: ['Wybierz opcję', ...window.DREAMDECOR_TRANSLATIONS.pl.types], contact: ['Wybierz formę kontaktu', 'Wiadomość', 'Telefon', 'E-mail'], languages: ['Wybierz język', 'Polski', 'Angielski', 'Ukraiński', 'Inny język'], sources: ['Wybierz opcję', ...window.DREAMDECOR_TRANSLATIONS.pl.sources], budgets: ['Wybierz budżet', ...window.DREAMDECOR_TRANSLATIONS.pl.budgets.slice(1)], setting: 'Miejsce wydarzenia', decor: 'Zakres dekoracji'
  };

  const setOptions = (name, values) => {
    const select = form.elements[name];
    if (!select) return;
    const old = select.value;
    select.innerHTML = values.map((value, index) => `<option value="${index === 0 ? '' : value.replaceAll('"', '&quot;')}"${index === 0 ? ' disabled' : ''}>${value}</option>`).join('');
    select.value = select.dataset.userSelected === 'true' && values.includes(old) ? old : '';
    select.dataset.localized = 'true';
  };

  const ensureSelect = (name, values) => {
    const input = form.elements[name];
    if (!input || input.tagName === 'SELECT') return input;
    const select = document.createElement('select');
    select.name = name;
    select.required = input.required;
    input.replaceWith(select);
    setOptions(name, values);
    return select;
  };

  const addRequiredMarker = (label) => {
    const span = label.querySelector('span, legend');
    if (span && !span.querySelector('.required-mark')) span.insertAdjacentHTML('beforeend', ' <b class="required-mark" aria-hidden="true">*</b>');
  };

  const setup = () => {
    const lang = choices[document.documentElement.lang] ? document.documentElement.lang : 'en';
    const t = choices[lang];
    Object.entries(t.fields).forEach(([name, text]) => {
      const field = form.elements[name];
      const label = field?.closest('label');
      const span = label?.querySelector('span');
      if (span) span.textContent = text;
    });
    Object.entries(t.placeholders).forEach(([name, text]) => { if (form.elements[name]) form.elements[name].placeholder = text; });
    setOptions('type', t.types);
    setOptions('contact_method', t.contact);
    setOptions('language', t.languages);
    setOptions('source', t.sources);
    setOptions('budget', t.budgets);
    const setting = form.querySelector('fieldset:nth-of-type(1) legend');
    const decor = form.querySelector('fieldset:nth-of-type(2) legend');
    if (setting) setting.textContent = t.setting;
    if (decor) decor.textContent = t.decor;
    const button = form.querySelector('button[type="submit"]');
    if (button) button.textContent = t.button;
    form.querySelectorAll('label').forEach((label) => label.classList.remove('has-required'));
    ['name', 'email', 'type', 'phone', 'contact_method', 'language', 'date', 'time', 'venue', 'guests', 'tables', 'budget', 'source'].forEach((name) => {
      const field = form.elements[name];
      if (field) { field.required = true; field.closest('label')?.classList.add('has-required'); addRequiredMarker(field.closest('label')); }
    });
    const settingInputs = form.querySelectorAll('input[name="setting"]');
    if (settingInputs[0]) settingInputs[0].required = true;
    form.querySelector('fieldset:nth-of-type(1)')?.classList.add('has-required');
    if (form.querySelector('fieldset:nth-of-type(1) legend') && !form.querySelector('fieldset:nth-of-type(1) legend .required-mark')) form.querySelector('fieldset:nth-of-type(1) legend').insertAdjacentHTML('beforeend', ' <b class="required-mark" aria-hidden="true">*</b>');
  };

  ensureSelect('contact_method', choices.en.contact);
  ensureSelect('language', choices.en.languages);
  setup();
  form.querySelectorAll('select').forEach((select) => select.addEventListener('change', () => { select.dataset.userSelected = 'true'; }));
  const phone = form.elements.phone;
  const numeric = [form.elements.guests, form.elements.tables];
  if (phone) { phone.type = 'tel'; phone.inputMode = 'tel'; if (!window.dreamDecorPhone) { phone.pattern = '^\\+?[1-9]\\d{7,14}$'; phone.addEventListener('input', () => { phone.value = phone.value.replace(/[^+\d\s().-]/g, ''); }); } }
  numeric.forEach((field) => { if (field) { field.type = 'text'; field.inputMode = 'numeric'; field.pattern = '\\d*'; field.addEventListener('input', () => { field.value = field.value.replace(/\D/g, ''); }); } });
  const dateField = form.elements.date;
  if (dateField && typeof flatpickr === 'function') {
    flatpickr(dateField, {
      altInput: true,
      altFormat: 'F j, Y',
      dateFormat: 'Y-m-d',
      disableMobile: true,
      minDate: 'today',
      locale: { firstDayOfWeek: 1 },
      onChange: () => dateField.dispatchEvent(new Event('change', { bubbles: true }))
    });
  }
  const timeField = form.elements.time;
  if (timeField && window.TimepickerUI) {
    timeField.type = 'text';
    timeField.inputMode = 'none';
    timeField.autocomplete = 'off';
    timeField.placeholder = timeField.placeholder || 'Select time';
    const timePicker = new window.TimepickerUI(timeField, {
      clock: { type: '12h' },
      ui: { theme: 'basic', animation: true, backdrop: true, clearButton: true },
      behavior: { returnFocus: true },
      callbacks: {
        onConfirm: () => timeField.dispatchEvent(new Event('change', { bubbles: true })),
        onClear: () => timeField.dispatchEvent(new Event('change', { bubbles: true }))
      }
    });
    timePicker.create();
    timeField.dataset.timepicker = 'timepicker-ui';
  }
  const venue = form.elements.venue;
  const note = document.querySelector('#formNote');
  const processingModal = document.querySelector('#inquiryProcessing');
  const processingTitle = document.querySelector('#inquiryProcessingTitle');
  const processingMessage = document.querySelector('#inquiryProcessingMessage');
  const successModal = document.querySelector('#inquirySuccess');
  const successClose = document.querySelector('#inquirySuccessClose');
  const openSuccessModal = () => {
    if (!successModal) return;
    const t = getLanguage();
    const eyebrow = successModal.querySelector('.eyebrow');
    const title = successModal.querySelector('#inquirySuccessTitle');
    const message = successModal.querySelector('p:not(.eyebrow)');
    if (eyebrow && t.successEyebrow) eyebrow.textContent = t.successEyebrow;
    if (title && t.successTitle) title.textContent = t.successTitle;
    if (message && t.successMessage) message.textContent = t.successMessage;
    const closeLabel = successModal.querySelector('#inquirySuccessClose');
    if (closeLabel && document.documentElement.lang === 'es') closeLabel.textContent = 'Cerrar';
    if (closeLabel && document.documentElement.lang === 'pl') closeLabel.textContent = 'Zamknij';
    successModal.hidden = false;
    successClose?.focus();
  };
  const closeSuccessModal = () => {
    if (!successModal) return;
    successModal.hidden = true;
    form.querySelector('button[type="submit"]')?.focus();
  };
  const openProcessingModal = (t) => {
    if (!processingModal) return;
    if (processingTitle) processingTitle.textContent = t.processingTitle;
    if (processingMessage) processingMessage.textContent = t.processingMessage;
    processingModal.hidden = false;
    form.setAttribute('aria-busy', 'true');
  };
  const closeProcessingModal = () => {
    if (!processingModal) return;
    processingModal.hidden = true;
    form.removeAttribute('aria-busy');
  };
  successClose?.addEventListener('click', closeSuccessModal);
  successModal?.addEventListener('click', (event) => { if (event.target === successModal) closeSuccessModal(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && successModal && !successModal.hidden) closeSuccessModal(); });
  form.noValidate = true;

  const getLanguage = () => choices[document.documentElement.lang] || choices.en;
  const getErrorElement = (field) => {
    const target = field.closest('fieldset') || field.closest('label') || field.parentElement;
    if (!target) return null;
    let error = target.querySelector(':scope > .field-error');
    if (!error) {
      error = document.createElement('small');
      error.className = 'field-error';
      error.hidden = true;
      target.append(error);
    }
    return error;
  };
  const getErrorMessage = (field, t) => {
    if (field.name === 'phone' && !field.validity.valid) return t.phone;
    if (field.validity.valueMissing) return field.tagName === 'SELECT' || field.name === 'setting' ? t.select : t.required;
    if (field.validity.typeMismatch) return field.type === 'email' ? t.email : t.url;
    if (field.validity.patternMismatch) return field.name === 'phone' ? t.phone : t.number;
    return '';
  };
  const validateField = (field, show = true) => {
    if (!field || !field.willValidate) return true;
    const error = getErrorElement(field);
    const message = field.validity.valid ? '' : getErrorMessage(field, getLanguage());
    if (error) {
      error.textContent = message;
      error.hidden = !message || !show;
      if (message) {
        const describedBy = field.getAttribute('aria-describedby');
        if (!describedBy || !describedBy.split(' ').includes(error.id)) {
          error.id ||= `error-${field.name || field.type}`;
          field.setAttribute('aria-describedby', `${describedBy || ''} ${error.id}`.trim());
        }
      }
    }
    field.setAttribute('aria-invalid', String(Boolean(message)));
    return !message;
  };
  const validateAll = () => {
    const fields = [...form.elements].filter((field) => field.willValidate);
    const invalid = [];
    fields.forEach((field) => { if (!validateField(field, true)) invalid.push(field); });
    return invalid;
  };

  const readFile = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name, type: file.type, size: file.size, data: String(reader.result).split(',')[1] || '' });
    reader.onerror = () => reject(reader.error || new Error('Unable to read file'));
    reader.readAsDataURL(file);
  });

  const getPayload = async () => {
    const values = {};
    [...form.elements].forEach((field) => {
      if (!field.name || field.type === 'file') return;
      if (field.type === 'checkbox') {
        if (!values[field.name]) values[field.name] = [];
        if (field.checked) values[field.name].push(field.value);
      } else if (field.type !== 'radio' || field.checked) {
        values[field.name] = field.value;
      }
    });
    const files = [...(form.elements.photos?.files || [])];
    const uploadBytes = files.reduce((total, file) => total + file.size, 0);
    if (uploadBytes > maxUploadBytes) throw new Error('uploads-too-large');
    return { submittedAt: new Date().toISOString(), ...values, files: await Promise.all(files.map(readFile)) };
  };
  [...form.elements].forEach((field) => {
    if (!field.willValidate) return;
    field.addEventListener('input', () => validateField(field, true));
    field.addEventListener('change', () => validateField(field, true));
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const invalid = validateAll();
    if (invalid.length) { form.classList.add('has-validation-error'); invalid[0].focus(); return; }
    const t = choices[document.documentElement.lang] || choices.en;
    const button = form.querySelector('button[type="submit"]');
    if (!inquiryEndpoint) {
      if (note) note.textContent = t.notConfigured || 'Inquiry delivery is not configured yet. Please email us directly.';
      return;
    }
    if (button) button.disabled = true;
    if (note) note.textContent = t.sending;
    openProcessingModal(t);
    try {
      const payload = await getPayload();
      await fetch(inquiryEndpoint, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });
      if (note) note.textContent = t.sent;
      form.reset();
      openSuccessModal();
      const budget = form.elements.budget;
      if (budget) {
        budget.value = '';
        budget.dataset.userSelected = 'false';
      }
    } catch (error) {
      closeProcessingModal();
      if (note) note.textContent = error.message === 'uploads-too-large'
        ? (t.tooLarge || 'Please keep all uploaded files under 8 MB total.')
        : t.sendError;
    } finally {
      closeProcessingModal();
      if (button) button.disabled = false;
    }
  });
  const refreshLocalizedForm = () => requestAnimationFrame(() => {
    setup();
    form.querySelectorAll('[aria-invalid="true"]').forEach((field) => validateField(field, true));
  });
  document.querySelector('#languageToggle')?.addEventListener('click', refreshLocalizedForm);
  document.querySelector('#languageSelect')?.addEventListener('change', refreshLocalizedForm);
})();
