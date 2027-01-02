# Sadaqah Tracker — Implementation Journey & Continuous Improvement Log

## Phase 0 — Planning, Privacy Design & Architecture
- Separated **Donor Portal** and **Admin Verification Dashboard**.
- Kept help requests private via Telegram bot.

## Phase 1–6 — Core App, Telegram Bot, PostgreSQL Hardening & Branding
- Built React + TypeScript frontend (`EN / OM / AM`, Dark Mode) and Python/PostgreSQL backend.
- Added `admin_history` audit log, inline Telegram **Approve/Reject** buttons, and automatic student notifications.
- Hardened PostgreSQL migrations (`SERIAL PRIMARY KEY`, `CHECK` constraint, `conn.rollback()` handling).

## Phase 7 — Option B (Auto-Closed Goals & General Fund Routing)
- **Architectural Decision:** Chose **Option B** (auto-closing the student's campaign and redirecting to an always-open **General Fund**) over Option A (keeping student forms open) to keep accounting clean and audit trails crystal clear.
- **Multilingual Hadith Addition:** Added the Hadith (*"The believer’s shade on the Day of Resurrection will be their charity."* — Tirmidhi) in **Arabic, English (`EN`), Afaan Oromoo (`OM`), and Amharic (`AM`)**.
- **UX Edge Case Resolved:** Addressed older shared Telegram links (e.g., `?campaign=19`) so visitors never hit a dead end — they see the completed progress bar (`100% Goal Reached ✅`) and a one-click **`Donate to General Fund →`** redirect button.
