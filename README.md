# Career AI — Smart Job Application Tracker & AI Copilot

**Career AI** is a full-stack job search command center that combines a **drag-and-drop Kanban & table tracker** with an **AI Career Copilot**—covering PDF/DOCX resume parsing, ATS skill-gap scoring, tailored PDF resume export, cover letters, LinkedIn outreach DMs, job URL auto-fill, and interactive mock interview coaching.

> Works **out of the box** with zero external setup (local JSON persistence + built-in Local Career AI engine), and scales seamlessly to **MongoDB** + **Gemini / OpenAI / Groq / OpenRouter / Ollama** via `backend/.env`.

---

## Key Features

### 1. Job Application Tracker & Pipeline Analytics
- **Drag-and-Drop Kanban Board + Table View**: Move opportunities across `Wishlist`, `Applied`, `Interview`, `Offer`, and `Rejected` stages with instant status updates, search, priority/status filtering, and company monogram avatars.
- **Career Overview Dashboard**: Real-time KPIs (total applications, active interviews, response rate, average AI match score), pipeline funnel, **Weekly Application Goal** progress bar, and **Cross-Job Skill Intelligence** (top matched & missing skills aggregated across analyzed jobs).
- **Interview Timelines & Follow-Up Reminders**: Track next interview dates, interview stages, and follow-up dates—with automatic dashboard nudges for upcoming rounds, due follow-ups, and stale applications (`7+` days since applied).
- **CSV Export**: Export your filtered or full application pipeline to `.csv` in one click.

### 2. AI Career Copilot & Workbench
- **ATS Resume Match & Gap Analyzer**: Compare your Master Resume against any job description to get a `0–100%` match gauge, matched vs. missing keywords, actionable ATS recommendations, and rewritten resume bullet suggestions.
- **Tailored ATS Resume PDF Export**: Preview a role-tailored ATS resume layout combining your profile, highlighted matched skills, and AI-rewritten bullets, and export cleanly via **Print / Save as PDF**.
- **1-Click Cover Letter & LinkedIn Cold DM**: Generate customized cover letters and concise recruiter DMs in `Professional`, `Enthusiastic`, or `Concise` tones.
- **Interactive Mock Interview Simulator**: Generate role-specific technical and behavioral (STAR) questions with collapsible tips, practice your answers inline, and run **Evaluate My Answer** for a `1–10` score, strengths, improvements, and stronger sample framing.
- **AI Career Workbench**: Test any job description with quick role presets before saving it to your tracker.

### 3. Resume Parsing, URL Auto-Fill & Multi-User Auth
- **PDF / DOCX / TXT / MD Resume Parser**: Upload an existing resume file to extract clean text, auto-detect technical skills, and check an **ATS Readiness Checklist**.
- **Job URL Auto-Fill**: Paste a job posting URL in the Add Job modal to extract company, role, and job description automatically (with SSRF protection blocking local/private network hosts).
- **Multi-User Auth & 1-Click Demo Workspace**: Sign up or sign in with `scrypt`-hashed passwords and HMAC-SHA256 JWT sessions—or click **Try 1-Click Demo Workspace** (`demo@careerai.dev` / `demo1234`) to explore pre-seeded data immediately.
- **Light & Dark Theme**: Persisted color theme toggle in the top bar.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Lucide React, CSS Design Tokens (Light/Dark + Print CSS) |
| **Backend** | Node.js (ESM), Express 4, Multer, `pdf-parse`, Mammoth, Cheerio |
| **Database** | MongoDB (Mongoose 8) with automatic local JSON fallback (`backend/data/career-ai-db.json`) |
| **AI Providers** | Google Gemini, OpenAI, or any OpenAI-compatible endpoint (Groq, OpenRouter, Ollama) + Built-in Local Career AI fallback |
| **Testing** | Node.js built-in test runner (`node --test`), ESLint |

---

## Project Structure

