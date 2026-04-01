import React, { useEffect, useState } from "react";

function Result({ result }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!result) {
      setVisible(false);
      return;
    }
    setVisible(false);
    const t = setTimeout(() => setVisible(true), 40);
    return () => clearTimeout(t);
  }, [result]);

  const emotionMeta = (emotion) => {
    const e = String(emotion || "").toLowerCase();
    const map = {
      angry: { emoji: "😠", color: "text-red-600 dark:text-red-300", bg: "bg-red-50/70 dark:bg-red-950/25", ring: "ring-red-200/60 dark:ring-red-900/40" },
      disgust: { emoji: "🤢", color: "text-emerald-600 dark:text-emerald-300", bg: "bg-emerald-50/70 dark:bg-emerald-950/25", ring: "ring-emerald-200/60 dark:ring-emerald-900/40" },
      fear: { emoji: "😨", color: "text-amber-600 dark:text-amber-300", bg: "bg-amber-50/70 dark:bg-amber-950/25", ring: "ring-amber-200/60 dark:ring-amber-900/40" },
      happy: { emoji: "😄", color: "text-emerald-600 dark:text-emerald-300", bg: "bg-emerald-50/70 dark:bg-emerald-950/25", ring: "ring-emerald-200/60 dark:ring-emerald-900/40" },
      sad: { emoji: "😢", color: "text-sky-600 dark:text-sky-300", bg: "bg-sky-50/70 dark:bg-sky-950/25", ring: "ring-sky-200/60 dark:ring-sky-900/40" },
      surprise: { emoji: "😲", color: "text-violet-600 dark:text-violet-300", bg: "bg-violet-50/70 dark:bg-violet-950/25", ring: "ring-violet-200/60 dark:ring-violet-900/40" },
      neutral: { emoji: "😐", color: "text-slate-600 dark:text-slate-300", bg: "bg-slate-50/70 dark:bg-slate-950/25", ring: "ring-slate-200/60 dark:ring-slate-900/40" }
    };

    return map[e] || { emoji: "🙂", color: "text-slate-600 dark:text-slate-300", bg: "bg-slate-50/70 dark:bg-slate-950/25", ring: "ring-slate-200/60 dark:ring-slate-900/40" };
  };

  if (!result) {
    return (
      <div className="mt-6 rounded-2xl border border-dashed border-slate-300/50 dark:border-slate-700/60 p-5 text-center text-slate-600 dark:text-slate-300 bg-white/15 dark:bg-slate-900/20 backdrop-blur-xl">
        <p className="font-semibold">Prediction will appear here</p>
        <p className="text-sm mt-1">Upload or capture an image to detect the dominant emotion.</p>
      </div>
    );
  }

  const confidencePercent = (result.confidence * 100).toFixed(2);
  const meta = emotionMeta(result.emotion);

  return (
    <div
      className={[
        "mt-6 rounded-2xl border p-5 backdrop-blur-xl transition-all duration-300",
        meta.bg,
        "border-white/40 dark:border-white/10",
        meta.ring,
        "ring-1",
        visible ? "fade-scale-in" : "opacity-0 scale-[0.98]"
      ].join(" ")}
    >
      <div className="flex items-start gap-4">
        <div className="shrink-0 h-14 w-14 rounded-2xl bg-white/40 dark:bg-white/10 border border-white/50 dark:border-white/10 flex items-center justify-center text-3xl">
          <span aria-label="Emotion emoji">{meta.emoji}</span>
        </div>

        <div className="flex-1">
          <h2 className="text-lg md:text-xl font-extrabold text-slate-900 dark:text-slate-100">
            Emotion Prediction
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Dominant emotion detected from your image
          </p>

          <div className="mt-4 flex items-center flex-wrap gap-3">
            <span className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-white/50 dark:border-white/10 bg-white/20 dark:bg-slate-900/20`}>
              <span className={`font-semibold capitalize ${meta.color}`}>{result.emotion}</span>
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-white/50 dark:border-white/10">
              <span className="text-slate-700 dark:text-slate-200 font-medium">Confidence</span>
              <span className="font-extrabold text-slate-900 dark:text-slate-100">
                {confidencePercent}%
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Result;
