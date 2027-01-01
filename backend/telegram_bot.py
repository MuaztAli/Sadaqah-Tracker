import json
import os
import threading
import time
import urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer

BOT_TOKEN = os.environ.get("TELEGRAM_BOT_TOKEN", "")
API_URL = os.environ.get("SADAQAH_API_URL", "https://sadaqah-tracker-api.onrender.com/api/help-requests")
OWNER_CHAT_ID = os.environ.get("OWNER_CHAT_ID", "2108947436")

if not BOT_TOKEN:
    raise SystemExit("Set TELEGRAM_BOT_TOKEN environment variable first.")

TG_API = f"https://api.telegram.org/bot{BOT_TOKEN}"

class HealthHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"Sadaqah Tracker Telegram Bot is running")
    def log_message(self, format, *args):
        return

def start_health_server():
    port = int(os.environ.get("PORT", "10000"))
    HTTPServer(("0.0.0.0", port), HealthHandler).serve_forever()

def tg_call(method, payload=None):
    data = json.dumps(payload or {}).encode("utf-8")
    req = urllib.request.Request(
        f"{TG_API}/{method}",
        data=data,
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))

def save_help_request(category, description, contact_info):
    data = json.dumps({
        "category": category,
        "description": description,
        "contact_info": contact_info,
        "keep_private": True,
    }).encode("utf-8")
    req = urllib.request.Request(
        API_URL,
        data=data,
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.status

def main():
    threading.Thread(target=start_health_server, daemon=True).start()
    print("Sadaqah Tracker Telegram Bot is running...")
    offset = 0
    while True:
        try:
            updates = tg_call("getUpdates", {"offset": offset, "timeout": 25})
            for upd in updates.get("result", []):
                offset = upd["update_id"] + 1
                msg = upd.get("message") or {}
                chat_id = msg.get("chat", {}).get("id")
                text = (msg.get("text") or "").strip()
                user = msg.get("from") or {}
                username = user.get("username")
                contact = f"@{username}" if username else f"TG ID: {user.get('id', 'unknown')}"

                if not chat_id or not text:
                    continue

                if text.startswith("/start"):
                    tg_call("sendMessage", {
                        "chat_id": chat_id,
                        "text": (
                            "Assalamu Alaikum! This is the private Sadaqah Tracker committee bot.\n\n"
                            "Send a single message describing what help you need (and the amount needed). "
                            "Your request will be sent confidentially to the verification committee."
                        ),
                    })
                    continue

                lower = text.lower()
                category = "medical" if "med" in lower else "tuition" if "tuition" in lower or "school" in lower else "food" if "food" in lower or "iftar" in lower else "emergency"
                save_help_request(category, text, contact)

                # Forward a private notification to the owner's Telegram chat
                if OWNER_CHAT_ID:
                    try:
                        tg_call("sendMessage", {
                            "chat_id": OWNER_CHAT_ID,
                            "text": (
                                f"📩 New Private Help Request\n"
                                f"Category: {category}\n"
                                f"From: {contact}\n\n"
                                f"{text}"
                            ),
                        })
                    except Exception as notify_err:
                        print("Failed to notify owner:", notify_err)

                tg_call("sendMessage", {
                    "chat_id": chat_id,
                    "text": (
                        "JazakAllahu Khair! Your request has been sent privately to the verification committee. "
                        "They will contact you here if they need any proof or details."
                    ),
                })
        except Exception as e:
            print("Bot error:", e)
            time.sleep(3)

if __name__ == "__main__":
    main()
