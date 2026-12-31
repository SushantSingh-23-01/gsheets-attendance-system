# 📊 Google Sheets Attendance Management System

A lightweight, zero-cost attendance tracking and reporting system built with **Google Sheets** and **Google Apps Script**. Designed for small teams and operations admins who need a reliable **Roster → Form → Database → Dashboard** workflow without paying for bloated HR SaaS subscriptions.

[Google sheet preview](https://docs.google.com/spreadsheets/d/1OX2n-fTjlZLpfB44fZcnEbO0c9zhtz1lq7zls1dsDoM/edit?usp=sharing)

---

## ✨ Key Features

- **One-Click Bulk Actions:** Mark all employees as Present (`P`) or reset the form in a single click.
- **Smart Upsert Database Logic:** Submitting attendance for a date that already exists automatically **overwrites** older records for that date instead of creating duplicate rows.
- **Batch I/O Performance:** Processes all 2D array transformations in memory and writes to the database in a single `.setValues()` API call—avoiding slow row-by-row loops.
- **Concurrency Protection:** Uses `LockService` to prevent race conditions when multiple users submit simultaneously.
- **Live Analytics Dashboard:** Updates instantaneously upon submission.

---

## 🏗️ System Architecture

```text
┌─────────────────┐      ┌──────────────────────┐      ┌──────────────────────┐
│  Employee Data  │ ───► │   Daily Attendance   │ ───► │    Attendance DB     │
│    (Roster)     │      │     (Input Form)     │      │   (Normalized Log)   │
└─────────────────┘      └──────────────────────┘      └──────────┬───────────┘
                                    │                             │
                                    ▼                             ▼
                         ┌──────────────────────┐      ┌──────────────────────┐
                         │  Apps Script Engine  │      │      Dashboard       │
                         │ (Batch Upsert & Lock)│      │  (Live KPIs & Charts)│
                         └──────────────────────┘      └──────────────────────┘
```

---

## 📂 Project Structure

```text
├── src/
│   ├── Config.gs              # Centralized sheet names, cell coordinates, and column indices
│   ├── AttendanceControl.gs   # Form UI helpers (Mark All Present, Reset, Status Bar updates)
│   └── DatabaseControl.gs     # Core ETL pipeline (Validation, Deduplication, Batch Upsert)
├── assets/                    # Screenshots and sheet previews
└── README.md
```

---

## 🖼️ Preview


| Daily Attendance Form | Live Analytics Dashboard |
| :---: | :---: |
| ![Attendance Form](assets/Attendance-Form-Preview.png) | ![Dashboard](assets/dashboard-preview.png) |

---

## 🚀 Setup Instructions

1. **Create a Google Sheet** with four tabs:
   - `Employee Data` (Master employee roster)
   - `Daily Attendance` (Form interface with Date in `E2`, Status in `F2`, and rows `9–28`)
   - `Attendance DB` (Headers: `Emp ID | Name | Department | Date | Status | Remarks`)
   - `Dashboard` (KPI cards and summary tables)
2. **Open Apps Script:** Go to **Extensions → Apps Script**.
3. **Add the Scripts:** Copy the files from `src/` (`Config.gs`, `AttendanceControl.gs`, `DatabaseControl.gs`) into your Apps Script project.
4. **Bind Buttons:** Insert drawings/buttons on the `Daily Attendance` sheet and assign:
   - `markAllPresent`
   - `resetAttendanceToBlank`
   - `submitAttendance`
5. **Authorize:** Run `submitAttendance` once from the editor to grant spreadsheet permissions.

---

## 🛠️ Technical Highlights

- **Date Normalization:** Standardizes JavaScript `Date` objects using `Utilities.formatDate()` against the spreadsheet timezone to eliminate timestamp mismatch bugs during deduplication.
- **Command-Query Separation (CQS):** Separates pure data transformation functions (`getFormData`, `purgeDuplicates`) from side-effect writers (`updateDB`, `updateStatus_`).
- **Config-Driven:** All sheet names and cell ranges live in `Config.gs`, making layout adjustments effortless without touching business logic.

---

## 📄 License

MIT License — free to use, modify, and adapt for your team.
