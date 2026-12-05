/**
 * RuralLearn - LocalStorage Data Engine with Multi-Account Authentication
 * & Non-Repeating Question Pool Management
 */

const STORAGE_KEYS = {
  ACCOUNTS: 'rurallearn_accounts_v2',
  CURRENT_USER: 'rurallearn_current_user_v2',
  LEGACY_PROFILE: 'rurallearn_profile_v1',
  LEGACY_HISTORY: 'rurallearn_history_v1'
};

const DEFAULT_BADGES = [
  { id: "first_quiz", name: "Quiz Starter", desc: "Complete your first quiz", emoji: "🎯", unlocked: false, unlockedAt: null },
  { id: "perfect_score", name: "Perfect Score", desc: "Score 100% on any quiz", emoji: "⭐", unlocked: false, unlockedAt: null },
  { id: "streak_3", name: "3-Day Streak", desc: "Play for 3 consecutive days", emoji: "🔥", unlocked: false, unlockedAt: null },
  { id: "streak_7", name: "Week Warrior", desc: "Play for 7 consecutive days", emoji: "💪", unlocked: false, unlockedAt: null },
  { id: "math_master", name: "Math Master", desc: "Score 80%+ in Mathematics", emoji: "🔢", unlocked: false, unlockedAt: null },
  { id: "science_star", name: "Science Star", desc: "Score 80%+ in Science", emoji: "🔬", unlocked: false, unlockedAt: null },
  { id: "english_expert", name: "English Expert", desc: "Score 80%+ in English", emoji: "📚", unlocked: false, unlockedAt: null },
  { id: "cs_champion", name: "CS Champion", desc: "Score 80%+ in Computer Science", emoji: "💻", unlocked: false, unlockedAt: null },
  { id: "gk_guru", name: "GK Guru", desc: "Score 80%+ in General Knowledge", emoji: "🌍", unlocked: false, unlockedAt: null },
  { id: "quiz_10", name: "Quiz Enthusiast", desc: "Complete 10 quizzes", emoji: "🏆", unlocked: false, unlockedAt: null },
  { id: "quiz_50", name: "Quiz Master", desc: "Complete 50 quizzes", emoji: "🥇", unlocked: false, unlockedAt: null },
  { id: "xp_500", name: "XP Hunter", desc: "Earn 500 total XP", emoji: "⚡", unlocked: false, unlockedAt: null },
  { id: "speed_demon", name: "Speed Demon", desc: "Score 80%+ in under 60 seconds", emoji: "⚡", unlocked: false, unlockedAt: null },
  { id: "mastery_all", name: "Grand Scholar", desc: "Achieve 80%+ across all 5 subjects", emoji: "👑", unlocked: false, unlockedAt: null }
];

const DEFAULT_PROFILE_TEMPLATE = {
  student_name: "Rural Learner",
  avatar: "🎓",
  total_xp: 0,
  streak: 0,
  longest_streak: 0,
  last_play_date: "",
  total_quizzes: 0,
  total_correct: 0,
  total_questions_answered: 0,
  badges: DEFAULT_BADGES,
  high_scores: {},     // subject -> best %
  attempt_counts: {},  // subject -> int
  seen_questions: {},  // subject -> Array<string (question text)>
  cycle_counts: {},    // subject -> int (number of full cycles finished)
  subject_levels: {},  // subject -> { [levelNum]: { score, total, pct, stars, completedAt } }
  theme: "dark",       // "dark", "light", "solar"
  sound_enabled: true,
  tts_enabled: false,
  tts_speed: 1.0,
  created_at: new Date().toISOString()
};

const RANKS = [
  { level: 1, title: "Novice Learner", minXp: 0, badge: "🌱" },
  { level: 2, title: "Apprentice", minXp: 100, badge: "🌿" },
  { level: 3, title: "Explorer", minXp: 250, badge: "🧭" },
  { level: 4, title: "Scholar", minXp: 500, badge: "📖" },
  { level: 5, title: "Knowledge Champion", minXp: 1000, badge: "🏆" },
  { level: 6, title: "Grandmaster", minXp: 2000, badge: "💎" },
  { level: 7, title: "Legendary Sage", minXp: 3500, badge: "🌟" },
  { level: 8, title: "Luminary Scholar", minXp: 5000, badge: "👑" }
];

