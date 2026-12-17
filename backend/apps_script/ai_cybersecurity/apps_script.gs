/**
 * Saves registrations from the cyber safety landing page to a Google Sheet.
 *
 * Setup:
 * 1. Create a Google Sheet, then open Extensions > Apps Script and paste this file.
 * 2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 * 3. Copy the link ending in /exec into formEndpoint in assets/js/config.js.
 *
 * After editing this code later: Deploy > Manage deployments > Edit > New version.
 */
var SHEET = 'Registrations';
var COLS = ['registered_at', 'name', 'phone', 'email', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'page_url'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var r = JSON.parse(e.postData.contents);
    if (r.company) return reply({ ok: true }); // hidden field filled in: a bot
    var name = String(r.name || '').trim(), phone = String(r.phone || ''), email = String(r.email || '').trim();
    if (!name || !/^\+[1-9]\d{7,14}$/.test(phone)) return reply({ ok: false });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return reply({ ok: false });

    var book = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = book.getSheetByName(SHEET) || book.insertSheet(SHEET);
    if (!sheet.getLastRow()) { sheet.appendRow(COLS); sheet.setFrozenRows(1); }

    // One row per phone number
    var rows = sheet.getLastRow() - 1;
    if (rows > 0) {
      var phones = sheet.getRange(2, 3, rows, 1).getDisplayValues();
      for (var i = 0; i < phones.length; i++) if (phones[i][0] === phone) return reply({ ok: true });
    }

    r.registered_at = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss');
    sheet.appendRow(COLS.map(function (k) {
      var v = String(r[k] == null ? '' : r[k]).slice(0, 300);
      return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; // keep text as text, never a formula
    }));
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
