# Sadaqah Tracker — Test Plan

This test plan defines the acceptance criteria for verifying the Donor Portal, Private Telegram Bot, Backend API, PostgreSQL persistence, and Admin Verification Dashboard.

| # | Area | Test Scenario | Expected Result |
| --- | --- | --- | --- |
| 1 | Donor Portal | Browse active campaigns | Progress bars reflect only verified pledges |
| 2 | Accessibility | Switch language (`EN / OM / AM`) & toggle Dark Mode | UI labels and theme update cleanly |
| 3 | Pledges | Submit anonymous pledge with receipt image | Saved as `pending`; receipt stored as base64 data URL |
| 4 | Privacy | Check pledge status using reference code | Returns status only; no phone number or receipt exposed |
| 5 | Telegram Bot | Student sends private help request | Saved in PostgreSQL with `telegram_chat_id`; bot confirms receipt |
| 6 | Forwarding | Bot receives new help request | Private alert is forwarded to `OWNER_CHAT_ID` |
| 7 | Admin Auth | Access `/api/admin/*` without valid Bearer token | Request is rejected |
| 8 | Decisions | Admin clicks **Approve** on a help request | Status becomes `approved`, logged in `admin_history`, private ✅ Telegram message sent |
| 9 | Decisions | Admin clicks **Reject** on a help request | Status becomes `rejected`, logged in `admin_history`, private ❌ Telegram message sent |
| 10 | Safety | Click *Mark Delivered*, *Approve*, *Reject*, or *Delete* | Confirmation dialog appears before executing |
