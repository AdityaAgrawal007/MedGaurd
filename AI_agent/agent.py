from flask import Flask, request, jsonify
from flask_cors import cross_origin
from openai import OpenAI
from flask_cors import CORS
import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env from project root (parent of AI_agent)
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.environ.get("OPENROUTER_API_KEY", ""),
)

app = Flask(__name__)

CORS(app, resources={r"/*": {"origins": "*"}})

@app.route('/', methods=['POST', 'OPTIONS'])
@cross_origin(origins="*")
def AI_bot():
    if request.method == 'OPTIONS':
        return '', 204

    data = request.json or {}
    symptoms = data.get('symptoms', '')
    condition = data.get('condition', '')
    meds = data.get('meds', '')
    test = data.get('test', '')

    prompt = (
        f"Symptoms: {symptoms}\n"
        f"Prescription: {meds}\n"
        f"Tests recommended: {test}\n"
        f"Additional details: {condition}\n\n"
        "Provide a brief summary:\n"
        "- Which tests are necessary and their priority (low/moderate/high)\n"
        "- Identify unnecessary tests and why\n"
        "- Cite sources backing your claims. Keep response short and to the point."
    )

    try:
        completion = client.chat.completions.create(
            extra_headers={
                "HTTP-Referer": "http://localhost:5173",
                "X-Title": "MedGaurd",
            },
            model="openrouter/free",
            messages=[{"role": "user", "content": prompt}],
        )
        return jsonify({"response": completion.choices[0].message.content})
    except Exception as e:
        return jsonify({"response": "", "error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5001)
