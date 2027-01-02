import re
import json
import os
import threading
import time
import urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer

BOT_TOKEN = os.environ.get("TELEGRAM_BOT_TOKEN", "")
API_URL = os.environ.get("SADAQAH_API_URL", "https://sadaqah-tracker-api.onrender.com/api/help-requests")
OWNER_CHAT_ID = os.environ.get("OWNER_CHAT_ID", "2108947436")
ADMIN_TOKEN = os.environ.get("ADMIN_TOKEN", "demo-admin-token-group4")
WEBSITE_URL = os.environ.get("SADAQAH_WEBSITE_URL", "https://sadaqah-tracker.onrender.com/?view=admin")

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


def decide_help_request(req_id, action, reason=""):
    base_url = API_URL.replace("/api/help-requests", "")
    url = f"{base_url}/api/admin/help-requests/{req_id}/decision"
    data = json.dumps({"action": action, "reason": reason}).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        method="POST",
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {ADMIN_TOKEN}",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))

def save_help_request(category, description, contact_info, telegram_chat_id=None):
    data = json.dumps({
        "category": category,
        "description": description,
        "contact_info": contact_info,
        "telegram_chat_id": str(telegram_chat_id) if telegram_chat_id else "",
        "keep_private": True,
    }).encode("utf-8")
    req = urllib.request.Request(
        API_URL,
        data=data,
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))

