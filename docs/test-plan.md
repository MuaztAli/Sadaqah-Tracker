# Sadaqah Tracker — Test Plan & Verification Status

| # | Test Case | Status |
| --- | --- | --- |
| 1 | Browse campaigns & live progress bar on Donor Portal | Passed |
| 2 | Switch languages (`EN / OM / AM`) and toggle Dark Mode | Passed |
| 3 | Submit anonymous pledge with receipt image (base64 stored in DB) | Passed |
| 4 | Anonymous Pledge Status Checker returns status only (no PII/receipts) | Passed |
| 5 | Student messages Telegram bot → saved in PostgreSQL with `telegram_chat_id` | Passed |
| 6 | Bot forwards private alert to committee owner's Telegram chat | Passed |
| 7 | Admin Dashboard loads private help requests from PostgreSQL | Passed |
| 8 | Admin clicks **Approve** → status updates, logged in `admin_history`, auto-sends ✅ Telegram message | Passed (verified live, Jan 2, 2027) |
| 9 | Admin clicks **Reject** → status updates, logged in `admin_history`, auto-sends ❌ Telegram message | Passed (verified live, Jan 2, 2027) |
| 10 | Confirmation dialogs guard *Mark Delivered*, *Approve*, *Reject*, and *Delete* | Passed |
