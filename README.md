# Sadaqah Tracker — Group 4 (Jimma University)

A **privacy-first, transparent campus charity platform** built by **Group 4** at Jimma University.

- **Live Website:** [https://sadaqah-tracker.onrender.com](https://sadaqah-tracker.onrender.com)
- **Backend API:** [https://sadaqah-tracker-api.onrender.com](https://sadaqah-tracker-api.onrender.com)
- **GitHub Repository:** [https://github.com/MuaztAli/Sadaqah-Tracker](https://github.com/MuaztAli/Sadaqah-Tracker)

---

## Key Features
- **Donor Portal:** Browse active campaigns with live progress bars, submit anonymous pledges with receipt screenshots, check pledge status by reference code, switch languages (**EN / OM / AM**), and toggle **Dark Mode**.
- **Private Telegram Bot:** Students message the private committee bot — requests are saved to **PostgreSQL** (`telegram_chat_id`), forwarded privately to the committee owner, and never posted publicly.
- **Admin Verification Dashboard:** Protected by Bearer token authentication with manual receipt verification, **Approve / Reject** (with **automatic private Telegram notifications** back to the student), confirmation dialogs, and a live **Recent Activity History** audit log (`admin_history`).

---

## Documentation
- [`docs/architecture.md`](docs/architecture.md) — System architecture & Phase 0 to live evolution
- [`docs/api-contract.md`](docs/api-contract.md) — Public & protected API endpoints
- [`docs/test-plan.md`](docs/test-plan.md) — Test plan & live verification status
- [`docs/CHANGELOG_AND_ROADMAP.md`](docs/CHANGELOG_AND_ROADMAP.md) — Full Phase 0 changelog & future roadmap
- [`docs/git-workflow.md`](docs/git-workflow.md) — Team Git workflow
- [`docs/proposal.md`](docs/proposal.md) | [`docs/proposal.pdf`](docs/proposal.pdf) — Project proposal
- [`presentation_script.md`](presentation_script.md) — Group 4 live demo & defense script

---

## Tech Stack
- **Frontend:** React + TypeScript + Vite
- **Backend:** Python HTTP server (`backend/server.py`) with `psycopg2`
- **Database:** PostgreSQL (Render Managed Database)
- **Bot:** Python Telegram Bot API polling worker (`backend/telegram_bot.py`)
- **Hosting:** Render & UptimeRobot

---

*Built with care by **Group 4** — Jimma University.*
