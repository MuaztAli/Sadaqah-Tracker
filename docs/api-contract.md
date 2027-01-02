# Sadaqah Tracker — API Contract

Base URL: [https://sadaqah-tracker-api.onrender.com](https://sadaqah-tracker-api.onrender.com)

All JSON endpoints use `Content-Type: application/json`. Protected endpoints require `Authorization: Bearer <token>`.

## Public Endpoints
### `GET /api/campaigns`
Returns the list of active campaigns with `raised` / `goal` totals and anonymized recent verified pledges.

### `POST /api/campaigns/{id}/pledges`
Submits an anonymous donor pledge as `multipart/form-data` (amount, transaction reference, and receipt image).
- Receipt images are persisted as base64 data URLs.
- New pledges start with status `pending`.

### `GET /api/pledges/status?ref={code}`
Returns minimal status information only (`pending`, `verified`, or `rejected`) for the given reference code. Personal information and receipt images are never returned.

### `POST /api/help-requests`
Called by `backend/telegram_bot.py` to store a private help request.
- **Request Body:** `{ "category", "description", "contact_info", "keep_private", "telegram_chat_id" }`
- **Default Status:** `new`

## Protected Admin Endpoints
### `GET /api/admin/help-requests`
Returns all private help requests for committee review.

### `POST /api/admin/help-requests/{id}/decision`
Records an admin decision on a help request.
- **Request Body:** `{ "action": "approve" | "reject", "reason": "<optional note>" }`
- **Behavior:** Updates `help_requests.status` and `decision_reason`, logs the action to `admin_history`, and sends a private Telegram notification to the student when `telegram_chat_id` and `TELEGRAM_BOT_TOKEN` are available.

### `DELETE /api/admin/help-requests/{id}`
Deletes a help request from the database.

### `GET /api/admin/history`
Returns entries from the `admin_history` audit log (`action`, `target_type`, `target_id`, `details`, `created_at`).
