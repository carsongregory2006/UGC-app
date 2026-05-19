"use client";

import { useRef, useState } from "react";

export interface FormFields {
  product: string;
  name: string;
  avatar: string;
  productPhotos: File | null;
  videoSetting: string;
}

interface Props {
  onSubmit: (fields: FormFields) => void;
  disabled?: boolean;
}

export default function UGCForm({ onSubmit, disabled = false }: Props) {
  const [fields, setFields] = useState<FormFields>({
    product: "",
    name: "",
    avatar: "",
    productPhotos: null,
    videoSetting: "",
  });
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setFields((f) => ({ ...f, productPhotos: file }));
    if (file) {
      const url = URL.createObjectURL(file);
      setPhotoPreview(url);
    } else {
      setPhotoPreview(null);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fields.productPhotos) return;
    onSubmit(fields);
  }

  const isValid =
    fields.product.trim() &&
    fields.name.trim() &&
    fields.avatar.trim() &&
    fields.productPhotos &&
    fields.videoSetting.trim();

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <SectionLabel>Product</SectionLabel>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Product Name" required>
            <input
              type="text"
              placeholder="e.g. AirPods Pro"
              value={fields.product}
              onChange={(e) => setFields((f) => ({ ...f, product: e.target.value }))}
              disabled={disabled}
              className={inputClass}
            />
          </Field>

          <Field label="Creator Name" required>
            <input
              type="text"
              placeholder="e.g. Sarah"
              value={fields.name}
              onChange={(e) => setFields((f) => ({ ...f, name: e.target.value }))}
              disabled={disabled}
              className={inputClass}
            />
          </Field>
        </div>

        <Field
          label="Product Photo"
          hint="Upload a clear photo of your product (JPG or PNG)"
          required
        >
          <div
            onClick={() => !disabled && fileRef.current?.click()}
            className={`relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 transition-colors cursor-pointer
              ${disabled ? "opacity-50 cursor-not-allowed" : "hover:border-zinc-400 dark:hover:border-zinc-500"}
              ${fields.productPhotos
                ? "border-zinc-300 dark:border-zinc-600 bg-zinc-50 dark:bg-zinc-800/50"
                : "border-zinc-200 dark:border-zinc-700"
              }`}
          >
            {photoPreview ? (
              <img
                src={photoPreview}
                alt="Product preview"
                className="max-h-36 rounded-lg object-contain"
              />
            ) : (
              <>
                <UploadIcon />
                <p className="text-sm text-zinc-400 dark:text-zinc-500">
                  Click to upload product photo
                </p>
              </>
            )}
            {fields.productPhotos && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                {fields.productPhotos.name}
              </p>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".jpg,.jpeg,.png"
            onChange={handleFile}
            disabled={disabled}
            className="hidden"
          />
        </Field>
      </section>

      <section className="flex flex-col gap-4">
        <SectionLabel>Creator &amp; Scene</SectionLabel>

        <Field
          label="Avatar Description"
          hint="Describe the person's appearance for the AI to recreate"
          required
        >
          <textarea
            rows={3}
            placeholder="e.g. 25-year-old woman, long brown hair, casual style, friendly smile"
            value={fields.avatar}
            onChange={(e) => setFields((f) => ({ ...f, avatar: e.target.value }))}
            disabled={disabled}
            className={inputClass}
          />
        </Field>

        <Field
          label="Video Setting"
          hint="Describe where the video takes place"
          required
        >
          <textarea
            rows={2}
            placeholder='e.g. "modern kitchen", "outdoor park", "cozy living room"'
            value={fields.videoSetting}
            onChange={(e) => setFields((f) => ({ ...f, videoSetting: e.target.value }))}
            disabled={disabled}
            className={inputClass}
          />
        </Field>
      </section>

      <button
        type="submit"
        disabled={!isValid || disabled}
        className="flex items-center justify-center gap-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 px-6 py-3.5 text-sm font-semibold text-white dark:text-zinc-900 shadow-sm transition-all
          hover:bg-zinc-700 dark:hover:bg-zinc-200
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900
          disabled:cursor-not-allowed disabled:opacity-40"
      >
        Generate UGC Video
        <ArrowIcon />
      </button>
    </form>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold tracking-wider text-zinc-400 dark:text-zinc-500 uppercase">
      {children}
    </p>
  );
}

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
        {label}
        {required && <span className="ml-1 text-zinc-400">*</span>}
      </label>
      {children}
      {hint && (
        <p className="text-xs text-zinc-400 dark:text-zinc-500">{hint}</p>
      )}
    </div>
  );
}

function UploadIcon() {
  return (
    <svg className="h-7 w-7 text-zinc-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
    </svg>
  );
}

const inputClass =
  "w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-2 focus:ring-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-600 dark:focus:border-zinc-500 dark:focus:ring-zinc-800";
