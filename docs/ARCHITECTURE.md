# VoxNote – System Architecture

## 1. Overview

**VoxNote** is an AI-powered voice-to-text workspace built with **Next.js 16 (App Router)**, **TypeScript**, **MongoDB Atlas (Mongoose)**, **Groq Speech-to-Text (`whisper-large-v3-turbo`)**, and **LangChain.js**.

The architecture follows a **modular monolith** pattern inside Next.js:
- **Frontend (React Server & Client Components)** handles UI, microphone capture (`MediaRecorder`), audio playback, and interactive editing.
- **Backend (Next.js Route Handlers)** handles authentication, input validation (Zod), file validation, third-party AI orchestration, and database persistence.
- **Service & AI Layers (`src/lib/services/`, `src/lib/ai/`)** isolate provider-specific logic (Groq STT, LangChain LLMs) from HTTP route handlers so providers can be swapped without rewriting business logic.

---

## 2. High-Level Architecture Diagram

```mermaid
flowchart TD
    User["User Browser (React / Next.js UI)"]
    Mic["MediaRecorder API / File Upload"]
    API["Next.js Route Handlers (/api/*)"]
    Auth["Auth.js (JWT Session + Ownership)"]
    STT["Transcription Service (Groq Whisper Large V3 Turbo)"]
    AI["LangChain.js Pipelines (Summary, Key Points, Action Items, Q&A)"]
    DB["MongoDB Atlas (Mongoose ODM)"]

    User --> Mic
    Mic -->|"multipart/form-data"| API
    User -->|"JSON (CRUD / AI / Q&A)"| API
    API --> Auth
    Auth --> API
    API --> STT
    API --> AI
    API --> DB
```

---

## 3. Technology Stack & Justification

| Layer | Technology | Why It Was Chosen |
| :--- | :--- | :--- |
| **Framework** | Next.js 16.5 (App Router) | Unified full-stack React framework with Server Components, Route Handlers, and seamless Vercel deployment. |
| **Language** | TypeScript (strict) | Catches type mismatches at compile time across API contracts, Mongoose models, and Zod schemas. |
| **Styling & UI** | Tailwind CSS v4 + shadcn/ui + Lucide | Rapid, accessible, consistent SaaS UI without bloated runtime CSS-in-JS. |
| **Forms & Validation** | React Hook Form + Zod | Shared schema validation between client forms and server Route Handlers. |
| **State Management** | React state + URL params (Zustand only if needed) | Avoids unnecessary global state; keeps server data fresh via Server Components/fetch. |
| **Database** | MongoDB Atlas + Mongoose | Document model fits nested transcript segments, key points, and action items naturally. |
| **Authentication** | Auth.js (`next-auth`) + `bcryptjs` | Industry-standard Next.js auth with secure password hashing and signed HTTP-only session cookies. |
| **Speech-to-Text** | Groq API (`whisper-large-v3-turbo`) | Ultra-fast, accurate Whisper inference with language detection and segment timestamps. |
| **AI Processing** | LangChain.js (`@langchain/core`, `@langchain/groq` / `@langchain/google-genai`) | Provider-agnostic LLM orchestration with `.withStructuredOutput(zodSchema)` for reliable JSON extraction. |

---

## 4. Proposed Folder Structure

Currently, the initialized project has `app/` at the repository root. In **Phase 1**, we will organize the codebase under `src/` (updating `tsconfig.json` `@/*` -> `./src/*`) so application code stays cleanly separated from config files:

