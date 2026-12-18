/**
 * Заявки з ленду Hamsters → Google Таблиця.
 * 1. Створи таблицю, Розширення → Apps Script, встав цей код.
 * 2. Розгорнути → Нове розгортання → Веб-застосунок. Виконувати від: Я. Доступ: Усі.
 * 3. Адресу …/exec встав у CONFIG.webhook у main.js.
 */
const HEAD = ['time', 'who', 'sources', 'geo', 'volume', 'telegram', 'event_id', 'page',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'];

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (!p.telegram || !p.event_id) return out({ ok: false, error: 'bad_request' });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sh.getLastRow() === 0) sh.appendRow(HEAD);
    // дубль: такий event_id уже є
    const col = HEAD.indexOf('event_id') + 1;
    const n = sh.getLastRow() - 1;
    if (n > 0 && sh.getRange(2, col, n, 1).getValues().some(r => r[0] === p.event_id)) return out({ ok: true, dup: true });
    sh.appendRow(HEAD.map(k => k === 'time' ? new Date() : String(p[k] || '').slice(0, 300)));
    return out({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
