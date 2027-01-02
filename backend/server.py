import base64
from email.parser import BytesParser
from email.policy import default as email_default
import hashlib
import json
import os
import re
import uuid
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

from database import get_conn, init_db, normalize_reference, review_pledge_transaction

PORT = int(os.environ.get("PORT", "8000"))
ADMIN_TOKEN = os.environ.get("ADMIN_SECRET_TOKEN", "demo-admin-token-group4")
UPLOAD_DIR = os.environ.get("UPLOAD_DIR", os.path.join(os.path.dirname(__file__), "uploads"))
RECEIPTS_DIR = os.path.join(UPLOAD_DIR, "receipts")
os.makedirs(RECEIPTS_DIR, exist_ok=True)


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def ensure_default_admin():
    conn = get_conn()
    try:
        exists = conn.execute("SELECT COUNT(*) FROM admins").fetchone()[0]
        if exists == 0:
            conn.execute(
                "INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
                ("Group 4 Committee", "admin@sadaqah.ju", hash_password("group4demo"), "committee"),
            )
            conn.commit()
    finally:
        conn.close()



def _ensure_history_and_tg(conn):
    conn.execute("""
        CREATE TABLE IF NOT EXISTS admin_history (
            id SERIAL PRIMARY KEY,
            action TEXT NOT NULL,
            target_type TEXT NOT NULL,
            target_id INTEGER,
            details TEXT,
            created_at TEXT NOT NULL
        )
    """)
    try:
        conn.execute("ALTER TABLE help_requests ADD COLUMN telegram_chat_id TEXT")
        conn.commit()
    except Exception:
        conn.rollback()
    try:
        conn.execute("ALTER TABLE help_requests ADD COLUMN decision_reason TEXT")
        conn.commit()
    except Exception:
        conn.rollback()
    try:
        conn.execute("ALTER TABLE help_requests DROP CONSTRAINT IF EXISTS help_requests_status_check")
        conn.execute("ALTER TABLE help_requests ADD CONSTRAINT help_requests_status_check CHECK (status IN ('new', 'pending', 'reviewed', 'approved', 'rejected', 'closed'))")
        conn.commit()
    except Exception:
        conn.rollback()

def _log_history(conn, action, target_type, target_id, details):
    _ensure_history_and_tg(conn)
    now = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
    conn.execute(
        "INSERT INTO admin_history (action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?)",
        (action, target_type, target_id, details, now),
    )

def _notify_telegram(chat_id, text):
    token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    if not token or not chat_id:
        return False
    try:
        import urllib.request as _ureq
        data = json.dumps({"chat_id": str(chat_id), "text": text}).encode("utf-8")
        req = _ureq.Request(
            f"https://api.telegram.org/bot{token}/sendMessage",
            data=data,
            headers={"Content-Type": "application/json"},
        )
        with _ureq.urlopen(req, timeout=10):
            return True
    except Exception as e:
        print("Telegram notify error:", e)
        return False

