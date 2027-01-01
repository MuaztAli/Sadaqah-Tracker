# Git Workflow & Team Roles (Group 4)

## Branching Strategy
- **`main`** — Stable, demo-ready branch for Shi’era Tech-Show & Hackathon 3.0.
- **`Staging`** — Active integration branch for frontend, backend, and database.
- **Feature branches** — Created from `Staging` for individual tasks.

## Team Assignments
- **Remedan Wayu** — Architecture, Testing & Demo (`docs/architecture`)
- **Muaz Tahir** — Backend & Database (`backend/core-api`)
- **Abubekr Yasin** — Frontend & Pitch (`frontend/donor-portal`)
- **Hayder Abajebel** — API Integration & Admin Logic (`backend/admin-logic`)
- **Mirgan Usman** — UI Support & Admin Verification (`frontend/admin-ui`)

## Daily Steps
1. Pull latest changes: `git checkout Staging && git pull origin Staging`
2. Switch to your feature branch (or create it): `git checkout -b <branch-name>`
3. Commit and push changes, then open a Pull Request into **`Staging`**.
4. After full integration testing, merge **`Staging` → `main`**.

## PR Review Rules
- No direct pushes to `main` — always merge via Pull Request after testing.
- Ensure at least one teammate reviews the PR and confirms no broken builds before merging into `Staging` or `main`.
