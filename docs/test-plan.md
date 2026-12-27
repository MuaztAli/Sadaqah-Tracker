# Test Plan

Based on `docs/api-contract.md` (8 endpoints, 4 team decisions, 16 test cases). Checked against `Staging` commit `1b4706a`.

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

**Python 3.13 or newer:** the server stops with `No module named 'cgi'`. Run `python3 -m pip install legacy-cgi` (inside WSL if you use it; a virtual environment may be needed), or use Python 3.12.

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

The Notes column shows a first run on commit `1b4706a` (Linux, with `legacy-cgi`): 15 passed, 1 failed. Tick the boxes when you run them yourself.

| # | Steps | Expected result | Pass / Fail | Notes |
|---|---|---|---|---|
| 1 | Submit 200, do not approve | 800, `open` | ☐ Pass ☐ Fail | First run: pass |
| 2 | Submit 200, approve | 1000, `closed` | ☐ Pass ☐ Fail | First run: pass |
| 3 | Submit 200, reject | 800, `open` | ☐ Pass ☐ Fail | First run: pass |
| 4 | Submit 199, approve | 999, `open` | ☐ Pass ☐ Fail | First run: pass |
| 5 | Close it, submit a new pledge | `409 CAMPAIGN_LOCKED` | ☐ Pass ☐ Fail | First run: pass |
| 6 | Submit the same `FT...` twice | `409 DUPLICATE_REFERENCE` | ☐ Pass ☐ Fail | First run: pass |
| 7 | Approve without a token | `401`, still 800 | ☐ Pass ☐ Fail | First run: pass |
| 8 | Submit 100, approve twice | `409 ALREADY_REVIEWED`, 900 | ☐ Pass ☐ Fail | First run: pass |
| 9 | Two pledges of 200, approve both | Second `409 CAMPAIGN_LOCKED`, 1000 | ☐ Pass ☐ Fail | First run: pass |
| 10 | Submit 300, approve | 1100, `closed`, remaining 0 | ☐ Pass ☐ Fail | First run: pass |
| 11 | Mark delivered while `open` | `409 NOT_CLOSED` | ☐ Pass ☐ Fail | First run: pass |
| 12 | Close it, mark delivered | `delivered` | ☐ Pass ☐ Fail | First run: pass |
| 13 | Reject a pledge, submit the same `FT...` again | `409 DUPLICATE_REFERENCE` | ☐ Pass ☐ Fail | First run: pass |
| 14 | Submit without a receipt | `400 VALIDATION_ERROR` | ☐ Pass ☐ Fail | First run: pass |
| 15 | Submit 200 and 50, approve 200, reject 50 | `rejected`, total stays 1000 | ☐ Pass ☐ Fail | First run: pass |
| 16 | Log in with a wrong password | `401 INVALID_CREDENTIALS` | ☐ Pass ☐ Fail | First run: **fail**, returns `401 UNAUTHORIZED` |

## Known Gaps vs `backend/server.py`

Owner: Hayder (@al_asad1001), `backend/admin-logic`

- [ ] **Required receipt upload:** file uploads without a receipt get `400`. But a JSON request with any `receipt_url` text is accepted (`201`) with no file. Accept uploads only.
- [ ] **Protected `receipt_url`:** receipts open without a token (`200`). Require `Authorization: Bearer <token>`. The admin screen must then load images with that header.
- [x] **`remaining_amount`:** already returned, never below 0.
- [ ] **`campaign_status` on pending pledges:** the field is missing. Approving on a closed campaign is already blocked (`409`), so the admin can only reject.

Other differences from the contract:

- [ ] Wrong password returns `UNAUTHORIZED`, not `INVALID_CREDENTIALS` (test 16).
- [ ] Login with no email or password returns `401`, not `400`.
- [ ] Pending pledges are newest first, not oldest first.
- [ ] An unknown `status` returns all pledges, not `400`.
- [ ] Lists use `data`, but the contract says `campaigns` and `pledges`. The frontend already reads `data`, so update the contract.
- [ ] `cgi` does not exist in Python 3.13 or newer.

## Pull Request Steps

1. `git checkout Staging && git pull origin Staging`
2. `git checkout -b docs/test-plan`
3. Save this file as `docs/test-plan.md`.
4. `git add docs/test-plan.md && git commit -m "docs: add test plan"`
5. `git push -u origin docs/test-plan`
6. Open a Pull Request with base **`Staging`** (not `main`).
