/**
 * DreamDecor inquiry receiver. Hostinger validates and stores uploads first,
 * then calls this endpoint with text fields and tokenized view links.
 * Deploy as a Web app: execute as the owner, accessible to anyone.
 */
const CONFIG = {
  sheetId: '14lY-eV5tFFVnRVigcZF1IneioQm2uHUKWASWOTlcCAw',
  sheetName: 'Inquiries',
  ownerEmail: 'dreamdecorbyuliana@gmail.com',
  honeypotField: 'website',
};

const COLUMNS = [
  'Submitted at', 'Name', 'Email', 'Phone', 'Preferred contact method',
  'Preferred language', 'Event type', 'Event date', 'Start time', 'Venue',
  'Guests', 'Tables', 'Event setting', 'Decor interests', 'Budget',
  'Inspiration links', 'Source', 'Message', 'Uploaded files',
  'Attachment count', 'Upload status',
];

function doPost(event) {
  try {
    const payload = JSON.parse(event?.postData?.contents || '{}');
    if (payload[CONFIG.honeypotField]) return json_({ ok: true });
    validateConfig_();
    const uploadedFiles = normalizeUploadedFiles_(payload.uploadedFiles || []);
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = SpreadsheetApp.openById(CONFIG.sheetId).getSheetByName(CONFIG.sheetName);
      if (!sheet) throw new Error('Missing inquiry sheet');
      const headers = ensureHeader_(sheet);
      sheet.appendRow(buildRow_(headers, payload, uploadedFiles));
      writeUploadedLinks_(sheet, headers, uploadedFiles);
      sendOwnerNotification_(payload, uploadedFiles);
    } finally {
      lock.releaseLock();
    }
    return json_({ ok: true });
  } catch (error) {
    console.error('Inquiry receiver failed: ' + (error && error.message ? error.message : 'unknown error'));
    return json_({ ok: false, error: 'Unable to save inquiry' });
  }
}

function ensureHeader_(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLUMNS);
    return COLUMNS.slice();
  }
  const width = Math.max(sheet.getLastColumn(), 1);
  const headers = sheet.getRange(1, 1, 1, width).getValues()[0].map(String).filter(Boolean);
  COLUMNS.forEach((column) => {
    if (headers.indexOf(column) === -1) {
      sheet.getRange(1, headers.length + 1).setValue(column);
      headers.push(column);
    }
  });
  return headers;
}

function normalizeUploadedFiles_(files) {
  if (!Array.isArray(files) || files.length > 3) throw new Error('Invalid attachment count');
  return files.map((file) => {
    const url = String(file.url || '');
    if (!/\/api\/view-file\.php\?token=[a-f0-9]{64}$/.test(url)) throw new Error('Invalid attachment link');
    return { url: url, name: String(file.displayName || 'Uploaded image').slice(0, 120) };
  });
}

function buildRow_(headers, payload, uploadedFiles) {
  const values = {
    'Submitted at': payload.submittedAt ? new Date(payload.submittedAt) : new Date(),
    'Name': payload.name || '', 'Email': payload.email || '', 'Phone': payload.phone || '',
    'Preferred contact method': payload.contact_method || '', 'Preferred language': payload.language || '',
    'Event type': payload.type || '', 'Event date': payload.date || '', 'Start time': payload.time || '',
    'Venue': payload.venue || '', 'Guests': payload.guests || '', 'Tables': payload.tables || '',
    'Event setting': payload.setting || '', 'Decor interests': join_(payload.decor), 'Budget': payload.budget || '',
    'Inspiration links': payload.links || '', 'Source': payload.source || '', 'Message': payload.message || '',
    'Uploaded files': uploadedFiles.map((file) => file.url).join('\n'),
    'Attachment count': uploadedFiles.length, 'Upload status': uploadedFiles.length ? 'Uploaded' : 'No files',
  };
  return headers.map((header) => values[header] === undefined ? '' : values[header]);
}

function writeUploadedLinks_(sheet, headers, uploadedFiles) {
  if (!uploadedFiles.length) return;
  const column = headers.indexOf('Uploaded files') + 1;
  if (column < 1) return;
  const text = uploadedFiles.map((file) => file.url).join('\n');
  const builder = SpreadsheetApp.newRichTextValue().setText(text);
  let offset = 0;
  uploadedFiles.forEach((file) => {
    builder.setLinkUrl(offset, offset + file.url.length, file.url);
    offset += file.url.length + 1;
  });
  sheet.getRange(sheet.getLastRow(), column).setRichTextValue(builder.build());
}

function join_(value) {
  return Array.isArray(value) ? value.join(', ') : value || '';
}

function validateConfig_() {
  if (!CONFIG.sheetId || CONFIG.sheetId.indexOf('PASTE_') === 0) throw new Error('Configure sheetId');
  if (!CONFIG.ownerEmail) throw new Error('Configure ownerEmail');
}

function authorizeEmail() {
  MailApp.getRemainingDailyQuota();
}

function sendOwnerNotification_(payload, uploadedFiles) {
  const name = payload.name || 'New inquiry';
  const attachmentText = uploadedFiles.length ? uploadedFiles.map((file) => file.name + ': ' + file.url).join('\n') : 'None';
  const body = [
    'A new inquiry was submitted through the DreamDecor website.', '',
    'Name: ' + (payload.name || ''), 'Email: ' + (payload.email || ''), 'Phone: ' + (payload.phone || ''),
    'Preferred contact method: ' + (payload.contact_method || ''), 'Preferred language: ' + (payload.language || ''),
    'Event type: ' + (payload.type || ''), 'Event date: ' + (payload.date || ''), 'Start time: ' + (payload.time || ''),
    'Venue: ' + (payload.venue || ''), 'Guests: ' + (payload.guests || ''), 'Tables: ' + (payload.tables || ''),
    'Event setting: ' + (payload.setting || ''), 'Decor interests: ' + join_(payload.decor), 'Budget: ' + (payload.budget || ''),
    'Inspiration links: ' + (payload.links || ''), 'Source: ' + (payload.source || ''), 'Message: ' + (payload.message || ''),
    'Attachment count: ' + uploadedFiles.length, 'Uploaded files:\n' + attachmentText,
  ].join('\n');
  const options = {};
  if (payload.email) options.replyTo = payload.email;
  if (payload.name) options.name = 'DreamDecor website';
  MailApp.sendEmail(CONFIG.ownerEmail, 'New DreamDecor inquiry from ' + name, body, options);
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
