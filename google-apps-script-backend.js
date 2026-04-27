// ============================================
// PREFECT ATTENDANCE SYSTEM - GOOGLE APPS SCRIPT BACKEND
// ============================================
//
// INSTRUCTIONS:
// 1. Go to https://sheets.new and create a new spreadsheet
// 2. Rename Sheet1 to "Attendance"
// 3. Add these headers in Row 1:
//    A1: Name | B1: IC_Last4 | C1: Date | D1: Time | E1: Status
// 4. Add registered prefects starting from Row 2 (leave Date, Time, Status empty):
//    A2: John Tan       B2: 1234
//    A3: Sarah Lee      B3: 5678
//    A4: Ahmad Hassan   B4: 9012
//    A5: Michelle Wong  B5: 3456
// 5. Click Extensions > Apps Script
// 6. Delete any existing code and paste ALL of this code
// 7. Click Save (name it "Prefect Attendance API")
// 8. Click Deploy > New deployment
// 9. Click the gear icon and select "Web app"
// 10. Set:
//     Description: "Prefect Attendance System"
//     Execute as: Me
//     Who has access: Anyone
// 11. Click Deploy and copy the Web App URL
// 12. Paste that URL into your frontend's src/config.ts file
//
// ============================================

const PASSKEY = "prefect2024"; // Change this to your desired passkey
const SHEET_NAME = "Attendance";

// CORS headers for cross-origin requests
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json'
};

// ============================================
// MAIN HANDLER
// ============================================

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;

    if (action === 'authenticate') {
      return authenticate(data.passkey);
    } else if (action === 'clockIn') {
      return clockIn(data.name, data.ic);
    }

    return jsonResponse({ success: false, error: 'Invalid action' });
  } catch (error) {
    return jsonResponse({ success: false, error: error.toString() });
  }
}

function doGet(e) {
  try {
    const action = e.parameter.action;

    if (action === 'analytics') {
      return getAnalytics();
    }

    return jsonResponse({ success: false, error: 'Invalid action' });
  } catch (error) {
    return jsonResponse({ success: false, error: error.toString() });
  }
}

function doOptions() {
  return ContentService
    .createTextOutput('')
    .setMimeType(ContentService.MimeType.JSON)
    .setHeaders(CORS_HEADERS);
}

// ============================================
// AUTHENTICATION
// ============================================
function authenticate(passkey) {
  if (passkey === PASSKEY) {
    return jsonResponse({
      success: true,
      message: 'Authentication successful'
    });
  }
  return jsonResponse({
    success: false,
    error: 'Invalid passkey'
  });
}

// ============================================
// CLOCK-IN LOGIC
// ============================================
function clockIn(name, ic) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const data = sheet.getDataRange().getValues();

  // Verify prefect exists
  let prefectExists = false;
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === name && data[i][1].toString() === ic) {
      prefectExists = true;
      break;
    }
  }

  if (!prefectExists) {
    return jsonResponse({
      success: false,
      error: 'Prefect not found. Please check your name and IC.'
    });
  }

  // Get current date and time
  const now = new Date();
  const date = Utilities.formatDate(now, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  const time = Utilities.formatDate(now, Session.getScriptTimeZone(), 'HH:mm:ss');
  const timeOnly = Utilities.formatDate(now, Session.getScriptTimeZone(), 'HH:mm');

  // Check if already clocked in today
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === name && data[i][1].toString() === ic && data[i][2] === date) {
      return jsonResponse({
        success: false,
        error: 'You have already clocked in today at ' + data[i][3]
      });
    }
  }

  // Determine status
  const hour = now.getHours();
  const minute = now.getMinutes();
  const totalMinutes = hour * 60 + minute;
  const cutoffNormal = 7 * 60 + 15; // 07:15
  const cutoffSerious = 7 * 60 + 30; // 07:30

  let status = 'On Time';
  if (totalMinutes > cutoffSerious) {
    status = 'Late-Serious';
  } else if (totalMinutes > cutoffNormal) {
    status = 'Late';
  }

  // Append new record
  sheet.appendRow([name, ic, date, time, status]);

  // Check if problem prefect
  const isProblem = checkProblemStatus(name, ic, sheet);

  return jsonResponse({
    success: true,
    time: timeOnly,
    status: status,
    problem: isProblem,
    message: 'Attendance recorded successfully!'
  });
}

// ============================================
// ANALYTICS
// ============================================
function getAnalytics() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const data = sheet.getDataRange().getValues();

  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');

  let totalToday = 0;
  let onTime = 0;
  let late = 0;
  let lateSerious = 0;
  let lateList = [];

  // Count today's attendance
  for (let i = 1; i < data.length; i++) {
    if (data[i][2] === today) {
      totalToday++;
      const name = data[i][0];
      const status = data[i][4];
      const time = data[i][3];

      if (status === 'On Time') {
        onTime++;
      } else if (status === 'Late') {
        late++;
        lateList.push({ name: name, time: time, status: status });
      } else if (status === 'Late-Serious') {
        lateSerious++;
        lateList.push({ name: name, time: time, status: status });
      }
    }
  }

  // Find problem prefects
  const problemList = findProblemPrefects(sheet);

  return jsonResponse({
    success: true,
    totalToday: totalToday,
    onTime: onTime,
    late: late,
    lateSerious: lateSerious,
    lateList: lateList,
    problemList: problemList
  });
}

// ============================================
// HELPER FUNCTIONS
// ============================================
function checkProblemStatus(name, ic, sheet) {
  const data = sheet.getDataRange().getValues();
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekAgoStr = Utilities.formatDate(weekAgo, Session.getScriptTimeZone(), 'yyyy-MM-dd');

  let seriousCount = 0;

  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === name && data[i][1].toString() === ic && data[i][2] >= weekAgoStr) {
      if (data[i][4] === 'Late-Serious') {
        seriousCount++;
      }
    }
  }

  return seriousCount >= 3;
}

function findProblemPrefects(sheet) {
  const data = sheet.getDataRange().getValues();
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekAgoStr = Utilities.formatDate(weekAgo, Session.getScriptTimeZone(), 'yyyy-MM-dd');

  const prefectMap = {};

  // Get all registered prefects
  for (let i = 1; i < data.length; i++) {
    const name = data[i][0];
    const ic = data[i][1].toString();
    const key = name + '_' + ic;

    if (!prefectMap[key]) {
      prefectMap[key] = { name: name, count: 0 };
    }

    // Count Late-Serious in past week
    if (data[i][2] >= weekAgoStr && data[i][4] === 'Late-Serious') {
      prefectMap[key].count++;
    }
  }

  // Filter problem prefects
  const problemList = [];
  for (let key in prefectMap) {
    if (prefectMap[key].count >= 3) {
      problemList.push({
        name: prefectMap[key].name,
        count: prefectMap[key].count
      });
    }
  }

  return problemList;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON)
    .setHeaders(CORS_HEADERS);
}
