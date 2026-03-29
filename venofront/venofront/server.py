from flask import Flask, request, jsonify
from flask_cors import CORS
from google import genai
from google.genai import types
import PIL.Image
import io
import json
import traceback

app = Flask(__name__)
CORS(app)

# Initialize the Gemini Client
client = genai.Client(api_key="AIzaSyBxhLjQ_pu5As2M7QiYMd4Ti36Ssl2eyTY")

PROMPT = """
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
        # If Gemini returns non-JSON, wrap it
        return jsonify({"raw_response": response.text})
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    print("Bite Analysis API running on http://localhost:5000")
    app.run(host="0.0.0.0", port=5000, debug=True)
