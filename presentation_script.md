# Sadaqah Tracker — Group 4 Presentation & Defense Script

## 1. Opening Hook (30 Seconds)
> "Assalamu Alaikum and good [morning/afternoon], everyone. We are Group 4 from Jimma University, and we built **Sadaqah Tracker** — a privacy-first, transparent campus charity platform.
>
> In campus charity drives, students want to help each other, but two problems always get in the way: **donors want proof their money arrived**, and **students who need help want their dignity and privacy protected**. Our app solves both."

---

## 2. Live Demo Flow (3–4 Minutes)

### Step A: Home Page & Accessibility (30s)
- Open `https://sadaqah-tracker.onrender.com`
- Point out:
  - Clean 3-step explanation of how it works
  - Anonymous recent verified pledges feed
  - **Language switcher (`EN / OM / AM`)** and **Dark Mode** for Jimma University students

### Step B: Donor Portal, Auto-Closed Goals & Privacy (80s)
- Browse an active campaign with a live progress bar (e.g., `800 / 1,000 ETB`).
- Show how a donor submits an **anonymous pledge** with a transaction reference and receipt screenshot.
- Use the **Anonymous Pledge Status Checker** with a reference code to show it returns **minimum status only** (Verified / Pending / Rejected) — never donor phone numbers or receipt files.
- **Closed Campaign & General Fund Talking Point (20s):** Show what happens when someone clicks an older Telegram campaign link (e.g., `?campaign=19`) after it reaches 100%:
  - The link never breaks (shows `1,000 / 1,000 ETB — Goal Reached ✅`).
  - Displays the encouraging Hadith in **Arabic + EN / OM / AM** so donors aren't discouraged.
  - Shows the **`Donate to General Fund →`** button routing them to a separately tracked campaign with full receipt verification.

### Step C: Private Telegram Help Request Bot (60s)
- Explain how a student in need messages the **private committee Telegram bot**.
- Show that the message is **never public** — it goes privately to:
  1. The **Admin Verification Dashboard** (saved in **PostgreSQL** with `telegram_chat_id`)
  2. The **committee owner's Telegram chat** immediately
- Mention that **UptimeRobot** keeps the bot awake 24/7 so requests arrive instantly.

### Step D: Admin Verification Dashboard & Auto-Notifications (60s)
- Log in to the protected Admin Dashboard.
- Point out:
  - **Private Help Requests** with one-click *Message on Telegram*, *Create Campaign from This*, *Approve*, *Reject*, and *Delete*.
  - **Automatic Telegram Notifications**: Clicking **Approve** or **Reject** immediately updates the database, sends a private Telegram message back to the student with the committee's note/reason, and records the action in **Recent Activity History**.
  - **Receipt images stored reliably** as base64 data URLs (so Render restarts never lose proof images).
  - **Confirmation popups** on every critical action (*Mark Delivered*, *Approve*, *Reject*, *Delete*) to prevent accidental changes.

---

## 3. Slide Deck Highlights to Include
- **Donor Flow Slide:** Add visual flow: `Goal Reached (Auto-Closed) → Hadith Reminder (AR / EN / OM / AM) → Donate to General Fund →`
- **Impact / UX Slide:** Highlight **"Zero Dead-End Links"** for campaigns shared on Telegram.

---

## 4. Tough Questions & Strong Answers

### Q1: "Why did you store receipt images as base64 in the database instead of normal files on the server?"
**Answer:**
> "On free cloud hosting like Render, the local disk is ephemeral — every restart or redeploy wipes uploaded files. Storing receipt images as base64 data URLs inside the PostgreSQL database guarantees zero lost receipts for our MVP. For full production scale, we would move them to dedicated object storage like Cloudinary or AWS S3 with signed URLs."

### Q2: "How do you protect donor and beneficiary privacy?"
**Answer:**
> "Three ways:
> 1. Students requesting help contact a **private Telegram bot**, never a public form.
> 2. Receipt images are protected behind **admin Bearer token authentication** — donors cannot view each other's receipts.
> 3. Public pledge status lookups only return the status (*Pending / Verified / Rejected*) using a reference code, never personal details."

### Q3: "How does the committee keep an audit trail of decisions?"
**Answer:**
> "Every time an admin approves or rejects a help request, the backend writes an immutable entry into the `admin_history` PostgreSQL table with the action, target ID, timestamp, and reason. It is displayed live in the **Recent Activity History** panel on the Admin Dashboard."

### Q4: "What stops a donor from submitting a fake receipt screenshot?"
**Answer:**
> "Every pledge starts as **Pending** and is never added to the public campaign total until a human committee admin manually checks the receipt and transaction reference number against the bank/Telebirr record, then clicks **Approve** (with a confirmation prompt). Rejected pledges include a clear reason."

### Q5: "What happens if an admin accidentally clicks Delete or Mark Delivered?"
**Answer:**
> "All critical admin actions — **Mark Delivered**, **Approve**, **Reject**, and **Delete Help Request** — require an explicit confirmation dialog before executing."

### Q6: "Why do you close the student's campaign if you still encourage people to donate?"
**Answer:**
> "We preserve **financial accountability** through auto-closure (no extra money is collected in that student's name) while **preventing lost donor generosity** by routing donors into a separately audited **General Fund** where every pledge still requires a receipt and reference number."

---

## 5. Quick Pre-Demo Checklist
- [ ] Delete any remaining test help requests if you want a spotless dashboard.
- [ ] Open the live site **2 minutes before presenting** so Render wakes up smoothly.
- [ ] Keep **Telegram** open on your phone to show live bot forwarding **and** automatic Approve/Reject replies!
- [ ] Have one test receipt image saved on your phone/laptop ready to upload.
- [ ] Have a backup screenshot of the **Goal Reached + General Fund button** ready for your presentation slides.
