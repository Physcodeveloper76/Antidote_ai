"""
run.py — Unified launcher for Antidote AI
========================================
Serves both the Flask API and the React frontend on a single address.

Usage:
    python run.py              → Serve on http://localhost:5000
    python run.py --port 8080  → Serve on http://localhost:8080
    python run.py --build      → Force-rebuild the frontend before serving
"""

import os
import sys
import subprocess
import argparse
import json
import traceback
import io
import urllib.request
import urllib.error
import urllib.parse

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from google import genai
from google.genai import types
import PIL.Image

# ---------------------------------------------------------------------------
# API Key Management (Move to .env for security)
# ---------------------------------------------------------------------------
def load_env():
    """Simple .env loader for environment variables."""
    dotenv_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".env")
    if os.path.exists(dotenv_path):
        with open(dotenv_path, "r") as f:
            for line in f:
                if "=" in line:
                    key, val = line.strip().split("=", 1)
                    os.environ[key] = val

load_env()

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "PASTE_YOUR_GEMINI_KEY_HERE")
ORS_API_KEY    = os.environ.get("ORS_API_KEY", "PASTE_YOUR_ORS_KEY_HERE")

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(
    BASE_DIR, "frontend snake bite", "frontend snake bite"
)
DIST_DIR = os.path.join(FRONTEND_DIR, "dist")

# ---------------------------------------------------------------------------
# Frontend build helper
# ---------------------------------------------------------------------------

def build_frontend():
    """Run `npm run build` inside the frontend directory."""
    print("🔨  Building frontend…")
    result = subprocess.run(
        ["npm", "run", "build"],
        cwd=FRONTEND_DIR,
        shell=True,
    )
    if result.returncode != 0:
        print("❌  Frontend build failed! Check errors above.", file=sys.stderr)
        sys.exit(1)
    print("✅  Frontend built successfully.\n")


def ensure_frontend_build(force: bool = False):
    """Build only when the dist folder is missing (or when forced)."""
    index_path = os.path.join(DIST_DIR, "index.html")
    if force or not os.path.exists(index_path):
        build_frontend()
    else:
        print("✅  Frontend dist/ already exists — skipping build.")


# ---------------------------------------------------------------------------
# Helper — proxy any ORS request
# ---------------------------------------------------------------------------

def _ors_proxy(ors_path: str, body: bytes = None, method: str = "POST"):
    """Proxy a request to OpenRouteService with the API key attached."""
    if not ORS_API_KEY or "PASTE_YOUR" in ORS_API_KEY:
        return jsonify({"error": "ORS API key not configured — paste it on line 44 of run.py"}), 503

    url = f"https://api.openrouteservice.org{ors_path}"
    headers = {
        "Authorization": ORS_API_KEY,
        "Content-Type": "application/json",
        "Accept": "application/json",
    }

    try:
        req = urllib.request.Request(url, data=body, headers=headers, method=method)
        res = urllib.request.urlopen(req, timeout=20)
        data = json.loads(res.read())
        return jsonify(data)
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="replace")
        print(f"[ORS] {ors_path} → HTTP {e.code}: {err_body}")
        return jsonify({"error": f"ORS API error: {e.code}", "detail": err_body}), e.code
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


# ---------------------------------------------------------------------------
# Flask app
# ---------------------------------------------------------------------------
app = Flask(__name__, static_folder=DIST_DIR, static_url_path="")
CORS(app)

# --- Gemini client ---
client = genai.Client(api_key=GEMINI_API_KEY)

PROMPT = """\
Act as an expert toxicologist and wildlife specialist. Analyze this bite wound image.
Provide a detailed report in JSON format with the following fields:
1. 'animal_type': (Monkey, Snake, or Unknown)
2. 'species_prediction': (The most likely species based on visual evidence)
3. 'confidence_score': (0-100%)
4. 'bite_characteristics': (Description of puncture marks, bruising, or swelling)
5. 'is_venomous': (True/False/Unknown)
6. 'severity': (Low, Moderate, High, Critical)
7. 'immediate_first_aid': (Standard medical steps to take)
8. 'warning': (A strong disclaimer that this is an AI estimation)

If the image is too blurry or doesn't show a bite, state 'Unable to determine'.
"""


# ---------------------------------------------------------------------------
# API routes — Gemini bite analysis
# ---------------------------------------------------------------------------

