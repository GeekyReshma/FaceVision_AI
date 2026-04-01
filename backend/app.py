from flask import Flask, jsonify, request
from flask_cors import CORS
from deepface import DeepFace
import cv2
import numpy as np
import os


app = Flask(__name__)
CORS(app)


@app.route("/predict", methods=["POST"])
def predict():
    try:
        if "image" not in request.files:
            return jsonify({"error": "No image file provided. Use form field 'image'."}), 400

        image_file = request.files["image"]
        if image_file.filename == "":
            return jsonify({"error": "Empty filename. Please select an image."}), 400

        file_bytes = np.frombuffer(image_file.read(), np.uint8)
        img = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
        if img is None:
            return jsonify({"error": "Invalid image file. Could not decode image."}), 400

        # Check if DeepFace model weights are available
        weights_path = os.path.expanduser("~/.deepface/weights/facial_expression_model_weights.h5")
        if not os.path.exists(weights_path):
            return jsonify({"error": f"Model weights not found at {weights_path}. Please download the facial expression model weights manually."}), 500

        result = DeepFace.analyze(img, actions=["emotion"], enforce_detection=False)

        # DeepFace may return either a dict or a list with one dict.
        if isinstance(result, list):
            result = result[0]

        emotion_scores = result.get("emotion", {})
        if not emotion_scores:
            return jsonify({"error": "Emotion scores were not returned by model."}), 500

        dominant_emotion = result.get("dominant_emotion")
        confidence_percent = float(max(emotion_scores.values()))
        confidence = round(confidence_percent / 100.0, 4)

        return jsonify(
            {
                "emotion": dominant_emotion,
                "confidence": confidence,
            }
        )
    except Exception as exc:
        return jsonify({"error": f"Prediction failed: {str(exc)}"}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
