# Sadaqah Tracker — System Architecture

## 1. Purpose & Design Goals
Sadaqah Tracker (Group 4, Jimma University) is a privacy-first, transparent campus charity platform designed around two core principles:
1. **Donor Transparency:** Donors can verify campaign progress and confirm their pledge status without exposing personal data.
2. **Beneficiary Dignity:** Students requesting help interact privately with the verification committee rather than through public web forms.

## 2. System Components
The platform is composed of four connected services:

1. **Frontend Web App (`frontend/`)**
   - Built with React, TypeScript, and Vite.
   - **Donor Portal (Public):** Active campaigns with progress bars, anonymous pledge submission with receipt upload, Anonymous Pledge Status Checker, multi-language support (**EN / OM / AM**), and **Dark Mode**.
   - **Admin Verification Dashboard (Protected):** Bearer token–authenticated interface for reviewing private help requests, verifying uploaded receipts, recording decisions with confirmation dialogs, and viewing the **Recent Activity History** audit log.

2. **Backend API (`backend/server.py`)**
   - Python HTTP server connected to **PostgreSQL** via `DATABASE_URL` (`psycopg2`).
   - Enforces admin Bearer token authentication on protected routes.
   - Ensures schema integrity on startup (`admin_history` with `SERIAL PRIMARY KEY`, `telegram_chat_id`, `decision_reason`, and the `help_requests_status_check` constraint).
   - Uses explicit `conn.commit()` / `conn.rollback()` inside schema-migration blocks so PostgreSQL transactions remain healthy.
   - Sends private Telegram notifications via `TELEGRAM_BOT_TOKEN` whenever an admin records an **Approve** or **Reject** decision.

3. **PostgreSQL Database**
   - Managed PostgreSQL database storing:
     - `campaigns` — Active charity campaigns and goal/raised amounts.
     - `pledges` — Anonymous donor pledges, reference codes, statuses, and receipt proof images stored as base64 data URLs (preventing data loss on ephemeral cloud restarts).
     - `help_requests` — Private help requests with `telegram_chat_id`, `status`, and `decision_reason`.
     - `admin_history` — Immutable audit log recording admin actions, target IDs, timestamps, and reasons.

4. **Telegram Bot Worker (`backend/telegram_bot.py`)**
   - Polls Telegram for incoming private messages from students.
   - Automatically categorizes each request (`medical`, `tuition`, `food`, `emergency`).
   - Saves the request and `telegram_chat_id` to the backend via `POST /api/help-requests`.
   - Forwards a private summary to `OWNER_CHAT_ID` and sends a polite confirmation reply to the student.

## 3. Core Workflows
### Pledge Verification Flow
1. Donor submits an anonymous pledge with a transaction reference and receipt screenshot.
2. Backend stores the pledge with status `pending` and saves the receipt as a base64 data URL.
3. Committee admin manually reviews the receipt and reference number, then approves or rejects with a confirmation dialog.
4. Only `verified` pledges count toward the public campaign progress bar.

### Private Help Request Flow
1. Student sends a private message to the committee Telegram bot.
2. Bot persists the request and `telegram_chat_id` via `POST /api/help-requests`, notifies `OWNER_CHAT_ID`, and confirms receipt.
3. Admin reviews the request on the dashboard and clicks **Approve** or **Reject** with a note/reason.
4. Backend updates `help_requests`, appends an entry to `admin_history`, and sends a private Telegram message back to the student.
