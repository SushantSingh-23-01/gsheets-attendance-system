function markAllPresent() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const dailyAttendanceSheet = ss.getSheetByName(CONFIG.ATTENDANCE_FORM.NAME);

  if (!dailyAttendanceSheet) throw new Error(`Missing Sheet: ${CONFIG.ATTENDANCE_FORM.NAME}`);

  const numRows = CONFIG.ATTENDANCE_FORM.DATA.END_ROW - CONFIG.ATTENDANCE_FORM.DATA.START_ROW + 1
  const values = Array.from({ length: numRows }, () => ["P"]);

  dailyAttendanceSheet.getRange(
    CONFIG.ATTENDANCE_FORM.DATA.START_ROW, 
    CONFIG.ATTENDANCE_FORM.DATA.ATTENDANCE_COL,
    numRows,
    1
  ).setValues(values);

  updateStatus_('Marked all present');
}

function resetAttendanceToBlank() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const dailyAttendanceSheet = ss.getSheetByName(CONFIG.ATTENDANCE_FORM.NAME);
  
  if (!dailyAttendanceSheet) throw new Error(`Missing Sheet: ${CONFIG.ATTENDANCE_FORM.NAME}`);
  const numRows = CONFIG.ATTENDANCE_FORM.DATA.END_ROW - CONFIG.ATTENDANCE_FORM.DATA.START_ROW + 1
  const values = Array.from({ length: numRows }, () => ["", ""]);

  dailyAttendanceSheet.getRange(
    CONFIG.ATTENDANCE_FORM.DATA.START_ROW, 
    CONFIG.ATTENDANCE_FORM.DATA.ATTENDANCE_COL,
    numRows,
    2
  ).setValues(values);

  updateStatus_('Reset attendance to blank');
}

function updateStatus_(message) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const dailyAttendanceSheet = ss.getSheetByName(CONFIG.ATTENDANCE_FORM.NAME);
  
  if (!dailyAttendanceSheet) throw new Error(`Missing Sheet: ${CONFIG.ATTENDANCE_FORM.NAME}`);
  const now = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone(),
    'MM/dd/yyyy hh:mm a'
  );
  dailyAttendanceSheet.getRange(CONFIG.ATTENDANCE_FORM.STATUS_CELL).setValue(`Status: ${message} (${now})`);
}
