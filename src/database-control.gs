function submitAttendance() {
  const lock = LockService.getScriptLock();
  // Wait up to 10 seconds for other submissions to finish
  if (!lock.tryLock(10000)) {
    updateStatus_('System busy, please try submitting again.');
    return;
  }
  
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const timeZone = ss.getSpreadsheetTimeZone();


    const { formDate, formData } = getFormData(ss, timeZone);

    const dbData = getDBData(ss);
    const cleanDBData = purgeDuplicates(dbData, formDate, timeZone);

    const newDBData = [...cleanDBData, ...formData];
    
    updateDB(ss, newDBData);
  } finally {
    lock.releaseLock();
  }
}

function getFormData(ss, timeZone) {
  const formSheet = ss.getSheetByName(CONFIG.ATTENDANCE_FORM.NAME);
  if (!formSheet) throw new Error(`Missing Sheet: ${CONFIG.ATTENDANCE_FORM.NAME}`);  

  const rawDate = formSheet.getRange(CONFIG.ATTENDANCE_FORM.DATE_CELL).getValue();
  if (!(rawDate instanceof Date)) throw new Error(`Please select a valid Date before submitting!`);

  const formDate = Utilities.formatDate(rawDate, timeZone, CONFIG.DATE_FORMAT);

  const formData = formSheet
    .getRange('B9:F')
    .getValues()
    .filter(row => row[0] !== '' && row[3] !== '')
    .map(([empID, empName, empDept, status, remarks]) => [
      empID,
      empName,
      empDept,
      formDate,
      status,
      remarks,
    ]);

  if (formData.length === 0) throw new Error(`Please mark attendance before submitting!`);

  return { formDate, formData };
}

function getDBData(ss) {
  const dbSheet = ss.getSheetByName(CONFIG.ATTENDANCE_DB.NAME);
  if (!dbSheet) throw new Error(`Missing Sheet: ${CONFIG.ATTENDANCE_DB.NAME}`);

  const dbData = dbSheet
    .getDataRange()
    .getValues()
    .slice(1);
  
  return dbData;
}

function purgeDuplicates(dbData, formDate, timeZone) {
  return dbData.filter(row => {
    if (!row[3]) return false;

    const rowDate = row[3] instanceof Date
      ? Utilities.formatDate(row[3], timeZone, CONFIG.DATE_FORMAT)
      : String(row[3]).trim();

    return rowDate !== formDate;
  });
}

function updateDB(ss, newDBData) {
  const dbSheet = ss.getSheetByName(CONFIG.ATTENDANCE_DB.NAME);
  if (!dbSheet) throw new Error(`Missing Sheet: ${CONFIG.ATTENDANCE_DB.NAME}`);

  const lastRow = dbSheet.getLastRow();
  if (lastRow > 1) {
    dbSheet.getRange(2, 1, lastRow-1, 6).clearContent();
  }

  if (newDBData.length > 0) {
    dbSheet.getRange(2, 1, newDBData.length, 6).setValues(newDBData);
  }

  updateStatus_('Submitted attendance!!');
}
