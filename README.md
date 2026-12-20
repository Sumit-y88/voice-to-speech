# VoxNote — AI-Powered Voice-to-Text Workspace

VoxNote is a full-stack, AI-powered voice-to-text SaaS workspace built with **Next.js 16 (App Router)**, **TypeScript**, **MongoDB Atlas**, **Auth.js**, **Groq Speech-to-Text (`whisper-large-v3-turbo`)**, and **LangChain.js**.

It transforms spoken audio—including **multilingual and Hinglish** recordings—into structured, searchable, and actionable knowledge.

---

## Key Features

- **In-Browser Microphone Recording:** Pause, resume, stop, cancel, live timer, and real-time audio level waveform using the browser `MediaRecorder` API with automatic MIME-type detection (`audio/webm`, `audio/mp4`, `audio/ogg`).
- **Audio File Upload:** Drag-and-drop upload for MP3, WAV, M4A, WebM, OGG, and MP4 with both client-side and server-side magic-byte signature validation.
- **Live Streaming Dictation:** Real-time browser speech-to-text mode via the Web Speech API (separate from upload-based transcription).
- **Speech-to-Text (Groq Whisper):** Fast, accurate transcription with language detection/selection (`whisper-large-v3-turbo`) and timestamped segments.
- **Optional Speaker Diarization:** Supports speaker-labeled segments (`Speaker 1`, `Speaker 2`) via Deepgram Nova-2 when `DEEPGRAM_API_KEY` is configured.
- **Hinglish / Multilingual → Proper English Conversion:** Dedicated LangChain pipeline to convert code-mixed Hinglish or multilingual speech into clean, well-grammatical English (or fix grammar in the original language) without overwriting raw transcripts.
- **LangChain AI Intelligence:**
  - Executive & detailed **AI Summaries** + topic tags
  - Structured **Key Points** extraction
  - Hallucination-guarded **Action Items** (`assignee`, `deadline`, `priority` set to `null` when not explicitly stated)
  - Grounded **Transcript Q&A** with conversation history and TF-IDF cosine-similarity RAG for long transcripts
- **Productivity Workspace:** Debounced autosave, original-vs-edited preservation with one-click restore, favorites, search, date/language filters, timestamped audio playback, and **TXT / PDF / DOCX** export.
- **Security:** Server-side Auth.js sessions, `bcryptjs` password hashing, strict per-user ownership checks on every query, Zod input validation, and API rate limiting.

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16.5 (App Router, Turbopack, `cacheComponents`) |
| **Language** | TypeScript (strict mode) |
| **Styling & UI** | Tailwind CSS v4, Lucide React, React Hook Form, Zod |
| **Database** | MongoDB Atlas + Mongoose |
| **Authentication** | Auth.js (`next-auth@beta`) + `bcryptjs` |
| **Speech-to-Text** | Groq API (`whisper-large-v3-turbo`), optional Deepgram (`nova-2`) |
| **AI Orchestration** | LangChain.js (`@langchain/core`, `@langchain/groq`, `@langchain/google-genai`) |
| **Document Export** | `jspdf` (PDF), `docx` (Word) |

---

## Architecture Overview

```mermaid
flowchart TD
    Browser["Browser UI (React / MediaRecorder / Web Speech)"]
    Routes["Next.js Route Handlers (/api/*)"]
    Auth["Auth.js Session + Rate Limiter"]
    STT["Transcription & Diarization Services (Groq / Deepgram)"]
    AI["LangChain.js Pipelines (Summary, KeyPoints, ActionItems, Grammar, Q&A)"]
    DB["MongoDB Atlas (User & Transcript Models)"]

    Browser -->|"multipart/form-data"| Routes
    Browser -->|"JSON"| Routes
    Routes --> Auth
    Auth --> Routes
    Routes --> STT
    Routes --> AI
    Routes --> DB
```

For deeper technical details, see:
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md)
- [docs/API_DESIGN.md](docs/API_DESIGN.md)
- [docs/DEVELOPMENT_ROADMAP.md](docs/DEVELOPMENT_ROADMAP.md)

---

## Folder Structure

```text
├── .github/workflows/ci-cd.yml     # GitHub Actions CI & ECR push pipeline
├── docs/                           # Architecture, schema, API, and roadmap docs
├── src/
│   ├── app/
│   │   ├── (auth)/                 # /login, /register
│   │   ├── (dashboard)/            # Protected /dashboard/* and /transcripts/[id]
│   │   ├── api/
│   │   │   ├── auth/               # Auth.js & /api/auth/register
│   │   │   ├── transcribe/         # POST /api/transcribe
│   │   │   └── transcripts/        # CRUD, /analyze, /correct, /qa
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx                # Public landing page
│   ├── components/                 # Reusable UI, layout, auth, recording, transcript
│   ├── hooks/                      # useAudioRecorder, useLiveSpeechRecognition
│   ├── lib/
│   │   ├── ai/                     # llm.ts, prompts.ts, schemas.ts, context.ts, chains/
│   │   ├── audio/                  # audio-validation.ts, file-signature.ts
│   │   ├── auth/                   # auth.ts, require-auth.ts
│   │   ├── db/                     # mongoose.ts (cached connection singleton)
│   │   ├── export/                 # TXT, PDF, DOCX exporters
│   │   ├── security/               # rate-limit.ts
│   │   ├── services/               # transcription, diarization, transcript-queries
│   │   └── validations/            # Zod schemas
│   ├── models/                     # User & Transcript Mongoose models
│   └── types/                      # Shared TypeScript interfaces
├── .dockerignore
├── .env.example
├── compose.yaml
├── Dockerfile
├── next.config.ts
└── package.json
```

