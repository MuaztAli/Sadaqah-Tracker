# System Architecture — Transparent Campus Sadaqah & Emergency Aid Tracker

## Overview
A lightweight, non-custodial tracking and verification web app for **Shi’era Tech-Show & Hackathon 3.0 (Group 4)**. It works alongside CBE Mobile and telebirr to add live transparency, receipt verification, recipient privacy, and automatic 100% campaign closing.

## Two-Layer Proof System
1. **Private Full Proof (Committee Only):** Unedited medical bills, prescriptions, tuition slips, or situation photos uploaded privately for admin verification.
2. **Redacted Proof (Public Donors):** Optional blurred/anonymous proof (`proof_image_url`) showing the official stamp, date, and target cost with personal identifiers hidden.

## Core Database Schema
- **`campaigns`**: `id`, `title`, `category`, `target_amount`, `verified_amount`, `status`, `proof_image_url`, `created_at`
- **`pledges`**: `id`, `campaign_id`, `amount`, `reference_number` (UNIQUE — prevents duplicate `FT...` submissions), `receipt_url`, `is_anonymous`, `status`, `created_at`
- **`admins`**: `id`, `name`, `email`, `password_hash`, `role`

## Core Flow
1. Committee creates a campaign with a target amount and optional redacted proof image.
2. Student donor transfers funds via CBE Mobile / telebirr, then submits a pledge with the `FT...` reference number and receipt.
3. Admin verifies the receipt, approves or rejects the pledge, and updates `verified_amount`.
4. Campaign **auto-closes at 100%** of the target amount to prevent over-collection.
5. Admin marks the campaign **Delivered / Confirmed** once funds reach the student.
