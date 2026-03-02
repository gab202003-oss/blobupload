# Image Uploader — Vercel Blob

A Next.js app that uploads images directly to [Vercel Blob](https://vercel.com/docs/storage/vercel-blob) storage.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Add Vercel Blob storage

In your Vercel dashboard:
1. Go to your project → **Storage** tab
2. Create a new **Blob** store
3. Link it to your project — this auto-adds `BLOB_READ_WRITE_TOKEN` to your environment variables

For **local development**, pull the env vars:

```bash
npx vercel env pull .env.local
```

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

```bash
npx vercel deploy
```

Or push to GitHub and connect via the Vercel dashboard for automatic deployments.

## How it works

- **`app/page.tsx`** — Client-side UI: drag-and-drop / file picker, preview, upload button, result display
- **`app/api/upload/route.ts`** — Server-side API route: receives the file stream and calls `put()` from `@vercel/blob`

The upload flow:
1. User selects/drops an image
2. Client POSTs the raw file to `/api/upload?filename=...`
3. Server calls `put(filename, body, { access: 'public' })` 
4. Vercel Blob returns a public URL which is shown to the user

## Environment Variables

| Variable | Description |
|---|---|
| `BLOB_READ_WRITE_TOKEN` | Auto-set by Vercel when you link a Blob store |
