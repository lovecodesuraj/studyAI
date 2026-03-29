from pydantic import BaseModel
from typing import Optional


class StudentCreate(BaseModel):
    name: str
    email: str
    branch: Optional[str] = ""
    semester: Optional[int] = 1


class StudySessionCreate(BaseModel):
    student_id: int
    subject: str
    duration_minutes: int
    date: str
    notes: Optional[str] = ""
    productivity_score: Optional[int] = 5


class TestScoreCreate(BaseModel):
    student_id: int
    subject: str
    score: float
    max_score: Optional[float] = 100
    test_type: Optional[str] = "test"
    date: str


class AttendanceCreate(BaseModel):
    student_id: int
    subject: str
    date: str
    status: str = "present"


class ChatMessage(BaseModel):
    student_id: int
    message: str


class ScheduleRequest(BaseModel):
    student_id: int
    preferences: Optional[str] = None
