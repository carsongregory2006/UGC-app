# UGC Video Generator

A Next.js app that submits product details to an n8n workflow and generates a UGC-style video using Google Gemini + Veo-002.

## How it works

1. User fills in the form (product name, creator name, avatar description, product photo, video setting)
2. App POSTs `multipart/form-data` to the n8n webhook
3. n8n: analyzes the product photo (Gemini), writes a UGC script, generates the video (Veo-002), uploads to Google Drive
4. App receives the response with a Google Drive download link (~2–3 min)

## Setup

### 1. n8n workflow

Import `ugc-video-generator-workflow.json` (in the repo root) into your n8n instance.

**Before activating, complete these steps:**

- **Add Google Drive credentials** in n8n (`Credentials → New → Google Drive OAuth2`), then replace `REPLACE_WITH_YOUR_GOOGLE_DRIVE_CREDENTIAL_ID` in the `Upload to Google Drive` node with your credential ID.
- Activate the workflow.
- Copy the production webhook URL: `https://YOUR_N8N_INSTANCE/webhook/ugc-video-generator`
- For local testing, use the test URL: `https://YOUR_N8N_INSTANCE/webhook-test/ugc-video-generator`

### 2. Environment variables

Edit `.env.local`:
```
NEXT_PUBLIC_N8N_WEBHOOK_URL=https://YOUR_N8N_INSTANCE/webhook/ugc-video-generator
```

### 3. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Deploy to Vercel

Push this directory to a GitHub repo. Connect the repo in Vercel and add the environment variable `NEXT_PUBLIC_N8N_WEBHOOK_URL` in the Vercel dashboard. Vercel auto-deploys on every push.

## Webhook I/O contract

**Request** (`multipart/form-data` POST):
| Field | Type | Description |
|---|---|---|
| `product` | string | Product name |
| `name` | string | Creator name |
| `avatar` | string | Text description of creator's appearance |
| `productPhotos` | file | Product image (JPG/PNG) |
| `videoSetting` | string | Scene description |

**Response** (JSON):
```json
{
  "product": "AirPods Pro",
  "creator": "Sarah",
  "script": "Hey everyone...",
  "videoUrl": "https://drive.google.com/uc?id=...",
  "videoViewUrl": "https://drive.google.com/file/d/.../view",
  "videoGenerated": true,
  "generatedAt": "2026-05-19T..."
}
```

## Notes

- Video generation takes ~2–3 minutes. Keep the browser tab open.
- The 5-minute fetch timeout in the app matches n8n's default webhook execution timeout. If Veo takes longer, check your Google Drive directly for the uploaded file.
- n8n also logs each submission to the Baserow `ugc video requests` table for your records.