function getLocalDateString(offsetDays = 0) {
  const d = new Date();
  if (offsetDays !== 0) {
    d.setDate(d.getDate() + offsetDays);
  }
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// ─── Account & Authentication Engine ───────────────────────────────────────

function getAccountsMap() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error("Error loading accounts:", e);
  }
  return {};
}

function saveAccountsMap(accounts) {
  try {
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
  } catch (e) {
    console.error("Error saving accounts:", e);
  }
}

function getCurrentUsername() {
  return localStorage.getItem(STORAGE_KEYS.CURRENT_USER) || "guest";
}

function setCurrentUsername(username) {
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, username);
}

function registerAccount({ username, student_name, pin, avatar = "🎓" }) {
  const trimmedUser = username.trim().toLowerCase();
  const accounts = getAccountsMap();

  if (!trimmedUser) {
    return { success: false, message: "Username cannot be empty" };
  }
  if (accounts[trimmedUser]) {
    return { success: false, message: "An account with this username already exists" };
  }

  const newProfile = JSON.parse(JSON.stringify(DEFAULT_PROFILE_TEMPLATE));
  newProfile.student_name = student_name.trim() || trimmedUser;
  newProfile.avatar = avatar;

  accounts[trimmedUser] = {
    username: trimmedUser,
    student_name: newProfile.student_name,
    pin: String(pin || ""),
    avatar: avatar,
    created_at: new Date().toISOString(),
    last_login: new Date().toISOString(),
    profile: newProfile,
    history: []
  };

  saveAccountsMap(accounts);
  setCurrentUsername(trimmedUser);
  return { success: true, account: accounts[trimmedUser] };
}

function loginAccount({ username, pin }) {
  const trimmedUser = username.trim().toLowerCase();
  const accounts = getAccountsMap();

  if (!accounts[trimmedUser]) {
    return { success: false, message: "Account not found. Please check username or sign up." };
  }

  const acc = accounts[trimmedUser];
  if (acc.pin && acc.pin !== String(pin || "")) {
    return { success: false, message: "Incorrect PIN/Password. Please try again." };
  }

  acc.last_login = new Date().toISOString();
  saveAccountsMap(accounts);
  setCurrentUsername(trimmedUser);
  return { success: true, account: acc };
}

function logoutAccount() {
  setCurrentUsername("guest");
}

function getAllAccountsList() {
  const accounts = getAccountsMap();
  return Object.values(accounts).map(acc => ({
    username: acc.username,
    student_name: acc.student_name,
    avatar: acc.avatar || "🎓",
    total_xp: acc.profile?.total_xp || 0,
    total_quizzes: acc.profile?.total_quizzes || 0,
    last_login: acc.last_login
  }));
}

// ─── Active User Profile & History Accessors ───────────────────────────────

function loadProfile() {
  const username = getCurrentUsername();
  const accounts = getAccountsMap();

  if (username !== "guest" && accounts[username] && accounts[username].profile) {
    const p = accounts[username].profile;
    // ensure badges and new structures
    const existingBadgeIds = new Set((p.badges || []).map(b => b.id));
    const mergedBadges = [...(p.badges || [])];
    DEFAULT_BADGES.forEach(db => {
      if (!existingBadgeIds.has(db.id)) {
        mergedBadges.push({ ...db });
      }
    });
    p.badges = mergedBadges;
    p.seen_questions = p.seen_questions || {};
    p.cycle_counts = p.cycle_counts || {};
    return p;
  }

  // Fallback / Guest profile
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LEGACY_PROFILE);
    if (raw) {
      const p = JSON.parse(raw);
      p.badges = p.badges || DEFAULT_BADGES;
      p.seen_questions = p.seen_questions || {};
      p.cycle_counts = p.cycle_counts || {};
      return { ...DEFAULT_PROFILE_TEMPLATE, ...p };
    }
  } catch (e) {}

  return JSON.parse(JSON.stringify(DEFAULT_PROFILE_TEMPLATE));
}

function saveProfile(profile) {
  const username = getCurrentUsername();
  const accounts = getAccountsMap();

  if (username !== "guest" && accounts[username]) {
    accounts[username].profile = profile;
    accounts[username].student_name = profile.student_name;
    accounts[username].avatar = profile.avatar;
    saveAccountsMap(accounts);
  } else {
    try {
      localStorage.setItem(STORAGE_KEYS.LEGACY_PROFILE, JSON.stringify(profile));
    } catch (e) {}
  }
}

