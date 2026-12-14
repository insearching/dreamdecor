(function () {
  const uploadField = document.querySelector('.file-field');
  const uploadInput = document.querySelector('#photoInput');
  if (!uploadField || !uploadInput) return;

  const MAX_FILES = 3;
  const MAX_FILE_BYTES = 5 * 1024 * 1024;
  const MAX_TOTAL_BYTES = 12 * 1024 * 1024;
  const files = [];
  uploadInput.classList.add('native-file-input');
  uploadInput.multiple = true;

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'upload-trigger';
  trigger.innerHTML = '<span class="upload-icon">＋</span><span class="upload-trigger-copy"><strong data-upload-label>Choose inspiration files</strong><small data-upload-hint>Images only · up to 3 files</small></span>';
  uploadInput.before(trigger);

  const modal = document.createElement('div');
  modal.className = 'upload-modal';
  modal.hidden = true;
  modal.innerHTML = '<div class="upload-dialog" role="dialog" aria-modal="true" aria-labelledby="uploadTitle"><button class="upload-close" type="button" aria-label="Close upload dialog">×</button><p class="eyebrow" data-upload-eyebrow>Inspiration files</p><h2 id="uploadTitle" data-upload-title>Bring your ideas with you.</h2><p class="upload-dialog-copy" data-upload-copy>Drop images here, or choose them from your device.</p><label class="dropzone" for="photoInput"><span class="dropzone-icon">✦</span><strong data-upload-drop>Drop images here</strong><small data-upload-drop-hint>or tap to browse your photos</small></label><button class="button button-dark upload-choose" type="button" data-upload-choose>Choose files</button><p class="mobile-permission" data-upload-permission>Your phone may ask for permission to access your photos.</p><p class="upload-error" data-upload-error role="alert" hidden></p><div class="upload-list" aria-live="polite"></div><button class="button upload-done" type="button" data-upload-done>Done</button></div>';
  document.body.append(modal);

  const list = modal.querySelector('.upload-list');
  const error = modal.querySelector('[data-upload-error]');
  const setError = (message) => { error.textContent = message || ''; error.hidden = !message; };
  const uploadText = (key, fallback) => window.DREAMDECOR_TRANSLATIONS?.[document.documentElement.lang]?.upload?.[key] || fallback;
  const formatBytes = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  const render = () => {
    list.replaceChildren();
    if (!files.length) {
      const empty = document.createElement('small');
      empty.className = 'upload-empty';
      empty.dataset.uploadEmpty = '';
      empty.textContent = uploadText('empty', 'No files selected yet.');
      list.append(empty);
      return;
    }
    files.forEach((file, index) => {
      const item = document.createElement('span');
      item.className = 'upload-file-item';
      const filename = document.createElement('span');
      filename.className = 'upload-file-name';
      filename.textContent = file.name;
      filename.title = file.name;
      filename.setAttribute('aria-label', file.name);
      item.append(filename);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.setAttribute('aria-label', `Remove ${file.name}`);
      remove.textContent = '×';
      remove.onclick = () => { files.splice(index, 1); setError(''); sync(); };
      item.append(remove);
      list.append(item);
    });
  };
  const sync = () => {
    const transfer = new DataTransfer();
    files.forEach((file) => transfer.items.add(file));
    uploadInput.files = transfer.files;
    const note = document.querySelector('#fileNote');
    if (note) note.textContent = files.length ? `${files.length} file${files.length === 1 ? '' : 's'} selected · ${formatBytes(files.reduce((sum, file) => sum + file.size, 0))}` : '';
    render();
  };
  const addFiles = (incoming) => {
    setError('');
    for (const file of [...incoming]) {
      if (!file.type || !file.type.startsWith('image/')) { setError(uploadText('invalidFile', 'Images only. Video and other files are not supported.')); continue; }
      if (file.size > MAX_FILE_BYTES) { setError(uploadText('tooLarge', 'Each image must be 5 MB or smaller.')); continue; }
      if (files.length >= MAX_FILES) { setError(uploadText('tooManyFiles', 'You can add up to 3 images.')); break; }
      if (!files.some((existing) => existing.name === file.name && existing.size === file.size && existing.lastModified === file.lastModified)) files.push(file);
    }
    if (files.reduce((sum, file) => sum + file.size, 0) > MAX_TOTAL_BYTES) {
      files.pop();
      setError(uploadText('tooLarge', 'The total size of all images must be 12 MB or smaller.'));
    }
    sync();
  };
  const close = () => { modal.hidden = true; trigger.focus(); };
  const open = () => { modal.hidden = false; render(); setTimeout(() => modal.querySelector('.upload-choose').focus(), 0); };
  const applyTranslation = () => {
    const upload = window.DREAMDECOR_TRANSLATIONS?.[document.documentElement.lang]?.upload || window.DREAMDECOR_TRANSLATIONS?.en?.upload;
    if (!upload) return;
    const map = { label: 'trigger', hint: 'hint', eyebrow: 'eyebrow', title: 'title', copy: 'copy', drop: 'drop', dropHint: 'dropHint', choose: 'choose', permission: 'permission', done: 'done', empty: 'empty' };
    Object.entries(map).forEach(([element, key]) => { const node = modal.querySelector(`[data-upload-${element}]`); if (node && upload[key]) node.textContent = upload[key]; });
  };
  trigger.onclick = open;
  modal.querySelector('.upload-close').onclick = close;
  modal.querySelector('.upload-done').onclick = close;
  modal.querySelector('.upload-choose').onclick = () => uploadInput.click();
  uploadInput.addEventListener('change', () => addFiles(uploadInput.files));
  uploadField.closest('form')?.addEventListener('reset', () => { files.length = 0; uploadInput.value = ''; setError(''); sync(); });
  const dropzone = modal.querySelector('.dropzone');
  dropzone.addEventListener('dragover', (event) => { event.preventDefault(); dropzone.classList.add('is-dragging'); });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragging'));
  dropzone.addEventListener('drop', (event) => { event.preventDefault(); dropzone.classList.remove('is-dragging'); addFiles(event.dataTransfer.files); });
  modal.addEventListener('click', (event) => { if (event.target === modal) close(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !modal.hidden) close(); });
  new MutationObserver(applyTranslation).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  applyTranslation();
  setTimeout(applyTranslation, 0);
})();
