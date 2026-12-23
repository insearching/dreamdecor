(function () {
  const measurementId = window.DREAMDECOR_GA_MEASUREMENT_ID || '';
  const form = document.querySelector('#quoteForm');

  const dataLayer = window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { dataLayer.push(arguments); };

  if (measurementId && !document.querySelector(`script[data-dreamdecor-ga="${measurementId}"]`)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    script.dataset.dreamdecorGa = measurementId;
    document.head.append(script);
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      send_page_view: true,
    });
  }

  const track = (name, parameters = {}) => {
    if (!measurementId) return;
    window.gtag('event', name, parameters);
  };

  const getField = (field) => {
    if (!field || field.type === 'submit' || field.type === 'button') return null;
    const fieldId = field.name || field.id || field.type;
    const group = field.form?.elements[field.name];
    const representative = group && typeof group.length === 'number' ? group[0] : field;
    return {
      id: fieldId,
      type: representative?.tagName === 'SELECT' ? 'select' : (representative?.type || representative?.tagName || 'field').toLowerCase(),
      element: representative,
    };
  };

  const hasValue = (field) => {
    const group = field.form?.elements[field.name];
    if (group && typeof group.length === 'number' && group[0]?.type === 'radio') {
      return [...group].some((item) => item.checked);
    }
    if (field.type === 'checkbox') return field.checked;
    if (field.type === 'file') return field.files?.length > 0;
    return Boolean(String(field.value || '').trim());
  };

  const eventParams = (field) => ({
    form_id: 'quote_form',
    field_id: field.id,
    field_type: field.type,
  });

  const focusedFields = new Set();
  const completedFields = new Set();
  const invalidFields = new Set();
  let formStarted = false;
  let formSubmitted = false;
  let formAbandoned = false;
  let lastFieldId = '';

  const startForm = () => {
    if (formStarted) return;
    formStarted = true;
    track('form_start', { form_id: 'quote_form' });
  };

  const recordField = (element, interaction) => {
    const field = getField(element);
    if (!field || !form || element.form !== form) return;
    lastFieldId = field.id;
    if (interaction === 'focus') {
      startForm();
      if (!focusedFields.has(field.id)) {
        focusedFields.add(field.id);
        track('field_focus', eventParams(field));
      }
      return;
    }
    if (hasValue(element) && element.checkValidity()) {
      invalidFields.delete(field.id);
      if (!completedFields.has(field.id)) {
        completedFields.add(field.id);
        track('field_completed', eventParams(field));
      }
    } else if (!element.checkValidity() && !invalidFields.has(field.id)) {
      invalidFields.add(field.id);
      track('field_invalid', eventParams(field));
    }
  };

  form?.addEventListener('focusin', (event) => recordField(event.target, 'focus'));
  form?.addEventListener('input', (event) => recordField(event.target, 'change'));
  form?.addEventListener('change', (event) => recordField(event.target, 'change'));
  form?.addEventListener('focusout', (event) => recordField(event.target, 'blur'));
  form?.addEventListener('submit', (event) => {
    const invalid = [...form.elements].filter((field) => field.willValidate && !field.checkValidity());
    invalid.forEach((field) => recordField(field, 'change'));
    if (invalid.length) return;
    startForm();
    formSubmitted = true;
    track('form_submit', { form_id: 'quote_form' });
  }, true);

  const sendAbandonment = () => {
    if (!formStarted || formSubmitted || formAbandoned) return;
    formAbandoned = true;
    track('form_abandon', {
      form_id: 'quote_form',
      last_field_id: lastFieldId || 'unknown',
    });
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') sendAbandonment();
  });
  window.addEventListener('pagehide', sendAbandonment);

  const successModal = document.querySelector('#inquirySuccess');
  if (successModal) {
    new MutationObserver(() => {
      if (!successModal.hidden) track('form_success', { form_id: 'quote_form' });
    }).observe(successModal, { attributes: true, attributeFilter: ['hidden'] });
  }

  const getLinkId = (anchor) => {
    const href = anchor.getAttribute('href') || '';
    if (href.startsWith('#')) return `section:${href.slice(1) || 'top'}`;
    if (href.startsWith('mailto:')) return 'email';
    if (href.startsWith('tel:')) return 'phone';
    try {
      const url = new URL(href, window.location.href);
      return url.origin === window.location.origin
        ? `page:${url.pathname}${url.hash}`
        : `external:${url.hostname}`;
    } catch {
      return 'unknown';
    }
  };

  document.querySelectorAll('a[href]').forEach((anchor) => {
    anchor.addEventListener('click', () => {
      const section = anchor.closest('section[id]')?.id || anchor.closest('header, footer')?.tagName.toLowerCase() || 'other';
      track('link_click', {
        link_id: getLinkId(anchor),
        link_location: section,
      });
    });
  });

  window.dreamDecorAnalyticsReady = Boolean(measurementId);
  if (!measurementId) console.info('DreamDecor analytics is ready. Set DREAMDECOR_GA_MEASUREMENT_ID to enable GA4 collection.');
})();
