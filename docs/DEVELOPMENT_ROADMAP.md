# VoxNote – Development Roadmap & Phase Checklist

Each phase must pass **TypeScript (`npx tsc --noEmit`)**, **ESLint (`npm run lint`)**, relevant tests, and runtime verification before moving to the next phase.

---

## Phase 0: Project Planning and Architecture
- [x] Inspect initialized Next.js 16 repository and dependencies
- [x] Define architecture, folder structure, auth strategy, audio pipeline, and LangChain design
- [x] Create `docs/ARCHITECTURE.md`
- [x] Create `docs/DATABASE_SCHEMA.md`
- [x] Create `docs/API_DESIGN.md`
- [x] Create `docs/DEVELOPMENT_ROADMAP.md`
- [x] User approval to begin Phase 1

## Phase 1: Project Setup and UI Development
- [x] Organize `src/` structure and configure `@/*` path alias
- [x] Install and configure UI components, Lucide icons, Zod, React Hook Form
- [x] Define dark navy/charcoal + indigo/violet design tokens in `globals.css`
- [x] Build Landing page, Auth pages (Login/Register), Dashboard layout + Sidebar
- [x] Build Recording workspace UI and Transcript workspace UI
- [x] Verify TypeScript, ESLint, and responsive layout

## Phase 2: Microphone Recording and Audio Upload
- [x] Implement `MediaRecorder` hook with `getUserMedia` permission handling
- [x] Support start, pause, resume, stop, cancel, timer, and live audio visualization
- [x] Dynamically detect supported MIME type (`audio/webm`, `audio/mp4`, etc.)
- [x] Implement audio file upload with client-side format & size validation
- [x] Implement audio playback and proper media track cleanup on unmount

## Phase 3: Speech-to-Text Integration
- [x] Create `src/lib/services/transcription.service.ts` for Groq `whisper-large-v3-turbo`
- [x] Build `POST /api/transcribe` with `multipart/form-data` parsing and server-side validation
- [x] Normalize text, language, duration, and timestamped segments
- [x] Handle provider errors, invalid audio, timeouts, and rate limits

## Phase 4: Database and Authentication
- [x] Configure MongoDB Atlas connection singleton (`src/lib/db/mongoose.ts`)
- [x] Create `User` and `Transcript` Mongoose models
- [x] Configure Auth.js (Credentials + `bcryptjs` + JWT sessions) and `/api/auth/register`
- [x] Protect dashboard routes and API handlers with server-side session + ownership checks
- [x] Implement Transcript CRUD and Favorites persistence

## Phase 5: LangChain AI Integration
- [x] Configure `src/lib/ai/llm.ts`, `prompts.ts`, and `schemas.ts`
- [x] Implement Summary, Key-Points, Action-Items, Grammar/Hinglish-to-English, and Transcript Q&A chains
- [x] Build `/api/transcripts/[id]/analyze`, `/correct`, and `/qa`
- [x] Handle `aiStatus` (`idle | processing | completed | failed`) and recoverable retries

## Phase 6: Transcript Editor and Productivity Features
- [x] Editable transcript content with debounced autosave & original text preservation
- [x] Transcript renaming, search, date/language filters, and favorites
- [x] Copy to clipboard, TXT, PDF, and DOCX export
- [x] Timestamp navigation synced with local audio player

## Phase 7: Advanced Features
- [x] Multilingual transcription selection and language-aware AI prompts
- [x] Speaker diarization exploration (optional Deepgram Nova-2 service)
- [x] Semantic/lexical RAG retrieval for long transcripts (in-memory TF-IDF cosine similarity)
- [x] Live streaming transcription exploration (Web Speech API dictation tab)

## Phase 8: Testing, Security and Optimization
- [x] Unit, validation, security, and AI service tests (`npm test`)
- [x] Security hardening (rate limiting, magic-byte signature checks, duplicate-run guard)
- [x] Performance optimization (Server Components, pagination)

## Phase 9: Deployment and Documentation
- [ ] Configure Vercel environment variables and MongoDB Atlas production access
- [ ] Deploy and verify auth, transcription, AI features, and persistence in production
- [x] Write complete portfolio-ready `README.md`
