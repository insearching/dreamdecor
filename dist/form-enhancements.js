(function () {
  const form = document.querySelector('#quoteForm');
  if (!form) return;

  const choices = {
    en: {
      required: 'Please complete this field.',
      email: 'Please enter a valid email address.',
      phone: 'Please enter a valid phone number with country code.',
      select: 'Please select an option.',
      number: 'Please use digits only.',
      url: 'Please enter a valid URL.',
      sent: 'Thank you — your inquiry is ready for the owner workflow.',
      button: 'Send inquiry',
      fields: {
        name: 'Your name', email: 'Email address', type: 'What are you planning?', message: 'A few details', photos: 'Inspiration files', phone: 'Phone number', contact_method: 'Preferred contact method', language: 'Preferred language', date: 'Event date', time: 'Event start time', venue: 'Venue name or address', guests: 'Estimated guests', tables: 'Number of tables', budget: 'Estimated decor budget', links: 'Pinterest, Instagram, or other inspiration links', source: 'How did you hear about us?'
      },
      placeholders: { phone: '+1 708 927 1517', venue: 'Enter N/A if undecided', guests: 'Optional', tables: 'Optional', links: 'https://…' },
      types: ['Please select option', 'Weddings', 'Bridal showers', 'Wedding ceremonies', 'Church wedding decor', 'Anniversaries', 'Birthday parties', 'Baptisms & christenings', 'First communions', 'Baby showers', 'Gender reveal parties', 'Graduation parties', 'Corporate events', 'Proposals', 'Private celebrations', 'Other special occasions'],
      contact: ['Please select your contact method', 'Text message', 'Phone call', 'Email'],
      languages: ['Please select your language', 'English', 'Ukrainian', 'Other language'],
      sources: ['Please select your option', 'Instagram', 'Facebook', 'Google', 'TikTok', 'Recommendation / referral', 'Returning client', 'Other'],
      budgets: ['Not sure yet', '$500–$999', '$1,000–$1,499', '$1,500–$2,499', '$2,500–$4,999', '$5,000–$9,999', '$10,000+', 'Flexible — open to suggestions'],
      setting: 'Event setting', decor: 'Decor interests'
    },
    uk: {
      required: 'Будь ласка, заповніть це поле.',
      email: 'Вкажіть коректну електронну адресу.',
      phone: 'Вкажіть коректний номер телефону з кодом країни.',
      select: 'Будь ласка, виберіть варіант.',
      number: 'Використовуйте лише цифри.',
      url: 'Вкажіть коректне посилання.',
      sent: 'Дякуємо — ваша заявка готова для опрацювання власницею.',
      button: 'Надіслати заявку',
      fields: {
        name: 'Ваше ім’я', email: 'Електронна пошта', type: 'Що ви плануєте?', message: 'Кілька деталей', photos: 'Файли для натхнення', phone: 'Номер телефону', contact_method: 'Бажаний спосіб зв’язку', language: 'Бажана мова', date: 'Дата події', time: 'Час початку', venue: 'Місце або адреса', guests: 'Орієнтовна кількість гостей', tables: 'Кількість столів', budget: 'Орієнтовний бюджет декору', links: 'Посилання на Pinterest, Instagram або інші джерела', source: 'Як ви про нас дізналися?'
      },
      placeholders: { phone: '+1 708 927 1517', venue: 'Вкажіть N/A, якщо ще не вирішено', guests: 'Необов’язково', tables: 'Необов’язково', links: 'https://…' },
      types: ['Будь ласка, виберіть варіант', 'Весілля', 'Передвесільна вечірка', 'Весільна церемонія', 'Оформлення церкви', 'Річниця', 'День народження', 'Хрестини', 'Перше причастя', 'Свято майбутньої мами', 'Вечірка з розкриття статі дитини', 'Випускний', 'Корпоративна подія', 'Пропозиція руки й серця', 'Приватне святкування', 'Інша особлива подія'],
      contact: ['Будь ласка, виберіть спосіб зв’язку', 'Повідомлення', 'Телефонний дзвінок', 'Електронна пошта'],
      languages: ['Будь ласка, виберіть мову', 'Англійська', 'Українська', 'Інша мова'],
      sources: ['Будь ласка, виберіть варіант', 'Instagram', 'Facebook', 'Google', 'TikTok', 'Рекомендація', 'Постійний клієнт', 'Інше'],
      budgets: ['Ще не вирішено', '$500–$999', '$1,000–$1,499', '$1,500–$2,499', '$2,500–$4,999', '$5,000–$9,999', '$10,000+', 'Гнучкий бюджет — відкриті до пропозицій'],
      setting: 'Формат події', decor: 'Який декор вас цікавить'
    }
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
    const lang = document.documentElement.lang === 'uk' ? 'uk' : 'en';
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
    ['name', 'email', 'type', 'phone', 'contact_method', 'language', 'date', 'time', 'source'].forEach((name) => {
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
  if (phone) { phone.type = 'tel'; phone.inputMode = 'tel'; phone.pattern = '^\\+?[1-9]\\d{7,14}$'; phone.addEventListener('input', () => { phone.value = phone.value.replace(/[^+\d\s().-]/g, ''); }); }
  numeric.forEach((field) => { if (field) { field.type = 'text'; field.inputMode = 'numeric'; field.pattern = '\\d*'; field.addEventListener('input', () => { field.value = field.value.replace(/\\D/g, ''); }); } });
  ['date', 'time'].forEach((name) => { const field = form.elements[name]; if (field) { field.readOnly = true; field.addEventListener('click', () => field.showPicker?.()); field.addEventListener('keydown', (event) => { if (event.key !== 'Tab') { event.preventDefault(); field.showPicker?.(); } }); } });
  const venue = form.elements.venue;
  if (venue) { venue.setAttribute('list', 'addressSuggestions'); const list = document.createElement('datalist'); list.id = 'addressSuggestions'; ['Chicago, IL', 'Chicago, IL 60618', 'Lincoln Park, Chicago, IL', 'West Loop, Chicago, IL'].forEach((item) => list.insertAdjacentHTML('beforeend', `<option value="${item}">`)); venue.after(list); }
  const note = document.querySelector('#formNote');
  form.noValidate = true;

  const getLanguage = () => choices[document.documentElement.lang === 'uk' ? 'uk' : 'en'];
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
  [...form.elements].forEach((field) => {
    if (!field.willValidate) return;
    field.addEventListener('input', () => validateField(field, true));
    field.addEventListener('change', () => validateField(field, true));
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const invalid = validateAll();
    if (invalid.length) { form.classList.add('has-validation-error'); invalid[0].focus(); return; }
    if (note) note.textContent = choices[document.documentElement.lang === 'uk' ? 'uk' : 'en'].sent;
    form.reset();
  });
  document.querySelector('#languageToggle')?.addEventListener('click', () => requestAnimationFrame(() => {
    setup();
    form.querySelectorAll('[aria-invalid="true"]').forEach((field) => validateField(field, true));
  }));
})();
