from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import init_db
from routers import students, sessions, scores, analytics, ai, attendance

app = FastAPI(title="Student Productivity API", version="1.0.0", description="AI-powered student productivity tracker")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    init_db()


@app.get("/")
def root():
    return {"message": "Student Productivity API", "status": "running", "docs": "/docs"}


app.include_router(students.router,   prefix="/api/students",   tags=["Students"])
app.include_router(sessions.router,   prefix="/api/sessions",   tags=["Sessions"])
app.include_router(scores.router,     prefix="/api/scores",     tags=["Scores"])
app.include_router(analytics.router,  prefix="/api/analytics",  tags=["Analytics"])
app.include_router(attendance.router, prefix="/api/attendance", tags=["Attendance"])
app.include_router(ai.router,         prefix="/api/ai",         tags=["AI"])