def main():
    threading.Thread(target=start_health_server, daemon=True).start()
    print("Sadaqah Tracker Telegram Bot is running...")
    offset = 0
    reply_map = {}  # owner_msg_id -> sender_chat_id
    while True:
        try:
            updates = tg_call("getUpdates", {"offset": offset, "timeout": 25})
            for upd in updates.get("result", []):
                offset = upd["update_id"] + 1
                cb = upd.get("callback_query")
                if cb:
                    cb_id = cb.get("id")
                    cb_data = cb.get("data", "")
                    cb_msg = cb.get("message") or {}
                    cb_chat_id = (cb_msg.get("chat") or {}).get("id")
                    cb_msg_id = cb_msg.get("message_id")
                    if cb_data.startswith("decision:") and str(cb_chat_id) == str(OWNER_CHAT_ID):
                        parts = cb_data.split(":")
                        action = parts[1] if len(parts) > 1 else ""
                        req_id = parts[2] if len(parts) > 2 else ""
                        reason = (
                            "Approved via Telegram committee review."
                            if action == "approve"
                            else "Not enough details or proof provided."
                        )
                        try:
                            decide_help_request(req_id, action, reason)
                            tg_call("answerCallbackQuery", {
                                "callback_query_id": cb_id,
                                "text": f"Request #{req_id} {action}d!",
                            })
                            if cb_msg_id:
                                orig_text = cb_msg.get("text", "")
                                status_tag = "✅ APPROVED" if action == "approve" else "❌ REJECTED"
                                tg_call("editMessageText", {
                                    "chat_id": cb_chat_id,
                                    "message_id": cb_msg_id,
                                    "text": f"{orig_text}\n\nStatus: {status_tag}",
                                })
                            if action == "approve":
                                tg_call("sendMessage", {
                                    "chat_id": cb_chat_id,
                                    "text": (
                                        f"✅ Request #{req_id} approved & student notified!\n"
                                        f"Open the Admin Dashboard to post the campaign:\n{WEBSITE_URL}"
                                    ),
                                })
                            else:
                                tg_call("sendMessage", {
                                    "chat_id": cb_chat_id,
                                    "text": f"❌ Request #{req_id} rejected, student notified, and website updated.",
                                })
                        except Exception as dec_err:
                            tg_call("answerCallbackQuery", {
                                "callback_query_id": cb_id,
                                "text": f"Error: {dec_err}",
                                "show_alert": True,
                            })
                    continue

                msg = upd.get("message") or {}
                chat_id = msg.get("chat", {}).get("id")
                text = (msg.get("text") or "").strip()
                user = msg.get("from") or {}
                username = user.get("username")
                contact = f"@{username}" if username else f"TG ID: {user.get('id', 'unknown')}"

                if not chat_id or not text:
                    continue

                # If the owner replies to a forwarded request, send it back privately to the sender
                if OWNER_CHAT_ID and str(chat_id) == str(OWNER_CHAT_ID):
                    replied = msg.get("reply_to_message") or {}
                    target_chat_id = reply_map.get(replied.get("message_id"))
                    if not target_chat_id and replied.get("text"):
                        m = re.search(r"Sender ID:\s*(\d+)", replied["text"])
                        if m:
                            target_chat_id = int(m.group(1))
                    if target_chat_id:
                        try:
                            tg_call("sendMessage", {
                                "chat_id": target_chat_id,
                                "text": f"💬 Reply from Verification Committee:\n\n{text}",
                            })
                            tg_call("sendMessage", {
                                "chat_id": chat_id,
                                "text": "✅ Reply sent privately to the sender.",
                            })
                        except Exception as reply_err:
                            tg_call("sendMessage", {
                                "chat_id": chat_id,
                                "text": f"❌ Could not send reply: {reply_err}",
                            })
                        continue
                    elif not text.startswith("/start"):
                        tg_call("sendMessage", {
                            "chat_id": chat_id,
                            "text": "ℹ️ To reply to a student privately, swipe/reply directly to their forwarded help request message.",
                        })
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

                reply_to = msg.get("reply_to_message") or {}
                reply_text = reply_to.get("text") or ""
                is_reply_to_committee = reply_text.startswith((
                    "💬 Reply from Verification Committee:",
                    "✅ Assalamu Alaikum!",
                    "❌ Assalamu Alaikum.",
                ))

                if is_reply_to_committee:
                    if OWNER_CHAT_ID:
                        try:
                            tg_call("sendMessage", {
                                "chat_id": OWNER_CHAT_ID,
                                "text": (
                                    f"💬 Reply from {contact}\n"
                                    f"Sender ID: {chat_id}\n\n"
                                    f"{text}"
                                ),
                            })
                        except Exception as notify_err:
                            print("Failed to forward reply to owner:", notify_err)
                    tg_call("sendMessage", {
                        "chat_id": chat_id,
                        "text": "✅ Your reply has been sent privately to the verification committee.",
                    })
                    continue

                lower = text.lower()
                category = "medical" if "med" in lower else "tuition" if "tuition" in lower or "school" in lower else "food" if "food" in lower or "iftar" in lower else "emergency"
                saved_req = None
                try:
                    saved_req = save_help_request(category, text, contact, chat_id)
                except Exception as save_err:
                    print("save_help_request error:", save_err)

                # Forward a private notification to the owner's Telegram chat
                if OWNER_CHAT_ID:
                    try:
                        payload = {
                            "chat_id": OWNER_CHAT_ID,
                            "text": (
                                f"📩 New Private Help Request\n"
                                f"Category: {category}\n"
                                f"From: {contact}\n"
                                f"Sender ID: {chat_id}\n\n"
                                f"{text}"
                            ),
                        }
                        req_id = None
                        if isinstance(saved_req, dict):
                            req_id = saved_req.get("id") or (saved_req.get("help_request") or {}).get("id") or (saved_req.get("request") or {}).get("id")
                        if req_id:
                            payload["reply_markup"] = {
                                "inline_keyboard": [[
                                    {"text": "✅ Approve", "callback_data": f"decision:approve:{req_id}:{chat_id}"},
                                    {"text": "❌ Reject", "callback_data": f"decision:reject:{req_id}:{chat_id}"},
                                ]]
                            }
                        res = tg_call("sendMessage", payload)
                        sent_id = (res or {}).get("result", {}).get("message_id")
                        if sent_id:
                            reply_map[sent_id] = chat_id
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
