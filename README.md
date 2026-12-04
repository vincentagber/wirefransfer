# WireTransfer 🚀

A modern, high-performance, dark-mode file transfer web application built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**. Optimized for instant deployment on **Vercel**.

![WireTransfer Reference Preview](./WhatsApp%20Image%202026-08-22%20at%201.04.45%20PM.jpeg)

---

## ✨ Features

- **🎨 Exact Aesthetic Replica**: Dark mode glassmorphism UI over a stylized night Earth orbit view with glowing city lights and atmospheric curvature.
- **📁 File Management**:
  - Drag-and-drop or file picker upload.
  - Upgrade prompt for individual files larger than 3 GB; oversized files are not added to the transfer.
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
- **🔒 Password Protection (Pro Tier)**:
  - Optional password hashing using Web Crypto SHA-256.
  - Secure unlock gate for recipients.
- **📤 Shareable Transfer Hub**:
  - Instant shareable transfer link (`/transfer/[id]`).
  - One-click copy with animated feedback.
  - Generated QR Code for mobile scanning.
- **📥 Recipient Download Experience**:
  - Individual file download.
  - One-click **"Download All"** as a dynamically generated `.zip` archive.
  - Real-time expiration countdown.
- **🧪 Comprehensive Test Suite**: Vitest unit & integration tests covering formatters, limits, password security, and storage operations.
- **☁️ Serverless & Vercel Ready**: Full edge/serverless compatibility with zero external database dependencies for the MVP.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript (Strict mode)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Archive Generation**: JSZip
- **QR Code**: QRCode.react
- **Testing**: Vitest & Testing Library
- **Deployment**: Vercel (`vercel.json`)

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js `>= 18.x`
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
| `POST` | `/api/transfers` | Creates a new transfer session with files, expiration, and optional password. |
| `GET` | `/api/transfers/[id]` | Retrieves public metadata for a transfer (files, count, size, expiry). |
| `POST` | `/api/transfers/[id]` | Verifies password for a password-protected transfer. |
| `GET` | `/api/transfers/[id]/download/[fileId]` | Streams an individual file download. |
| `GET` | `/api/transfers/[id]/download-all` | Bundles and streams all files as a `.zip` archive. |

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

