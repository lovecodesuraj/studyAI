from fastapi import APIRouter, HTTPException
from database import get_db
from models import StudySessionCreate

router = APIRouter()


@router.post("/")
def add_session(session: StudySessionCreate):
    db = get_db()
    try:
        cursor = db.cursor()
        cursor.execute(
            """INSERT INTO study_sessions
               (student_id, subject, duration_minutes, date, notes, productivity_score)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (session.student_id, session.subject, session.duration_minutes,
             session.date, session.notes, session.productivity_score),
        )
        db.commit()
        return {"id": cursor.lastrowid, "message": "Session added"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        db.close()


@router.get("/{student_id}")
def get_sessions(student_id: int, limit: int = 100):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "SELECT * FROM study_sessions WHERE student_id = ? ORDER BY date DESC, created_at DESC LIMIT ?",
        (student_id, limit),
    )
    sessions = cursor.fetchall()
    db.close()
    return [dict(s) for s in sessions]


@router.delete("/{session_id}")
def delete_session(session_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("DELETE FROM study_sessions WHERE id = ?", (session_id,))
    db.commit()
    db.close()
    return {"message": "Session deleted"}
