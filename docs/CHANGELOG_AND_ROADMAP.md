# Sadaqah Tracker — Implementation Journey & Continuous Improvement Log

A chronological record of **Sadaqah Tracker (Group 4, Jimma University)** from initial planning (**Phase 0**) through live production deployment, PostgreSQL hardening, and automated Telegram notifications.

## Phase 0 — Planning, Privacy Design & Architecture
- Solved two core campus charity problems: donor transparency and beneficiary dignity.
- Separated Donor Portal (public) and Admin Verification Dashboard (Bearer token protected).
- Kept help requests private via a dedicated Telegram bot instead of a public web form.

## Phase 1 — Core Backend API & Database Schema
- Built `backend/server.py` supporting campaigns, pledges (`multipart/form-data` receipt upload), private help requests, and admin authentication.
- Stored uploaded receipt images as base64 data URLs inside the database so cloud restarts never lose proof images.

## Phase 2 — Frontend Donor Portal & Admin Verification Dashboard
- Built React + TypeScript + Vite frontend with live progress bars, anonymous pledge submission, and Anonymous Pledge Status Checker.
- Added EN / OM / AM language switcher and Dark Mode.
- Added confirmation dialogs on critical admin actions (*Mark Delivered*, *Approve*, *Reject*, *Delete*).

## Phase 3 — Private Telegram Help Request Bot
- Built `backend/telegram_bot.py` with auto-categorization (`medical`, `tuition`, `food`, `emergency`).
- Forwards private alerts to `OWNER_CHAT_ID` and replies politely to the student.
- Connected UptimeRobot to keep the bot awake 24/7.

## Phase 4 — Audit History, Approve/Reject Workflow & PostgreSQL Migration
- Added `admin_history` audit log table displayed live in **Recent Activity History**.
- Added `telegram_chat_id` and `decision_reason` columns to `help_requests`.
- Added Approve/Reject buttons calling `POST /api/admin/help-requests/{id}/decision`.

## Phase 5 — Production Debugging & PostgreSQL Hardening (Jan 1–2, 2027)
1. **Bot Error Handling (`eac2213`):** Wrapped `save_help_request` in `try/except` so the bot always replies.
2. **PostgreSQL `AUTOINCREMENT` Fix:** Switched `admin_history.id` from SQLite `INTEGER PRIMARY KEY AUTOINCREMENT` to PostgreSQL `SERIAL PRIMARY KEY`.
3. **Visible Approve/Reject Errors:** Added UI status/error messages showing exact HTTP codes and Telegram notify status.
4. **PostgreSQL `CHECK` Constraint Fix (`4f7d209`):** Updated `help_requests_status_check` to allow `approved` and `rejected`.
5. **PostgreSQL `InFailedSqlTransaction` Fix (`35fd9de`):** Added `conn.commit()` / `conn.rollback()` inside schema migration `try/except` blocks.
6. **Added `TELEGRAM_BOT_TOKEN` on `sadaqah-tracker-api`:** Verified live end-to-end ✅ **Approved** and ❌ **Rejected** messages arriving privately on Telegram automatically!

## Phase 6 — Branding & Documentation
- Generated official profile artwork for **Sadaqah Tracker Committee Bot**.
- Updated `README.md`, `presentation_script.md`, `docs/ARCHITECTURE.md`, and `docs/CHANGELOG_AND_ROADMAP.md`.

## Planned Future Improvements
- Move receipt images to Cloudinary / AWS S3 with signed URLs.
- Add role-based multi-admin accounts for separate audit identities.
- Add automated Telegram reminders for pending pledges older than 24 hours.
