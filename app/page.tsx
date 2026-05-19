"use client";

import { useState } from "react";
import UGCForm, { FormFields } from "@/components/UGCForm";
import ProcessingState from "@/components/ProcessingState";
import VideoResult, { VideoData } from "@/components/VideoResult";

type AppState = "idle" | "processing" | "done" | "error";

export default function Home() {
  const [state, setState] = useState<AppState>("idle");
  const [result, setResult] = useState<VideoData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");

  async function handleSubmit(fields: FormFields) {
    setState("processing");
    setErrorMsg("");

    const body = new FormData();
    body.append("product", fields.product);
    body.append("name", fields.name);
    body.append("avatar", fields.avatar);
    body.append("videoSetting", fields.videoSetting);
    if (fields.productPhotos) {
      body.append("productPhotos", fields.productPhotos);
    }

    const webhookUrl = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL;
    if (!webhookUrl) {
      setErrorMsg("Webhook URL not configured. Set NEXT_PUBLIC_N8N_WEBHOOK_URL in .env.local");
      setState("error");
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5 * 60 * 1000);

    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        body,
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`n8n returned ${res.status}${text ? `: ${text}` : ""}`);
      }

      const data = await res.json();
      setResult(data);
      setState("done");
    } catch (err) {
      clearTimeout(timeout);
      if (err instanceof Error && err.name === "AbortError") {
        setErrorMsg("Request timed out after 5 minutes. The video may still be generating — check your Google Drive.");
      } else {
        setErrorMsg(err instanceof Error ? err.message : "Something went wrong");
      }
      setState("error");
    }
  }

  function reset() {
    setState("idle");
    setResult(null);
    setErrorMsg("");
  }

  return (
    <>
      <div className="bg-zinc-900 text-white">
        <div className="mx-auto max-w-xl px-6 py-8 sm:py-10">
          <p className="mb-2 text-xs font-semibold tracking-widest text-zinc-500 uppercase">
            UGC Studio
          </p>
          <h1 className="text-2xl font-bold tracking-tight">
            UGC Video Generator
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed">
            Fill in your product details and we&apos;ll generate a UGC-style video using AI.
          </p>
        </div>
      </div>

      <main className="mx-auto max-w-xl px-4 py-8 sm:py-10">
        <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="p-6 sm:p-8">
            {state === "idle" && (
              <UGCForm onSubmit={handleSubmit} />
            )}

            {state === "processing" && (
              <ProcessingState />
            )}

            {state === "done" && result && (
              <VideoResult data={result} onReset={reset} />
            )}

            {state === "error" && (
              <div className="flex flex-col gap-4">
                <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 px-4 py-4">
                  <p className="text-sm font-semibold text-red-800 dark:text-red-300">Generation failed</p>
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400 leading-relaxed">{errorMsg}</p>
                </div>
                <button
                  onClick={reset}
                  className="rounded-xl border border-zinc-200 dark:border-zinc-700 px-5 py-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  Try again
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-zinc-400 dark:text-zinc-600">
          Powered by Veo &amp; n8n
        </p>
      </main>
    </>
  );
}