---

## Environment Variables

Copy `.env.example` to `.env` (or `.env.local`) and fill in your values. **Never commit `.env` or `.env.local`.**

```env
# Database
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/voxnote

# Authentication (Auth.js)
AUTH_SECRET=generate-a-32-byte-random-secret
AUTH_URL=http://localhost:3000

# Speech-to-Text (Groq)
GROQ_API_KEY=gsk_...

# AI Processing (LangChain)
CHAT_MODEL_API_KEY=gsk_...
CHAT_MODEL_PROVIDER=groq
CHAT_MODEL_NAME=openai/gpt-oss-20b

# Optional: Speaker Diarization (Deepgram Nova-2)
# DEEPGRAM_API_KEY=
```

---

## Local Installation & Verification

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env

# 3. Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Verification Commands

```bash
npm test              # Run unit tests (Node built-in test runner)
npx tsc --noEmit      # TypeScript type checking
npm run lint          # ESLint
npm run build         # Production build
```

---

## API Summary

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new account (rate-limited) |
| `GET/POST` | `/api/auth/[...nextauth]` | Public | Auth.js login, logout, session |
| `POST` | `/api/transcribe` | Protected | Validate audio & transcribe via Groq (or Deepgram if `diarize=true`) |
| `GET` | `/api/transcripts` | Protected | List user transcripts (`search`, `language`, `dateRange`, `favorite`, `page`, `limit`) |
| `POST` | `/api/transcripts` | Protected | Save a new transcript |
| `GET` | `/api/transcripts/[id]` | Protected | Fetch single owned transcript |
| `PATCH` | `/api/transcripts/[id]` | Protected | Update `title`, `transcriptionText`, or `isFavorite` |
| `DELETE` | `/api/transcripts/[id]` | Protected | Delete owned transcript |
| `POST` | `/api/transcripts/[id]/analyze` | Protected | Run LangChain Summary, Key Points & Action Items |
| `POST` | `/api/transcripts/[id]/correct` | Protected | Convert Hinglish/multilingual text to Proper English or fix grammar |
| `POST` | `/api/transcripts/[id]/qa` | Protected | Grounded Q&A over the transcript |

---

## Running with Docker

The project uses a multi-stage [Dockerfile](Dockerfile) (`node:22-alpine` with Next.js `output: "standalone"`) and connects to **MongoDB Atlas** via `.env`.

```bash
# Build and start the container
docker compose up --build -d

# View logs
docker compose logs -f app

# Stop the container
docker compose down
```

Open [http://localhost:3000](http://localhost:3000). Make sure your MongoDB Atlas Network Access list allows your current IP address.

---

## CI/CD & Deploying to AWS (GitHub Actions + ECR + App Runner)

The workflow in [.github/workflows/ci-cd.yml](.github/workflows/ci-cd.yml) runs on `main` and `master`:

1. **`ci` (Lint & Test):** Runs `npm ci`, `npm run lint`, and `npm test` on Node 22 for every push and pull request.
2. **`build-and-push`:** On pushes to `main`/`master` after `ci` passes, builds the Docker image and pushes `:<commit-sha>` and `:latest` to Amazon ECR (`voice-to-speech`).

### One-Time Setup

1. Create an **Amazon ECR** repository named `voice-to-speech` (or update `ECR_REPOSITORY` in `.github/workflows/ci-cd.yml`).
2. Add these **GitHub Repository Secrets** (**Settings → Secrets and variables → Actions**):
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`
   - `AWS_REGION` (e.g. `ap-south-1` or `us-east-1`)
3. Create an **AWS App Runner** service from that ECR repository (`:latest`), enable **Automatic** deployment, set **Port** to `3000`, and add the environment variables from `.env.example` (setting `AUTH_URL` to your App Runner HTTPS URL).
4. Ensure **MongoDB Atlas Network Access** allows connections from App Runner (e.g., `0.0.0.0/0` or a VPC connector/NAT).

---

## Deploying to Vercel

1. Push your repository to GitHub (confirm `.env` and `.env.local` are ignored by `.gitignore`).
2. Import the project in **Vercel**.
3. Add all environment variables from `.env.example` in **Vercel → Project Settings → Environment Variables**, setting `AUTH_URL` to your production `https://<your-app>.vercel.app` URL.
4. Ensure your **MongoDB Atlas Network Access** allows connections from Vercel (e.g., `0.0.0.0/0` or Vercel IP integration).
5. Deploy and verify registration, login, recording/upload transcription, AI analysis, Hinglish-to-English conversion, and exports in production.

---

## Future Improvements

- Direct-to-object-storage presigned uploads (S3 / R2) to support audio files larger than Vercel's 4.5 MB serverless body limit.
- Redis-backed distributed rate limiting (Upstash) for multi-region deployments.
- Persistent audio playback URLs backed by cloud object storage.
