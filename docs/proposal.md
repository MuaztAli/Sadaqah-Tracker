# SHI'ERA TECH-SHOW & HACKATHON 3.0 OFFICIAL PROJECT PROPOSAL

## Transparent Campus Sadaqah & Emergency Aid Tracker
*A dignified, accountable, and mobile-first platform for student-led charity at Jimma University*

| Field | Details |
| :--- | :--- |
| **Event** | Shi'era Tech-Show & Hackathon 3.0 (December 16, 2026) |
| **Team** | Group 4 — JIT Campus |
| **Submission Type** | Original Project Built from Scratch |
| **Status** | Committee Proposal |

## 1. Team Members (Group 4)
| Student Name | Role | Telegram | Focus Area |
| :--- | :--- | :--- | :--- |
| **Muaz Tahir** | Group Leader | @Alhamdulilahfora | Backend & Database |
| **Mirgan usman** | Team Member | @Dayof10 | UI Support & Admin Verification |
| **Hayder Abajebel** | Team Member | @al_asad1001 | API Integration & Admin Logic |
| **Abubekr Yasin** | Team Member | @Abuki3878 | Frontend & Pitch |
| **Remedan Wayu** | Team Member | @Ram2_6 | Architecture, Testing & Demo |

## 2. Problem Statement
Across Jimma University, Muslim students regularly organize emergency fundraising (Sadaqah) for classmates facing urgent financial needs such as medical expenses, tuition support, meals, or dormitory necessities. Today, these collections rely on scattered Telegram messages and informal bank transfers, creating three core challenges:
* **Lack of Visibility:** Donors rarely know how much money has already been collected or how much remains toward the goal.
* **Over-Collection & Confusion:** Forwarded messages circulate across multiple groups long after a campaign target is met, resulting in duplicate transfers.
* **Trust & Dignity Gaps:** Donors seldom receive confirmation that funds were delivered, while students in need risk losing privacy when urgent requests are shared publicly without moderation.

## 3. Proposed Solution
**Core Value:** A lightweight, mobile-first campaign board built specifically for campus student aid committees—combining verified requests, private anonymous pledges, real-time progress bars, and automatic closing at 100%.

## 4. How It Works
1. **Verify Request:** Committee reviews student need & sets clear target amount.
2. **Private Pledge:** Student donates anonymously & uploads transfer receipt/ref.
3. **Admin Confirm:** Committee checks receipt; live progress bar updates instantly.
4. **Auto-Close:** Locks at 100% goal & marks campaign Delivered / Confirmed.

## 5. Core Features (MVP Scope)
* **Verified Campaign Board:** Displays approved campus aid requests with target amount, amount raised, remaining balance, live progress bar, and committee verification badge.
* **Anonymous Quick-Pledge Form:** Lets donors submit an amount privately with a transfer reference number and optional receipt screenshot—no public donor names exposed.
* **Role-Based Committee Admin Panel:** Enables authorized representatives to approve new aid requests, verify incoming receipts, and mark completed campaigns as Delivered / Confirmed.
* **Automatic Target Cap (100% Lock):** Automatically closes the pledge form once verified donations reach the campaign goal, eliminating accidental over-collection.
* **Low-Bandwidth Mobile-First Interface:** Fast, responsive web layout engineered for Android phones and campus Wi-Fi conditions.

## 6. Proposed Tech Stack
* **Frontend & UI:** HTML5, CSS3, JavaScript / React
* **Backend & API:** Node.js / Express (or Python FastAPI)
* **Database:** SQLite / PostgreSQL
* **Access Control:** Role-Based Admin Authentication

## 7. Live Stage Demo Plan (90 Seconds)
1. **Open Active Campaign:** Display a sample emergency aid request (e.g., 1,000 ETB medical support, currently at 800 ETB raised).
2. **Submit Anonymous Pledge:** On a smartphone, a teammate submits a private 200 ETB pledge with a sample transfer reference and receipt upload.
3. **Committee Verification:** Another teammate on the Admin Dashboard clicks **Approve & Verify Pledge**.
4. **Watch Live Auto-Close:** The audience watches the progress bar hit 100%, the pledge form lock automatically, and the status change to Delivered / Confirmed.

## 8. Operational & Security Clarifications
* **Non-Custodial Companion Platform:** Does not replace CBE Mobile or telebirr; adds transparency, verification, and auto-closing on top of existing banking apps.
* **Custody & Recipient Privacy:** Donations are collected into the committee's Student Welfare Fund account rather than the recipient's personal account.
* **Late Transfer Handling:** If a donor transfers funds after a campaign closes at 100%, the committee verifies the receipt and either refunds or—with permission—reallocates it to another active request.
* **Live Demo Setup:** Stage demonstrations use sample campaigns and mock receipts to protect privacy and avoid network delays.
