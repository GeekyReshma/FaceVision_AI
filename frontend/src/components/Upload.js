import React, { useEffect, useRef, useState } from "react";

function Upload({ onResult }) {
  const [file, setFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState(null);

  const [capturedFile, setCapturedFile] = useState(null);
  const [capturedPreviewUrl, setCapturedPreviewUrl] = useState(null);

  const [webcamOn, setWebcamOn] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (event) => {
    const next = event.target.files?.[0] || null;
    setFile(next);
    setError("");
  };

  useEffect(() => {
    if (!file) {
      setFilePreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setFilePreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!capturedFile) {
      setCapturedPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(capturedFile);
    setCapturedPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [capturedFile]);

  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera is not supported on this browser.");
      return;
    }

    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setWebcamOn(true);
    } catch (e) {
      setError(e?.message || "Unable to access camera.");
      setWebcamOn(false);
    }
  };

  const stopCamera = () => {
    const stream = streamRef.current;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setWebcamOn(false);
  };

  useEffect(() => {
    return () => {
      const stream = streamRef.current;
      if (stream) stream.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setWebcamOn(false);
    };
  }, []);

  const handleCapture = async () => {
    setError("");
    if (!videoRef.current) return;
    const video = videoRef.current;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, width, height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError("Failed to capture image.");
          return;
        }
        const fileLike = new File([blob], "captured.jpg", {
          type: blob.type || "image/jpeg"
        });
        setCapturedFile(fileLike);
      },
      "image/jpeg",
      0.95
    );
  };

  const handleUpload = async () => {
    const imageToSend = file || capturedFile;
    if (!imageToSend) {
      setError("Please select an image or capture one first.");
      return;
    }

    const formData = new FormData();
    formData.append("image", imageToSend);

    setLoading(true);
    setError("");
    onResult(null);

    try {
      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        body: formData
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to predict emotion.");
      }

      onResult(data);
    } catch (err) {
      setError(err.message || "Unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Image previews */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-white/50 dark:border-white/10 bg-white/25 dark:bg-slate-900/25 backdrop-blur-xl p-4">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3">
            Uploaded Image
          </h3>
          {filePreviewUrl ? (
            <img
              src={filePreviewUrl}
              alt="Uploaded preview"
              className="w-full max-h-56 object-contain rounded-xl border border-white/50 dark:border-white/10"
            />
          ) : (
            <div className="h-56 flex items-center justify-center rounded-xl border-2 border-dashed border-slate-300/50 dark:border-slate-700/60 text-slate-500 dark:text-slate-300 px-4 text-center">
              Select an image to preview
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-white/50 dark:border-white/10 bg-white/25 dark:bg-slate-900/25 backdrop-blur-xl p-4">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3">
            Captured Image
          </h3>
          {capturedPreviewUrl ? (
            <img
              src={capturedPreviewUrl}
              alt="Captured preview"
              className="w-full max-h-56 object-contain rounded-xl border border-white/50 dark:border-white/10"
            />
          ) : (
            <div className="h-56 flex items-center justify-center rounded-xl border-2 border-dashed border-slate-300/50 dark:border-slate-700/60 text-slate-500 dark:text-slate-300 px-4 text-center">
              Capture from webcam (optional)
            </div>
          )}
        </div>
      </div>

      {/* Upload + camera controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-white/50 dark:border-white/10 bg-white/25 dark:bg-slate-900/25 backdrop-blur-xl p-4">
          <label className="block text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3">
            Choose an image
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-white/40 file:text-slate-800 hover:file:bg-white/60 dark:file:bg-white/10 dark:file:text-slate-200"
          />
        </div>

        <div className="rounded-2xl border border-white/50 dark:border-white/10 bg-white/25 dark:bg-slate-900/25 backdrop-blur-xl p-4">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Webcam (capture)
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Optional, for quick testing
              </p>
            </div>
            {!webcamOn ? (
              <button
                type="button"
                onClick={startCamera}
                className="shrink-0 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/30 dark:bg-white/10 border border-white/40 dark:border-white/10 hover:scale-105 transition-transform duration-200 text-slate-900 dark:text-slate-100 font-medium"
              >
                Enable
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCamera}
                className="shrink-0 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/30 dark:bg-white/10 border border-white/40 dark:border-white/10 hover:scale-105 transition-transform duration-200 text-slate-900 dark:text-slate-100 font-medium"
              >
                Stop
              </button>
            )}
          </div>

          {webcamOn ? (
            <div className="space-y-3">
              <video
                ref={videoRef}
                className="w-full max-h-56 rounded-xl border border-white/50 dark:border-white/10 bg-black/10"
                playsInline
                muted
              />
              <button
                type="button"
                onClick={handleCapture}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium transition-transform transform hover:scale-[1.03] duration-200"
              >
                Capture
              </button>
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center rounded-xl border-2 border-dashed border-slate-300/50 dark:border-slate-700/60 text-slate-500 dark:text-slate-300 px-4 text-center">
              Click “Enable” to start webcam
            </div>
          )}
        </div>
      </div>

      {/* Analyze button + errors */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={handleUpload}
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold transition-all transform hover:scale-[1.02] duration-200 shadow-sm"
        >
          {loading && (
            <svg
              className="animate-spin h-5 w-5 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
          )}
          <span>{loading ? "Analyzing..." : "Upload / Capture & Detect Emotion"}</span>
        </button>

        {error && (
          <p className="text-red-700 dark:text-red-200 text-sm bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/40 rounded-xl px-4 py-2">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export default Upload;
