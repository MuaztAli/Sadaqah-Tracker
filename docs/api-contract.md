# API Contract (Draft)

This is the agreement between `frontend/` and `backend/`. Nothing here is coded yet. Items marked **(proposed)** need a team decision.

## Basics

- Base path: `/api`
- Money: whole numbers in ETB
- Admin requests need the header `Authorization: Bearer <token>`
- Campaign status: `open` → `closed` (100% reached) → `delivered`
- Pledge status: `pending` → `approved` or `rejected`
- `delivered` is shown on screen as "Delivered / Confirmed"

Every error has this shape:

```json
{ "error": { "code": "CAMPAIGN_LOCKED", "message": "This campaign has reached its goal." } }
```

## 1. View Campaign

`GET /api/campaigns/{id}` (public)

Response `200`:

```json
{
  "id": 1,
  "title": "Emergency medical support",
  "category": "medical",
  "target_amount": 1000,
  "verified_amount": 800,
  "remaining_amount": 200,
  "status": "open",
  "proof_image_url": "/proofs/redacted-1.jpg",
  "created_at": "2026-12-27T09:00:00+03:00"
}
```

- `remaining_amount` is never below 0.
- `proof_image_url` is the redacted image. It can be `null`.
- Never return donor details, receipts or private proof here.

| Error | Code |
|---|---|
| `404` | `NOT_FOUND` |

## 2. Submit Anonymous Pledge

`POST /api/campaigns/{id}/pledges` (public)

Send as `multipart/form-data`, because it includes a file.

| Field | Type | Rule |
|---|---|---|
| `amount` | number | Required, whole number above 0 |
| `reference_number` | text | Required, starts with `FT`, unique |
| `receipt` | image file | Required |
| `is_anonymous` | true/false | Default `true` |

Sample fields (shown as JSON):

```json
{
  "amount": 200,
  "reference_number": "FT26361DEMO1",
  "receipt": "<image file>",
  "is_anonymous": true
}
```

Response `201`:

```json
{ "id": 15, "campaign_id": 1, "amount": 200, "status": "pending" }
```

A pending pledge does **not** change `verified_amount`.

| Error | Code | When |
|---|---|---|
| `400` | `VALIDATION_ERROR` | A field is missing or wrong |
| `404` | `NOT_FOUND` | No such campaign |
| `409` | `DUPLICATE_REFERENCE` | The `FT...` number was already used |
| `409` | `CAMPAIGN_LOCKED` | Campaign is `closed` or `delivered` |

The backend removes spaces and uses capital letters before it checks for duplicates.

## 3. Approve or Reject Pledge

`PATCH /api/admin/pledges/{id}` (admin)

Request:

```json
{ "action": "approve" }
```

`action` is `approve` or `reject`.

Response `200` when the approval reaches 100%:

```json
{
  "pledge": { "id": 15, "status": "approved" },
  "campaign": { "id": 1, "verified_amount": 1000, "target_amount": 1000, "status": "closed" }
}
```

| Error | Code | When |
|---|---|---|
| `400` | `VALIDATION_ERROR` | Unknown `action` |
| `401` | `UNAUTHORIZED` | Missing or invalid admin token |
| `404` | `NOT_FOUND` | No such pledge |
| `409` | `ALREADY_REVIEWED` | Pledge is not `pending` |
| `409` | `CAMPAIGN_LOCKED` | Approving after the campaign closed |

## 4. Mark Campaign Delivered

`POST /api/admin/campaigns/{id}/deliver` (admin)

Use this only after the money reaches the student. No request body.

This follows `architecture.md`. `proposal.md` says auto-close also marks the campaign Delivered / Confirmed. **(proposed)** Keep them as two steps.

Response `200`:

```json
{ "id": 1, "status": "delivered" }
```

| Error | Code | When |
|---|---|---|
| `401` | `UNAUTHORIZED` | Missing or invalid admin token |
| `404` | `NOT_FOUND` | No such campaign |
| `409` | `NOT_CLOSED` | Campaign is still `open` |
| `409` | `ALREADY_DELIVERED` | Already marked delivered |

## Auto-Close Rule

When an admin approves a pledge, the backend does this in **one database transaction**:

1. Check that the pledge is `pending` and the campaign is `open`.
2. Set the pledge to `approved`.
3. Add its amount to `verified_amount`.
4. If `verified_amount >= target_amount`, set the campaign to `closed`.

This stops two admins from approving at the same moment and passing the lock.

**Over-goal pledges (proposed):** approve the full amount and close the campaign. `verified_amount` shows the real money received. The committee refunds the extra, or moves it with the donor's permission.

**Late or waiting pledges (proposed):** after closing, an admin can only reject them. The committee refunds the money, or moves it with permission.

## Test Examples

Each test starts fresh: target **1,000 ETB**, verified **800 ETB**, status `open`.

| # | Action | Expected result |
|---|---|---|
| 1 | Submit 200, do not approve | 800, `open` |
| 2 | Submit 200, then approve | 1000, `closed` |
| 3 | Submit 200, then reject | 800, `open` |
| 4 | Approve 199 | 999, `open` |
| 5 | Close the campaign, then submit a new pledge | `409 CAMPAIGN_LOCKED` |
| 6 | Submit the same `FT...` number twice | Second gets `409 DUPLICATE_REFERENCE` |
| 7 | Approve without an admin token | `401`, still 800 |
| 8 | Approve the same pledge twice (use 100) | Second gets `409 ALREADY_REVIEWED`, total 900 |
| 9 | Two pending pledges of 200, approve both | Second gets `409 CAMPAIGN_LOCKED`, total 1000 |
| 10 | Approve 300 **(proposed)** | 1100, `closed`, remaining 0 |
| 11 | Mark delivered while `open` | `409 NOT_CLOSED` |
| 12 | Close, then mark delivered | `delivered` |

## Open Questions

- Do we accept the two **(proposed)** rules above?
- Can a donor send the same `FT...` number again after a rejection? This draft says no.
- Is the receipt required? This draft says yes. The proposal calls it optional.

## Not Covered Yet

Admin login, creating campaigns, and listing pending pledges. The admin screen will need all three.
