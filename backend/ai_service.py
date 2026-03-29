import os
import json
from datetime import datetime, timedelta
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
client = None

if GROQ_API_KEY:
    try:
        from groq import Groq
        client = Groq(api_key=GROQ_API_KEY)
    except Exception:
        client = None

MODEL = "llama-3.3-70b-versatile"


def _chat(system: str, user: str) -> str:
    """Single helper to call Groq chat completions."""
    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": system},
            {"role": "user",   "content": user},
        ],
        temperature=0.7,
        max_tokens=2048,
    )
    return response.choices[0].message.content


def _parse_json_response(text: str) -> dict:
    text = text.strip()
    if "```json" in text:
        text = text.split("```json")[1].split("```")[0].strip()
    elif "```" in text:
        text = text.split("```")[1].split("```")[0].strip()
    return json.loads(text)


def _build_student_summary(student: dict, sessions: list, scores: list, attendance: list) -> dict:
    total_minutes = sum(s["duration_minutes"] for s in sessions)
    subject_minutes: dict = {}
    for s in sessions:
        subject_minutes[s["subject"]] = subject_minutes.get(s["subject"], 0) + s["duration_minutes"]

    avg_prod = round(sum(s["productivity_score"] for s in sessions) / len(sessions), 1) if sessions else 0

    score_map: dict = {}
    for sc in scores:
        pct = (sc["score"] / sc["max_score"]) * 100
        score_map.setdefault(sc["subject"], []).append(pct)
    avg_scores = {sub: round(sum(v) / len(v), 1) for sub, v in score_map.items()}

    att_map: dict = {}
    for a in attendance:
        att_map.setdefault(a["subject"], {"present": 0, "absent": 0, "late": 0})
        att_map[a["subject"]][a["status"]] = att_map[a["subject"]].get(a["status"], 0) + 1

    return {
        "name": student["name"],
        "branch": student.get("branch", ""),
        "semester": student.get("semester", 1),
        "total_study_hours": round(total_minutes / 60, 1),
        "sessions_count": len(sessions),
        "average_productivity_10": avg_prod,
        "hours_per_subject": {k: round(v / 60, 1) for k, v in subject_minutes.items()},
        "average_scores_percent": avg_scores,
        "attendance_by_subject": att_map,
    }


def analyze_patterns(student: dict, sessions: list, scores: list, attendance: list) -> dict:
    if not client:
        return _fallback_analysis()

    summary = _build_student_summary(student, sessions, scores, attendance)
    recent_sessions = [dict(s) for s in sessions[-10:]]
    recent_scores   = [dict(s) for s in scores[-10:]]

    system = "You are an expert AI educational coach. Always respond with valid JSON only — no markdown, no extra text."
    user = f"""Analyze this student's academic data and return actionable insights.

Student Summary:
{json.dumps(summary, indent=2)}

Last 10 study sessions:
{json.dumps(recent_sessions, indent=2)}

Last 10 test scores:
{json.dumps(recent_scores, indent=2)}

Return ONLY valid JSON with exactly these keys:
{{
  "overall_assessment": "2-3 sentence performance summary referencing actual numbers",
  "strengths": ["3-4 specific strengths with data evidence"],
  "weak_areas": ["3-4 specific weak areas with data evidence"],
  "patterns": ["3-4 learning patterns detected"],
  "productivity_insights": "Analysis of productivity score trends",
  "recommendations": ["5 specific, prioritized, actionable recommendations"],
  "study_efficiency_score": <integer 1-100>,
  "predicted_performance": "Short trajectory prediction based on current trend"
}}"""

    try:
        text = _chat(system, user)
        return _parse_json_response(text)
    except Exception:
        return _fallback_analysis()


def generate_schedule(student: dict, sessions: list, scores: list, preferences: str | None = None) -> dict:
    if not client:
        return _fallback_schedule()

    subjects = list(set([s["subject"] for s in sessions] + [s["subject"] for s in scores]))
    score_map: dict = {}
    for sc in scores:
        pct = (sc["score"] / sc["max_score"]) * 100
        score_map.setdefault(sc["subject"], []).append(pct)
    avg_scores = {sub: round(sum(v) / len(v), 1) for sub, v in score_map.items()}

    hours_map: dict = {}
    for s in sessions:
        hours_map[s["subject"]] = hours_map.get(s["subject"], 0) + s["duration_minutes"] / 60

    avg_prod = round(sum(s["productivity_score"] for s in sessions) / len(sessions), 1) if sessions else 5

    system = "You are an expert AI study coach. Always respond with valid JSON only — no markdown, no extra text."
    user = f"""Create a personalized 7-day study schedule.

Student: {student["name"]}, Semester {student.get("semester", 1)}, Branch: {student.get("branch", "")}
Subjects: {subjects}
Average scores (%): {json.dumps(avg_scores)}
Study hours per subject: {json.dumps({{k: round(v, 1) for k, v in hours_map.items()}})}
Average productivity: {avg_prod}/10
{f"Student preferences: {preferences}" if preferences else ""}

Return ONLY valid JSON:
{{
  "schedule": {{
    "Monday":    [{{"time": "HH:MM AM - HH:MM AM", "subject": "...", "topic": "specific topic", "duration_hours": 2, "priority": "high|medium|low", "tip": "specific study tip"}}],
    "Tuesday":   [...],
    "Wednesday": [...],
    "Thursday":  [...],
    "Friday":    [...],
    "Saturday":  [...],
    "Sunday":    [...]
  }},
  "weekly_goals": ["4-5 specific measurable goals"],
  "focus_subjects": ["subjects needing most attention"],
  "study_techniques": {{"SubjectName": "recommended technique"}},
  "breaks_strategy": "e.g. Pomodoro 25/5",
  "reasoning": "How this schedule targets weak areas"
}}"""

    try:
        text = _chat(system, user)
        return _parse_json_response(text)
    except Exception:
        return _fallback_schedule()


