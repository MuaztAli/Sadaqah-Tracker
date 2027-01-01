import os
import sqlite3
from datetime import datetime, timezone

DB_PATH = os.environ.get("DB_PATH", os.path.join(os.path.dirname(__file__), "sadaqah.db"))


def get_conn():
    conn = sqlite3.connect(DB_PATH, timeout=10.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db():
    conn = get_conn()
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS campaigns (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                category TEXT NOT NULL,
                target_amount INTEGER NOT NULL CHECK(target_amount > 0),
                verified_amount INTEGER NOT NULL DEFAULT 0,
                status TEXT NOT NULL DEFAULT 'open'
                    CHECK(status IN ('open', 'closed', 'delivered')),
                proof_image_url TEXT,
                description TEXT DEFAULT '',
                account_info TEXT DEFAULT '',
                photo_url TEXT DEFAULT '',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS pledges (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                campaign_id INTEGER NOT NULL,
                amount INTEGER NOT NULL CHECK(amount > 0),
                reference_number TEXT NOT NULL UNIQUE,
                receipt_url TEXT NOT NULL,
                is_anonymous INTEGER NOT NULL DEFAULT 1,
                status TEXT NOT NULL DEFAULT 'pending'
                    CHECK(status IN ('pending', 'approved', 'rejected')),
                rejection_reason TEXT DEFAULT '',
                created_at TEXT NOT NULL,
                FOREIGN KEY (campaign_id) REFERENCES campaigns(id)
            );

            CREATE TABLE IF NOT EXISTS admins (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'committee'
            );

            CREATE TABLE IF NOT EXISTS help_requests (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                category TEXT NOT NULL,
                description TEXT NOT NULL,
                contact_info TEXT NOT NULL,
                keep_private INTEGER NOT NULL DEFAULT 1,
                status TEXT NOT NULL DEFAULT 'new'
                    CHECK(status IN ('new', 'reviewed', 'closed')),
                created_at TEXT NOT NULL
            );
            """
        )


        # Safe migration for existing databases missing new campaign columns
        for col_def in (
            "description TEXT DEFAULT ''",
            "account_info TEXT DEFAULT ''",
            "photo_url TEXT DEFAULT ''",
        ):
            try:
                conn.execute(f"ALTER TABLE campaigns ADD COLUMN {col_def};")
            except sqlite3.OperationalError:
                pass

        try:
            conn.execute("ALTER TABLE pledges ADD COLUMN rejection_reason TEXT DEFAULT '';")
        except sqlite3.OperationalError:
            pass

        # Seed one demo campaign if empty (800 / 1000 ETB open for the 90-second demo)
        existing = conn.execute("SELECT COUNT(*) FROM campaigns").fetchone()[0]
        if existing == 0:
            now = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
            conn.execute(
                """
                INSERT INTO campaigns (title, category, target_amount, verified_amount, status, proof_image_url, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                ("Emergency medical support", "medical", 1000, 800, "open", "/proofs/redacted-1.jpg", now),
            )
        conn.commit()
    finally:
        conn.close()


def normalize_reference(ref: str) -> str:
    """Remove spaces and convert to uppercase before duplicate checking."""
    return "".join(ref.split()).upper()


def review_pledge_transaction(pledge_id: int, action: str):
    """
    Atomically approve or reject a pledge.
    If approving pushes verified_amount >= target_amount, auto-close the campaign.
    Returns (status_code, payload).
    """
    if action not in ("approve", "reject"):
        return 400, {"error": {"code": "VALIDATION_ERROR", "message": "Action must be 'approve' or 'reject'."}}

    conn = get_conn()
    try:
        conn.execute("BEGIN IMMEDIATE")

        pledge = conn.execute("SELECT * FROM pledges WHERE id = ?", (pledge_id,)).fetchone()
        if not pledge:
            conn.rollback()
            return 404, {"error": {"code": "NOT_FOUND", "message": "No such pledge."}}

        if pledge["status"] != "pending":
            conn.rollback()
            return 409, {"error": {"code": "ALREADY_REVIEWED", "message": "Pledge has already been reviewed."}}

        campaign = conn.execute("SELECT * FROM campaigns WHERE id = ?", (pledge["campaign_id"],)).fetchone()
        if not campaign:
            conn.rollback()
            return 404, {"error": {"code": "NOT_FOUND", "message": "No such campaign."}}

        if action == "reject":
            conn.execute("UPDATE pledges SET status = 'rejected' WHERE id = ?", (pledge_id,))
            conn.commit()
            return 200, {
                "pledge": {"id": pledge_id, "status": "rejected"},
                "campaign": {
                    "id": campaign["id"],
                    "verified_amount": campaign["verified_amount"],
                    "target_amount": campaign["target_amount"],
                    "status": campaign["status"],
                },
            }

        # Action == "approve"
        if campaign["status"] != "open":
            conn.rollback()
            return 409, {"error": {"code": "CAMPAIGN_LOCKED", "message": "This campaign has reached its goal."}}

        new_verified = campaign["verified_amount"] + pledge["amount"]
        new_status = "closed" if new_verified >= campaign["target_amount"] else "open"

        conn.execute("UPDATE pledges SET status = 'approved' WHERE id = ?", (pledge_id,))
        conn.execute(
            "UPDATE campaigns SET verified_amount = ?, status = ? WHERE id = ?",
            (new_verified, new_status, campaign["id"]),
        )
        conn.commit()

        return 200, {
            "pledge": {"id": pledge_id, "status": "approved"},
            "campaign": {
                "id": campaign["id"],
                "verified_amount": new_verified,
                "target_amount": campaign["target_amount"],
                "status": new_status,
            },
        }
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
