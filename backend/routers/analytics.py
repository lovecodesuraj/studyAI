from fastapi import APIRouter
from database import get_db

router = APIRouter()


@router.get("/{student_id}")
def get_analytics(student_id: int):
    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        "SELECT SUM(duration_minutes) AS total, COUNT(*) AS sessions FROM study_sessions WHERE student_id = ?",
        (student_id,),
    )
    study_stats = dict(cursor.fetchone())

    cursor.execute(
        "SELECT subject, SUM(duration_minutes) AS minutes FROM study_sessions WHERE student_id = ? GROUP BY subject ORDER BY minutes DESC",
        (student_id,),
    )
    hours_by_subject = [dict(r) for r in cursor.fetchall()]

    cursor.execute(
        """SELECT subject, ROUND(AVG(score * 100.0 / max_score), 1) AS avg_pct, COUNT(*) AS count
           FROM test_scores WHERE student_id = ? GROUP BY subject ORDER BY avg_pct""",
        (student_id,),
    )
    scores_by_subject = [dict(r) for r in cursor.fetchall()]

    cursor.execute(
        """SELECT date, SUM(duration_minutes) AS minutes
           FROM study_sessions
           WHERE student_id = ? AND date >= date('now', '-7 days')
           GROUP BY date ORDER BY date""",
        (student_id,),
    )
    weekly_activity = [dict(r) for r in cursor.fetchall()]

    cursor.execute(
        "SELECT ROUND(AVG(productivity_score), 1) AS avg_prod FROM study_sessions WHERE student_id = ?",
        (student_id,),
    )
    prod_row = cursor.fetchone()

    cursor.execute(
        """SELECT date, ROUND(AVG(score * 100.0 / max_score), 1) AS avg_pct
           FROM test_scores
           WHERE student_id = ? AND date >= date('now', '-30 days')
           GROUP BY date ORDER BY date""",
        (student_id,),
    )
    score_trend = [dict(r) for r in cursor.fetchall()]

    # Weekly hours for last 4 weeks
    cursor.execute(
        """SELECT strftime('%W', date) AS week, SUM(duration_minutes) AS minutes
           FROM study_sessions
           WHERE student_id = ? AND date >= date('now', '-28 days')
           GROUP BY week ORDER BY week""",
        (student_id,),
    )
    weekly_hours = [dict(r) for r in cursor.fetchall()]

    db.close()
    return {
        "total_study_hours": round((study_stats.get("total") or 0) / 60, 1),
        "total_sessions": study_stats.get("sessions") or 0,
        "hours_by_subject": hours_by_subject,
        "scores_by_subject": scores_by_subject,
        "weekly_activity": weekly_activity,
        "average_productivity": prod_row["avg_prod"] or 0,
        "score_trend": score_trend,
        "weekly_hours": weekly_hours,
    }


@router.get("/{student_id}/subjects")
def get_subjects(student_id: int):
    db = get_db()
    cursor = db.cursor()
    cursor.execute("SELECT DISTINCT subject FROM study_sessions WHERE student_id = ?", (student_id,))
    s1 = [r["subject"] for r in cursor.fetchall()]
    cursor.execute("SELECT DISTINCT subject FROM test_scores WHERE student_id = ?", (student_id,))
    s2 = [r["subject"] for r in cursor.fetchall()]
    db.close()
    return list(set(s1 + s2))