@app.route("/api/analyze", methods=["POST"])
def analyze_bite():
    if "image" not in request.files:
        return jsonify({"error": "No image file provided"}), 400

    file = request.files["image"]
    if file.filename == "":
        return jsonify({"error": "Empty filename"}), 400

    try:
        img_bytes = file.read()
        img = PIL.Image.open(io.BytesIO(img_bytes))

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[PROMPT, img],
            config=types.GenerateContentConfig(
                response_mime_type="application/json"
            ),
        )

        result = json.loads(response.text)
        return jsonify(result)

    except json.JSONDecodeError:
        return jsonify({"raw_response": response.text})
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


# ---------------------------------------------------------------------------
# API routes — OpenRouteService (all use the same ORS_API_KEY)
# ---------------------------------------------------------------------------

# 1) Matrix API — Real driving ETAs for multiple hospitals at once
#    Used by: Facilities page (sort hospitals by actual driving time)
@app.route("/api/ors-matrix", methods=["POST"])
def ors_matrix():
    """Get driving duration + distance from user to multiple hospitals."""
    response, code = _ors_proxy("/v2/matrix/driving-car", body=request.get_data())
    
    # Fallback for 403 Forbidden (Matrix API restricted on user key)
    if code == 403:
        print("[ORS] Matrix API is disallowed for this key. Returning fallback error to trigger frontend haversine.")
        return jsonify({
            "error": "Matrix API disallowed on this key",
            "fallback": True
        }), 200
        
    return response, code


# 2) Directions API — Turn-by-turn driving route between two points
#    Used by: Facilities page "Directions" button (actual route + steps)
@app.route("/api/ors-directions", methods=["POST"])
def ors_directions():
    """Get driving route with geometry, duration, distance, and steps."""
    response, code = _ors_proxy("/v2/directions/driving-car", body=request.get_data())
    if code == 403:
        return jsonify({"error": "Directions API disallowed on this key"}), 200
    return response, code


# 3) Reverse Geocode — Convert GPS coordinates to readable address
#    Used by: Facilities + SOS pages (show "You are near: XYZ Road, Mumbai")
@app.route("/api/ors-geocode", methods=["GET"])
def ors_reverse_geocode():
    """Reverse geocode: lat,lng → readable address."""
    lat = request.args.get("lat")
    lng = request.args.get("lng")
    if not lat or not lng:
        return jsonify({"error": "lat and lng query params required"}), 400
        
    response, code = _ors_proxy(f"/geocode/reverse?point.lat={lat}&point.lon={lng}&size=1", body=None, method="GET")
    
    if code == 403:
        # Fallback address for demo if geocode fails
        return jsonify({
            "features": [{
                "properties": {
                    "name": "Nearby Medical Facility",
                    "locality": "Search Region",
                    "region": "Active Zone"
                }
            }]
        }), 200
        
    return response, code


# ---------------------------------------------------------------------------
# Serve the React frontend (catch-all for client-side routing)
# ---------------------------------------------------------------------------

@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_frontend(path):
    """Serve static files from the React build, or fall back to index.html
    so that React Router handles client-side routes."""
    full_path = os.path.join(app.static_folder, path)
    if path and os.path.isfile(full_path):
        return send_from_directory(app.static_folder, path)
    return send_from_directory(app.static_folder, "index.html")


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Antidote AI unified server")
    parser.add_argument("--port", type=int, default=5000, help="Port to serve on (default: 5000)")
    parser.add_argument("--build", action="store_true", help="Force-rebuild the frontend before starting")
    args = parser.parse_args()

    ensure_frontend_build(force=args.build)

    # Show key status
    gemini_ok = "✅" if GEMINI_API_KEY and "PASTE" not in GEMINI_API_KEY else "❌"
    ors_ok    = "✅" if ORS_API_KEY and "PASTE" not in ORS_API_KEY else "❌"

    print(f"""
╔══════════════════════════════════════════════════╗
║         🐍  Antidote AI is running!              ║
║                                                  ║
║   Open → http://localhost:{args.port:<5}                  ║
║                                                  ║
║   API Keys:                                      ║
║     {gemini_ok} Gemini   (bite analysis)                ║
║     {ors_ok} ORS      (routes + geocode)               ║
║                                                  ║
║   API Endpoints:                                 ║
║     POST /api/analyze      → AI bite triage      ║
║     POST /api/ors-matrix   → Driving ETAs        ║
║     POST /api/ors-directions → Route + steps     ║
║     GET  /api/ors-geocode  → Reverse geocode     ║
╚══════════════════════════════════════════════════╝
""")
    app.run(host="0.0.0.0", port=args.port, debug=True)
