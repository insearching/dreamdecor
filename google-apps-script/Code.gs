/**
 * DreamDecor inquiry receiver.
 *
 * Deploy as a Web app:
 *   Execute as: Me
 *   Who has access: Anyone
 * Keep the Sheet and upload folder private. The web-app URL is the only value
 * that belongs in the public site, and it does not grant access to either file.
 */
const CONFIG = {
  sheetId: '14lY-eV5tFFVnRVigcZF1IneioQm2uHUKWASWOTlcCAw',
  sheetName: 'Inquiries',
  ownerEmail: 'dreamdecorbyuliana@gmail.com',
  // Required only when a visitor attaches files.
  uploadFolderId: '',
  honeypotField: 'website',
};

const COLUMNS = [
  'Submitted at', 'Name', 'Email', 'Phone', 'Preferred contact method',
  'Preferred language', 'Event type', 'Event date', 'Start time', 'Venue',
  'Guests', 'Tables', 'Event setting', 'Decor interests', 'Budget',
  'Inspiration links', 'Source', 'Message', 'Uploaded files',
];

function doPost(event) {
  try {
    const payload = JSON.parse(event.postData.contents || '{}');
    if (payload[CONFIG.honeypotField]) return json_({ ok: true });
    validateConfig_();

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = SpreadsheetApp.openById(CONFIG.sheetId).getSheetByName(CONFIG.sheetName);
      if (!sheet) throw new Error('Missing inquiry sheet');
      ensureHeader_(sheet);
      const uploadedFiles = saveFiles_(payload.files || []);
      sheet.appendRow([
        new Date(payload.submittedAt || Date.now()), payload.name || '', payload.email || '',
        payload.phone || '', payload.contact_method || '', payload.language || '', payload.type || '',
        payload.date || '', payload.time || '', payload.venue || '', payload.guests || '',
        payload.tables || '', payload.setting || '', join_(payload.decor), payload.budget || '',
        payload.links || '', payload.source || '', payload.message || '', uploadedFiles.join('\n'),
      ]);
      sendOwnerNotification_(payload, uploadedFiles);
    } finally {
      lock.releaseLock();
    }
    return json_({ ok: true });
  } catch (error) {
    console.error(error);
    return json_({ ok: false, error: 'Unable to save inquiry' });
  }
}

function ensureHeader_(sheet) {
  if (sheet.getLastRow() === 0) sheet.appendRow(COLUMNS);
}

function saveFiles_(files) {
  if (!files.length) return [];
  if (!CONFIG.uploadFolderId) throw new Error('Configure uploadFolderId before accepting files');
  const folder = DriveApp.getFolderById(CONFIG.uploadFolderId);
  return files.map((file) => {
    const bytes = Utilities.base64Decode(file.data || '');
    const blob = Utilities.newBlob(bytes, file.type || 'application/octet-stream', file.name || 'inquiry-upload');
    return folder.createFile(blob).getUrl();
  });
}

function join_(value) {
  return Array.isArray(value) ? value.join(', ') : value || '';
}

function validateConfig_() {
  if (CONFIG.sheetId.indexOf('PASTE_') === 0) {
    throw new Error('Configure sheetId');
  }
  if (!CONFIG.ownerEmail) throw new Error('Configure ownerEmail');
}

// Run this once from the Apps Script editor to grant the email permission.
function authorizeEmail() {
  MailApp.getRemainingDailyQuota();
}

function sendOwnerNotification_(payload, uploadedFiles) {
  const name = payload.name || 'New inquiry';
  const subject = 'New DreamDecor inquiry from ' + name;
  const body = [
    'A new inquiry was submitted through the DreamDecor website.',
    '',
    'Name: ' + (payload.name || ''),
    'Email: ' + (payload.email || ''),
    'Phone: ' + (payload.phone || ''),
    'Preferred contact method: ' + (payload.contact_method || ''),
    'Preferred language: ' + (payload.language || ''),
    'Event type: ' + (payload.type || ''),
    'Event date: ' + (payload.date || ''),
    'Start time: ' + (payload.time || ''),
    'Venue: ' + (payload.venue || ''),
    'Guests: ' + (payload.guests || ''),
    'Tables: ' + (payload.tables || ''),
    'Event setting: ' + (payload.setting || ''),
    'Decor interests: ' + join_(payload.decor),
    'Budget: ' + (payload.budget || ''),
    'Inspiration links: ' + (payload.links || ''),
    'Source: ' + (payload.source || ''),
    'Message: ' + (payload.message || ''),
    'Uploaded files: ' + (uploadedFiles.length ? uploadedFiles.join(', ') : 'None'),
  ].join('\n');

  const options = {};
  if (payload.email) options.replyTo = payload.email;
  if (payload.name) options.name = 'DreamDecor website';
  MailApp.sendEmail(CONFIG.ownerEmail, subject, body, options);
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
