from fastapi import APIRouter, HTTPException
from database import get_db
from models import ChatMessage, ScheduleRequest
from ai_service import analyze_patterns, generate_schedule, chat_with_ai, generate_weekly_report

router = APIRouter()


def _fetch_student_data(student_id: int, db):
    cursor = db.cursor()
    cursor.execute("SELECT * FROM students WHERE id = ?", (student_id,))
    student = cursor.fetchone()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    cursor.execute("SELECT * FROM study_sessions WHERE student_id = ? ORDER BY date DESC", (student_id,))
    sessions = cursor.fetchall()
    cursor.execute("SELECT * FROM test_scores WHERE student_id = ? ORDER BY date DESC", (student_id,))
    scores = cursor.fetchall()
    return dict(student), [dict(s) for s in sessions], [dict(s) for s in scores]


@router.get("/analyze/{student_id}")
def ai_analyze(student_id: int):
    db = get_db()
    try:
        cursor = db.cursor()
        cursor.execute("SELECT * FROM attendance WHERE student_id = ?", (student_id,))
        attendance = [dict(a) for a in cursor.fetchall()]
        student, sessions, scores = _fetch_student_data(student_id, db)
    finally:
        db.close()
    return analyze_patterns(student, sessions, scores, attendance)


@router.post("/schedule")
def ai_schedule(data: ScheduleRequest):
    db = get_db()
    try:
        student, sessions, scores = _fetch_student_data(data.student_id, db)
    finally:
        db.close()
    return generate_schedule(student, sessions, scores, data.preferences)


@router.post("/chat")
def ai_chat(message: ChatMessage):
    db = get_db()
    try:
        student, sessions, scores = _fetch_student_data(message.student_id, db)
    finally:
        db.close()

    result = chat_with_ai(student, sessions, scores, message.message)

    # Persist chat to ai_insights
    db2 = get_db()
    try:
        cursor = db2.cursor()
        cursor.execute(
            "INSERT INTO ai_insights (student_id, insight_type, content) VALUES (?, ?, ?)",
            (message.student_id, "chat", f"Q: {message.message}\nA: {result['response']}"),
        )
        db2.commit()
    finally:
        db2.close()

    return result


@router.get("/report/{student_id}")
def weekly_report(student_id: int):
    db = get_db()
    try:
        student, sessions, scores = _fetch_student_data(student_id, db)
    finally:
        db.close()
    return generate_weekly_report(student, sessions, scores)


@router.get("/insights/{student_id}")
def get_past_insights(student_id: int, limit: int = 20):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "SELECT * FROM ai_insights WHERE student_id = ? ORDER BY created_at DESC LIMIT ?",
        (student_id, limit),
    )
    rows = cursor.fetchall()
    db.close()
    return [dict(r) for r in rows]
