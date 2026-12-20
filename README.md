# Career AI — Smart Job Application Tracker & AI Copilot

Career AI is a full-stack web application that combines a **Drag-and-Drop Kanban & Table Job Tracker** with an **AI Career Copilot** for PDF/DOCX resume parsing, ATS gap matching, tailored PDF resume export, cover letters, LinkedIn outreach DMs, and interactive mock interview coaching.

## Features

- **Multi-User Auth & 1-Click Demo Workspace**: Sign up, log in with JWT-backed sessions, or launch the pre-seeded Demo Workspace in one click.
- **Career Overview Dashboard**: Pipeline KPIs, editable **Weekly Application Goal** progress bar, **Upcoming Interviews & Follow-Up Reminders**, and **Cross-Job Skill Intelligence**.
- **Drag-and-Drop Kanban + Table + CSV Export**: Track roles across `Wishlist`, `Applied`, `Interview`, `Offer`, and `Rejected`, filter/search, and export to CSV.
- **Job URL Auto-Fill**: Paste a job posting URL in the Add Job modal to auto-extract company, role, and job description (with SSRF protection).
- **PDF / DOCX / TXT Resume Parser**: Upload your existing resume in `My Resume & Profile` to extract text, auto-detect technical skills, and check ATS readiness.
- **AI Match & Tailored ATS PDF Export**: Compare your resume against any job description (`0–100%` SVG score gauge, matched/missing skills, rewritten bullets) and print/save a tailored ATS resume PDF.
- **Interactive Mock Interview Simulator**: Practice answers under generated technical & behavioral STAR questions and get instant AI scoring (`1–10`), strengths, coaching feedback, and sample upgrades.
- **Zero-Friction Local Persistence + Optional MongoDB & Any LLM**:
  - Works out of the box with local JSON persistence (`backend/data/career-ai-db.json`) and the built-in Local Career AI engine.
  - Connect **MongoDB** (`MONGODB_URI`) and **Gemini** (`GEMINI_API_KEY`) or any OpenAI-compatible provider (`OPENAI_API_KEY` + optional `OPENAI_BASE_URL` for Groq/OpenRouter/Ollama) in `backend/.env`.

## Getting Started

### 1. Backend Setup

```bash
cd backend
npm install
npm run dev
```

### 2. Frontend Setup

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Testing & Verification

```bash
# Backend API tests
cd backend && npm test

# Frontend lint & production build
cd frontend && npm run lint && npm run build
```