function loadHistory() {
  const username = getCurrentUsername();
  const accounts = getAccountsMap();

  if (username !== "guest" && accounts[username] && Array.isArray(accounts[username].history)) {
    return accounts[username].history;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LEGACY_HISTORY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return [];
}

function saveHistory(history) {
  const truncated = history.slice(0, 200);
  const username = getCurrentUsername();
  const accounts = getAccountsMap();

  if (username !== "guest" && accounts[username]) {
    accounts[username].history = truncated;
    saveAccountsMap(accounts);
  } else {
    try {
      localStorage.setItem(STORAGE_KEYS.LEGACY_HISTORY, JSON.stringify(truncated));
    } catch (e) {}
  }
}

function getSubjectHistory(subject) {
  return loadHistory().filter(h => h.subject === subject);
}

// ─── Non-Repeating Question Pool Management ────────────────────────────────

/**
 * Returns question pool stats for a subject
 */
function getSubjectPoolStats(subject) {
  const profile = loadProfile();
  const allQuestions = window.RuralQuestions?.QUESTION_BANK?.[subject] || [];
  const total = allQuestions.length;
  const seenSet = new Set(profile.seen_questions?.[subject] || []);
  const seenCount = Math.min(total, seenSet.size);
  const remaining = Math.max(0, total - seenCount);
  const cycle = (profile.cycle_counts?.[subject] || 0) + 1;

  return {
    total,
    seenCount,
    remaining,
    cycle,
    percentCompleted: total > 0 ? Math.round((seenCount / total) * 100) : 0
  };
}

/**
 * Retrieves `count` non-repeating questions for `subject`.
 * If remaining unseen < count, resets the seen pool and increments cycle.
 */
function getUnseenQuizQuestions(subject, count = 15) {
  const allQuestions = window.RuralQuestions?.QUESTION_BANK?.[subject] || [];
  if (allQuestions.length === 0) return [];

  const profile = loadProfile();
  profile.seen_questions = profile.seen_questions || {};
  profile.cycle_counts = profile.cycle_counts || {};

  let seenList = profile.seen_questions[subject] || [];
  let seenSet = new Set(seenList);

  // Unseen questions
  let unseen = allQuestions.filter(q => !seenSet.has(q.q));

  let selected = [];
  let cycleReset = false;

  if (unseen.length >= count) {
    // Pick randomly from unseen
    const shuffled = [...unseen].sort(() => Math.random() - 0.5);
    selected = shuffled.slice(0, count);
  } else {
    // Take all remaining unseen
    selected = [...unseen];
    const needed = count - selected.length;

    // Reset cycle for this subject
    seenSet.clear();
    profile.cycle_counts[subject] = (profile.cycle_counts[subject] || 0) + 1;
    cycleReset = true;

    // Pick remaining needed from the refreshed pool excluding what we just selected
    const selectedTexts = new Set(selected.map(q => q.q));
    const freshPool = allQuestions.filter(q => !selectedTexts.has(q.q));
    const freshShuffled = [...freshPool].sort(() => Math.random() - 0.5);
    selected = selected.concat(freshShuffled.slice(0, needed));
  }

  // Mark newly selected questions as seen
  const newlySeen = selected.map(q => q.q);
  if (cycleReset) {
    profile.seen_questions[subject] = newlySeen;
  } else {
    profile.seen_questions[subject] = Array.from(new Set([...seenList, ...newlySeen]));
  }

  saveProfile(profile);

  // Randomize option order for each question while preserving correct answer tracking
  return selected.map(q => {
    const optsWithCorrectness = q.opts.map((opt, i) => ({
      text: opt,
      isCorrect: i === q.ans
    }));
    // Shuffle options
    const shuffledOpts = optsWithCorrectness.sort(() => Math.random() - 0.5);
    const newAns = shuffledOpts.findIndex(o => o.isCorrect);

    return {
      q: q.q,
      opts: shuffledOpts.map(o => o.text),
      ans: newAns
    };
  });
}

// ─── Quiz Recording & Ranking ──────────────────────────────────────────────

function calculateRank(xp) {
  let currentRank = RANKS[0];
  let nextRank = RANKS[1];

  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      currentRank = RANKS[i];
      nextRank = RANKS[i + 1] || null;
    }
  }

  let progressPct = 100;
  if (nextRank) {
    const range = nextRank.minXp - currentRank.minXp;
    const currentInRange = xp - currentRank.minXp;
    progressPct = Math.min(100, Math.max(0, Math.round((currentInRange / range) * 100)));
  }

  return {
    rank: currentRank,
    nextRank,
    progressPct
  };
}

