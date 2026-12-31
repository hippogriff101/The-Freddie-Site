from flask import Flask, render_template, jsonify, send_from_directory
import json, requests, os, time
from datetime import datetime, timezone
from flask_sitemapper import Sitemapper
from dotenv import load_dotenv

load_dotenv()
HACKATIME_KEY = os.environ.get("HACKATIME_API_KEY")

def load_birthday_ms():
    raw = os.environ.get("BIRTHDAY")
    if not raw:
        return None
    try:
        birthday = datetime.fromisoformat(raw.strip())
    except ValueError:
        print("BIRTHDAY is not a valid ISO date, hiding the age counter")
        return None
    if birthday.tzinfo is None:
        birthday = birthday.replace(tzinfo=timezone.utc)
    return int(birthday.timestamp() * 1000)

BIRTHDAY_MS = load_birthday_ms()

sitemapper = Sitemapper()

app = Flask(__name__)
sitemapper.init_app(app)

with open(app.static_folder + "/projects.json", encoding="utf-8") as f:
    project_list = json.load(f)

with open(app.static_folder + "/photos.json", encoding="utf-8") as f:
    photo_list = json.load(f)

@sitemapper.include()
@app.route("/")
def index():
    return render_template("index.html", photos=photo_list)

@app.route("/now/")
def now():
    return render_template("now.html", birthday_ms=BIRTHDAY_MS)

@sitemapper.include()
@app.route("/projects/")
def projects():
    return render_template("projects.html", projects=project_list)

@sitemapper.include()
@app.route("/photo/")
def photo():
    return render_template("photo.html", photos=photo_list)

@app.errorhandler(404)
def page_not_found(error):
    return render_template("404.html"), 404

@app.route("/robots.txt")
def robots():
    return send_from_directory(app.static_folder, "robots.txt")

@app.route("/sitemap.xml")
def sitemap():
  return sitemapper.generate()

CACHE_SECONDS = 60
_cache = {}

def fetch_hackatime(url, headers=None):
    cached = _cache.get(url)
    if cached and time.time() - cached[0] < CACHE_SECONDS:
        return cached[1]

    response = requests.get(url, headers=headers, timeout=5)
    response.raise_for_status()
    data = response.json()
    _cache[url] = (time.time(), data)
    return data

@app.route("/api/heartbeat")
def get_heartbeat():
    if not HACKATIME_KEY:
        return jsonify({"error": "hackatime not configured"}), 503

    try:
        data = fetch_hackatime(
            "https://hackatime.hackclub.com/api/v1/my/heartbeats/most_recent",
            headers={"Authorization": f"Bearer {HACKATIME_KEY}"},
        )
    except (requests.RequestException, ValueError):
        return jsonify({"error": "hackatime unavailable"}), 502

    if not data.get("has_heartbeat"):
        return jsonify({"error": "no heartbeat"}), 404

    heartbeat = data["heartbeat"]
    return jsonify({
        "project": heartbeat["project"],
        "language": heartbeat["language"],
        "editor": heartbeat["editor"],
        "time_ago": data["time_ago"],
    })

@app.route("/api/hackatime")
def get_hackatime():
    try:
        data = fetch_hackatime("https://hackatime.hackclub.com/api/v1/users/freddie/stats")
    except (requests.RequestException, ValueError):
        return jsonify({"error": "hackatime unavailable"}), 502

    if "data" not in data:
        return jsonify({"error": "no heartbeat"}), 404

    stats = data["data"]
    return jsonify({
        "streak": stats["streak"],
        "total": round(stats["total_seconds"] / 3600),
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 8000)))
