# 🚗 Diecast Studio

AI-powered diecast car scene generator. Upload a photo of your diecast car and place it into any custom background scene using AI.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwind-css)

## Features

- 📸 **Drag & drop image upload** with instant preview
- 🏔️ **7 Quick Scene presets** (Mountain Road, Forest Trail, City Street, etc.)
- ✍️ **Custom scene descriptions** — describe any scene you imagine
- 🪄 **Diecast Enhancement** — auto-adds macro photography & tilt-shift styling
- 📐 **5 output aspect ratios** (16:9, 4:3, 1:1, 3:4, 9:16)
- 📥 **One-click download** with timestamped filenames
- 🔒 **Secure API proxy** — API key stays on the server

## Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript)
- **Styling:** Tailwind CSS 4
- **AI Model:** [fal.ai](https://fal.ai) Flux Pro Kontext
- **Icons:** Lucide React

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Add your API key

Create a `.env.local` file:

```
FAL_KEY=your_fal_ai_api_key_here
```

Get your API key from [fal.ai/dashboard](https://fal.ai/dashboard/keys).

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy on Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → Import your repo
3. Add `FAL_KEY` as an environment variable in Vercel project settings
4. Deploy

## Project Structure

```
app/
├── page.tsx              # Main UI (upload, scenes, gallery)
├── layout.tsx            # Root layout with metadata
├── globals.css           # Dark theme & animations
└── api/
    ├── generate/route.ts # Secure proxy to fal.ai API
    └── download/route.ts # Image download endpoint
```
