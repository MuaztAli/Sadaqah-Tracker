# Test Plan

Based on `docs/api-contract.md` (8 endpoints, 4 team decisions, 16 test cases). Checked against `Staging` commit `20b8a9c`.

## Test Environment

| Item | Value |
|---|---|
| API | `http://localhost:8000/api` |
| Demo admin | `admin@sadaqah.ju` / `group4demo` |
| Seeded campaign | id `1`, 800 / 1000 ETB, `open` |

Demo data only. Never use real receipts or real passwords.

**Start the server** from the repository root:

```bash
python3 backend/server.py
# Windows (Git Bash with WSL):
winpty wsl -e python3 backend/server.py
```

**Python 3.13+:** `backend/server.py` no longer imports `cgi` (replaced with `email.parser.BytesParser`), so it runs out of the box without installing `legacy-cgi`.

**Reset before every test:** stop the server, delete `backend/sadaqah.db`, then start it again.

**Useful commands** (`receipt.png` is any mock image):

```bash
# Log in and copy the token
curl -X POST http://localhost:8000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sadaqah.ju","password":"group4demo"}'

# Submit a pledge
curl -X POST http://localhost:8000/api/campaigns/1/pledges \
  -F amount=200 -F reference_number=FTDEMO001 -F receipt=@receipt.png

# Approve pledge 1 (or "reject")
curl -X PATCH http://localhost:8000/api/admin/pledges/1 \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"action":"approve"}'

# Mark delivered
curl -X POST http://localhost:8000/api/admin/campaigns/1/deliver \
  -H "Authorization: Bearer <token>"

# Check the campaign
curl http://localhost:8000/api/campaigns/1
```

## Test Cases

Each case starts fresh at **800 / 1000 ETB, `open`**. "Close it" means submit and approve 200.

All 16 cases are aligned with `Staging` commit `20b8a9c`. Test #16 was re-run against `20b8a9c` and confirmed passing.

| # | Steps | Expected result | Pass / Fail | Notes |
|---|---|---|---|---|
| 1 | Submit 200, do not approve | 800, `open` | ☑ Pass ☐ Fail | First run: pass |
| 2 | Submit 200, approve | 1000, `closed` | ☑ Pass ☐ Fail | First run: pass |
| 3 | Submit 200, reject | 800, `open` | ☑ Pass ☐ Fail | First run: pass |
| 4 | Submit 199, approve | 999, `open` | ☑ Pass ☐ Fail | First run: pass |
| 5 | Close it, submit a new pledge | `409 CAMPAIGN_LOCKED` | ☑ Pass ☐ Fail | First run: pass |
| 6 | Submit the same `FT...` twice | `409 DUPLICATE_REFERENCE` | ☑ Pass ☐ Fail | First run: pass |
| 7 | Approve without a token | `401`, still 800 | ☑ Pass ☐ Fail | First run: pass |
| 8 | Submit 100, approve twice | `409 ALREADY_REVIEWED`, 900 | ☑ Pass ☐ Fail | First run: pass |
| 9 | Two pledges of 200, approve both | Second `409 CAMPAIGN_LOCKED`, 1000 | ☑ Pass ☐ Fail | First run: pass |
| 10 | Submit 300, approve | 1100, `closed`, remaining 0 | ☑ Pass ☐ Fail | First run: pass |
| 11 | Mark delivered while `open` | `409 NOT_CLOSED` | ☑ Pass ☐ Fail | First run: pass |
| 12 | Close it, mark delivered | `delivered` | ☑ Pass ☐ Fail | First run: pass |
| 13 | Reject a pledge, submit the same `FT...` again | `409 DUPLICATE_REFERENCE` | ☑ Pass ☐ Fail | First run: pass |
| 14 | Submit without a receipt | `400 VALIDATION_ERROR` | ☑ Pass ☐ Fail | First run: pass |
| 15 | Submit 200 and 50, approve 200, reject 50 | `rejected`, total stays 1000 | ☑ Pass ☐ Fail | First run: pass |
| 16 | Log in with a wrong password | `401 INVALID_CREDENTIALS` | ☑ Pass ☐ Fail | Re-tested on `20b8a9c`: pass, returns `401 INVALID_CREDENTIALS` |

## Known Gaps vs `backend/server.py` (All Resolved)

- [x] **Required receipt upload:** strictly requires `multipart/form-data` with an image file (JSON fallback removed).
- [x] **Protected `receipt_url`:** requires `Authorization: Bearer <token>`. (`fetchProtectedReceiptBlobUrl` is ready in `frontend/src/services/api.ts`.)
- [x] **`remaining_amount`:** returned and never below 0.
- [x] **`campaign_status` on pending pledges:** included on pending pledges.

Other differences from the contract (all resolved):

- [x] Wrong password returns `401 INVALID_CREDENTIALS` (Test #16).
- [x] Login with missing email or password returns `400 VALIDATION_ERROR`.
- [x] Pending pledges are ordered oldest first (`ASC`).
- [x] Unknown `status` returns `400 VALIDATION_ERROR`.
- [x] Lists use `campaigns` and `pledges` (both backend and frontend aligned).
- [x] Removed `cgi` dependency so Python 3.13+ works without `legacy-cgi`.

## Pull Request Steps

1. `git checkout Staging && git pull origin Staging`
2. `git checkout -b docs/update-test-plan-20b8a9c`
3. Save this file as `docs/test-plan.md`.
4. `git add docs/test-plan.md && git commit -m "docs: update test plan to match Staging commit 20b8a9c"`
5. `git push -u origin docs/update-test-plan-20b8a9c`
6. Open a Pull Request with base **`Staging`** (not `main`).