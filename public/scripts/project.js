(() => {
  const form = document.querySelector('#project-brief');
  const service = form?.querySelector('select[name=service]');
  const notesPrompt = form?.querySelector('#creative-notes-prompt');
  const status = form?.querySelector('[data-form-status]');
  const submit = form?.querySelector('button[type=submit]');

  if (!(form instanceof HTMLFormElement) || !(service instanceof HTMLSelectElement) ||
      !(status instanceof HTMLElement) || !(submit instanceof HTMLButtonElement)) return;

  const requested = new URLSearchParams(location.search).get('service');
  if (requested && Array.from(service.options).some(option => option.value === requested)) {
    service.value = requested;
  }

  const updateNotesPrompt = () => {
    if (notesPrompt) notesPrompt.textContent = service.selectedOptions[0]?.dataset.creativePrompt ?? '';
  };
  updateNotesPrompt();
  service.addEventListener('change', updateNotesPrompt);

  const isPreview = form.hasAttribute('data-preview') || location.protocol === 'file:' ||
    ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  if (isPreview) {
    submit.disabled = true;
    const available = form.querySelector('[data-inquiries-available]');
    const unavailable = form.querySelector('[data-inquiries-unavailable]');
    if (available instanceof HTMLElement) available.hidden = true;
    if (unavailable instanceof HTMLElement) unavailable.hidden = false;
  }

  /** @param {string} message */
  function showStatus(message) {
    if (!(status instanceof HTMLElement)) return;
    status.hidden = false;
    status.textContent = message;
    status.focus();
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (isPreview || submit.disabled) return;

    submit.disabled = true;
    status.hidden = true;

    try {
      const body = new URLSearchParams();
      for (const [name, value] of new FormData(form)) {
        if (typeof value === 'string') body.append(name, value);
      }

      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
        credentials: 'same-origin',
      });

      if (!response.ok) throw new Error('Submission failed');
      const text = await response.text();
      if (text.includes('name="studio-page"')) throw new Error('Static fallback response');

      form.reset();
      updateNotesPrompt();
      showStatus('Project request received. We’ll review your brief and reply by email.');
    } catch {
      showStatus('We couldn’t confirm receipt. Your brief is still here. Check your connection and try again.');
    } finally {
      submit.disabled = false;
    }
  });
})();
