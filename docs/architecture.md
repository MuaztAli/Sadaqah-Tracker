# Sadaqah Tracker — System Architecture & Evolution (Phase 0 to Live)

## 1. Overview
Sadaqah Tracker (Group 4, Jimma University) is a privacy-first, transparent campus charity platform composed of four connected services deployed on Render:

1. **Frontend (React + TypeScript + Vite)**
   - **Donor Portal:** Active campaigns with live progress bars, anonymous pledge submission with receipt upload, Anonymous Pledge Status Checker, **EN / OM / AM** language switcher, and **Dark Mode**.
   - **Admin Verification Dashboard:** Protected by Bearer token authentication; manages Private Help Requests, manual Pledge Verification, confirmation dialogs, and **Recent Activity History**.

2. **Backend API (`backend/server.py`)**
   - Python HTTP server connected to **PostgreSQL** via `DATABASE_URL` (`psycopg2`).
   - Auto-migrates schema on startup (`admin_history` with `SERIAL PRIMARY KEY`, `telegram_chat_id`, `decision_reason`, and `help_requests_status_check`).
   - Uses `conn.commit()` / `conn.rollback()` inside schema-migration `try/except` blocks to avoid PostgreSQL `InFailedSqlTransaction`.
   - Sends private Telegram notifications using `TELEGRAM_BOT_TOKEN` on **Approve / Reject**.

3. **PostgreSQL Database**
   - Managed Render PostgreSQL instance storing `campaigns`, `pledges` (with base64 receipt data URLs), `help_requests`, and `admin_history`.

4. **Telegram Bot Worker (`backend/telegram_bot.py`)**
   - Polls Telegram for incoming private help requests.
   - Auto-categorizes (`medical`, `tuition`, `food`, `emergency`).
   - Saves request + `telegram_chat_id` to PostgreSQL via `POST /api/help-requests` (wrapped in `try/except` so it always replies).
   - Forwards private summary to `OWNER_CHAT_ID`.
   - Kept awake 24/7 via **UptimeRobot**.

## 2. Continuous Improvement Log (Phase 0 → Live)
- **Phase 0:** Privacy-first design — separate public Donor Portal from private Telegram help requests and protected Admin Dashboard.
- **Phase 1:** Core backend API & database schema with base64 receipt storage for ephemeral cloud hosting.
- **Phase 2:** React frontend, EN/OM/AM i18n, Dark Mode, Anonymous Pledge Status Checker, and confirmation dialogs.
- **Phase 3:** Private Telegram bot worker + owner forwarding + UptimeRobot keep-alive.
- **Phase 4:** Audit history (`admin_history`), Approve/Reject workflow, and PostgreSQL migration.
- **Phase 5 (Production Hardening, Jan 1–2, 2027):**
  - Wrapped `save_help_request` in `try/except` (`eac2213`).
  - Replaced SQLite `AUTOINCREMENT` with PostgreSQL `SERIAL PRIMARY KEY`.
  - Added visible Approve/Reject UI status & error feedback.
  - Updated `help_requests_status_check` to allow `approved` and `rejected` (`4f7d209`).
  - Added `conn.commit()` / `conn.rollback()` to fix `InFailedSqlTransaction` (`35fd9de`).
  - Added `TELEGRAM_BOT_TOKEN` on `sadaqah-tracker-api` and verified live auto-replies.