function recordQuiz({ subject, score, total, duration = 0, answers = [] }) {
  const profile = loadProfile();
  const history = loadHistory();
  const pct = total > 0 ? Math.round((score * 100) / total) : 0;

  // XP calculation
  const base_xp = score * 10;
  const perfect_bonus = pct === 100 ? 50 : 0;
  const streak_bonus = (profile.streak || 0) >= 3 ? 20 : 0;
  const speed_bonus = (duration > 0 && duration < 60 && pct >= 80) ? 15 : 0;
  const xp_earned = base_xp + perfect_bonus + streak_bonus + speed_bonus;

  const today = getLocalDateString(0);
  const yesterday = getLocalDateString(-1);

  // Update streak
  const lastPlay = profile.last_play_date || "";
  let newStreak = profile.streak || 0;

  if (lastPlay === today) {
    newStreak = Math.max(1, newStreak);
  } else if (lastPlay === yesterday) {
    newStreak += 1;
  } else {
    newStreak = 1;
  }

  profile.streak = newStreak;
  profile.longest_streak = Math.max(profile.longest_streak || 0, newStreak);
  profile.last_play_date = today;

  // Lifetime stats
  profile.total_xp = (profile.total_xp || 0) + xp_earned;
  profile.total_quizzes = (profile.total_quizzes || 0) + 1;
  profile.total_correct = (profile.total_correct || 0) + score;
  profile.total_questions_answered = (profile.total_questions_answered || 0) + total;

  // High score & count
  profile.high_scores = profile.high_scores || {};
  profile.attempt_counts = profile.attempt_counts || {};
  profile.high_scores[subject] = Math.max(profile.high_scores[subject] || 0, pct);
  profile.attempt_counts[subject] = (profile.attempt_counts[subject] || 0) + 1;

  // Badge unlock checks
  const newlyUnlocked = [];
  const subjectBadgeMap = {
    "Mathematics": "math_master",
    "Science": "science_star",
    "English": "english_expert",
    "Computer Science": "cs_champion",
    "General Knowledge": "gk_guru"
  };

  const allSubjects = ["Mathematics", "Science", "English", "Computer Science", "General Knowledge"];
  const masteredAll = allSubjects.every(s => (profile.high_scores[s] || 0) >= 80);

  profile.badges = (profile.badges || []).map(b => {
    if (b.unlocked) return b;

    let shouldUnlock = false;
    switch (b.id) {
      case "first_quiz": shouldUnlock = true; break;
      case "perfect_score": shouldUnlock = pct === 100; break;
      case "streak_3": shouldUnlock = newStreak >= 3; break;
      case "streak_7": shouldUnlock = newStreak >= 7; break;
      case subjectBadgeMap[subject]: shouldUnlock = pct >= 80; break;
      case "quiz_10": shouldUnlock = profile.total_quizzes >= 10; break;
      case "quiz_50": shouldUnlock = profile.total_quizzes >= 50; break;
      case "xp_500": shouldUnlock = profile.total_xp >= 500; break;
      case "speed_demon": shouldUnlock = duration > 0 && duration <= 60 && pct >= 80; break;
      case "mastery_all": shouldUnlock = masteredAll; break;
    }

    if (shouldUnlock) {
      const unlockedBadge = { ...b, unlocked: true, unlockedAt: new Date().toISOString() };
      newlyUnlocked.push(unlockedBadge);
      return unlockedBadge;
    }
    return b;
  });

  saveProfile(profile);

  const attempt = {
    id: 'quiz_' + Date.now(),
    subject,
    score,
    total,
    pct,
    xp: xp_earned,
    xp_breakdown: {
      base: base_xp,
      perfect: perfect_bonus,
      streak: streak_bonus,
      speed: speed_bonus
    },
    duration,
    date: today,
    timestamp: new Date().toISOString(),
    answers: answers || [],
    new_badges: newlyUnlocked
  };

  history.unshift(attempt);
  saveHistory(history);

  return attempt;
}

