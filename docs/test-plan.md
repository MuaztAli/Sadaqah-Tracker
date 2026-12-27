# Test Plan

Based on `docs/api-contract.md` (8 endpoints, 4 team decisions, 16 test cases). First run on `Staging` commit `1b4706a`; rerun on `20b8a9c`.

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

**Python 3.13 or newer:** on `1b4706a` and earlier, the server stops with `No module named 'cgi'`; run `python3 -m pip install legacy-cgi` (inside WSL if you use it; a virtual environment may be needed), or use Python 3.12. From `20b8a9c`, this is not needed.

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

First run (`1b4706a`, with `legacy-cgi`): **15 passed, 1 failed**. Rerun (`20b8a9c`, Python 3.13, Linux): **16 passed**. Tick the boxes when you run them yourself.

| # | Steps | Expected result | Pass / Fail | Notes |
|---|---|---|---|---|
| 1 | Submit 200, do not approve | 800, `open` | ☐ Pass ☐ Fail | `1b4706a`: pass. `20b8a9c`: pass |
| 2 | Submit 200, approve | 1000, `closed` | ☐ Pass ☐ Fail | `1b4706a`: pass. `20b8a9c`: pass |
| 3 | Submit 200, reject | 800, `open` | ☐ Pass ☐ Fail | `1b4706a`: pass. `20b8a9c`: pass |
| 4 | Submit 199, approve | 999, `open` | ☐ Pass ☐ Fail | `1b4706a`: pass. `20b8a9c`: pass |
| 5 | Close it, submit a new pledge | `409 CAMPAIGN_LOCKED` | ☐ Pass ☐ Fail | `1b4706a`: pass. `20b8a9c`: pass |
| 6 | Submit the same `FT...` twice | `409 DUPLICATE_REFERENCE` | ☐ Pass ☐ Fail | `1b4706a`: pass. `20b8a9c`: pass |
| 7 | Approve without a token | `401`, still 800 | ☐ Pass ☐ Fail | `1b4706a`: pass. `20b8a9c`: pass |
| 8 | Submit 100, approve twice | `409 ALREADY_REVIEWED`, 900 | ☐ Pass ☐ Fail | `1b4706a`: pass. `20b8a9c`: pass |
| 9 | Two pledges of 200, approve both | Second `409 CAMPAIGN_LOCKED`, 1000 | ☐ Pass ☐ Fail | `1b4706a`: pass. `20b8a9c`: pass |
| 10 | Submit 300, approve | 1100, `closed`, remaining 0 | ☐ Pass ☐ Fail | `1b4706a`: pass. `20b8a9c`: pass |
| 11 | Mark delivered while `open` | `409 NOT_CLOSED` | ☐ Pass ☐ Fail | `1b4706a`: pass. `20b8a9c`: pass |
| 12 | Close it, mark delivered | `delivered` | ☐ Pass ☐ Fail | `1b4706a`: pass. `20b8a9c`: pass |
| 13 | Reject a pledge, submit the same `FT...` again | `409 DUPLICATE_REFERENCE` | ☐ Pass ☐ Fail | `1b4706a`: pass. `20b8a9c`: pass |
| 14 | Submit without a receipt | `400 VALIDATION_ERROR` | ☐ Pass ☐ Fail | `1b4706a`: pass. `20b8a9c`: pass |
| 15 | Submit 200 and 50, approve 200, reject 50 | `rejected`, total stays 1000 | ☐ Pass ☐ Fail | `1b4706a`: pass. `20b8a9c`: pass |
| 16 | Log in with a wrong password | `401 INVALID_CREDENTIALS` | ☐ Pass ☐ Fail | `1b4706a`: **fail**, returned `401 UNAUTHORIZED`. `20b8a9c`: pass |

## Known Gaps vs `backend/server.py`

Owner: Muaz Tahir (@Alhamdulilahfora), `backend/core-api`

Found on `1b4706a`. A ticked box means done; all were checked on `20b8a9c`.

- [x] **`remaining_amount`:** returned, never below 0.
- [x] **JSON `receipt_url` bypass:** a pledge with no file was accepted. Now only file uploads work (`400`).
- [x] **Protected `receipt_url`:** receipts opened without a token. Now `401` without it.
- [x] **`campaign_status` on pending pledges:** was missing. Now returned.

Six other differences from the contract:

- [x] Wrong password now returns `INVALID_CREDENTIALS` (test 16).
- [x] Login with no email or password now returns `400`.
- [x] Pending pledges are now oldest first.
- [x] An unknown `status` now returns `400`.
- [x] Lists now use `campaigns` and `pledges`, and the frontend reads `campaigns`.
- [x] The server no longer needs `cgi`.

Still to check before going public:

- [ ] The default admin token is visible in the public repository. Set a private `ADMIN_SECRET_TOKEN`.

## Pull Request Steps

1. `git checkout Staging && git pull origin Staging`
2. `git checkout -b docs/test-plan`
3. Replace `docs/test-plan.md` with this version.
4. `git add docs/test-plan.md && git commit -m "docs: update test plan with rerun results"`
5. `git push -u origin docs/test-plan`
6. Open a Pull Request with base **`Staging`** (not `main`).
