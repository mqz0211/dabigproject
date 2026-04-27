// ============================================================
// CONFIGURATION - UPDATE THIS AFTER DEPLOYING GOOGLE APPS SCRIPT
// ============================================================

// Replace with your Google Apps Script Web App URL after deployment
// Example: "https://script.google.com/macros/s/AKfycby.../exec"
export const GAS_API_URL = "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE";

// Passkey for site access
export const PASSKEY = "prefect2024";

// Auth localStorage keys
export const STUDENT_AUTH_KEY = "prefect_student_auth";
export const TEACHER_AUTH_KEY = "prefect_teacher_auth";

// Attendance status colors
export const STATUS_COLORS = {
  "On Time": "text-emerald-600 bg-emerald-100",
  Late: "text-orange-600 bg-orange-100",
  "Late-Serious": "text-red-600 bg-red-100",
};