// ─── Level by Level Journey Progression ──────────────────────────────────

/**
 * Returns progression data for a specific level (1-100) in a subject.
 */
function getLevelProgress(subject, levelNum) {
  const profile = loadProfile();
  const subjectLevels = profile.subject_levels?.[subject] || {};
  const currentLevelData = subjectLevels[levelNum] || null;

  let unlocked = false;
  if (levelNum === 1) {
    unlocked = true;
  } else {
    // Unlocked if previous level was passed (score >= 50%)
    const prevLevelData = subjectLevels[levelNum - 1];
    unlocked = prevLevelData && prevLevelData.pct >= 50;
  }

  const completed = currentLevelData !== null && currentLevelData.pct >= 50;
  const stars = currentLevelData ? currentLevelData.stars : 0;
  const bestPct = currentLevelData ? currentLevelData.pct : 0;

  return {
    levelNum,
    unlocked,
    completed,
    stars,
    bestPct,
    data: currentLevelData
  };
}

/**
 * Returns all 100 levels status for a subject
 */
function getAllLevelsProgress(subject, maxLevels = 100) {
  const levels = [];
  for (let i = 1; i <= maxLevels; i++) {
    levels.push(getLevelProgress(subject, i));
  }
  return levels;
}

/**
 * Records completion of a specific Level (1-100)
 */
function recordLevelCompletion({ subject, levelNum, score, total, duration = 0, answers = [] }) {
  const profile = loadProfile();
  const pct = total > 0 ? Math.round((score * 100) / total) : 0;

  // Star calculation
  let stars = 0;
  if (pct >= 90) stars = 3;
  else if (pct >= 70) stars = 2;
  else if (pct >= 50) stars = 1;

  const isPassed = pct >= 50;

  profile.subject_levels = profile.subject_levels || {};
  profile.subject_levels[subject] = profile.subject_levels[subject] || {};

  const prevBest = profile.subject_levels[subject][levelNum];
  if (!prevBest || pct > prevBest.pct) {
    profile.subject_levels[subject][levelNum] = {
      score,
      total,
      pct,
      stars,
      duration,
      completedAt: new Date().toISOString()
    };
  }

  saveProfile(profile);

  // Record standard quiz attempt
  const attempt = recordQuiz({
    subject,
    score,
    total,
    duration,
    answers
  });

  attempt.isLevelMode = true;
  attempt.levelNum = levelNum;
  attempt.stars = stars;
  attempt.isPassed = isPassed;
  attempt.nextLevelNum = levelNum < 100 ? levelNum + 1 : null;
  attempt.nextLevelUnlocked = isPassed && levelNum < 100;

  return attempt;
}

function exportDataJSON() {
  const data = {
    accounts: getAccountsMap(),
    current_user: getCurrentUsername(),
    legacy_profile: loadProfile(),
    legacy_history: loadHistory(),
    exported_at: new Date().toISOString(),
    version: "2.1-web"
  };
  return JSON.stringify(data, null, 2);
}

function importDataJSON(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    if (data.accounts) {
      saveAccountsMap(data.accounts);
    }
    if (data.current_user) {
      setCurrentUsername(data.current_user);
    }
    if (data.legacy_profile) {
      saveProfile(data.legacy_profile);
    }
    if (data.legacy_history && Array.isArray(data.legacy_history)) {
      saveHistory(data.legacy_history);
    }
    return { success: true };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

window.RuralStorage = {
  // Auth
  registerAccount,
  loginAccount,
  logoutAccount,
  getAllAccountsList,
  getCurrentUsername,
  setCurrentUsername,
  // Profile & History
  loadProfile,
  saveProfile,
  loadHistory,
  saveHistory,
  getSubjectHistory,
  // Level by Level Journey
  getLevelProgress,
  getAllLevelsProgress,
  recordLevelCompletion,
  // Non-Repeating Questions
  getSubjectPoolStats,
  getUnseenQuizQuestions,
  // Scoring
  recordQuiz,
  calculateRank,
  exportDataJSON,
  importDataJSON,
  RANKS,
  DEFAULT_BADGES
};
