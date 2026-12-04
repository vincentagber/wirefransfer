# WireTransfer 🚀

A modern, high-performance, dark-mode file transfer web application built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**. Optimized for instant deployment on **Vercel**.

![WireTransfer Reference Preview](./WhatsApp%20Image%202026-08-22%20at%201.04.45%20PM.jpeg)

---

## ✨ Features

- **🎨 Exact Aesthetic Replica**: Dark mode glassmorphism UI over a stylized night Earth orbit view with glowing city lights and atmospheric curvature.
- **📁 File Management**:
  - Drag-and-drop or file picker upload.
  - Free plan: 2 GB per file and 3 GB per transfer.
  - Pro plan: $10/month, 10 GB per file and 20 GB per transfer.
  - Upgrade prompt keeps the selected files in the browser while the sender chooses a plan and completes checkout.
  - Multipart uploads go directly from the browser to Cloudflare R2; files are not Base64-encoded or sent through the Next.js server.
  - Multi-format support: Excel (`.xlsx`, `.xls`, `.csv`), PDFs, Word Documents (`.docx`), Vectors (`.svg`, images), Archives (`.zip`), Videos, Audio, Code.
  - Custom file type badges with tailored color codes (e.g. Green XLSX, Red PDF, Blue DOCX, Slate SVG, Purple ZIP).
  - Dynamic file size calculation and truncation of long filenames.
  - Individual file removal with instant reactive counter updates.
- **⚡ High-Impact Primary Action**: High-contrast emerald button (`#059669`) displaying reactive file count and formatted payload size (`Transfer 5 files • 104.5 KB`).
- **⏳ Expiration Controls**: Customizable transfer lifetime:
  - `1 Day`
  - `3 Days`
  - `1 Week` *(Default)*
  - `2 Weeks`
  - `1 Month`
- **🔒 Password Protection**:
  - Optional password hashing using Web Crypto SHA-256.
  - Secure unlock gate for recipients.
- **📤 Shareable Transfer Hub**:
  - Instant shareable transfer link (`/transfer/[id]`).
  - One-click copy with animated feedback.
  - Generated QR Code for mobile scanning.
- **📥 Recipient Download Experience**:
  - Individual file download.
  - One-click **"Download All"** as a dynamically generated `.zip` archive for legacy transfers.
  - Direct file downloads from R2 for large transfers; large transfers are downloaded one file at a time.
  - Real-time expiration countdown.
- **🧪 Comprehensive Test Suite**: Vitest unit & integration tests covering formatters, limits, password security, and storage operations.
- **☁️ Serverless & Vercel Ready**: Supabase Auth/Postgres handles accounts and transfer metadata; Cloudflare R2 stores file contents.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14+ (App Router; Node.js 22+ for the Bachs SDK)
- **Language**: TypeScript (Strict mode)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Archive Generation**: JSZip
- **Account and subscription records**: Supabase Auth + Postgres
- **File storage and multipart uploads**: Cloudflare R2
- **Subscription checkout and signed webhooks**: Bachs
- **QR Code**: QRCode.react
- **Testing**: Vitest & Testing Library
- **Deployment**: Vercel (`vercel.json`)

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js `>= 22.x`
- `npm` or `pnpm`

### 2. Clone & Install Dependencies
```bash
# Clone repository
git clone https://github.com/your-username/wiretransfer.git
cd wiretransfer

# Install dependencies
pnpm install
# or
npm install
```

### 3. Run Development Server
```bash
pnpm dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to experience WireTransfer.

### 4. Configure paid plans and large-file uploads

The local app can run without these services, but creating a transfer requires Supabase and Cloudflare R2. Copy `.env.example` to `.env.local` and configure:

1. **Supabase**
   - Create a project and set the project URL, anon key, and service-role key.
   - Apply `supabase/migrations/20261204180000_billing_and_transfer_storage.sql`.
   - Enable email authentication and set the auth redirect URL to `http://localhost:3000/auth/callback` (plus your production URL).
2. **Bachs**
   - Create a monthly Pro product priced at **$10 USD/month** and set its product ID and API key.
   - Configure a webhook to `https://<your-domain>/api/webhooks/bachs` for subscription created, updated, and deleted events; save the signing secret.
   - Pro access is enabled only after a valid webhook updates the subscription record.
3. **Cloudflare R2**
   - Create a bucket and an access key limited to that bucket; set the account ID, key ID, secret, and bucket name.
   - Configure bucket CORS to allow your app origin and `PUT` requests, allow the headers used by signed multipart uploads, and expose the `ETag` response header.
4. **Application and cleanup**
   - Set `APP_URL` to the canonical app origin.
   - Set `CRON_SECRET`; the Vercel cron job calls `/api/cron/cleanup-transfers` daily to remove expired transfers and abort abandoned multipart uploads.

Keep all service credentials server-side. Never expose the Supabase service-role key, Bachs API key, webhook secret, or R2 secret in a `NEXT_PUBLIC_` variable.

---

## 🧪 Running Tests

Execute the automated test suite with Vitest:

```bash
# Run tests once
pnpm test
# or
npm test

# Run tests in watch mode
pnpm test:watch
# or
npm run test:watch
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/transfers/prepare` | Checks plan limits, saves transfer metadata, and initializes R2 multipart uploads. |
| `POST` | `/api/transfers/[id]/files/[fileId]/sign` | Returns short-lived signed URLs for selected multipart parts. |
| `POST` | `/api/transfers/[id]/complete` | Verifies and completes each R2 upload, then activates the share link. |
| `GET` | `/api/transfers/[id]` | Retrieves transfer metadata; `POST` verifies its optional password. |
| `GET` | `/api/transfers/[id]/download/[fileId]` | Verifies access and redirects to a short-lived R2 download URL. |
| `GET` | `/api/transfers/[id]/download-all` | Generates a ZIP for legacy in-memory transfers; R2 transfers download files individually. |
| `POST` | `/api/billing/checkout` | Creates a hosted Bachs checkout for an authenticated account. |
| `POST` | `/api/webhooks/bachs` | Verifies subscription webhooks and updates Supabase plan status. |

---

## 🌐 Deploy to Vercel

The application is structured for zero-configuration deployment on Vercel:

### Option 1: Deploy with Vercel CLI
```bash
npm i -g vercel
vercel
```

### Option 2: Deploy via GitHub
1. Push this repository to GitHub / GitLab / Bitbucket.
2. Import the project into your [Vercel Dashboard](https://vercel.com/new).
3. Select **Next.js** framework preset.
4. Click **Deploy**.

---

## 📄 License

MIT License. Free for personal and commercial use.

