# StudyAI — AI-Based Student Productivity & Learning Pattern Analysis System

A full-stack web application that tracks student study habits, analyzes learning patterns using **Groq AI (LLaMA 3.3 70B)**, and provides personalized recommendations, study schedules, and an AI coach chat.

---

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | Next.js 14, TypeScript, Tailwind CSS, Recharts |
| Backend   | FastAPI (Python), SQLite                |
| AI        | Groq API — LLaMA 3.3 70B Versatile     |
| Auth      | Simple student profile (localStorage)  |

---

## Features

- **Dashboard** — Study hours, session count, average score, productivity charts
- **Study Sessions** — Log sessions with subject, duration, and self-rated productivity
- **Test Scores** — Record scores, view subject-wise performance chart
- **AI Pattern Analysis** — Groq AI detects strengths, weak areas, and learning patterns
- **AI Weekly Report** — Auto-generated weekly summary with trend and motivation
- **AI Study Schedule** — Personalized 7-day plan with topics and tips per subject
- **AI Coach Chat** — Context-aware chatbot that knows your actual scores and sessions
- **Attendance Tracker** — Track present/absent/late per subject

---

## Project Structure

```
llalit/
├── backend/
│   ├── main.py              # FastAPI app entry point
│   ├── database.py          # SQLite setup & schema
│   ├── models.py            # Pydantic request models
│   ├── ai_service.py        # Groq AI integration
│   ├── requirements.txt
│   ├── .env                 # Your API key goes here
│   └── routers/
│       ├── students.py
│       ├── sessions.py
│       ├── scores.py
│       ├── attendance.py
│       ├── analytics.py
│       └── ai.py
│
├── frontend/
│   ├── app/
│   │   ├── layout.tsx       # Root layout with sidebar
│   │   ├── dashboard/       # Stats + charts
│   │   ├── sessions/        # Study session tracker
│   │   ├── scores/          # Test score tracker
│   │   ├── insights/        # AI pattern analysis & weekly report
│   │   ├── schedule/        # AI-generated 7-day schedule
│   │   └── chat/            # AI coach chat
│   ├── components/
│   │   ├── Sidebar.tsx
│   │   ├── StudentSelector.tsx
│   │   ├── StatCard.tsx
│   │   └── NoStudent.tsx
│   ├── context/
│   │   └── StudentContext.tsx
│   ├── lib/
│   │   ├── api.ts           # Axios API calls
│   │   └── types.ts         # TypeScript interfaces
│   └── .env.local
│
└── README.md
```

---

## Setup Guide

### Prerequisites

- Python 3.10+
- Node.js 18+
- A free **Groq API key** — get one at [console.groq.com](https://console.groq.com)

---

### 1. Clone / Open the project

```bash
cd llalit
```

---

### 2. Backend Setup

```bash
cd backend
```

**Create and activate virtual environment (recommended):**

```bash
# Create venv
python -m venv venv

# Activate — Windows
venv\Scripts\activate

# Activate — Mac/Linux
source venv/bin/activate
```

**Install dependencies:**

```bash
pip install -r requirements.txt
```

**Add your Groq API key:**

Open `backend/.env` and replace the placeholder:

```env
GROQ_API_KEY=your_actual_groq_api_key_here
```

> Get your free key at https://console.groq.com → API Keys → Create API Key

**Run the backend:**

```bash
uvicorn main:app --reload
```

Backend runs at `http://localhost:8000`
Interactive API docs at `http://localhost:8000/docs`

---

### 3. Frontend Setup

Open a **new terminal**:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`

---

### 4. First Use

1. Open `http://localhost:3000`
2. In the sidebar, click **"New Student"**
3. Fill in your name, email, branch, and semester
4. Start logging study sessions and test scores
5. Once you have some data, go to **AI Insights** or **AI Schedule** to generate analysis

---

## API Reference

All endpoints are prefixed with `/api/`. Interactive docs available at `http://localhost:8000/docs`.

### Students
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/students/` | Create student profile |
| GET | `/api/students/` | List all students |
| GET | `/api/students/{id}` | Get student by ID |
| DELETE | `/api/students/{id}` | Delete student |

### Study Sessions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sessions/` | Log a study session |
| GET | `/api/sessions/{student_id}` | Get all sessions for a student |
| DELETE | `/api/sessions/{session_id}` | Delete a session |

### Test Scores
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/scores/` | Add a test score |
| GET | `/api/scores/{student_id}` | Get all scores for a student |
| DELETE | `/api/scores/{score_id}` | Delete a score |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/attendance/` | Record attendance |
| GET | `/api/attendance/{student_id}` | Get attendance summary by subject |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/{student_id}` | Full analytics (charts data) |
| GET | `/api/analytics/{student_id}/subjects` | List all subjects |

### AI Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/ai/analyze/{student_id}` | Pattern analysis (strengths, weak areas, recommendations) |
| POST | `/api/ai/schedule` | Generate personalized 7-day schedule |
| POST | `/api/ai/chat` | Chat with AI coach |
| GET | `/api/ai/report/{student_id}` | Weekly performance report |
| GET | `/api/ai/insights/{student_id}` | Past AI chat history |

---

## Database Schema

SQLite database file: `backend/student_productivity.db` (auto-created on first run)

```
students       — id, name, email, branch, semester
study_sessions — id, student_id, subject, duration_minutes, date, notes, productivity_score
test_scores    — id, student_id, subject, score, max_score, test_type, date
attendance     — id, student_id, subject, date, status (present/absent/late)
ai_insights    — id, student_id, insight_type, content (chat history)
```

---

## Environment Variables

### Backend (`backend/.env`)
```env
GROQ_API_KEY=your_groq_api_key_here
```

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## Running Both Servers

You need **two terminals** running simultaneously:

**Terminal 1 — Backend:**
```bash
cd backend
venv\Scripts\activate
uvicorn main:app --reload
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

---

## Team

| Name | Roll No. | Role |
|------|----------|------|
| Lalit (Team Leader) | 2501730479 | Project planning, coordination, analysis |
| Rudra Pratap Singh | 2501730451 | Data collection, presentation |
| Gaurav Yadav | 2501730463 | System architecture, implementation |
| Nasir | 2501730485 | Data processing, database management |
| Shantanu | 250173073 | Research, documentation |
| Harshit | 2501730462 | Testing, report generation |

---

## Troubleshooting

**Backend won't start**
- Make sure venv is activated: `venv\Scripts\activate`
- Check Python version: `python --version` (needs 3.10+)

**AI features not working**
- Verify `GROQ_API_KEY` is set correctly in `backend/.env`
- Test your key at [console.groq.com](https://console.groq.com)

**Frontend can't connect to backend**
- Ensure backend is running on port 8000
- Check `frontend/.env.local` has `NEXT_PUBLIC_API_URL=http://localhost:8000`
- Check browser console for CORS errors

**`venv\Scripts\activate` not recognized**
- Use Git Bash or PowerShell instead of CMD
- Or run: `python -m uvicorn main:app --reload` directly
