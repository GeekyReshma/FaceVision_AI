import React, { useEffect, useState } from "react";
import Upload from "./components/Upload";
import Result from "./components/Result";

function App() {
  const [result, setResult] = useState(null);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("facevision_dark_mode");
    if (saved === "true") setDark(true);
  }, []);

  useEffect(() => {
    localStorage.setItem("facevision_dark_mode", String(dark));
  }, [dark]);

  return (
    <div className={`min-h-screen relative overflow-hidden flex items-center justify-center p-4 ${dark ? "dark" : ""}`}>
      <div className="absolute inset-0 animated-gradient opacity-90" />
      <div className="absolute inset-0 bg-white/40 dark:bg-slate-950/50" />

      <div className="relative w-full max-w-2xl">
        <div className="w-full rounded-3xl border border-white/40 dark:border-white/10 bg-white/25 dark:bg-slate-900/25 backdrop-blur-xl shadow-[0_20px_60px_-25px_rgba(2,6,23,0.35)] p-8">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 text-center md:text-left">
                FaceVision AI
              </h1>
              <p className="text-slate-700 dark:text-slate-300 text-center md:text-left mt-2">
                Upload (or capture) an image to detect the dominant emotion
              </p>
            </div>

            <button
              type="button"
              onClick={() => setDark((v) => !v)}
              className="shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/30 dark:bg-white/10 border border-white/40 dark:border-white/10 hover:scale-105 transition-transform duration-200 text-slate-900 dark:text-slate-100 font-medium"
              aria-label="Toggle dark mode"
              title="Toggle dark mode"
            >
              <span className="text-lg">{dark ? "🌙" : "☀️"}</span>
            </button>
          </div>

          <Upload onResult={setResult} />
          <Result result={result} />
        </div>
      </div>
    </div>
  );
}

export default App;
