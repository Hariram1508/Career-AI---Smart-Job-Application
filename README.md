# Career AI — Smart Job Application Tracker & AI Copilot

Career AI is a full-stack web application that combines a **Kanban & Table Job Application Tracker** with an **AI Career Copilot** for ATS resume matching, tailored cover letters, LinkedIn recruiter outreach DMs, and role-specific interview preparation.

## Features

- **Career Overview Dashboard**: Pipeline KPIs (total applications, active interviews, response rate, average AI match score) and a visual funnel breakdown.
- **Job Tracker (Kanban Board + Table View)**: Track jobs across `Wishlist`, `Applied`, `Interview`, `Offer`, and `Rejected` stages with search, status/priority filtering, and quick stage transitions.
- **AI Match & ATS Gap Analyzer**: Compare your Master Resume against any job description to get a `0–100%` match score, matched vs. missing skills, ATS recommendations, and rewritten resume bullet suggestions.
- **1-Click Cover Letter & LinkedIn Cold DM**: Generate customized cover letters and recruiter outreach DMs in Professional, Enthusiastic, or Concise tones.
- **AI Interview Prep**: Generate role-specific technical questions, behavioral STAR prompts with answer tips, and smart questions to ask interviewers.
- **AI Career Workbench**: Test any job description standalone before saving it to your tracker.
- **Zero-Friction Local Persistence + Optional MongoDB & Gemini/OpenAI**:
  - Works out of the box using local JSON storage (`backend/data/career-ai-db.json`) and the built-in Local Career AI engine.
  - Connect **MongoDB** by setting `MONGODB_URI` and **Gemini** or **OpenAI** by setting `GEMINI_API_KEY` or `OPENAI_API_KEY` in `backend/.env`.

## Project Structure

```text
career-ai/
├── backend/
│   ├── src/
│   │   ├── models/        # Mongoose schemas (Application, Profile)
│   │   ├── routes/        # Express REST & AI endpoints
│   │   ├── services/      # Storage abstraction & AI engine
│   │   ├── app.js         # Express app factory
│   │   └── server.js      # Server entrypoint
│   ├── tests/             # Node built-in API integration tests
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/    # Sidebar, Overview, Tracker, Drawer, Modal, AI Lab, Profile
    │   ├── api.js         # Backend API client
    │   ├── constants.js   # Pipeline & UI constants
    │   └── App.jsx        # Root workspace
    └── vite.config.js     # Dev proxy (/api -> http://localhost:5000)
```

## Getting Started

### 1. Backend Setup

```bash
cd backend
npm install
npm run dev
```

*(Optional)* Copy `backend/.env.example` to `backend/.env` and add `MONGODB_URI`, `GEMINI_API_KEY`, or `OPENAI_API_KEY`.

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
