# data/storage.py – Local JSON persistence for RuralLearn (fully offline)
import json
import os
import datetime
from pathlib import Path

APP_DATA_DIR = Path(os.getenv("APPDATA", ".")) / "RuralLearn"
APP_DATA_DIR.mkdir(parents=True, exist_ok=True)

PROFILE_FILE  = APP_DATA_DIR / "profile.json"
HISTORY_FILE  = APP_DATA_DIR / "history.json"

# ─── DEFAULT DATA ─────────────────────────────────────────────────────────────

DEFAULT_BADGES = [
    {"id": "first_quiz",     "name": "Quiz Starter",    "desc": "Complete your first quiz",            "emoji": "🎯", "unlocked": False},
    {"id": "perfect_score",  "name": "Perfect Score",   "desc": "Score 100% on any quiz",              "emoji": "⭐", "unlocked": False},
    {"id": "streak_3",       "name": "3-Day Streak",    "desc": "Play for 3 consecutive days",         "emoji": "🔥", "unlocked": False},
    {"id": "streak_7",       "name": "Week Warrior",    "desc": "Play for 7 consecutive days",         "emoji": "💪", "unlocked": False},
    {"id": "math_master",    "name": "Math Master",     "desc": "Score 80%+ in Mathematics",           "emoji": "🔢", "unlocked": False},
    {"id": "science_star",   "name": "Science Star",    "desc": "Score 80%+ in Science",               "emoji": "🔬", "unlocked": False},
    {"id": "english_expert", "name": "English Expert",  "desc": "Score 80%+ in English",               "emoji": "📚", "unlocked": False},
    {"id": "cs_champion",    "name": "CS Champion",     "desc": "Score 80%+ in Computer Science",      "emoji": "💻", "unlocked": False},
    {"id": "gk_guru",        "name": "GK Guru",         "desc": "Score 80%+ in General Knowledge",     "emoji": "🌍", "unlocked": False},
    {"id": "quiz_10",        "name": "Quiz Enthusiast", "desc": "Complete 10 quizzes",                 "emoji": "🏆", "unlocked": False},
    {"id": "quiz_50",        "name": "Quiz Master",     "desc": "Complete 50 quizzes",                 "emoji": "🥇", "unlocked": False},
    {"id": "xp_500",         "name": "XP Hunter",       "desc": "Earn 500 total XP",                   "emoji": "⚡", "unlocked": False},
]

DEFAULT_PROFILE = {
    "total_xp":       0,
    "streak":         0,
    "longest_streak": 0,
    "last_play_date": "",
    "total_quizzes":  0,
    "badges":         DEFAULT_BADGES,
    "high_scores":    {},  # subject -> best %
    "attempt_counts": {},  # subject -> int
}

# ─── PROFILE ──────────────────────────────────────────────────────────────────

def load_profile() -> dict:
    if PROFILE_FILE.exists():
        try:
            with open(PROFILE_FILE, "r", encoding="utf-8") as f:
                p = json.load(f)
            # ensure badges list is present (handle old saves)
            if "badges" not in p:
                p["badges"] = DEFAULT_BADGES
            return p
        except Exception:
            pass
    return dict(DEFAULT_PROFILE)  # deep copy below

def save_profile(profile: dict):
    with open(PROFILE_FILE, "w", encoding="utf-8") as f:
        json.dump(profile, f, ensure_ascii=False, indent=2)

# ─── HISTORY ─────────────────────────────────────────────────────────────────

def load_history() -> list:
    if HISTORY_FILE.exists():
        try:
            with open(HISTORY_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return []

def save_history(history: list):
    with open(HISTORY_FILE, "w", encoding="utf-8") as f:
        json.dump(history[-200:], f, ensure_ascii=False, indent=2)  # keep last 200

# ─── QUIZ COMPLETION ──────────────────────────────────────────────────────────

def today_str() -> str:
    return datetime.date.today().isoformat()

def yesterday_str() -> str:
    return (datetime.date.today() - datetime.timedelta(days=1)).isoformat()

def record_quiz(subject: str, score: int, total: int, duration_s: int = 0) -> dict:
    """Record a completed quiz. Returns the attempt dict with XP info."""
    profile  = load_profile()
    history  = load_history()
    pct      = round(score * 100 / total)

    # XP calculation
    base_xp    = score * 10
    perfect    = 50 if pct == 100 else 0
    streak_bonus = 20 if profile.get("streak", 0) >= 3 else 0
    xp_earned  = base_xp + perfect + streak_bonus

    # Build attempt record
    attempt = {
        "subject":    subject,
        "score":      score,
        "total":      total,
        "pct":        pct,
        "xp":         xp_earned,
        "duration":   duration_s,
        "date":       today_str(),
        "timestamp":  datetime.datetime.now().isoformat(timespec="seconds"),
    }
    history.insert(0, attempt)
    save_history(history)

    # Update streak
    last = profile.get("last_play_date", "")
    if last == today_str():
        streak = profile.get("streak", 1)
    elif last == yesterday_str():
        streak = profile.get("streak", 0) + 1
    else:
        streak = 1
    profile["streak"]         = streak
    profile["longest_streak"] = max(profile.get("longest_streak", 0), streak)
    profile["last_play_date"] = today_str()

    # XP and quiz count
    profile["total_xp"]      = profile.get("total_xp", 0) + xp_earned
    profile["total_quizzes"] = profile.get("total_quizzes", 0) + 1

    # High scores
    prev_best = profile.get("high_scores", {}).get(subject, 0)
    profile.setdefault("high_scores", {})[subject] = max(prev_best, pct)
    profile.setdefault("attempt_counts", {})[subject] = profile.get("attempt_counts", {}).get(subject, 0) + 1

    # Badge unlocking
    badges = profile.get("badges", list(DEFAULT_BADGES))
    subject_badge_map = {
        "Mathematics":       "math_master",
        "Science":           "science_star",
        "English":           "english_expert",
        "Computer Science":  "cs_champion",
        "General Knowledge": "gk_guru",
    }
    for badge in badges:
        if badge["unlocked"]:
            continue
        bid = badge["id"]
        if bid == "first_quiz"                               : badge["unlocked"] = True
        elif bid == "perfect_score"  and pct == 100          : badge["unlocked"] = True
        elif bid == "streak_3"       and streak >= 3         : badge["unlocked"] = True
        elif bid == "streak_7"       and streak >= 7         : badge["unlocked"] = True
        elif bid == subject_badge_map.get(subject) and pct >= 80: badge["unlocked"] = True
        elif bid == "quiz_10"  and profile["total_quizzes"] >= 10 : badge["unlocked"] = True
        elif bid == "quiz_50"  and profile["total_quizzes"] >= 50 : badge["unlocked"] = True
        elif bid == "xp_500"   and profile["total_xp"]      >= 500: badge["unlocked"] = True
    profile["badges"] = badges

    save_profile(profile)
    attempt["new_badges"] = [b for b in badges if b["unlocked"] and b.get("just_unlocked")]
    return attempt

def get_subject_history(subject: str) -> list:
    return [a for a in load_history() if a["subject"] == subject]
