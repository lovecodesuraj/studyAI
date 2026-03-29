from fastapi import APIRouter, HTTPException
from database import get_db
from models import AttendanceCreate

router = APIRouter()


@router.post("/")
def add_attendance(attendance: AttendanceCreate):
    db = get_db()
    try:
        cursor = db.cursor()
        cursor.execute(
            "INSERT INTO attendance (student_id, subject, date, status) VALUES (?, ?, ?, ?)",
            (attendance.student_id, attendance.subject, attendance.date, attendance.status),
        )
        db.commit()
        return {"id": cursor.lastrowid, "message": "Attendance recorded"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        db.close()


@router.get("/{student_id}")
def get_attendance(student_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        """SELECT subject,
               SUM(CASE WHEN status='present' THEN 1 ELSE 0 END) AS present,
               SUM(CASE WHEN status='absent' THEN 1 ELSE 0 END) AS absent,
               SUM(CASE WHEN status='late'    THEN 1 ELSE 0 END) AS late,
               COUNT(*) AS total
           FROM attendance WHERE student_id = ? GROUP BY subject""",
        (student_id,),
    )
    rows = cursor.fetchall()
    db.close()
    return [dict(r) for r in rows]
