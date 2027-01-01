import os
import sqlite3
from datetime import datetime, timezone

DATABASE_URL = os.environ.get("DATABASE_URL", "").strip()
USE_PG = DATABASE_URL.startswith("postgres://") or DATABASE_URL.startswith("postgresql://")
DB_PATH = os.environ.get("DB_PATH", os.path.join(os.path.dirname(__file__), "sadaqah.db"))

if USE_PG:
    import psycopg2
    import psycopg2.extras


class _PGRow(dict):
    def __getitem__(self, key):
        if isinstance(key, int):
            return list(self.values())[key]
        return super().__getitem__(key)


class _PGRow(dict):
    def __getitem__(self, key):
        if isinstance(key, int):
            return list(self.values())[key]
        return super().__getitem__(key)


class _PGCursorWrapper:
    def __init__(self, cur):
        self._cur = cur

    def fetchone(self):
        row = self._cur.fetchone()
        return _PGRow(row) if row is not None else None

    def fetchall(self):
        return [_PGRow(r) for r in self._cur.fetchall()]

    @property
    def lastrowid(self):
        try:
            row = self._cur.fetchone()
            if row:
                return row["id"] if isinstance(row, dict) else row[0]
        except Exception:
            pass
        return None


class _PGConnWrapper:
    def __init__(self, raw_conn):
        self._conn = raw_conn

    def _convert_sql(self, sql: str) -> str:
        s = sql.strip()
        if s.upper() == "BEGIN IMMEDIATE":
            return "BEGIN"
        # Replace SQLite ? placeholders with Postgres %s
        return sql.replace("?", "%s")

    def execute(self, sql: str, params=()):
        cur = self._conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        converted = self._convert_sql(sql)
        cur.execute(converted, params if params else None)
        return _PGCursorWrapper(cur)

    def executescript(self, script: str):
        cur = self._conn.cursor()
        cur.execute(script)

    def commit(self):
        self._conn.commit()

    def rollback(self):
        self._conn.rollback()

    def close(self):
        self._conn.close()


def get_conn():
    if USE_PG:
        raw = psycopg2.connect(DATABASE_URL)
        return _PGConnWrapper(raw)
    conn = sqlite3.connect(DB_PATH, timeout=10.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db():
    conn = get_conn()
    try:
        if USE_PG:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS campaigns (
                    id SERIAL PRIMARY KEY,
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
                    id SERIAL PRIMARY KEY,
                    campaign_id INTEGER NOT NULL REFERENCES campaigns(id),
                    amount INTEGER NOT NULL CHECK(amount > 0),
                    reference_number TEXT NOT NULL UNIQUE,
                    receipt_url TEXT NOT NULL,
                    is_anonymous INTEGER NOT NULL DEFAULT 1,
                    status TEXT NOT NULL DEFAULT 'pending'
                        CHECK(status IN ('pending', 'approved', 'rejected')),
                    rejection_reason TEXT DEFAULT '',
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS admins (
                    id SERIAL PRIMARY KEY,
                    name TEXT NOT NULL,
                    email TEXT NOT NULL UNIQUE,
                    password_hash TEXT NOT NULL,
                    role TEXT NOT NULL DEFAULT 'committee'
                );

                CREATE TABLE IF NOT EXISTS help_requests (
                    id SERIAL PRIMARY KEY,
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
            conn.commit()
        else:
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

        # Seed one demo campaign if empty
        row = conn.execute("SELECT COUNT(*) AS cnt FROM campaigns").fetchone()
        existing = row["cnt"] if USE_PG else row[0]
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
