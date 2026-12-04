/**
 * WorkIntel Free CV Checker -> Google Sheet + Drive receiver.
 *
 * Every CV submitted on the website is saved here: the resume file and the full
 * AI report go into a Drive folder, and one row per submission goes into the Sheet.
 *
 * ONE-TIME SETUP (about 10 minutes, in the Google account that should own the data)
 * 1. Create a Google Sheet (any name). Open Extensions -> Apps Script.
 * 2. Delete the sample code, paste this whole file, and save.
 * 3. In Google Drive create a folder for the resumes. Open it and copy the ID from
 *    the address bar:  drive.google.com/drive/folders/<THIS-PART-IS-THE-ID>
 * 4. In Apps Script open Project Settings (gear icon) -> Script properties -> Add:
 *      FOLDER_ID = the folder ID from step 3
 *      SECRET    = a long random password (30+ characters). Keep it private.
 * 5. Click Deploy -> New deployment -> type "Web app".
 *      Execute as: Me      Who has access: Anyone
 *    Click Deploy, approve the permissions, and copy the Web app URL.
 * 6. Give the web app URL and the SECRET to the developer. They go into the website's
 *    CV_SHEET_WEBHOOK_URL and CV_SHEET_SECRET settings.
 *
 * Keep the Sheet and the Drive folder shared only with people who should see CVs.
 * If you change this code later, use Deploy -> Manage deployments -> Edit -> New version.
 */

var SHEET_NAME = 'Submissions';
var HEADERS = [
  'Submitted at', 'Name', 'Email', 'File name', 'Overall score',
  'Job match score', 'Report type', 'Resume (Drive link)', 'Report (Drive link)', 'Submission ID'
];

function doGet() {
  return json_({ ok: true, message: 'CV receiver is running.' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var props = PropertiesService.getScriptProperties();
    var data = JSON.parse(e.postData.contents);

    if (!data.secret || data.secret !== props.getProperty('SECRET')) {
      return json_({ ok: false, error: 'unauthorised' });
    }

    var folder = DriveApp.getFolderById(props.getProperty('FOLDER_ID'));
    var id = Utilities.getUuid();
    var stamp = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd_HH-mm');
    var safeName = String(data.fileName || 'cv').replace(/[^\w.\- ]+/g, '_').slice(0, 120);

    var resumeBlob = Utilities.newBlob(
      Utilities.base64Decode(data.fileBase64),
      data.mimeType || 'application/octet-stream',
      stamp + '_' + safeName
    );
    var resume = folder.createFile(resumeBlob);
    var report = folder.createFile(stamp + '_' + safeName + '.report.json', String(data.reportJson || '{}'), 'application/json');

    lock.waitLock(15000);
    var sheet = getSheet_();
    sheet.appendRow([
      new Date(),
      clean_(data.name),
      clean_(data.email),
      clean_(data.fileName),
      data.overallScore,
      data.jdScore === null || data.jdScore === undefined ? '' : data.jdScore,
      data.engine === 'offline' ? 'Basic checker' : 'AI',
      resume.getUrl(),
      report.getUrl(),
      id
    ]);
    SpreadsheetApp.flush();

    return json_({ ok: true, id: id });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) { /* lock was never taken */ }
  }
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

/* Stops a visitor's text being treated as a formula (=, +, -, @) when it lands in a cell. */
function clean_(value) {
  var text = value === null || value === undefined ? '' : String(value).slice(0, 300);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
