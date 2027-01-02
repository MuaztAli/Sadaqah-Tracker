# Sadaqah Tracker — System Architecture & Operations

## Overview
Sadaqah Tracker consists of four connected components deployed on Render:

1. **Frontend (React + TypeScript)**
   - Donor Portal: campaign browsing, pledge submission, anonymous status check, EN/OM/AM i18n, Dark Mode, and Option B General Fund routing.
   - Admin Verification Dashboard: help request review, Approve/Reject with Telegram auto-notify, pledge verification, Recent Activity History.

2. **Backend API (`backend/server.py`)**
   - Connects to PostgreSQL via `DATABASE_URL` (`psycopg2`).
   - Automatically migrates and ensures `admin_history` (`SERIAL PRIMARY KEY`), `telegram_chat_id`, `decision_reason`, and the `help_requests_status_check` constraint (`new`, `pending`, `reviewed`, `approved`, `rejected`, `closed`).
   - Uses `conn.commit()` / `conn.rollback()` inside schema-migration `try/except` blocks to avoid PostgreSQL `InFailedSqlTransaction` errors.
   - Sends private Telegram notifications using `TELEGRAM_BOT_TOKEN` whenever an admin clicks **Approve** or **Reject**.

3. **PostgreSQL Database**
   - Managed Render PostgreSQL instance storing campaigns, pledges (with base64 receipt data URLs), private help requests, and `admin_history`.

4. **Telegram Bot Worker (`backend/telegram_bot.py`)**
   - Polls Telegram for incoming student messages.
   - Sends `POST /api/help-requests` with `telegram_chat_id` so the API can notify the student later.
   - Forwards a private summary to `OWNER_CHAT_ID`.
   - Kept awake with UptimeRobot.

## End-to-End Help Request Flow
1. Student messages the Telegram bot.
2. Bot saves request + `telegram_chat_id` to PostgreSQL via `POST /api/help-requests`.
3. Bot forwards the request privately to the committee owner's Telegram chat and confirms receipt to the student.
4. Admin views the request on the Admin Verification Dashboard (or via inline Telegram buttons) and clicks **Approve** or **Reject**.
5. Backend updates `help_requests.status` & `decision_reason`, logs to `admin_history`, and sends a private Telegram message back to the student.

## Closed Campaign & General Fund Routing Flow (Option B)
1. Verified pledge pushes a student's campaign total to 100% → campaign status **auto-closes**.
2. Future visitors clicking shared Telegram links (e.g., `?campaign=19`) still view the completed progress bar (transparency — zero dead-end links).
3. The UI renders the localized Hadith reminder (**Arabic + EN / OM / AM**) and redirects donors via **`Donate to General Fund →`** to the always-open **General Fund** campaign ID for tracked receipt submission.
