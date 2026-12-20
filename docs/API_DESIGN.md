# VoxNote – API Design

All endpoints live under `src/app/api/` as Next.js Route Handlers.

## 1. Conventions

### Standard Response Envelope

**Success:**
```json
{
  "success": true,
  "data": {}
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable explanation",
    "details": {}
  }
}
```

### Security Rules
- Every `/api/transcribe` and `/api/transcripts/*` endpoint requires a valid Auth.js session (`401 Unauthorized` if missing).
- Every single-resource operation checks `transcript.userId === session.user.id` (`404 Not Found` if missing or not owned, avoiding ID enumeration).
- All request bodies and query parameters are validated with Zod (`400 Bad Request` on failure).

---

## 2. Endpoints

### Authentication
| Method | Path | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Create a new user account with hashed password (`201`). |
| `GET/POST` | `/api/auth/[...nextauth]` | Public | Auth.js login, logout, and session endpoints. |

### Speech-to-Text
| Method | Path | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/transcribe` | Protected | Accepts `multipart/form-data` (`file`, optional `language`, optional `diarize`). Validates file + magic bytes, calls Groq STT (or Deepgram when `diarize=true`), and returns normalized `{ text, language, duration, segments }`. |

### Transcripts CRUD
| Method | Path | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/transcripts` | Protected | List user's transcripts with pagination (`page`, `limit`), `search`, `language`, `favorite`, and date filters. |
| `POST` | `/api/transcripts` | Protected | Save a new transcript record (`201`). |
| `GET` | `/api/transcripts/[id]` | Protected | Fetch a single transcript owned by the user. |
| `PATCH` | `/api/transcripts/[id]` | Protected | Update `title`, `transcriptionText`, or `isFavorite`. |
| `DELETE` | `/api/transcripts/[id]` | Protected | Delete a transcript owned by the user. |

### LangChain AI Processing
| Method | Path | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/transcripts/[id]/analyze` | Protected | Runs LangChain summary, key-points, and action-items chains; persists results and updates `aiStatus`. |
| `POST` | `/api/transcripts/[id]/correct` | Protected | Accepts `{ mode?: "english" \| "same-language" }`, converts Hinglish/multilingual speech to proper English or fixes grammar in original language, and persists `correctedText`. |
| `POST` | `/api/transcripts/[id]/qa` | Protected | Accepts `{ question, history? }`, runs grounded Transcript Q&A chain, returns `{ answer }`. |
