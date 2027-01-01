# Sadaqah Tracker — Group 4 (Jimma University)

A **privacy-first, transparent campus charity platform** built by **Group 4** at Jimma University.  
Sadaqah Tracker solves two core problems in campus charity drives:
1. **Transparency for donors** — every verified pledge is tracked with live campaign progress bars and receipt verification.
2. **Dignity & privacy for students in need** — help requests are submitted privately via a dedicated Telegram bot, never posted publicly.

---

## Live Deployment

| Service | URL |
| --- | --- |
| **Frontend (Donor & Admin Portal)** | `https://sadaqah-tracker.onrender.com` |
| **Backend API** | `https://sadaqah-tracker-api.onrender.com` |
| **Database** | PostgreSQL (Render Managed Database) |
| **Private Help Request Bot** | Telegram Bot (`backend/telegram_bot.py`) |

---

## Key Features

### 1. Donor Portal
- Browse active campaigns with live progress bars (e.g., `800 / 1,000 ETB`).
- Submit **anonymous pledges** with a transaction reference and uploaded receipt screenshot.
- **Anonymous Pledge Status Checker** — check status (`Pending / Verified / Rejected`) using only a reference code, without exposing personal details or receipts.
- Recent verified pledges feed (anonymized).
- **Multi-language support (`EN / OM / AM`)** and **Dark Mode**.

### 2. Private Telegram Help Request Bot
- Students message the private committee Telegram bot to request assistance.
- Requests are **never public** — the bot automatically:
  1. Saves the request to **PostgreSQL** via `POST /api/help-requests` (including the student's `telegram_chat_id`).
  2. Forwards an immediate private alert to the **committee owner's Telegram chat**.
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

## Documentation
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — System architecture & end-to-end flow
- [`docs/CHANGELOG_AND_ROADMAP.md`](docs/CHANGELOG_AND_ROADMAP.md) — Full Phase 0 to live production journey & fixes
- [`presentation_script.md`](presentation_script.md) — Group 4 live demo & defense script

---

## Tech Stack
- **Frontend:** React + TypeScript + Vite
- **Backend:** Python HTTP server (`backend/server.py`) with `psycopg2` for PostgreSQL
- **Database:** PostgreSQL (`DATABASE_URL`)
- **Bot:** Python Telegram Bot API polling worker (`backend/telegram_bot.py`)
- **Hosting:** Render (Web Services + PostgreSQL) & UptimeRobot

---

## Environment Variables

### Backend API (`sadaqah-tracker-api`)
| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string from Render |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token (required for automatic Approve/Reject notifications to students) |

### Telegram Bot Service
| Variable | Description |
| --- | --- |
| `TELEGRAM_BOT_TOKEN` | Same Telegram bot token |
| `SADAQAH_API_URL` | `https://sadaqah-tracker-api.onrender.com/api/help-requests` |
| `OWNER_CHAT_ID` | Telegram chat ID of the committee owner |

---

*Built with care by **Group 4** — Jimma University.*
