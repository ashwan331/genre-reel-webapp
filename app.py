"""
Flask web app for the Movie Genre Classifier.

Run:
    python3 app.py

Then open http://localhost:5000 in your browser.
"""

import re
import os
import joblib
from flask import Flask, request, jsonify, render_template

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "genre_classifier.joblib")
VECTORIZER_PATH = os.path.join(BASE_DIR, "tfidf_vectorizer.joblib")

print("Loading model and vectorizer...")
model = joblib.load(MODEL_PATH)
vectorizer = joblib.load(VECTORIZER_PATH)
print("Ready.")


def clean_text(text):
    text = str(text).lower()
    text = re.sub(r"[^a-z\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def predict(plot_text, top_k=5):
    cleaned = clean_text(plot_text)
    vec = vectorizer.transform([cleaned])
    pred = model.predict(vec)[0]

    candidates = []
    if hasattr(model, "predict_proba"):
        proba = model.predict_proba(vec)[0]
        classes = model.classes_
        ranked = sorted(zip(classes, proba), key=lambda x: -x[1])[:top_k]
        candidates = [{"genre": g, "score": float(s)} for g, s in ranked]
    elif hasattr(model, "decision_function"):
        scores = model.decision_function(vec)[0]
        classes = model.classes_
        # normalize decision scores to a 0-1 range for display purposes
        min_s, max_s = min(scores), max(scores)
        span = (max_s - min_s) or 1.0
        norm = [(s - min_s) / span for s in scores]
        ranked = sorted(zip(classes, norm), key=lambda x: -x[1])[:top_k]
        candidates = [{"genre": g, "score": float(s)} for g, s in ranked]

    return {"predicted_genre": pred, "candidates": candidates}


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict_route():
    data = request.get_json(force=True)
    plot_text = (data or {}).get("plot", "").strip()

    if not plot_text:
        return jsonify({"error": "Please enter a plot summary."}), 400
    if len(plot_text.split()) < 3:
        return jsonify({"error": "Plot summary is too short — add a bit more detail."}), 400

    result = predict(plot_text)
    return jsonify(result)


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