class SadaqahHandler(BaseHTTPRequestHandler):
    def _send_json(self, status_code: int, payload: dict):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.end_headers()
        self.wfile.write(body)

    def _error(self, status_code: int, code: str, message: str):
        self._send_json(status_code, {"error": {"code": code, "message": message}})

    def _is_admin(self) -> bool:
        auth = self.headers.get("Authorization", "")
        return auth == f"Bearer {ADMIN_TOKEN}"

    def _read_json(self):
        length = int(self.headers.get("Content-Length", "0"))
        if length == 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw)

    def do_OPTIONS(self):
        self._send_json(200, {"ok": True})

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        qs = parse_qs(parsed.query)

        # Protected receipt image route (requires admin Bearer token)
        if path.startswith("/uploads/receipts/"):
            if not self._is_admin():
                return self._error(401, "UNAUTHORIZED", "Missing or invalid admin token.")
            filename = os.path.basename(path)
            filepath = os.path.join(RECEIPTS_DIR, filename)
            if not os.path.isfile(filepath):
                return self._error(404, "NOT_FOUND", "Receipt file not found.")
            ext = os.path.splitext(filename)[1].lower()
            ctype = "image/png" if ext == ".png" else ("image/webp" if ext == ".webp" else "image/jpeg")
            with open(filepath, "rb") as f:
                data = f.read()
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Headers", "Authorization")
            self.end_headers()
            self.wfile.write(data)
            return

        # GET /api/pledges/status?ref=FT...
        if path == "/api/pledges/status":
            qs = parse_qs(urlparse(self.path).query)
            ref = (qs.get("ref", [""])[0]).strip()
            if not ref:
                return self._error(400, "VALIDATION_ERROR", "ref query parameter is required.")
            conn = get_conn()
            try:
                row = conn.execute(
                    "SELECT id, campaign_id, amount, reference_number, status, rejection_reason, created_at FROM pledges WHERE reference_number = ?",
                    (ref,),
                ).fetchone()
                if not row:
                    return self._error(404, "NOT_FOUND", "No pledge found with that reference number.")
                return self._send_json(200, dict(row))
            finally:
                conn.close()

                # GET /api/admin/history (admin-only audit log)
        if path == "/api/admin/history":
            if not self._is_admin():
                return self._error(401, "UNAUTHORIZED", "Admin token required.")
            conn = get_conn()
            try:
                _ensure_history_and_tg(conn)
                rows = conn.execute(
                    "SELECT id, action, target_type, target_id, details, created_at FROM admin_history ORDER BY id DESC LIMIT 50"
                ).fetchall()
                history = [
                    {
                        "id": r[0],
                        "action": r[1],
                        "target_type": r[2],
                        "target_id": r[3],
                        "details": r[4],
                        "created_at": r[5],
                    }
                    for r in rows
                ]
                return self._send_json(200, {"history": history})
            finally:
                conn.close()

        # GET /api/admin/help-requests (admin-only)
        if path == "/api/admin/help-requests":
            auth = self.headers.get("Authorization", "")
            if auth != f"Bearer {ADMIN_TOKEN}":
                return self._error(401, "UNAUTHORIZED", "Admin token required.")
            conn = get_conn()
            try:
                rows = conn.execute(
                    "SELECT id, category, description, contact_info, keep_private, status, created_at "
                    "FROM help_requests ORDER BY id DESC"
                ).fetchall()
                return self._send_json(200, {
                    "help_requests": [dict(r) for r in rows]
                })
            finally:
                conn.close()

                # GET /api/campaigns
        if path == "/api/campaigns":
            conn = get_conn()
            try:
                rows = conn.execute("SELECT * FROM campaigns ORDER BY id DESC").fetchall()
                campaigns = [
                    {
                        "id": r["id"],
                        "title": r["title"],
                        "category": r["category"],
                        "target_amount": r["target_amount"],
                        "verified_amount": r["verified_amount"],
                        "remaining_amount": max(0, r["target_amount"] - r["verified_amount"]),
                        "status": r["status"],
                        "proof_image_url": r["proof_image_url"],
                        "description": r["description"] if "description" in r.keys() else "",
                        "account_info": r["account_info"] if "account_info" in r.keys() else "",
                        "photo_url": r["photo_url"] if "photo_url" in r.keys() else None,
                        "created_at": r["created_at"],
                    }
                    for r in rows
                ]
                return self._send_json(200, {"campaigns": campaigns})
            except Exception as e:
                import traceback; traceback.print_exc()
                return self._error(500, "SERVER_ERROR", "Failed to load campaigns.")
            finally:
                conn.close()

        # GET /api/campaigns/{id}
        m = re.match(r"^/api/campaigns/(\d+)$", path)
        if m:
            cid = int(m.group(1))
            conn = get_conn()
            try:
                r = conn.execute("SELECT * FROM campaigns WHERE id = ?", (cid,)).fetchone()
                if not r:
                    return self._error(404, "NOT_FOUND", "Campaign not found.")
                return self._send_json(
                    200,
                    {
                        "id": r["id"],
                        "title": r["title"],
                        "category": r["category"],
                        "target_amount": r["target_amount"],
                        "verified_amount": r["verified_amount"],
                        "remaining_amount": max(0, r["target_amount"] - r["verified_amount"]),
                        "status": r["status"],
                        "proof_image_url": r["proof_image_url"],
                        "description": r["description"] if "description" in r.keys() else "",
                        "account_info": r["account_info"] if "account_info" in r.keys() else "",
                        "photo_url": r["photo_url"] if "photo_url" in r.keys() else None,
                        "created_at": r["created_at"],
                    },
                )
            finally:
                conn.close()

        # GET /api/admin/pledges?status=pending (oldest first, includes campaign_status)
        if path == "/api/admin/pledges":
            if not self._is_admin():
                return self._error(401, "UNAUTHORIZED", "Missing or invalid admin token.")
            status_filter = qs.get("status", ["pending"])[0]
            if status_filter != "pending":
                return self._error(400, "VALIDATION_ERROR", "status must be 'pending'.")
            conn = get_conn()
            try:
                rows = conn.execute(
                    """
                    SELECT p.*, c.status AS campaign_status
                    FROM pledges p
                    JOIN campaigns c ON c.id = p.campaign_id
                    WHERE p.status = 'pending'
                    ORDER BY p.id ASC
                    """
                ).fetchall()
                pledges = [
                    {
                        "id": r["id"],
                        "campaign_id": r["campaign_id"],
                        "campaign_status": r["campaign_status"],
                        "amount": r["amount"],
                        "reference_number": r["reference_number"],
                        "receipt_url": r["receipt_url"],
                        "is_anonymous": bool(r["is_anonymous"]),
                        "status": r["status"],
                        "created_at": r["created_at"],
                    }
                    for r in rows
                ]
                return self._send_json(200, {"pledges": pledges})
            finally:
                conn.close()

        return self._error(404, "NOT_FOUND", "Endpoint not found.")

    def do_POST(self):
        path = urlparse(self.path).path

        # POST /api/admin/login
        if path == "/api/admin/login":
            try:
                body = self._read_json()
            except Exception as e:
                import traceback; traceback.print_exc()
                return self._error(400, "VALIDATION_ERROR", "Invalid JSON body.")
            email = str(body.get("email", "")).strip().lower()
            password = str(body.get("password", ""))
            if not email or not password:
                return self._error(400, "VALIDATION_ERROR", "Email and password are required.")
            conn = get_conn()
            try:
                admin = conn.execute(
                    "SELECT id, name, email, role, password_hash FROM admins WHERE lower(email) = ?", (email,)
                ).fetchone()
                if not admin or admin["password_hash"] != hash_password(password):
                    return self._error(401, "INVALID_CREDENTIALS", "Invalid email or password.")
                return self._send_json(
                    200,
                    {
                        "token": ADMIN_TOKEN,
                        "admin": {"id": admin["id"], "name": admin["name"], "role": admin["role"]},
                    },
                )
            finally:
                conn.close()

        # POST /api/admin/campaigns
        if path == "/api/admin/campaigns":
            if not self._is_admin():
                return self._error(401, "UNAUTHORIZED", "Missing or invalid admin token.")
            try:
                body = self._read_json()
            except Exception as e:
                import traceback; traceback.print_exc()
                return self._error(400, "VALIDATION_ERROR", "Invalid JSON body.")
            title = str(body.get("title", "")).strip()
            category = str(body.get("category", "")).strip()
            target_amount = body.get("target_amount")
            proof_image_url = body.get("proof_image_url")
            description = str(body.get("description") or "").strip()
            account_info = str(body.get("account_info") or "").strip()
            photo_url = str(body.get("photo_url") or "").strip()
            if not title or not category or not isinstance(target_amount, int) or target_amount <= 0:
                return self._error(
                    400, "VALIDATION_ERROR", "title, category, and positive whole number target_amount are required."
                )
            now = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
            conn = get_conn()
            try:
                cur = conn.execute(
                    """
                    INSERT INTO campaigns (title, category, target_amount, verified_amount, status, proof_image_url, description, account_info, photo_url, created_at)
                    VALUES (?, ?, ?, 0, 'open', ?, ?, ?, ?, ?)
                    """,
                    (title, category, target_amount, proof_image_url, description, account_info, photo_url, now),
                )
                conn.commit()
                return self._send_json(
                    201,
                    {
                        "id": cur.lastrowid,
                        "title": title,
                        "category": category,
                        "target_amount": target_amount,
                        "verified_amount": 0,
                        "remaining_amount": target_amount,
                        "status": "open",
                        "proof_image_url": proof_image_url,
                        "description": description,
                        "account_info": account_info,
                        "photo_url": photo_url,
                        "created_at": now,
                    },
                )
            finally:
                conn.close()

        # POST /api/help-requests (public, private submission to committee)
                        # POST /api/admin/help-requests/<id>/decision (admin-only: approve/reject + auto Telegram notify)
        if path.startswith("/api/admin/help-requests/") and path.endswith("/decision"):
            if not self._is_admin():
                return self._error(401, "UNAUTHORIZED", "Admin token required.")
            try:
                req_id = int(path.split("/")[4])
                length = int(self.headers.get("Content-Length", "0"))
                raw = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
                body = json.loads(raw)
            except Exception:
                return self._error(400, "INVALID_REQUEST", "Invalid ID or JSON.")
            action = str(body.get("action") or "").strip().lower()
            reason = str(body.get("reason") or "").strip()
            if action not in ("approve", "reject"):
                return self._error(400, "INVALID_ACTION", "Action must be 'approve' or 'reject'.")
            new_status = "approved" if action == "approve" else "rejected"
            conn = get_conn()
            try:
                _ensure_history_and_tg(conn)
                row = conn.execute(
                    "SELECT category, contact_info, telegram_chat_id FROM help_requests WHERE id = ?",
                    (req_id,),
                ).fetchone()
                if not row:
                    return self._error(404, "NOT_FOUND", "Help request not found.")
                cat, contact, tg_chat_id = row[0], row[1], row[2]
                conn.execute(
                    "UPDATE help_requests SET status = ?, decision_reason = ? WHERE id = ?",
                    (new_status, reason, req_id),
                )
                detail = f"Help Request #{req_id} ({cat}, {contact}) {new_status}" + (f" — Reason: {reason}" if reason else "")
                _log_history(conn, new_status, "help_request", req_id, detail)
                conn.commit()
            finally:
                conn.close()
            notified = False
            if tg_chat_id:
                if action == "approve":
                    msg_text = "✅ Assalamu Alaikum! Your help request has been APPROVED by the Verification Committee."
                    if reason:
                        msg_text += f"\n\nNote: {reason}"
                else:
                    msg_text = "❌ Assalamu Alaikum. Your help request could not be approved at this time."
                    if reason:
                        msg_text += f"\n\nReason: {reason}"
                notified = _notify_telegram(tg_chat_id, msg_text)
            return self._send_json(200, {"ok": True, "status": new_status, "notified": notified})

        # POST /api/admin/help-requests/<id>/delete (admin-only)
        if path.startswith("/api/admin/help-requests/") and path.endswith("/delete"):
            if not self._is_admin():
                return self._error(401, "UNAUTHORIZED", "Admin token required.")
            try:
                req_id = int(path.split("/")[4])
            except Exception:
                return self._error(400, "INVALID_ID", "Invalid request ID.")
            conn = get_conn()
            try:
                conn.execute("DELETE FROM help_requests WHERE id = ?", (req_id,))
                conn.commit()
            finally:
                conn.close()
            return self._send_json(200, {"ok": True})

        if path == "/api/help-requests":
            try:
                length = int(self.headers.get("Content-Length", "0"))
                raw = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
                body = json.loads(raw)
            except Exception:
                return self._error(400, "INVALID_JSON", "Request body must be valid JSON.")

            category = str(body.get("category") or "emergency").strip()
            description = str(body.get("description") or "").strip()
            contact_info = str(body.get("contact_info") or "").strip()
            keep_private = 1 if body.get("keep_private", True) else 0
            telegram_chat_id = str(body.get("telegram_chat_id") or "").strip()

            if not description or not contact_info:
                return self._error(400, "VALIDATION_ERROR", "Description and contact info are required.")

            now = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
            conn = get_conn()
            try:
                _ensure_history_and_tg(conn)
                cur = conn.execute(
                    "INSERT INTO help_requests (category, description, contact_info, keep_private, status, created_at, telegram_chat_id) "
                    "VALUES (?, ?, ?, ?, 'new', ?, ?) RETURNING id",
                    (category, description, contact_info, keep_private, now, telegram_chat_id),
                )
                row = cur.fetchone()
                new_id = row[0] if row else cur.lastrowid
                conn.commit()
                return self._send_json(201, {
                    "help_request": {
                        "id": new_id,
                        "category": category,
                        "status": "new",
                        "created_at": now,
                    }
                })
            finally:
                conn.close()

                # POST /api/campaigns/{id}/pledges (multipart/form-data required, receipt required)
        m = re.match(r"^/api/campaigns/(\d+)/pledges$", path)
        if m:
            cid = int(m.group(1))
            ctype = self.headers.get("Content-Type", "")
            if "multipart/form-data" not in ctype:
                return self._error(400, "VALIDATION_ERROR", "Request must use multipart/form-data with a receipt image.")

            content_length = int(self.headers.get("Content-Length", "0"))
            raw_body = self.rfile.read(content_length)
            msg = BytesParser(policy=email_default).parsebytes(
                f"Content-Type: {ctype}\r\nMIME-Version: 1.0\r\n\r\n".encode("utf-8") + raw_body
            )
            fields = {}
            receipt_filename = None
            receipt_bytes = None
            for part in msg.iter_parts():
                cd = part.get("Content-Disposition", "")
                if "form-data" not in cd:
                    continue
                name = part.get_param("name", header="Content-Disposition")
                filename = part.get_filename()
                if name == "receipt" and filename:
                    receipt_filename = filename
                    receipt_bytes = part.get_payload(decode=True)
                elif name:
                    fields[name] = part.get_content()

            try:
                amount = int(fields.get("amount", "0"))
            except ValueError:
                return self._error(400, "VALIDATION_ERROR", "amount must be a whole number above 0.")
            ref = normalize_reference(str(fields.get("reference_number", "")))
            anon_val = str(fields.get("is_anonymous", "true")).lower()
            is_anonymous = 0 if anon_val in ("false", "0", "no") else 1

            if amount <= 0:
                return self._error(400, "VALIDATION_ERROR", "amount must be a whole number above 0.")
            if not ref.startswith("FT"):
                return self._error(400, "VALIDATION_ERROR", "reference_number must start with FT.")

            if not receipt_filename or receipt_bytes is None:
                return self._error(400, "VALIDATION_ERROR", "receipt image file is required.")

            ext = os.path.splitext(receipt_filename)[1].lower()
            if ext not in (".jpg", ".jpeg", ".png", ".webp"):
                return self._error(400, "VALIDATION_ERROR", "receipt must be an image file (.jpg, .png, .webp).")

            mime = "image/png" if ext == ".png" else ("image/webp" if ext == ".webp" else "image/jpeg")
            b64 = base64.b64encode(receipt_bytes).decode("ascii")
            receipt_url = f"data:{mime};base64,{b64}"

            conn = get_conn()
            try:
                campaign = conn.execute("SELECT status FROM campaigns WHERE id = ?", (cid,)).fetchone()
                if not campaign:
                    return self._error(404, "NOT_FOUND", "No such campaign.")
                if campaign["status"] != "open":
                    return self._error(409, "CAMPAIGN_LOCKED", "This campaign has reached its goal.")

                # Checks all pledges (including rejected) so FT... numbers cannot be reused
                dup = conn.execute("SELECT id FROM pledges WHERE reference_number = ?", (ref,)).fetchone()
                if dup:
                    return self._error(409, "DUPLICATE_REFERENCE", "The FT... number was already used.")

                now = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
                cur = conn.execute(
                    """
                    INSERT INTO pledges (campaign_id, amount, reference_number, receipt_url, is_anonymous, status, created_at)
                    VALUES (?, ?, ?, ?, ?, 'pending', ?)
                    """,
                    (cid, amount, ref, receipt_url, is_anonymous, now),
                )
                conn.commit()
                return self._send_json(
                    201, {"id": cur.lastrowid, "campaign_id": cid, "amount": amount, "status": "pending"}
                )
            finally:
                conn.close()

        # POST /api/admin/campaigns/{id}/deliver
        m = re.match(r"^/api/admin/campaigns/(\d+)/deliver$", path)
        if m:
            if not self._is_admin():
                return self._error(401, "UNAUTHORIZED", "Missing or invalid admin token.")
            cid = int(m.group(1))
            conn = get_conn()
            try:
                campaign = conn.execute("SELECT status FROM campaigns WHERE id = ?", (cid,)).fetchone()
                if not campaign:
                    return self._error(404, "NOT_FOUND", "No such campaign.")
                if campaign["status"] == "open":
                    return self._error(409, "NOT_CLOSED", "Campaign is still open.")
                if campaign["status"] == "delivered":
                    return self._error(409, "ALREADY_DELIVERED", "Already marked delivered.")

                conn.execute("UPDATE campaigns SET status = 'delivered' WHERE id = ?", (cid,))
                conn.commit()
                return self._send_json(200, {"id": cid, "status": "delivered"})
            finally:
                conn.close()

        return self._error(404, "NOT_FOUND", "Endpoint not found.")

    def do_PATCH(self):
        # PATCH /api/admin/pledges/{id}
        # PATCH /api/admin/campaigns/{id}
        mc = re.match(r"^/api/admin/campaigns/(\d+)$", urlparse(self.path).path)
        if mc:
            if not self._is_admin():
                return self._error(401, "UNAUTHORIZED", "Missing or invalid admin token.")
            cid = int(mc.group(1))
            try:
                body = self._read_json()
            except Exception as e:
                import traceback; traceback.print_exc()
                return self._error(400, "VALIDATION_ERROR", "Invalid JSON body.")
            conn = get_conn()
            try:
                row = conn.execute("SELECT * FROM campaigns WHERE id = ?", (cid,)).fetchone()
                if not row:
                    return self._error(404, "NOT_FOUND", "Campaign not found.")
                description = str(body.get("description", row["description"] or "")).strip()
                account_info = str(body.get("account_info", row["account_info"] or "")).strip()
                photo_url = str(body.get("photo_url", row["photo_url"] or "")).strip()
                conn.execute(
                    "UPDATE campaigns SET description = ?, account_info = ?, photo_url = ? WHERE id = ?",
                    (description, account_info, photo_url, cid),
                )
                conn.commit()
                updated = conn.execute("SELECT * FROM campaigns WHERE id = ?", (cid,)).fetchone()
                return self._send_json(200, dict(updated))
            finally:
                conn.close()

        m = re.match(r"^/api/admin/pledges/(\d+)$", urlparse(self.path).path)
        if m:
            if not self._is_admin():
                return self._error(401, "UNAUTHORIZED", "Missing or invalid admin token.")
            pid = int(m.group(1))
            try:
                body = self._read_json()
            except Exception as e:
                import traceback; traceback.print_exc()
                return self._error(400, "VALIDATION_ERROR", "Invalid JSON body.")
            action = body.get("action", "")
            reason = str(body.get("reason") or "").strip()
            status_code, payload = review_pledge_transaction(pid, action)
            if status_code == 200 and action == "reject" and reason:
                conn = get_conn()
                try:
                    conn.execute("UPDATE pledges SET rejection_reason = ? WHERE id = ?", (reason, pid))
                    conn.commit()
                    if isinstance(payload, dict):
                        payload["rejection_reason"] = reason
                finally:
                    conn.close()
            return self._send_json(status_code, payload)

        return self._error(404, "NOT_FOUND", "Endpoint not found.")


def run():
    init_db()
    ensure_default_admin()
    server = ThreadingHTTPServer(("0.0.0.0", PORT), SadaqahHandler)
    print(f"Sadaqah-Tracker backend running on http://localhost:{PORT}")
    print("Default demo admin -> email: admin@sadaqah.ju | password: group4demo")
    server.serve_forever()


if __name__ == "__main__":
    run()
