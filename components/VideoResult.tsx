"use client";

import { useState } from "react";

export interface VideoData {
  videoUrl: string;
  videoViewUrl?: string;
  script: string;
  product: string;
  creator: string;
  generatedAt: string;
}

interface Props {
  data: VideoData;
  onReset: () => void;
}

function getGoogleDriveFileId(url: string): string | null {
  // https://drive.google.com/file/d/{id}/view
  const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) return fileMatch[1];
  // https://drive.google.com/uc?export=download&id={id}
  const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch && url.includes("drive.google.com")) return idMatch[1];
  return null;
}

function VideoPreview({ videoUrl, viewUrl }: { videoUrl: string; viewUrl: string }) {
  const [nativeError, setNativeError] = useState(false);

  const driveId = getGoogleDriveFileId(viewUrl) || getGoogleDriveFileId(videoUrl);

  if (driveId) {
    return (
      <div className="relative w-full overflow-hidden rounded-xl bg-black aspect-video">
        <iframe
          src={`https://drive.google.com/file/d/${driveId}/preview`}
          className="absolute inset-0 w-full h-full border-0"
          allow="autoplay"
          title="Video preview"
        />
      </div>
    );
  }

  if (!nativeError) {
    return (
      <div className="relative w-full overflow-hidden rounded-xl bg-black aspect-video">
        <video
          controls
          preload="metadata"
          className="w-full h-full"
          onError={() => setNativeError(true)}
        >
          <source src={videoUrl} />
        </video>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3 w-full rounded-xl bg-zinc-100 dark:bg-zinc-800 aspect-video">
      <FilmIcon />
      <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center px-4">
        Preview unavailable in browser.{" "}
        <a href={viewUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2">
          Open in Google Drive
        </a>{" "}
        to watch.
      </p>
    </div>
  );
}

export default function VideoResult({ data, onReset }: Props) {
  const [scriptOpen, setScriptOpen] = useState(false);

  const viewUrl = data.videoViewUrl || data.videoUrl;
  const downloadUrl = data.videoUrl;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/40">
          <svg className="h-3 w-3 text-emerald-600 dark:text-emerald-400" viewBox="0 0 12 12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <div>
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Your video is ready</p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
            {data.product} &middot; {data.creator} &middot;{" "}
            {new Date(data.generatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>
      </div>

      <VideoPreview videoUrl={downloadUrl} viewUrl={viewUrl} />

      <div className="flex flex-col gap-2.5">
        <a
          href={downloadUrl}
          download
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 px-6 py-3.5 text-sm font-semibold text-white dark:text-zinc-900 shadow-sm transition-all hover:bg-zinc-700 dark:hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
        >
          <DownloadIcon />
          Download Video
        </a>

        <a
          href={viewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-700 px-6 py-3 text-sm font-medium text-zinc-600 dark:text-zinc-400 transition-all hover:bg-zinc-50 dark:hover:bg-zinc-800"
        >
          <ExternalLinkIcon />
          View on Google Drive
        </a>
      </div>

      <div className="rounded-xl border border-zinc-100 dark:border-zinc-800 overflow-hidden">
        <button
          onClick={() => setScriptOpen((o) => !o)}
          className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
        >
          <span className="flex items-center gap-2">
            <ScriptIcon />
            UGC Script
          </span>
          <ChevronIcon open={scriptOpen} />
        </button>
        {scriptOpen && (
          <div className="border-t border-zinc-100 dark:border-zinc-800 px-4 py-4">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {data.script}
            </p>
          </div>
        )}
      </div>

      <button
        onClick={onReset}
        className="text-sm text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-400 transition-colors underline underline-offset-2 self-center"
      >
        Generate another video
      </button>
    </div>
  );
}

function DownloadIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
    </svg>
  );
}

function ScriptIcon() {
  return (
    <svg className="h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={`h-4 w-4 text-zinc-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function FilmIcon() {
  return (
    <svg className="h-8 w-8 text-zinc-400 dark:text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
    </svg>
  );
}
