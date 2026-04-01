# FaceVision_AI

FaceVision_AI is a full-stack web application that detects the dominant facial emotion from an uploaded image using a pretrained deep learning model (DeepFace). No model training is required.

## Tech Stack

### Backend
- Python
- Flask
- Flask-CORS
- OpenCV
- DeepFace (pretrained model)
- NumPy

### Frontend
- React.js
- Tailwind CSS
- Fetch API

## Project Structure

- `backend/` - Flask API for image emotion prediction
- `frontend/` - React application for image upload and result display

## Setup Instructions

Make sure Python and Node.js are installed on your system.

## Run Backend (Port 5000)

1. Open terminal:
   - `cd backend`
2. Install dependencies:
   - `pip install -r requirements.txt`
3. Start Flask server:
   - `python app.py`

Backend endpoint:
- `POST http://127.0.0.1:5000/predict`

## Run Frontend (Port 3000)

1. Open another terminal:
   - `cd frontend`
2. Install dependencies:
   - `npm install`
3. Start React app:
   - `npm start`

Frontend URL:
- `http://localhost:3000`

## API Usage

### Endpoint
- `POST /predict`

### Request
- Content-Type: `multipart/form-data`
- Field name: `image`

### Success Response
```json
{
  "emotion": "happy",
  "confidence": 0.95
}
```

### Error Response
```json
{
  "error": "Error message"
}
```

## Notes

- CORS is enabled in the Flask backend.
- The backend decodes uploaded images using OpenCV.
- Emotion analysis is performed with DeepFace pretrained models.
- **Important**: If you encounter download errors for model weights, the facial expression model weights will be downloaded automatically on first use. If this fails due to network issues, you may need to download them manually from: https://github.com/serengil/deepface_models/releases/download/v1.0/facial_expression_model_weights.h5 and place in `~/.deepface/weights/facial_expression_model_weights.h5`
