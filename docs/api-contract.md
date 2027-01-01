# Sadaqah Tracker — API Contract

Base URL: `https://sadaqah-tracker-api.onrender.com`

## Public Endpoints
- **`GET /api/campaigns`** — Returns active campaigns with raised/goal totals and anonymized recent verified pledges.
- **`POST /api/campaigns/{id}/pledges`** — Submits a pledge (`multipart/form-data` with receipt image stored as base64 data URL).
- **`GET /api/pledges/status?ref={code}`** — Returns **minimum status only** (`pending`, `verified`, `rejected`) without personal data or receipts.
- **`POST /api/help-requests`** — Called by `backend/telegram_bot.py` to store a private help request (`category`, `description`, `contact_info`, `keep_private`, `telegram_chat_id`).

## Protected Admin Endpoints (`Authorization: Bearer <token>`)
- **`GET /api/admin/help-requests`** — Lists private help requests.
- **`POST /api/admin/help-requests/{id}/decision`** — Body: `{ "action": "approve" | "reject", "reason": "..." }`. Updates PostgreSQL status, logs to `admin_history`, and sends an automatic private Telegram notification if `telegram_chat_id` and `TELEGRAM_BOT_TOKEN` are present.
- **`DELETE /api/admin/help-requests/{id}`** — Deletes a help request.
- **`GET /api/admin/history`** — Returns the `admin_history` audit log entries (`APPROVED`, `REJECTED`, timestamps, target IDs, and reasons).
