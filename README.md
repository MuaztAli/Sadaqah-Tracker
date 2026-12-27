# Transparent Campus Sadaqah & Emergency Aid Tracker

A lightweight, non-custodial tracking and verification web app built for **Shi’era Tech-Show & Hackathon 3.0 (Group 4)**. It works alongside CBE Mobile and telebirr to add live transparency, receipt verification, recipient privacy, and automatic 100% campaign closing.

## Project Structure
- `frontend/` — Student Donor portal & Admin Verification UI (React + TypeScript + Vite)
- `backend/` — REST API, database schema, duplicate `FT...` reference checks & 100% auto-close logic
- `docs/` — Architecture blueprint, API contract, proposal PDF & demo guide

## Team Roles (Group 4)
- **Remedan Wayu** — Architecture, Testing & Demo (`docs/architecture`)
- **Muaz Tahir** — Backend & Database (`backend/core-api`)
- **Abubekr Yasin** — Frontend & Pitch (`frontend/donor-portal`)
- **Hayder Abajebel** — API Integration & Admin Logic (`backend/admin-logic`)
- **Mirgan Usman** — UI Support & Admin Verification (`frontend/admin-ui`)

## Core Database Tables
- `campaigns` (`id`, `title`, `category`, `target_amount`, `verified_amount`, `status`, `proof_image_url`, `created_at`)
- `pledges` (`id`, `campaign_id`, `amount`, `reference_number` UNIQUE, `receipt_url`, `is_anonymous`, `status`, `created_at`)
- `admins` (`id`, `name`, `email`, `password_hash`, `role`)

## Local Workflow
We use **`Staging`** as our active integration branch so `main` stays stable and demo-ready.

1. Pull latest changes from **`Staging`**:
   `git checkout Staging && git pull origin Staging`
2. Create or switch to your feature branch from **`Staging`** (listed above).
3. Commit and push your changes, then open a Pull Request into **`Staging`**.
4. Once all features are tested and ready for the live demo, merge **`Staging` → `main`**.

## Documentation
- [Read Proposal (Markdown)](docs/proposal.md)
- [Download Proposal PDF](https://github.com/MuaztAli/Sadaqah-Tracker/raw/Staging/docs/proposal.pdf)
- [System Architecture](docs/architecture.md)
- [Git Workflow & Team Roles](docs/git-workflow.md)
