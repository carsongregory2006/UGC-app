"use client";

import { useEffect, useState } from "react";

const STEPS = [
  { label: "Analyzing product photos", duration: 8000 },
  { label: "Writing your UGC script", duration: 15000 },
  { label: "Generating video with Veo", duration: Infinity },
];

export default function ProcessingState() {
  const [stepIndex, setStepIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const ticker = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(ticker);
  }, []);

  useEffect(() => {
    if (stepIndex >= STEPS.length - 1) return;
    const { duration } = STEPS[stepIndex];
    if (duration === Infinity) return;
    const t = setTimeout(() => setStepIndex((i) => i + 1), duration);
    return () => clearTimeout(t);
  }, [stepIndex]);

  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;
  const timeLabel = mins > 0
    ? `${mins}m ${secs.toString().padStart(2, "0")}s`
    : `${secs}s`;

  return (
    <div className="flex flex-col items-center gap-8 py-6 text-center">
      <Spinner />

      <div className="flex flex-col gap-1.5">
        <p className="text-base font-semibold text-zinc-800 dark:text-zinc-100">
          {STEPS[stepIndex].label}&hellip;
        </p>
        <p className="text-sm text-zinc-400 dark:text-zinc-500">
          Usually 2–3 minutes &middot; {timeLabel} elapsed
        </p>
      </div>

      <ol className="flex flex-col gap-2.5 text-left w-full max-w-xs">
        {STEPS.map((step, i) => (
          <li key={step.label} className="flex items-center gap-3">
            <StepIcon state={i < stepIndex ? "done" : i === stepIndex ? "active" : "pending"} />
            <span
              className={`text-sm transition-colors ${
                i < stepIndex
                  ? "text-zinc-400 line-through decoration-zinc-300"
                  : i === stepIndex
                  ? "text-zinc-800 dark:text-zinc-100 font-medium"
                  : "text-zinc-400 dark:text-zinc-600"
              }`}
            >
              {step.label}
            </span>
          </li>
        ))}
      </ol>

      <p className="text-xs text-zinc-400 dark:text-zinc-600 max-w-xs leading-relaxed">
        Keep this tab open — your video will appear here when it&apos;s ready.
      </p>
    </div>
  );
}

function StepIcon({ state }: { state: "done" | "active" | "pending" }) {
  if (state === "done") {
    return (
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/40">
        <svg className="h-3 w-3 text-emerald-600 dark:text-emerald-400" viewBox="0 0 12 12" fill="none">
          <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  }
  if (state === "active") {
    return (
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900/40">
        <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
      </span>
    );
  }
  return (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-700">
      <span className="h-1.5 w-1.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
    </span>
  );
}

function Spinner() {
  return (
    <div className="relative h-16 w-16">
      <svg className="animate-spin h-16 w-16 text-indigo-100 dark:text-indigo-950" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="5" />
      </svg>
      <svg className="absolute inset-0 animate-spin h-16 w-16 text-indigo-500" style={{ animationDuration: "1.2s" }} viewBox="0 0 64 64" fill="none">
        <path
          d="M32 4a28 28 0 0128 28"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
