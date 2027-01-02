# Sadaqah Tracker — Group 4 (Jimma University)

A **privacy-first, transparent campus charity platform** built by **Group 4** at Jimma University.  
Sadaqah Tracker solves two core problems in campus charity drives:
1. **Transparency for donors** — every verified pledge is tracked with live campaign progress bars and receipt verification.
2. **Dignity & privacy for students in need** — help requests are submitted privately via a dedicated Telegram bot, never posted publicly.

---

## Live Deployment

| Service | URL |
| --- | --- |
| **Frontend (Donor & Admin Portal)** | [https://sadaqah-tracker.onrender.com](https://sadaqah-tracker.onrender.com) |
| **Backend API** | [https://sadaqah-tracker-api.onrender.com](https://sadaqah-tracker-api.onrender.com) |
| **Database** | PostgreSQL (Render Managed Database) |
| **Private Help Request Bot** | Telegram Bot (`backend/telegram_bot.py`) |

---

## Key Features

### 1. Donor Portal
- Browse active campaigns with live progress bars (e.g., `800 / 1,000 ETB`).
- Submit **anonymous pledges** with a transaction reference and uploaded receipt screenshot.
- **Anonymous Pledge Status Checker** — check status (`Pending / Verified / Rejected`) using only a reference code, without exposing personal details or receipts.
- **Auto-Closed Goals & General Fund Routing (Option B):** When a student's campaign reaches 100%, it automatically closes (`auto-closed`) to protect accounting integrity, displays a multilingual Hadith reminder (**Arabic + EN / OM / AM**), and provides a one-click **`Donate to General Fund →`** redirect button.
- Recent verified pledges feed (anonymized).
- **Multi-language support (`EN / OM / AM`)** and **Dark Mode**.

#### General Fund (Future Students)
To ensure donor generosity is never lost when a student's campaign closes (especially for older shared Telegram links), Sadaqah Tracker maintains a dedicated, always-open **General Fund (Future Students)** campaign. Extra donations routed there still go through the full **receipt upload, reference number, and admin verification** workflow so every single Birr remains fully audited.

### 2. Private Telegram Help Request Bot
- Students message the private committee Telegram bot to request assistance.
- Requests are **never public** — the bot automatically:
  1. Saves the request to **PostgreSQL** via `POST /api/help-requests` (including the student's `telegram_chat_id`).
  2. Forwards an immediate private alert to the **committee owner's Telegram chat** with inline Approve/Reject buttons.
  3. Sends a polite confirmation reply to the student.

### 3. Admin Verification Dashboard
- Protected by **Bearer token authentication**.
- **Private Help Requests Management:**
  - View incoming requests privately.
  - One-click **Message on Telegram** or **Create Campaign from This**.
  - **Approve / Reject** buttons with confirmation prompts and optional/required notes.
  - **Automatic Private Telegram Notifications** sent directly to the student when their request is approved or rejected.
  - **Delete** action with explicit confirmation dialog.
- **Pledge Verification:**
  - Manual human review of uploaded receipt screenshots and transaction reference numbers.
  - Receipts stored reliably as base64 data URLs so cloud restarts never lose proof images.
  - **Mark Delivered**, **Approve**, and **Reject** actions protected by confirmation dialogs.
- **Recent Activity History (Audit Log):**
  - Every admin decision (`APPROVED`, `REJECTED`, etc.) is logged in PostgreSQL (`admin_history`) with timestamps, target IDs, and reasons.

---

## Tech Stack

- **Frontend:** React + TypeScript + Vite
- **Backend:** Python HTTP server (`backend/server.py`) with `psycopg2` for PostgreSQL
- **Database:** PostgreSQL (`DATABASE_URL`)
- **Bot:** Python Telegram Bot API polling worker (`backend/telegram_bot.py`)
- **Hosting:** Render (Web Services + PostgreSQL) & UptimeRobot

---

*Built with care by **Group 4** — Jimma University.*
