# Sadaqah Tracker — Group 4 Presentation & Defense Script

## 1. Opening Hook (30 Seconds)
> "Assalamu Alaikum and good [morning/afternoon], everyone. We are Group 4 from Jimma University, and we built **Sadaqah Tracker** — a privacy-first, transparent campus charity platform.
>
> In campus charity drives, students want to help each other, but two problems always get in the way: **donors want proof their money arrived**, and **students who need help want their dignity and privacy protected**. Our app solves both."

## 2. Live Demo Flow (3–4 Minutes)
- **Home Page & Accessibility:** 3-step overview, anonymized verified pledges feed, **EN / OM / AM** switcher, and **Dark Mode**.
- **Donor Portal & Privacy:** Active campaigns with live progress bars, anonymous pledge submission with receipt upload, and Anonymous Pledge Status Checker.
- **Private Telegram Bot:** Student messages the private bot → saved in **PostgreSQL** with `telegram_chat_id` → forwarded privately to the committee owner.
- **Admin Verification Dashboard:** Protected by Bearer token, one-click *Message on Telegram*, *Create Campaign from This*, **Approve/Reject with automatic private Telegram notifications**, and live **Recent Activity History**.

## 3. Quick Pre-Demo Checklist
- [ ] Delete any remaining test help requests if you want a spotless dashboard.
- [ ] Open the live site 2 minutes before presenting so Render wakes up smoothly.
- [ ] Keep Telegram open on your phone to show live bot forwarding and automatic Approve/Reject replies!