```text
├── docs/                           # Architecture, schema, API, and roadmap docs
├── public/                         # Static assets
├── src/
│   ├── app/                        # Next.js App Router pages & API routes
│   │   ├── (auth)/                 # Login & Register pages (public)
│   │   ├── (dashboard)/            # Protected workspace pages
│   │   │   ├── dashboard/          # Overview, New Recording, All Transcripts, Favorites, Settings
│   │   │   └── transcripts/[id]/   # Transcript editor & AI workspace
│   │   ├── api/
│   │   │   ├── auth/               # Auth.js & registration endpoints
│   │   │   ├── transcribe/         # Audio upload & Groq STT endpoint
│   │   │   └── transcripts/        # CRUD, AI analysis, and Q&A endpoints
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx                # Public Landing Page
│   ├── components/
│   │   ├── ui/                     # shadcn/ui primitives
│   │   ├── layout/                 # Navbar, Sidebar, Shell
│   │   ├── landing/                # Landing page sections
│   │   ├── auth/                   # Login/Register forms
│   │   ├── recording/              # Recorder, waveform, uploader
│   │   └── transcript/             # Editor, player, AI panels, Q&A chat
│   ├── lib/
│   │   ├── db/
│   │   │   └── mongoose.ts         # Cached MongoDB connection helper
│   │   ├── auth/
│   │   │   └── auth.ts             # Auth.js configuration & session helper
│   │   ├── services/
│   │   │   └── transcription.service.ts  # Provider-isolated STT service
│   │   ├── ai/
│   │   │   ├── llm.ts              # Configurable LangChain chat model factory
│   │   │   ├── prompts.ts          # Grounded system & user prompt templates
│   │   │   ├── schemas.ts          # Zod schemas for structured LLM outputs
│   │   │   └── chains/
│   │   │       ├── summary.chain.ts
│   │   │       ├── keypoints.chain.ts
│   │   │       ├── action-items.chain.ts
│   │   │       └── transcript-qa.chain.ts
│   │   ├── validations/            # Request & form Zod schemas
│   │   └── utils.ts                # Shared helpers (cn, formatting, errors)
│   ├── models/
│   │   ├── user.model.ts
│   │   └── transcript.model.ts
│   └── types/
│       └── index.ts                # Shared TypeScript interfaces
├── .env.example
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## 5. Authentication Strategy

1. **Email/Password Registration (`POST /api/auth/register`)**:
   - Validates `name`, `email`, and `password` with Zod.
   - Hashes passwords using `bcryptjs` (salt rounds: 12) before saving to MongoDB.
   - Never returns `passwordHash` in any API response.
2. **Session Management (Auth.js Credentials Provider + JWT Strategy)**:
   - Uses signed, HTTP-only, `SameSite=Lax` cookies managed by Auth.js.
   - JWT strategy avoids a database round-trip on every middleware/route check while embedding `user.id` in the token.
3. **Authorization & Data Isolation**:
   - Every protected Route Handler calls `await auth()` (or a shared `requireAuth()` helper) on the server.
   - Every transcript query filters by `{ _id: transcriptId, userId: session.user.id }` so users can **never** read, edit, or delete another user's data.

---

## 6. Audio-to-Text Workflow

1. **Capture / Upload (Client)**:
   - **Live Recording**: `navigator.mediaDevices.getUserMedia({ audio: true })` + `MediaRecorder`. The client probes `MediaRecorder.isTypeSupported(...)` (e.g., `audio/webm;codecs=opus`, `audio/mp4`) rather than hardcoding a single MIME type.
   - **File Upload**: Accepts `.mp3`, `.wav`, `.m4a`, `.webm`, `.ogg`, `.mp4`, `.mpeg`, `.mpga` (matching Groq's supported formats).
2. **Validation & Transfer**:
   - Client validates size/type for immediate UX feedback.
   - Audio is sent as `multipart/form-data` to `POST /api/transcribe`.
3. **Server Validation & Normalization (`src/lib/services/transcription.service.ts`)**:
   - Server re-validates authentication, file presence, MIME type/extension, and size limits.
   - Calls Groq's Audio Transcriptions API (`/openai/v1/audio/transcriptions` via official SDK or `fetch`) with `model: "whisper-large-v3-turbo"` and `response_format: "verbose_json"` (to obtain `text`, `language`, `duration`, and `segments` timestamps where supported).
   - Normalizes the response into VoxNote's internal `TranscriptionResult` contract so the rest of the app never depends on Groq's raw response shape.

---

## 7. LangChain AI Workflow

LangChain.js is used **strictly for text intelligence after transcription** (never for audio capture):

- **`llm.ts`**: Reads `CHAT_MODEL_PROVIDER`, `CHAT_MODEL_NAME`, and `CHAT_MODEL_API_KEY` from server environment variables to instantiate a LangChain `BaseChatModel`.
- **Structured Outputs (`schemas.ts` + `.withStructuredOutput()`)**:
  - **Summary Chain**: Produces `{ shortSummary, detailedSummary, mainTopics[] }`.
  - **Key-Points Chain**: Produces `{ keyPoints: [{ title, description }] }`.
  - **Action-Items Chain**: Produces `{ actionItems: [{ task, assignee, deadline, priority }] }` with explicit instructions to use `null` rather than guessing missing assignees/deadlines.
- **Transcript Q&A Chain**:
  - Receives the user's question + the transcript text as separate prompt variables.
  - System prompt enforces grounding: *"Answer only from the provided transcript. If the answer is not present, state that clearly."*
  - **Long-transcript strategy**: For short/medium transcripts (fitting comfortably in the model's context window), pass the full transcript directly. For very long transcripts (Phase 7), add chunking + semantic retrieval (RAG) only when justified.

---

## 8. Security & Production Challenges

1. **Vercel Serverless Payload Limit (4.5 MB) vs. Groq File Limit (25 MB)**:
   - Vercel Serverless Functions cap `multipart/form-data` request bodies at **4.5 MB**.
   - **Phase 3 approach**: Enforce a 4.5 MB upload limit on direct serverless uploads (covering ~5–15 minutes of compressed WebM/MP3 audio) with clear UI feedback, and document direct-to-object-storage presigned URLs as the scaling path for larger files.
2. **Secret Protection**:
   - `GROQ_API_KEY`, `CHAT_MODEL_API_KEY`, `MONGODB_URI`, and `AUTH_SECRET` are strictly server-side (never prefixed with `NEXT_PUBLIC_`).
3. **LLM Reliability**:
   - Always validate structured outputs with Zod, wrap chain calls in try/catch with explicit `aiStatus` (`pending | processing | completed | failed`), and allow users to retry failed AI jobs without re-uploading audio.
4. **Next.js 16 Specifics**:
   - `next.config.ts` has `cacheComponents: true` and `partialPrefetching: true` enabled; dynamic authenticated routes and API handlers must properly opt out of static caching where user-specific session data is read.