```text
career-ai/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   │   ├── Application.js      # Mongoose schema for applications & AI insights
│   │   │   ├── Profile.js          # Master resume & weekly goal schema
│   │   │   └── User.js             # User account schema
│   │   ├── routes/
│   │   │   ├── ai.js               # Profile, resume parse, URL extract & standalone AI routes
│   │   │   ├── applications.js     # Authenticated CRUD, stats & per-job AI routes
│   │   │   └── auth.js             # Register, login, demo session & /me routes
│   │   ├── services/
│   │   │   ├── aiService.js        # Gemini / OpenAI-compatible / Local Career AI engine
│   │   │   ├── authService.js      # Password hashing, JWT signing & auth middleware
│   │   │   ├── parserService.js    # PDF/DOCX/TXT parser & SSRF-safe URL scraper
│   │   │   └── storage.js          # Dual MongoDB + atomic JSON persistence layer
│   │   ├── app.js                  # Express app factory
│   │   └── server.js               # HTTP server entrypoint
│   ├── tests/
│   │   └── api.test.js             # End-to-end API integration tests
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AiLabPanel.jsx      # Standalone AI Career Workbench
│   │   │   ├── ApplicationDrawer.jsx # Job details, AI Match, Outreach & Mock Interview
│   │   │   ├── ApplicationModal.jsx  # Add Job modal with URL Auto-Fill
│   │   │   ├── AuthScreen.jsx      # Sign In, Register & 1-Click Demo Workspace
│   │   │   ├── OverviewPanel.jsx   # KPIs, reminders, weekly goal & skill intelligence
│   │   │   ├── ResumePrintModal.jsx # Printable ATS tailored resume preview
│   │   │   ├── ResumeProfilePanel.jsx # Master resume editor, file upload & ATS checklist
│   │   │   ├── ScoreGauge.jsx      # Animated SVG match score ring
│   │   │   ├── Sidebar.jsx         # Workspace nav, user card & engine status
│   │   │   └── TrackerPanel.jsx    # Drag-and-drop Kanban board, Table & CSV export
│   │   ├── api.js                  # Authenticated API client
│   │   ├── constants.js            # Pipeline stages, priorities & avatar helpers
│   │   ├── index.css               # Design tokens, dark mode & print styles
│   │   └── App.jsx                 # Root application shell
│   └── vite.config.js              # Dev proxy (/api -> http://localhost:5000)
└── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js 20+** (verified on `v22.14.0`) and **npm**

### 1. Start the Backend

```bash
cd backend
npm install
npm run dev
```

The API starts on `http://localhost:5000`. By default, it runs immediately with local JSON storage (`backend/data/career-ai-db.json`) and the built-in Local Career AI engine.

### 2. Start the Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser and click **Try 1-Click Demo Workspace** (or create your own account).

---

## Environment Configuration (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` to connect MongoDB, a custom JWT secret, or a live LLM provider:

```env
PORT=5000
CORS_ORIGIN=http://localhost:5173

# Optional: Secret for signing auth JWT tokens
JWT_SECRET=your-secret-key

# Optional: MongoDB connection (falls back to local JSON if omitted or unreachable)
MONGODB_URI=mongodb://127.0.0.1:27017/career-ai

# Option A: Google Gemini
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash

# Option B: OpenAI or any OpenAI-compatible API (Groq, OpenRouter, Ollama)
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
OPENAI_BASE_URL=
```

Example for **Groq**:
```env
OPENAI_API_KEY=gsk_...
OPENAI_MODEL=llama-3.3-70b-versatile
OPENAI_BASE_URL=https://api.groq.com/openai/v1
```

---

## API Reference

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | — | Health check, active AI provider, and storage mode |
| `POST` | `/api/auth/register` | — | Register a new user account |
| `POST` | `/api/auth/login` | — | Sign in with email and password |
| `POST` | `/api/auth/demo` | — | Obtain a session token for the pre-seeded Demo Workspace |
| `GET` | `/api/auth/me` | ✓ | Return the authenticated user |
| `GET` | `/api/applications` | ✓ | List applications (`status`, `priority`, `search` filters) |
| `GET` | `/api/applications/stats` | ✓ | Pipeline counts, weekly goal progress, reminders & skill insights |
| `POST` | `/api/applications` | ✓ | Create a new job application |
| `PATCH` | `/api/applications/:id` | ✓ | Update status, dates, or application details |
| `DELETE` | `/api/applications/:id` | ✓ | Delete an application |
| `POST` | `/api/applications/:id/analyze` | ✓ | Run AI Resume vs. JD match analysis and save results |
| `POST` | `/api/applications/:id/outreach` | ✓ | Generate tailored cover letter & LinkedIn DM |
| `POST` | `/api/applications/:id/interview-prep` | ✓ | Generate technical & behavioral interview questions |
| `POST` | `/api/applications/:id/evaluate-answer` | ✓ | Score (`1–10`) and coach a candidate's mock interview answer |
| `GET` / `PUT` | `/api/ai/profile` | ✓ | Read or update Master Resume, skills, and weekly goal |
| `POST` | `/api/ai/resume/parse` | ✓ | Parse uploaded `.pdf`, `.docx`, `.txt`, or `.md` resume |
| `POST` | `/api/ai/extract-url` | ✓ | Extract company, role, and JD text from a public job URL |
| `POST` | `/api/ai/analyze` | ✓ | Standalone ATS match analysis |
| `POST` | `/api/ai/outreach` | ✓ | Standalone cover letter & LinkedIn DM generation |
| `POST` | `/api/ai/interview-prep` | ✓ | Standalone interview question generation |
| `POST` | `/api/ai/evaluate-answer` | ✓ | Standalone mock interview answer scoring |

---

## Testing & Verification

```bash
# Run backend API integration tests
cd backend
npm test

# Run frontend ESLint checks and production build
cd frontend
npm run lint
npm run build
```
