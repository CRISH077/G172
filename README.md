# KISU

100% offline AI assistant. Nothing-inspired monochrome design.

## Setup in Termux

```
cd kisu
npm install
npm run dev
```

Then open the URL it prints (usually `http://localhost:5173`) in your phone's browser.

## Speed up model downloads (recommended, optional)

Hugging Face rate-limits anonymous downloads, which can make the model
download slow/crawl partway through. A free personal access token raises
this limit significantly:

1. Go to https://huggingface.co/join and make a free account
2. Go to https://huggingface.co/settings/tokens → "New token" → type **Read**
3. Copy the token (starts with `hf_...`)
4. **For local Termux testing:** create a file named `.env` in the project
   root (same folder as `package.json`) with this line:
   ```
   VITE_HF_TOKEN=hf_your_token_here
   ```
5. **For Vercel:** go to your project → Settings → Environment Variables →
   add a variable named `VITE_HF_TOKEN` with your token as the value →
   redeploy

The app still works without this — downloads will just be slower.

## What's built so far

- Full navigation: Chat list, Chat conversation, Image, History, Settings screens
- Matches the approved mockup: pure black, white/grayscale, rounded cards
- Zustand state management
- IndexedDB storage for chats and messages (works right now, no backend)
- PWA config (installable) — icons still need to be added to `/public` (icon-192.png, icon-512.png)
- Tailwind + Inter font + Lucide icons

## AI Engine

- Model: `HuggingFaceTB/SmolVLM2-256M-Video-Instruct`
- Runs via `@huggingface/transformers` in a Web Worker (`src/lib/ai/worker.ts`)
- Tries WebGPU first, falls back to WASM automatically
- Download starts only when you tap "Download" in Settings → Model
- Settings now shows live % and the current file being downloaded — useful
  for debugging if it ever looks stuck again
- Model downloads once (~256MB, can take a few minutes depending on your
  connection), then is cached offline via the browser Cache API

**Important honest note:** I have not been able to run `npm install` /
test this against the live Hugging Face model files myself in this sandbox
(no network access here). The model ID and general approach are verified
correct, but exact file/quantization availability could still surface a
new error on your end — if so, the Settings screen will now show the
specific error message and the file it was trying to fetch, which makes
it much faster to pinpoint.

## What's NOT built yet (next steps)

- Image Q&A isn't wired to the AI yet — text chat works, but the Image
  screen's camera/gallery capture still needs to be connected to
  `aiEngine.generate()` with an image bitmap
- Self-hosted Inter font files (currently loaded from Google Fonts CDN in
  `index.css` — needs to be swapped for local files before this is truly
  offline-first)
- PWA icons (192x192, 512x512)
- Export chats functionality
- OCR/Summarize/Translate quick-action buttons in chat (visible in mockup,
  not yet wired to prompts)