def chat_with_ai(student: dict, sessions: list, scores: list, message: str) -> dict:
    if not client:
        return {"response": "AI service not configured. Add GROQ_API_KEY to backend/.env"}

    summary = _build_student_summary(student, sessions, scores, [])

    system = f"""You are a personal AI study coach for {student["name"]}.
Their academic data: {json.dumps(summary)}
Reply as a knowledgeable, encouraging coach. Reference their actual data when relevant.
Be concise (2-4 paragraphs), specific, and actionable. Plain text only."""

    try:
        text = _chat(system, message)
        return {"response": text}
    except Exception as e:
        return {"response": f"Sorry, I couldn't process that right now. ({str(e)})"}


def generate_weekly_report(student: dict, sessions: list, scores: list) -> dict:
    if not client:
        return _fallback_report()

    week_ago = (datetime.now() - timedelta(days=7)).date().isoformat()
    recent_sessions = [s for s in sessions if s["date"] >= week_ago]
    recent_scores   = [s for s in scores   if s["date"] >= week_ago]
    summary = _build_student_summary(student, recent_sessions, recent_scores, [])

    system = "You are an AI academic performance analyst. Always respond with valid JSON only — no markdown, no extra text."
    user = f"""Generate a weekly academic performance report for {student["name"]}.

This week's data:
{json.dumps(summary, indent=2)}
Sessions: {json.dumps([dict(s) for s in recent_sessions], indent=2)}
Scores: {json.dumps([dict(s) for s in recent_scores], indent=2)}

Return ONLY valid JSON:
{{
  "summary": "2-3 sentence overview of the week",
  "highlights": ["3 specific achievements or positives"],
  "concerns": ["2-3 things needing attention"],
  "next_week_focus": ["3 specific focus areas with concrete actions"],
  "motivation_message": "Personal encouraging message (2 sentences)",
  "performance_trend": "improving|stable|declining",
  "weekly_score": <integer 1-100>
}}"""

    try:
        text = _chat(system, user)
        return _parse_json_response(text)
    except Exception:
        return _fallback_report()


def _fallback_analysis() -> dict:
    return {
        "overall_assessment": "Add GROQ_API_KEY to backend/.env to enable AI analysis.",
        "strengths": ["Data collection is set up correctly"],
        "weak_areas": ["AI analysis requires a Groq API key"],
        "patterns": ["Log 5+ sessions to detect patterns"],
        "productivity_insights": "Track daily sessions to see productivity trends.",
        "recommendations": [
            "Get a free Groq API key from console.groq.com",
            "Add it to backend/.env as GROQ_API_KEY=your_key",
            "Log study sessions daily with productivity scores",
            "Record all test scores as soon as you receive them",
            "Mark attendance for each subject consistently",
        ],
        "study_efficiency_score": 0,
        "predicted_performance": "Configure Groq AI to unlock predictions.",
    }


def _fallback_schedule() -> dict:
    return {
        "schedule": {
            "Monday": [{"time": "9:00 AM - 11:00 AM", "subject": "Core Subject", "topic": "Review fundamentals", "duration_hours": 2, "priority": "high", "tip": "Add GROQ_API_KEY for personalized tips"}],
            "Tuesday": [], "Wednesday": [], "Thursday": [], "Friday": [], "Saturday": [], "Sunday": [],
        },
        "weekly_goals": ["Add GROQ_API_KEY to backend/.env for a personalized AI schedule"],
        "focus_subjects": [],
        "study_techniques": {},
        "breaks_strategy": "Take 10-minute breaks every 50 minutes",
        "reasoning": "Add your Groq API key to unlock a fully personalized schedule.",
    }


def _fallback_report() -> dict:
    return {
        "summary": "Add GROQ_API_KEY to backend/.env to enable weekly AI reports.",
        "highlights": ["Your data is being tracked successfully"],
        "concerns": ["AI reports require Groq API key"],
        "next_week_focus": ["Set up Groq API key", "Log daily study sessions", "Record all scores"],
        "motivation_message": "You're on the right track! Keep logging your activities.",
        "performance_trend": "stable",
        "weekly_score": 0,
    }
