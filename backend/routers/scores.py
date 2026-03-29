from fastapi import APIRouter, HTTPException
from database import get_db
from models import TestScoreCreate

router = APIRouter()


@router.post("/")
def add_score(score: TestScoreCreate):
    db = get_db()
    try:
        cursor = db.cursor()
        cursor.execute(
            """INSERT INTO test_scores
               (student_id, subject, score, max_score, test_type, date)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (score.student_id, score.subject, score.score,
             score.max_score, score.test_type, score.date),
        )
        db.commit()
        return {"id": cursor.lastrowid, "message": "Score added"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        db.close()


@router.get("/{student_id}")
def get_scores(student_id: int, limit: int = 100):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        "SELECT * FROM test_scores WHERE student_id = ? ORDER BY date DESC, created_at DESC LIMIT ?",
        (student_id, limit),
    )
    scores = cursor.fetchall()
    db.close()
    return [dict(s) for s in scores]


@router.delete("/{score_id}")
def delete_score(score_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("DELETE FROM test_scores WHERE id = ?", (score_id,))
    db.commit()
    db.close()
    return {"message": "Score deleted"}
