# Sadaqah-Tracker (Group 4) — Shiera Hack 3.0

Transparent charity & pledge tracking with receipt verification, automatic goal closure, and redacted delivery proof.

## Live Demo
- Frontend: https://YOUR-FRONTEND-URL
- Backend API: https://YOUR-RENDER-BACKEND-URL
- Demo Admin Credentials: admin@sadaqah.ju / group4demo

## Key Features
- Dual-View Architecture: Separate Donor Portal and Admin Verification Dashboard.
- Receipt Verification Flow: Donors submit pledges with transaction references and receipt uploads; admins review oldest-first pending pledges.
- Automatic Goal Closure: Once a campaign hits 100% and is marked Delivered, new pledges are automatically disabled.
- Redacted Delivery Proof: Verified campaigns link directly to redacted proof documents for donor trust.
- Secured Admin Auth: Protected by an ADMIN_SECRET_TOKEN environment variable.

## Run Locally
### Backend (Python + SQLite)
python3 backend/server.py

### Frontend (React + Vite)
cd frontend && npm install && npm run dev

## Group 4 Team
- Muaz Tahir Aliyi — Team Lead & Integration
- Hayder — Security & Auth (ADMIN_SECRET_TOKEN)
- Abubaker — UI/UX Polish
- Mirgan — Backend / Support
- Remedan — Backend / Admin Verification
