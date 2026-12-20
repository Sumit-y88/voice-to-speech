# VoxNote – Database Schema Design

**Database:** MongoDB Atlas  
**ODM:** Mongoose  
**Connection Pattern:** Cached `globalThis` singleton in `src/lib/db/mongoose.ts` to prevent connection pool exhaustion during Next.js hot reloads and serverless invocations.

---

## 1. `User` Collection (`src/models/user.model.ts`)

Stores registered user accounts.

| Field | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto-generated | Primary key |
| `name` | `String` | Required, trimmed, 2–80 chars | Display name |
| `email` | `String` | Required, unique, lowercase, trimmed | Indexed (`unique: true`) |
| `passwordHash` | `String` | Required, `select: false` | `bcryptjs` hash; excluded from default queries |
| `createdAt` | `Date` | Auto (`timestamps: true`) | |
| `updatedAt` | `Date` | Auto (`timestamps: true`) | |

---

## 2. `Transcript` Collection (`src/models/transcript.model.ts`)

Stores each user's audio transcription, edits, and AI-extracted insights.

| Field | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto-generated | Primary key |
| `userId` | `ObjectId` | Required, ref `'User'`, indexed | Enforces user ownership |
| `title` | `String` | Required, trimmed, default `'Untitled Transcript'` | Editable by user |
| `originalFileName` | `String` | Optional, trimmed | e.g., `meeting-2026-12-17.webm` |
| `originalText` | `String` | Required | Preserves raw STT output before manual edits |
| `transcriptionText` | `String` | Required | Current (potentially edited) transcript text |
| `language` | `String` | Default `'en'` | ISO language code detected or selected |
| `duration` | `Number` | Default `0`, min `0` | Audio duration in seconds |
| `segments` | `Array<Segment>` | Default `[]` | Timestamped segments from STT |
| `summary` | `Summary \| null` | Default `null` | AI-generated summary object |
| `keyPoints` | `Array<KeyPoint>` | Default `[]` | AI-extracted key points |
| `actionItems` | `Array<ActionItem>` | Default `[]` | AI-extracted tasks |
| `status` | `String` | Enum: `'pending' \| 'processing' \| 'completed' \| 'failed'` | Transcription lifecycle state |
| `aiStatus` | `String` | Enum: `'idle' \| 'processing' \| 'completed' \| 'failed'` | AI analysis lifecycle state |
| `aiError` | `String \| null` | Default `null` | Recoverable error message if AI fails |
| `isFavorite` | `Boolean` | Default `false`, indexed | User favorite toggle |
| `createdAt` | `Date` | Auto (`timestamps: true`) | Indexed descending for history |
| `updatedAt` | `Date` | Auto (`timestamps: true`) | |

### Subdocument Shapes

```ts
// Segment
{
  id: number,
  start: number, // seconds
  end: number,   // seconds
  text: string
}

// Summary
{
  shortSummary: string,
  detailedSummary: string,
  mainTopics: string[]
}

// KeyPoint
{
  title: string,
  description: string
}

// ActionItem
{
  task: string,
  assignee: string | null,
  deadline: string | null,
  priority: "low" | "medium" | "high" | null
}
```

### Indexes
- `{ userId: 1, createdAt: -1 }` — Fast paginated dashboard listing.
- `{ userId: 1, isFavorite: 1, createdAt: -1 }` — Fast Favorites view.
- `{ title: "text", transcriptionText: "text" }` — Full-text search across titles and transcript bodies.
