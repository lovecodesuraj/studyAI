from fastapi import APIRouter, HTTPException
from database import get_db
from models import StudentCreate

router = APIRouter()


@router.post("/")
def create_student(student: StudentCreate):
    db = get_db()
    try:
        cursor = db.cursor()
        cursor.execute(
            "INSERT INTO students (name, email, branch, semester) VALUES (?, ?, ?, ?)",
            (student.name, student.email, student.branch, student.semester),
        )
        db.commit()
        return {"id": cursor.lastrowid, "message": "Student created successfully"}
    except Exception as e:
        if "UNIQUE constraint" in str(e):
            cursor.execute("SELECT * FROM students WHERE email = ?", (student.email,))
            existing = cursor.fetchone()
            if existing:
                return {"id": existing["id"], "message": "Student already exists"}
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        db.close()


@router.get("/")
def get_all_students():
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM students ORDER BY created_at DESC")
    students = cursor.fetchall()
    db.close()
    return [dict(s) for s in students]


@router.get("/{student_id}")
def get_student(student_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT * FROM students WHERE id = ?", (student_id,))
    student = cursor.fetchone()
    db.close()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return dict(student)


@router.delete("/{student_id}")
def delete_student(student_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("DELETE FROM students WHERE id = ?", (student_id,))
    db.commit()
    db.close()
    return {"message": "Student deleted"}
