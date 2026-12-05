/**
 * RuralLearn - Core Application Controller (v2.1)
 * Single-Page-Application routing, multi-account authentication,
 * 5-level non-repeating curriculum journey, quiz engine & gamification
 */

class RuralApp {
  constructor() {
    this.currentScreen = 'screen-splash';
    this.selectedSubject = 'Mathematics';
    this.quizConfig = {
      count: 15,
      timerMode: 'relaxed' // 'relaxed', 'timed' (20s), 'speed' (10s)
    };

    // Active Quiz State
    this.quizState = {
      subject: 'Mathematics',
      questions: [],
      currentIndex: 0,
      score: 0,
      answers: [],
      startTime: 0,
      timerInterval: null,
      timeLeft: 0,
      totalQuestionTime: 0,
      isAnswered: false,
      isLevelMode: false,
      currentLevelNum: 1,
      lifelines: {
        fiftyFiftyUsed: false,
        skipUsed: false
      }
    };

    // Study Mode State
    this.studyState = {
      questions: [],
      currentIndex: 0,
      isFlipped: false
    };

    this._regSelectedAvatar = "🎓";
    this.activeTier = 1;
    this._nextPlayableLevel = 1;

    this.init();
  }

  init() {
    this.bindGlobalEvents();
    this.bindAuthEvents();
    this.loadUserSettings();
    this.renderTopNav();
    this.renderHomeDashboard();
  }

  // ─── Global Event Listeners & Modals ──────────────────────────────────────

  bindGlobalEvents() {
    // Brand Logo -> Go Home
    document.getElementById('nav-brand-logo').addEventListener('click', () => {
      RuralAudio.playClick();
      this.navigateTo('screen-home');
    });

    // Splash Start Button
    document.getElementById('splash-start-btn').addEventListener('click', () => {
      RuralAudio.playClick();
      this.navigateTo('screen-home');
    });

    // Sound Toggle
    const soundBtn = document.getElementById('sound-toggle-btn');
    soundBtn.addEventListener('click', () => {
      const profile = RuralStorage.loadProfile();
      profile.sound_enabled = !profile.sound_enabled;
      RuralStorage.saveProfile(profile);
      RuralAudio.setEnabled(profile.sound_enabled);
      soundBtn.textContent = profile.sound_enabled ? '🔊' : '🔇';
      this.showToast(profile.sound_enabled ? 'Sound Effects Enabled' : 'Sound Muted', '🔊');
    });

    // Theme Toggle (Dark -> Light -> Solar)
    const themeBtn = document.getElementById('theme-toggle-btn');
    themeBtn.addEventListener('click', () => {
      const profile = RuralStorage.loadProfile();
      let current = profile.theme || 'dark';
      let next = 'dark';
      if (current === 'dark') next = 'light';
      else if (current === 'light') next = 'solar';
      else next = 'dark';

      profile.theme = next;
      RuralStorage.saveProfile(profile);
      this.applyTheme(next);
      this.showToast(`Theme: ${next.toUpperCase()}`, '🎨');
    });

    // Profile & Avatar Modal
    const profileBtn = document.getElementById('profile-btn');
    const profileModal = document.getElementById('profile-modal');
    const profileCancel = document.getElementById('modal-profile-cancel');
    const profileSave = document.getElementById('modal-profile-save');
    const nameInput = document.getElementById('modal-name-input');
    const signoutBtn = document.getElementById('modal-signout-btn');

    profileBtn.addEventListener('click', () => {
      RuralAudio.playClick();
      const profile = RuralStorage.loadProfile();
      const currentUname = RuralStorage.getCurrentUsername();

      nameInput.value = profile.student_name;
      this._selectedAvatar = profile.avatar;

      document.getElementById('profile-modal-user-tag').textContent = 
        currentUname === 'guest' ? 'Account: Guest Mode' : `Account: @${currentUname}`;

      document.querySelectorAll('#modal-avatar-picker .avatar-option-btn').forEach(btn => {
        btn.classList.toggle('selected', btn.dataset.avatar === profile.avatar);
      });

      profileModal.classList.add('active');
    });

    profileCancel.addEventListener('click', () => {
      profileModal.classList.remove('active');
    });

    signoutBtn.addEventListener('click', () => {
      RuralAudio.playClick();
      RuralStorage.logoutAccount();
      profileModal.classList.remove('active');
      this.renderTopNav();
      this.renderHomeDashboard();
      this.showToast('Logged out. Switched to Guest Mode.', '🚪');
      this.openAuthModal('login');
    });

    document.getElementById('modal-avatar-picker').addEventListener('click', (e) => {
      const btn = e.target.closest('.avatar-option-btn');
      if (btn) {
        RuralAudio.playClick();
        document.querySelectorAll('#modal-avatar-picker .avatar-option-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this._selectedAvatar = btn.dataset.avatar;
      }
    });

    profileSave.addEventListener('click', () => {
      RuralAudio.playClick();
      const profile = RuralStorage.loadProfile();
      profile.student_name = nameInput.value.trim() || 'Rural Learner';
      if (this._selectedAvatar) {
        profile.avatar = this._selectedAvatar;
      }
      RuralStorage.saveProfile(profile);
      profileModal.classList.remove('active');
      this.renderTopNav();
      this.renderHomeDashboard();
      this.showToast('Profile Updated Successfully!', '✅');
    });

    // Home Dashboard Navigation Buttons
    document.getElementById('home-view-progress-btn').addEventListener('click', () => {
      RuralAudio.playClick();
      this.navigateTo('screen-progress');
    });

    // Subject Hub Navigation
    document.getElementById('subject-back-btn').addEventListener('click', () => {
      RuralAudio.playClick();
      this.navigateTo('screen-home');
    });

    // Subject Hub Config Selectors
    document.getElementById('quiz-count-selector').addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (btn) {
        RuralAudio.playClick();
        document.querySelectorAll('#quiz-count-selector .seg-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.quizConfig.count = parseInt(btn.dataset.count, 10);
      }
    });

    document.getElementById('quiz-timer-selector').addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (btn) {
        RuralAudio.playClick();
        document.querySelectorAll('#quiz-timer-selector .seg-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.quizConfig.timerMode = btn.dataset.timer;
      }
    });

    document.getElementById('subject-start-quiz-btn').addEventListener('click', () => {
      RuralAudio.playClick();
      this.startCustomQuiz(this.selectedSubject, this.quizConfig.count, this.quizConfig.timerMode);
    });

    document.getElementById('subject-study-mode-btn').addEventListener('click', () => {
      RuralAudio.playClick();
      this.startStudyMode(this.selectedSubject);
    });

    // Tier Selector Tabs
    const tierBar = document.getElementById('tier-selector-bar');
    if (tierBar) {
      tierBar.addEventListener('click', (e) => {
        const btn = e.target.closest('.tier-tab-btn');
        if (btn) {
          RuralAudio.playClick();
          document.querySelectorAll('#tier-selector-bar .tier-tab-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.activeTier = parseInt(btn.dataset.tier, 10) || 1;
          this.renderLevelGridForTier(this.selectedSubject, this.activeTier);
        }
      });
    }

    // Hero Quick Action Button (Highest Unlocked Level)
    const heroPlayBtn = document.getElementById('hero-play-next-level-btn');
    if (heroPlayBtn) {
      heroPlayBtn.addEventListener('click', () => {
        RuralAudio.playClick();
        const targetLvl = this._nextPlayableLevel || 1;
        this.showToast(`Starting Level ${targetLvl} (25 Questions)...`, '🚀');
        this.startLevelQuiz(this.selectedSubject, targetLvl);
      });
    }

    // Subject Pool Reset Button
    document.getElementById('subject-pool-reset-btn').addEventListener('click', () => {
      const meta = RuralQuestions.getSubjectMeta(this.selectedSubject);
      if (confirm(`Reset the question cycle for ${this.selectedSubject}? All ${meta.count} questions will become fresh and available again.`)) {
        RuralAudio.playClick();
        const profile = RuralStorage.loadProfile();
        if (profile.seen_questions) {
          profile.seen_questions[this.selectedSubject] = [];
        }
        RuralStorage.saveProfile(profile);
        this.renderSubjectHub(this.selectedSubject);
        this.showToast(`${this.selectedSubject} Question Bank Refreshed!`, '🔄');
      }
    });

    // Quiz View Controls
    document.getElementById('quiz-quit-btn').addEventListener('click', () => {
      if (confirm('Are you sure you want to quit this quiz? Your current progress will not be saved.')) {
        RuralAudio.stopSpeaking();
        this.clearQuizTimer();
        this.navigateTo('screen-subject');
      }
    });

    document.getElementById('quiz-tts-btn').addEventListener('click', () => {
      this.toggleQuizTTS();
    });

    document.getElementById('lifeline-5050').addEventListener('click', () => {
      this.useFiftyFifty();
    });

    document.getElementById('lifeline-skip').addEventListener('click', () => {
      this.useSkipQuestion();
    });

    document.getElementById('quiz-next-btn').addEventListener('click', () => {
      this.nextQuestion();
    });

    // Keyboard Shortcuts for Quiz
    window.addEventListener('keydown', (e) => {
      if (this.currentScreen !== 'screen-quiz') return;

      if (!this.quizState.isAnswered) {
        if (['1', '2', '3', '4'].includes(e.key)) {
          const idx = parseInt(e.key, 10) - 1;
          const optBtns = document.querySelectorAll('.option-btn:not(.hidden-lifeline)');
          if (optBtns[idx]) {
            optBtns[idx].click();
          }
        }
      } else {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.nextQuestion();
        }
      }
    });

    // Result View Navigation
    document.getElementById('result-next-level-btn').addEventListener('click', () => {
      RuralAudio.playClick();
      if (this._lastAttempt && this._lastAttempt.nextLevelNum) {
        this.showToast(`Starting Level ${this._lastAttempt.nextLevelNum} (Next 25 Questions)...`, '🚀');
        this.startLevelQuiz(this.selectedSubject, this._lastAttempt.nextLevelNum);
      }
    });

    document.getElementById('result-next-set-btn').addEventListener('click', () => {
      RuralAudio.playClick();
      this.showToast(`Loading Next Set of Questions for ${this.selectedSubject}...`, '🚀');
      this.startCustomQuiz(this.selectedSubject, this.quizConfig.count, this.quizConfig.timerMode);
    });

    document.getElementById('result-retry-btn').addEventListener('click', () => {
      RuralAudio.playClick();
      if (this.quizState.isLevelMode) {
        this.startLevelQuiz(this.selectedSubject, this.quizState.currentLevelNum);
      } else if (this.quizState.questions && this.quizState.questions.length > 0) {
        this.restartQuizWithCurrentQuestions();
      } else {
        this.startCustomQuiz(this.selectedSubject, this.quizConfig.count, this.quizConfig.timerMode);
      }
    });

    document.getElementById('result-cert-btn').addEventListener('click', () => {
      RuralAudio.playClick();
      if (this._lastAttempt) {
        RuralCertificate.showCertificateModal(this._lastAttempt);
      }
    });

    document.getElementById('result-home-btn').addEventListener('click', () => {
      RuralAudio.playClick();
      this.navigateTo('screen-subject');
    });

    document.getElementById('cert-modal-close').addEventListener('click', () => {
      document.getElementById('certificate-modal').classList.remove('active');
    });

    // Study / Flashcard Mode Controls
    document.getElementById('study-back-btn').addEventListener('click', () => {
      RuralAudio.playClick();
      RuralAudio.stopSpeaking();
      this.navigateTo('screen-subject');
    });

    document.getElementById('flashcard-card').addEventListener('click', () => {
      this.flipFlashcard();
    });

    document.getElementById('study-flip-btn').addEventListener('click', () => {
      this.flipFlashcard();
    });

    document.getElementById('study-prev-btn').addEventListener('click', () => {
      this.prevFlashcard();
    });

    document.getElementById('study-next-btn').addEventListener('click', () => {
      this.nextFlashcard();
    });

    document.getElementById('study-tts-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      this.speakFlashcard();
    });

    // Progress Screen Controls
    document.getElementById('progress-back-btn').addEventListener('click', () => {
      RuralAudio.playClick();
      this.navigateTo('screen-home');
    });

    // Data Export / Import
    document.getElementById('backup-export-btn').addEventListener('click', () => {
      RuralAudio.playClick();
      const jsonStr = RuralStorage.exportDataJSON();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `RuralLearn_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      this.showToast('Backup Exported Successfully!', '📥');
    });

    const fileInput = document.getElementById('backup-file-input');
    document.getElementById('backup-import-btn').addEventListener('click', () => {
      fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const res = RuralStorage.importDataJSON(event.target.result);
          if (res.success) {
            this.renderTopNav();
            this.renderProgressScreen();
            this.showToast('Data Imported Successfully!', '📤');
          } else {
            alert('Failed to import data: ' + res.error);
          }
        };
        reader.readAsText(file);
      }
    });
  }

  // ─── Authentication & Multi-Account Management ────────────────────────────

  bindAuthEvents() {
    const authBtn = document.getElementById('nav-auth-btn');
    const authModal = document.getElementById('auth-modal');
    const authClose = document.getElementById('auth-modal-close');

    authBtn.addEventListener('click', () => {
      RuralAudio.playClick();
      this.openAuthModal('login');
    });

    authClose.addEventListener('click', () => {
      authModal.classList.remove('active');
    });

    document.getElementById('auth-tab-login').addEventListener('click', () => {
      RuralAudio.playClick();
      this.switchAuthTab('login');
    });

    document.getElementById('auth-tab-register').addEventListener('click', () => {
      RuralAudio.playClick();
      this.switchAuthTab('register');
    });

    document.getElementById('reg-avatar-picker').addEventListener('click', (e) => {
      const btn = e.target.closest('.avatar-option-btn');
      if (btn) {
        RuralAudio.playClick();
        document.querySelectorAll('#reg-avatar-picker .avatar-option-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        this._regSelectedAvatar = btn.dataset.avatar;
      }
    });

    document.getElementById('login-submit-btn').addEventListener('click', () => {
      const username = document.getElementById('login-username-input').value.trim();
      const pin = document.getElementById('login-pin-input').value.trim();

      if (!username) {
        alert('Please enter your username or student ID');
        return;
      }

      const res = RuralStorage.loginAccount({ username, pin });
      if (res.success) {
        RuralAudio.playCorrect();
        authModal.classList.remove('active');
        this.renderTopNav();
        this.renderHomeDashboard();
        this.showToast(`Welcome back, ${res.account.student_name}! Progress auto-saving enabled.`, '🟢');
      } else {
        RuralAudio.playWrong();
        alert(res.message);
      }
    });

    document.getElementById('reg-submit-btn').addEventListener('click', () => {
      const name = document.getElementById('reg-name-input').value.trim();
      const username = document.getElementById('reg-username-input').value.trim();
      const pin = document.getElementById('reg-pin-input').value.trim();

      if (!username) {
        alert('Please choose a username / student ID');
        return;
      }

      const res = RuralStorage.registerAccount({
        username,
        student_name: name || username,
        pin,
        avatar: this._regSelectedAvatar || '🎓'
      });

      if (res.success) {
        RuralAudio.playFanfare();
        RuralConfetti.burst(120);
        authModal.classList.remove('active');
        this.renderTopNav();
        this.renderHomeDashboard();
        this.showToast(`Account created for ${res.account.student_name}! All progress is saved.`, '🎉');
      } else {
        RuralAudio.playWrong();
        alert(res.message);
      }
    });
  }

  openAuthModal(tab = 'login') {
    this.switchAuthTab(tab);
    this.renderQuickAccountsList();
    document.getElementById('auth-modal').classList.add('active');
  }

  switchAuthTab(tab) {
    const isLogin = tab === 'login';
    document.getElementById('auth-tab-login').classList.toggle('active', isLogin);
    document.getElementById('auth-tab-register').classList.toggle('active', !isLogin);
    document.getElementById('auth-form-login').style.display = isLogin ? 'block' : 'none';
    document.getElementById('auth-form-register').style.display = isLogin ? 'none' : 'block';
  }

  renderQuickAccountsList() {
    const accounts = RuralStorage.getAllAccountsList();
    const container = document.getElementById('quick-accounts-list');
    const section = document.getElementById('quick-accounts-section');

    if (!accounts || accounts.length === 0) {
      section.style.display = 'none';
      return;
    }

    section.style.display = 'block';
    container.innerHTML = '';

    const currentUname = RuralStorage.getCurrentUsername();

    accounts.forEach(acc => {
      const isCurrent = acc.username === currentUname;
      const row = document.createElement('div');
      row.style.cssText = `
        display: flex; align-items: center; justify-content: space-between;
        background: var(--bg-card); border: 1px solid ${isCurrent ? 'var(--secondary)' : 'var(--border-glass)'};
        padding: 0.6rem 0.9rem; border-radius: var(--radius-md); cursor: pointer; transition: var(--transition-fast);
      `;

      row.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <span style="font-size: 1.4rem;">${acc.avatar}</span>
          <div>
            <div style="font-weight: 700; font-size: 0.95rem;">${acc.student_name} ${isCurrent ? '<span style="color: var(--secondary); font-size: 0.75rem;">(Active)</span>' : ''}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">@${acc.username} • ⚡ ${acc.total_xp} XP • 🎯 ${acc.total_quizzes} Quizzes</div>
          </div>
        </div>
        <button class="btn btn-secondary btn-sm" style="padding: 0.35rem 0.7rem; font-size: 0.8rem;">
          ${isCurrent ? 'Active' : 'Switch ➔'}
        </button>
      `;

      row.addEventListener('click', () => {
        if (!isCurrent) {
          RuralAudio.playClick();
          RuralStorage.setCurrentUsername(acc.username);
          document.getElementById('auth-modal').classList.remove('active');
          this.renderTopNav();
          this.renderHomeDashboard();
          this.showToast(`Switched to student: ${acc.student_name}`, '👤');
        }
      });

      container.appendChild(row);
    });
  }

  loadUserSettings() {
    const profile = RuralStorage.loadProfile();
    this.applyTheme(profile.theme || 'dark');
    RuralAudio.setEnabled(profile.sound_enabled !== false);
    document.getElementById('sound-toggle-btn').textContent = profile.sound_enabled !== false ? '🔊' : '🔇';
  }

  applyTheme(theme) {
    document.body.className = '';
    if (theme === 'light') {
      document.body.classList.add('theme-light');
      document.getElementById('theme-toggle-btn').textContent = '☀️';
    } else if (theme === 'solar') {
      document.body.classList.add('theme-solar');
      document.getElementById('theme-toggle-btn').textContent = '⚡';
    } else {
      document.getElementById('theme-toggle-btn').textContent = '🌙';
    }
  }

  navigateTo(screenId) {
    RuralAudio.stopSpeaking();
    document.querySelectorAll('.screen-view').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(screenId);
    if (target) {
      target.classList.add('active');
      this.currentScreen = screenId;
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (screenId === 'screen-home') {
        this.renderTopNav();
        this.renderHomeDashboard();
      } else if (screenId === 'screen-subject') {
        this.renderTopNav();
        this.renderSubjectHub(this.selectedSubject);
      } else if (screenId === 'screen-progress') {
        this.renderTopNav();
        this.renderProgressScreen();
      }
    }
  }

  // ─── Top Navbar & Home Dashboard ──────────────────────────────────────────

  renderTopNav() {
    const profile = RuralStorage.loadProfile();
    const currentUname = RuralStorage.getCurrentUsername();

    document.getElementById('nav-streak-val').textContent = `${profile.streak || 0}`;
    document.getElementById('nav-xp-val').textContent = `${profile.total_xp || 0}`;
    document.getElementById('nav-avatar-icon').textContent = profile.avatar || '🎓';

    // Account Pill
    const authIcon = document.getElementById('nav-auth-icon');
    const authLabel = document.getElementById('nav-auth-label');
    const authBtn = document.getElementById('nav-auth-btn');

    if (currentUname === 'guest') {
      authIcon.textContent = '👤';
      authLabel.textContent = 'Sign In';
      authBtn.style.borderColor = 'var(--border-glass)';
      authBtn.title = 'Sign In to save your progress permanently';
    } else {
      authIcon.textContent = '🟢';
      authLabel.textContent = profile.student_name.split(' ')[0] || currentUname;
      authBtn.style.borderColor = 'rgba(46, 204, 113, 0.4)';
      authBtn.title = `Signed in as @${currentUname}. Progress is saved!`;
    }
  }

  renderHomeDashboard() {
    const profile = RuralStorage.loadProfile();
    const rankInfo = RuralStorage.calculateRank(profile.total_xp || 0);

    document.getElementById('home-student-name').textContent = profile.student_name || 'Student';
    document.getElementById('home-student-rank').textContent = `${rankInfo.rank.badge} ${rankInfo.rank.title}`;
    document.getElementById('home-level-title').textContent = `Level ${rankInfo.rank.level}: ${rankInfo.rank.title}`;
    
    if (rankInfo.nextRank) {
      document.getElementById('home-level-xp-text').textContent = `${profile.total_xp} / ${rankInfo.nextRank.minXp} XP`;
    } else {
      document.getElementById('home-level-xp-text').textContent = `${profile.total_xp} XP (Max Level)`;
    }
    document.getElementById('home-level-bar').style.width = `${rankInfo.progressPct}%`;

    // Metrics
    document.getElementById('metric-xp').textContent = `${profile.total_xp || 0}`;
    document.getElementById('metric-streak').textContent = `${profile.streak || 0} ${profile.streak === 1 ? 'Day' : 'Days'}`;
    document.getElementById('metric-quizzes').textContent = `${profile.total_quizzes || 0}`;

    const unlockedCount = (profile.badges || []).filter(b => b.unlocked).length;
    document.getElementById('metric-badges').textContent = `${unlockedCount} / ${(profile.badges || []).length}`;

    // Subject Grid
    const container = document.getElementById('subjects-container');
    container.innerHTML = '';

    const subjects = RuralQuestions.getAllSubjects();
    subjects.forEach(subject => {
      const meta = RuralQuestions.getSubjectMeta(subject);
      const best = profile.high_scores?.[subject] || 0;
      const attempts = profile.attempt_counts?.[subject] || 0;
      const levelsProgress = RuralStorage.getAllLevelsProgress(subject, 100);
      const passedLevels = levelsProgress.filter(l => l.completed).length;

      const card = document.createElement('div');
      card.className = 'subject-card';
      card.style.setProperty('--subj-gradient', `linear-gradient(135deg, ${meta.colors[0]}, ${meta.colors[1]})`);

      card.innerHTML = `
        <div class="subject-card-top">
          <div class="subject-icon-bubble">
            ${meta.emoji}
          </div>
          <span class="subject-badge-pill" style="color: var(--secondary); font-weight: 800;">
            ⭐ ${passedLevels} / 100 Levels Won
          </span>
        </div>
        <div class="subject-card-content">
          <h3>${meta.name}</h3>
          <p>${meta.desc}</p>
        </div>
        <div class="subject-card-footer">
          <div class="subject-stats-brief">
            <span class="best-score">⭐ Best: ${best}%</span>
            <span>🎯 ${attempts} ${attempts === 1 ? 'Try' : 'Tries'}</span>
          </div>
          <button class="btn btn-primary btn-sm">
            <span>Play Journey</span> ➔
          </button>
        </div>
      `;

      card.addEventListener('click', () => {
        RuralAudio.playClick();
        this.selectedSubject = subject;
        this.navigateTo('screen-subject');
      });

      container.appendChild(card);
    });
  }

  // ─── Subject Hub & 100-Level Curriculum Journey View ────────────────────────

  renderSubjectHub(subject) {
    const meta = RuralQuestions.getSubjectMeta(subject);
    const profile = RuralStorage.loadProfile();
    const history = RuralStorage.getSubjectHistory(subject);
    const poolStats = RuralStorage.getSubjectPoolStats(subject);

    const best = profile.high_scores?.[subject] || 0;
    const attempts = profile.attempt_counts?.[subject] || 0;

    const banner = document.getElementById('subject-hero-banner');
    banner.style.setProperty('--subj-gradient', `linear-gradient(135deg, ${meta.colors[0]}, ${meta.colors[1]})`);
    document.getElementById('subject-hub-emoji').textContent = meta.emoji;
    document.getElementById('subject-hub-title').textContent = meta.name;
    document.getElementById('subject-hub-desc').textContent = meta.desc;
    document.getElementById('subject-hub-best').textContent = `${best}%`;
    document.getElementById('subject-hub-attempts').textContent = `${attempts} ${attempts === 1 ? 'Attempt' : 'Attempts'}`;

    // Update Question Pool Progress Meter
    document.getElementById('subject-pool-cycle-text').textContent = `Curriculum Cycle #${poolStats.cycle}`;
    document.getElementById('subject-pool-count-text').textContent = `${poolStats.seenCount} / ${poolStats.total} Questions Completed`;
    document.getElementById('subject-pool-bar').style.width = `${poolStats.percentCompleted}%`;

    // 100-Level Progress Calculations
    const allLevelsProgress = RuralStorage.getAllLevelsProgress(subject, 100);
    const passedCount = allLevelsProgress.filter(l => l.completed).length;
    const totalStars = allLevelsProgress.reduce((sum, l) => sum + (l.stars || 0), 0);

    // Find next uncompleted unlocked level
    let nextLvl = 1;
    for (let i = 1; i <= 100; i++) {
      const prog = allLevelsProgress[i - 1];
      if (prog && prog.unlocked && !prog.completed) {
        nextLvl = i;
        break;
      }
      if (prog && prog.unlocked) {
        nextLvl = i;
      }
    }
    this._nextPlayableLevel = nextLvl;

    // Set Active Tier based on nextPlayableLevel if user hasn't explicitly clicked a tier
    const targetTier = Math.min(5, Math.max(1, Math.ceil(nextLvl / 20)));
    this.activeTier = targetTier;

    // Update Tier Tabs Active Class
    document.querySelectorAll('#tier-selector-bar .tier-tab-btn').forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.tier, 10) === this.activeTier);
    });

    // Update Hero Quick Action Bar
    const heroMeta = RuralQuestions.getLevelMeta(nextLvl);
    document.getElementById('hero-unlocked-badge').textContent = heroMeta.badge;
    document.getElementById('hero-unlocked-level-title').textContent = `${heroMeta.name} (${heroMeta.desc})`;
    document.getElementById('hero-stars-summary').textContent = `⭐ ${totalStars} / 300 Stars Earned • ${passedCount} / 100 Levels Won`;
    document.getElementById('hero-play-next-level-btn-text').textContent = `Play Level ${nextLvl} (25 Qs)`;

    // Render Level Cards for Active Tier
    this.renderLevelGridForTier(subject, this.activeTier);

    // Subject Attempt History Table
    const tbody = document.getElementById('subject-history-tbody');
    tbody.innerHTML = '';

    if (history.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">
            No quiz attempts yet in ${subject}. Start Level 1 above to begin your journey!
          </td>
        </tr>
      `;
    } else {
      history.slice(0, 10).forEach(att => {
        const tr = document.createElement('tr');
        const scoreColor = att.pct >= 80 ? 'var(--correct)' : (att.pct >= 50 ? 'var(--accent-xp)' : 'var(--wrong)');
        const modeLabel = att.isLevelMode ? `Level ${att.levelNum}` : 'Custom';
        tr.innerHTML = `
          <td>${att.date || 'Recent'}</td>
          <td>${att.score} / ${att.total} (${modeLabel})</td>
          <td style="color: ${scoreColor}; font-weight: 700;">${att.pct}%</td>
          <td style="color: var(--accent-xp); font-weight: 700;">+${att.xp} XP</td>
          <td>${att.duration ? att.duration + 's' : 'Untimed'}</td>
        `;
        tbody.appendChild(tr);
      });
    }
  }

  renderLevelGridForTier(subject, tier = 1) {
    const levelsContainer = document.getElementById('subject-levels-container');
    if (!levelsContainer) return;
    levelsContainer.innerHTML = '';

    const startLvl = (tier - 1) * 20 + 1;
    const endLvl = Math.min(100, tier * 20);

    for (let lvlNum = startLvl; lvlNum <= endLvl; lvlNum++) {
      const lvlMeta = RuralQuestions.getLevelMeta(lvlNum);
      const prog = RuralStorage.getLevelProgress(subject, lvlNum);

      const card = document.createElement('div');
      card.className = `level-journey-card ${prog.unlocked ? (prog.completed ? 'completed' : 'unlocked') : 'locked'}`;

      let starDisplay = '☆☆☆';
      if (prog.stars === 3) starDisplay = '⭐⭐⭐';
      else if (prog.stars === 2) starDisplay = '⭐⭐☆';
      else if (prog.stars === 1) starDisplay = '⭐☆☆';

      let statusBadge = '';
      if (!prog.unlocked) {
        statusBadge = `<span style="font-size: 0.75rem; color: var(--text-muted);">🔒 Pass L${lvlNum - 1} to unlock</span>`;
      } else if (prog.completed) {
        statusBadge = `<span style="font-size: 0.75rem; color: var(--correct); font-weight: 800;">✓ Won (${prog.bestPct}%)</span>`;
      } else {
        statusBadge = `<span style="font-size: 0.75rem; color: var(--accent-xp); font-weight: 800;">⚡ Ready to Play</span>`;
      }

      card.innerHTML = `
        <div>
          <div class="level-top-row">
            <div class="level-badge-num">${lvlMeta.badge}</div>
            <div class="level-stars-row" style="color: var(--accent-gold);">${prog.unlocked ? starDisplay : '🔒'}</div>
          </div>
          <h4 style="margin-top: 0.6rem; font-size: 1.05rem;">Level ${lvlNum}</h4>
          <p style="font-size: 0.78rem; color: var(--text-secondary);">${lvlMeta.desc}</p>
        </div>
        <div class="level-card-footer" style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.75rem;">
          ${statusBadge}
          <button class="btn btn-sm ${prog.unlocked ? 'btn-primary' : 'btn-secondary'}" ${!prog.unlocked ? 'disabled' : ''} style="padding: 0.35rem 0.75rem; font-size: 0.82rem;">
            ${prog.completed ? 'Replay' : 'Play (25 Qs)'} ➔
          </button>
        </div>
      `;

      if (prog.unlocked) {
        card.addEventListener('click', () => {
          RuralAudio.playClick();
          this.showToast(`Starting Level ${lvlNum} (25 Questions)...`, '🚀');
          this.startLevelQuiz(subject, lvlNum);
        });
      }

      levelsContainer.appendChild(card);
    }
  }

  // ─── Level Journey Quiz Launch (Zero Repetition Across Levels) ────────────

  startLevelQuiz(subject, levelNum = 1) {
    const questions = RuralQuestions.getLevelQuestions(subject, levelNum);

    if (!questions || questions.length === 0) {
      alert(`No questions found for ${subject} Level ${levelNum}`);
      return;
    }

    this.quizState = {
      subject,
      questions,
      currentIndex: 0,
      score: 0,
      answers: [],
      startTime: Date.now(),
      timerMode: 'relaxed',
      timerInterval: null,
      timeLeft: 0,
      totalQuestionTime: 0,
      isAnswered: false,
      isLevelMode: true,
      currentLevelNum: levelNum,
      lifelines: {
        fiftyFiftyUsed: false,
        skipUsed: false
      }
    };

    document.getElementById('lifeline-5050').disabled = false;
    document.getElementById('lifeline-skip').disabled = false;
    document.getElementById('quiz-subject-tag').textContent = `${subject} • Level ${levelNum}`;

    this.navigateTo('screen-quiz');
    this.renderCurrentQuestion();
  }

  // ─── Custom Quiz Mode Launch ──────────────────────────────────────────────

  startCustomQuiz(subject, count = 15, timerMode = 'relaxed') {
    const questions = RuralStorage.getUnseenQuizQuestions(subject, count);

    if (!questions || questions.length === 0) {
      alert('No questions found for ' + subject);
      return;
    }

    this.quizState = {
      subject,
      questions,
      currentIndex: 0,
      score: 0,
      answers: [],
      startTime: Date.now(),
      timerMode,
      timerInterval: null,
      timeLeft: timerMode === 'speed' ? 10 : (timerMode === 'timed' ? 20 : 0),
      totalQuestionTime: timerMode === 'speed' ? 10 : (timerMode === 'timed' ? 20 : 0),
      isAnswered: false,
      isLevelMode: false,
      currentLevelNum: 1,
      lifelines: {
        fiftyFiftyUsed: false,
        skipUsed: false
      }
    };

    document.getElementById('lifeline-5050').disabled = false;
    document.getElementById('lifeline-skip').disabled = false;
    document.getElementById('quiz-subject-tag').textContent = subject;

    this.navigateTo('screen-quiz');
    this.renderCurrentQuestion();
  }

  restartQuizWithCurrentQuestions() {
    this.quizState.currentIndex = 0;
    this.quizState.score = 0;
    this.quizState.answers = [];
    this.quizState.startTime = Date.now();
    this.quizState.isAnswered = false;
    this.quizState.lifelines = { fiftyFiftyUsed: false, skipUsed: false };

    document.getElementById('lifeline-5050').disabled = false;
    document.getElementById('lifeline-skip').disabled = false;
    document.getElementById('quiz-subject-tag').textContent = this.quizState.isLevelMode 
      ? `${this.quizState.subject} • Level ${this.quizState.currentLevelNum}`
      : this.quizState.subject;

    this.showToast('Restarting current questions set for review practice...', '🔄');
    this.navigateTo('screen-quiz');
    this.renderCurrentQuestion();
  }

  renderCurrentQuestion() {
    this.clearQuizTimer();
    RuralAudio.stopSpeaking();

    const q = this.quizState.questions[this.quizState.currentIndex];
    const total = this.quizState.questions.length;
    const currentNum = this.quizState.currentIndex + 1;

    this.quizState.isAnswered = false;

    // Update Progress Bar & Counter
    const pct = Math.round(((currentNum - 1) / total) * 100);
    document.getElementById('quiz-progress-bar').style.width = `${pct}%`;
    document.getElementById('quiz-question-counter').textContent = `Question ${currentNum} of ${total}`;
    document.getElementById('quiz-question-text').textContent = q.q;

    // Reset feedback box
    document.getElementById('quiz-feedback-box').style.display = 'none';

    // Populate Options
    const optContainer = document.getElementById('quiz-options-container');
    optContainer.innerHTML = '';

    const letters = ['A', 'B', 'C', 'D'];
    q.opts.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.innerHTML = `
        <span class="option-badge">${letters[idx]}</span>
        <span>${opt}</span>
      `;

      btn.addEventListener('click', () => {
        if (!this.quizState.isAnswered) {
          this.selectAnswer(idx);
        }
      });

      optContainer.appendChild(btn);
    });

    // Start Timer if enabled
    if (this.quizState.timerMode !== 'relaxed') {
      this.quizState.timeLeft = this.quizState.totalQuestionTime;
      this.startQuizTimer();
    } else {
      document.getElementById('quiz-timer-badge').classList.remove('warning');
      document.getElementById('quiz-timer-text').textContent = 'Relaxed';
    }
  }

  startQuizTimer() {
    const timerBadge = document.getElementById('quiz-timer-badge');
    const timerText = document.getElementById('quiz-timer-text');

    const updateDisplay = () => {
      timerText.textContent = `${this.quizState.timeLeft}s`;
      if (this.quizState.timeLeft <= 5) {
        timerBadge.classList.add('warning');
        RuralAudio.playTimerTick();
      } else {
        timerBadge.classList.remove('warning');
      }
    };

    updateDisplay();

    this.quizState.timerInterval = setInterval(() => {
      this.quizState.timeLeft -= 1;
      updateDisplay();

      if (this.quizState.timeLeft <= 0) {
        this.clearQuizTimer();
        this.selectAnswer(-1, true);
      }
    }, 1000);
  }

  clearQuizTimer() {
    if (this.quizState.timerInterval) {
      clearInterval(this.quizState.timerInterval);
      this.quizState.timerInterval = null;
    }
  }

  selectAnswer(selectedIdx, isTimeout = false) {
    this.clearQuizTimer();
    RuralAudio.stopSpeaking();

    this.quizState.isAnswered = true;
    const q = this.quizState.questions[this.quizState.currentIndex];
    const isCorrect = selectedIdx === q.ans;

    if (isCorrect) {
      this.quizState.score += 1;
      RuralAudio.playCorrect();
    } else {
      RuralAudio.playWrong();
    }

    // Record answer for review
    this.quizState.answers.push({
      question: q.q,
      options: q.opts,
      selected: selectedIdx,
      correct: q.ans,
      isCorrect,
      isTimeout
    });

    // Highlight options
    const optionBtns = document.querySelectorAll('#quiz-options-container .option-btn');
    optionBtns.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.ans) {
        btn.classList.add(isCorrect ? 'selected-correct' : 'revealed-correct');
      } else if (idx === selectedIdx && !isCorrect) {
        btn.classList.add('selected-wrong');
      }
    });

    // Show Feedback Box
    const feedbackBox = document.getElementById('quiz-feedback-box');
    const feedbackText = document.getElementById('quiz-feedback-text');
    const nextBtnText = document.getElementById('quiz-next-btn-text');

    feedbackBox.style.display = 'flex';
    if (isCorrect) {
      feedbackText.innerHTML = `<span style="color: var(--correct);">✓ Correct! +10 XP</span>`;
    } else if (isTimeout) {
      feedbackText.innerHTML = `<span style="color: var(--wrong);">⏱️ Time's Up! Correct: ${q.opts[q.ans]}</span>`;
    } else {
      feedbackText.innerHTML = `<span style="color: var(--wrong);">✗ Incorrect. Correct: ${q.opts[q.ans]}</span>`;
    }

    const isLast = this.quizState.currentIndex === this.quizState.questions.length - 1;
    nextBtnText.textContent = isLast ? 'View Results 🏆' : 'Next Question';
  }

  nextQuestion() {
    this.quizState.currentIndex += 1;
    if (this.quizState.currentIndex < this.quizState.questions.length) {
      this.renderCurrentQuestion();
    } else {
      this.finishQuiz();
    }
  }

  useFiftyFifty() {
    if (this.quizState.lifelines.fiftyFiftyUsed || this.quizState.isAnswered) return;
    RuralAudio.playClick();
    this.quizState.lifelines.fiftyFiftyUsed = true;
    document.getElementById('lifeline-5050').disabled = true;

    const q = this.quizState.questions[this.quizState.currentIndex];
    const wrongIndices = [0, 1, 2, 3].filter(idx => idx !== q.ans);
    const toRemove = wrongIndices.sort(() => Math.random() - 0.5).slice(0, 2);

    const optionBtns = document.querySelectorAll('#quiz-options-container .option-btn');
    toRemove.forEach(idx => {
      if (optionBtns[idx]) {
        optionBtns[idx].classList.add('hidden-lifeline');
      }
    });

    this.showToast('50:50 Lifeline Applied! Two wrong answers eliminated.', '🪄');
  }

  useSkipQuestion() {
    if (this.quizState.lifelines.skipUsed || this.quizState.isAnswered) return;
    RuralAudio.playClick();
    this.quizState.lifelines.skipUsed = true;
    document.getElementById('lifeline-skip').disabled = true;

    this.showToast('Question Skipped! Moving to next...', '⏭️');
    this.nextQuestion();
  }

  toggleQuizTTS() {
    const q = this.quizState.questions[this.quizState.currentIndex];
    const btn = document.getElementById('quiz-tts-btn');

    if (RuralAudio.isSpeaking()) {
      RuralAudio.stopSpeaking();
      btn.classList.remove('speaking');
      document.getElementById('tts-btn-label').textContent = 'Read Aloud';
    } else {
      btn.classList.add('speaking');
      document.getElementById('tts-btn-label').textContent = 'Stop Reading';
      RuralAudio.speakQuestion(q, () => {
        btn.classList.remove('speaking');
        document.getElementById('tts-btn-label').textContent = 'Read Aloud';
      });
    }
  }

  // ─── Quiz Completion & Result Screen ──────────────────────────────────────

  finishQuiz() {
    this.clearQuizTimer();
    RuralAudio.stopSpeaking();

    const durationSeconds = Math.max(1, Math.round((Date.now() - this.quizState.startTime) / 1000));
    const totalQuestions = this.quizState.questions.length;
    const score = this.quizState.score;

    let attempt;
    if (this.quizState.isLevelMode) {
      attempt = RuralStorage.recordLevelCompletion({
        subject: this.quizState.subject,
        levelNum: this.quizState.currentLevelNum,
        score,
        total: totalQuestions,
        duration: durationSeconds,
        answers: this.quizState.answers
      });
    } else {
      attempt = RuralStorage.recordQuiz({
        subject: this.quizState.subject,
        score,
        total: totalQuestions,
        duration: durationSeconds,
        answers: this.quizState.answers
      });
    }

    this._lastAttempt = attempt;

    // Audio & Confetti Celebrations
    if (attempt.pct === 100 || attempt.pct >= 80) {
      RuralAudio.playFanfare();
      RuralConfetti.burst(150);
      RuralConfetti.continuousFireworks(3000);
    } else {
      RuralAudio.playCorrect();
    }

    if (attempt.new_badges && attempt.new_badges.length > 0) {
      setTimeout(() => {
        RuralAudio.playBadgeUnlock();
        RuralConfetti.burst(100);
      }, 800);
    }

    this.renderResultScreen(attempt);
    this.navigateTo('screen-result');
  }

  renderResultScreen(attempt) {
    const circle = document.getElementById('result-score-prog-circle');
    const circumference = 2 * Math.PI * 66; // 414.69
    const offset = circumference - (attempt.pct / 100) * circumference;

    circle.style.strokeDasharray = `${circumference}`;
    circle.style.strokeDashoffset = `${circumference}`;
    setTimeout(() => {
      circle.style.strokeDashoffset = `${offset}`;
    }, 100);

    document.getElementById('result-score-pct').textContent = `${attempt.pct}%`;
    document.getElementById('result-score-raw').textContent = `${attempt.score} / ${attempt.total}`;

    const titleEl = document.getElementById('result-title');
    const subEl = document.getElementById('result-subtitle');

    if (attempt.pct === 100) {
      titleEl.textContent = '🌟 Perfect Score!';
      subEl.textContent = 'Flawless performance! You have mastered this quiz.';
    } else if (attempt.pct >= 80) {
      titleEl.textContent = '🎉 Outstanding Job!';
      subEl.textContent = 'Excellent knowledge and accuracy.';
    } else if (attempt.pct >= 60) {
      titleEl.textContent = '👍 Well Done!';
      subEl.textContent = 'Good effort! A little more practice and you will master it.';
    } else {
      titleEl.textContent = '💪 Keep Practicing!';
      subEl.textContent = 'Learning is a journey. Review the questions and try again!';
    }

    // XP
    document.getElementById('result-xp-val').textContent = `+${attempt.xp} XP Earned`;

    // Metrics Row
    document.getElementById('result-stat-correct').textContent = `${attempt.score}`;
    document.getElementById('result-stat-wrong').textContent = `${attempt.total - attempt.score}`;
    document.getElementById('result-stat-time').textContent = `${attempt.duration}s`;

    const profile = RuralStorage.loadProfile();
    document.getElementById('result-stat-streak').textContent = `${profile.streak || 1} 🔥`;

    // Level Banner & Continue to Next Level Button
    const levelBanner = document.getElementById('result-level-banner');
    const nextLevelBtn = document.getElementById('result-next-level-btn');
    const nextSetBtn = document.getElementById('result-next-set-btn');

    if (attempt.isLevelMode) {
      levelBanner.style.display = 'flex';
      const lvlMeta = RuralQuestions.getLevelMeta(attempt.levelNum);
      document.getElementById('result-level-badge-icon').textContent = lvlMeta.badge;
      document.getElementById('result-level-title-text').textContent = `${lvlMeta.name} Complete!`;

      let starTxt = '☆☆☆';
      if (attempt.stars === 3) starTxt = '⭐⭐⭐';
      else if (attempt.stars === 2) starTxt = '⭐⭐☆';
      else if (attempt.stars === 1) starTxt = '⭐☆☆';
      document.getElementById('result-level-stars-display').textContent = starTxt;

      if (attempt.nextLevelUnlocked && attempt.nextLevelNum) {
        document.getElementById('result-level-unlock-note').textContent = `🔓 Level ${attempt.nextLevelNum} Unlocked! (25 Fresh Questions Ready)`;
        nextLevelBtn.style.display = 'inline-flex';
        document.getElementById('result-next-level-btn-text').textContent = `Continue to Level ${attempt.nextLevelNum} (Next Set) ➔`;
        nextSetBtn.style.display = 'none';
      } else if (attempt.isPassed && attempt.levelNum === 100) {
        document.getElementById('result-level-unlock-note').textContent = `👑 Grandmaster Ultimate Mastery Achieved in ${attempt.subject}! All 100 Levels Conquered!`;
        nextLevelBtn.style.display = 'none';
        nextSetBtn.style.display = 'inline-flex';
      } else {
        document.getElementById('result-level-unlock-note').textContent = `Score 50%+ to unlock Level ${attempt.levelNum + 1}`;
        nextLevelBtn.style.display = 'none';
        nextSetBtn.style.display = 'inline-flex';
      }
    } else {
      levelBanner.style.display = 'none';
      nextLevelBtn.style.display = 'none';
      nextSetBtn.style.display = 'inline-flex';
    }

    // Question Pool Progress on Result Screen
    const poolStats = RuralStorage.getSubjectPoolStats(attempt.subject);
    const poolStatusText = document.getElementById('result-pool-status-text');
    const poolPill = document.getElementById('result-pool-remaining-pill');
    if (poolStatusText && poolPill) {
      poolStatusText.textContent = `Curriculum Progress: ${poolStats.seenCount} / ${poolStats.total} Questions Mastered in Cycle #${poolStats.cycle}`;
      poolPill.textContent = `${poolStats.remaining} Fresh Questions Remaining`;
    }

    // New Badges Notification
    const newBadgesBox = document.getElementById('result-new-badges-box');
    if (attempt.new_badges && attempt.new_badges.length > 0) {
      newBadgesBox.style.display = 'flex';
      const names = attempt.new_badges.map(b => `${b.emoji} ${b.name}`).join(', ');
      document.getElementById('result-new-badges-names').textContent = names;
    } else {
      newBadgesBox.style.display = 'none';
    }

    // Detailed Review Accordion
    const reviewContainer = document.getElementById('result-review-container');
    reviewContainer.innerHTML = '';

    attempt.answers.forEach((ans, i) => {
      const item = document.createElement('div');
      item.className = `review-item ${ans.isCorrect ? 'is-correct' : 'is-wrong'}`;

      const userOpt = ans.selected >= 0 ? ans.options[ans.selected] : 'No Answer (Time Out)';
      const correctOpt = ans.options[ans.correct];

      item.innerHTML = `
        <div class="review-q-header">
          <span>Question ${i + 1}</span>
          <span style="color: ${ans.isCorrect ? 'var(--correct)' : 'var(--wrong)'}; font-weight: 800;">
            ${ans.isCorrect ? '✓ Correct' : '✗ Incorrect'}
          </span>
        </div>
        <div style="font-weight: 700; margin-bottom: 0.75rem;">${ans.question}</div>
        <div style="font-size: 0.9rem; color: var(--text-secondary); display: flex; flex-direction: column; gap: 0.3rem;">
          <div>Your Answer: <strong style="color: ${ans.isCorrect ? 'var(--correct)' : 'var(--wrong)'};">${userOpt}</strong></div>
          ${!ans.isCorrect ? `<div>Correct Answer: <strong style="color: var(--correct);">${correctOpt}</strong></div>` : ''}
        </div>
      `;
      reviewContainer.appendChild(item);
    });
  }

  // ─── Study / Flashcard Mode ───────────────────────────────────────────────

  startStudyMode(subject) {
    const questions = RuralQuestions.QUESTION_BANK[subject] || [];
    if (questions.length === 0) return;

    this.studyState = {
      subject,
      questions: [...questions],
      currentIndex: 0,
      isFlipped: false
    };

    document.getElementById('study-subject-tag').textContent = subject;
    this.navigateTo('screen-study');
    this.renderFlashcard();
  }

  renderFlashcard() {
    RuralAudio.stopSpeaking();
    const current = this.studyState.questions[this.studyState.currentIndex];
    const total = this.studyState.questions.length;

    this.studyState.isFlipped = false;
    const card = document.getElementById('flashcard-card');
    card.classList.remove('flashcard-answer-revealed');
    document.getElementById('study-answer-box').style.display = 'none';

    document.getElementById('study-card-counter').textContent = `Card ${this.studyState.currentIndex + 1} of ${total}`;
    document.getElementById('study-card-question').textContent = current.q;
    document.getElementById('study-card-answer').textContent = current.opts[current.ans];
    document.getElementById('study-flip-btn').textContent = 'Reveal Answer 👁️';

    document.getElementById('study-prev-btn').disabled = this.studyState.currentIndex === 0;
    document.getElementById('study-next-btn').disabled = this.studyState.currentIndex === total - 1;
  }

  flipFlashcard() {
    RuralAudio.playClick();
    this.studyState.isFlipped = !this.studyState.isFlipped;
    const card = document.getElementById('flashcard-card');
    const answerBox = document.getElementById('study-answer-box');
    const flipBtn = document.getElementById('study-flip-btn');

    if (this.studyState.isFlipped) {
      card.classList.add('flashcard-answer-revealed');
      answerBox.style.display = 'block';
      flipBtn.textContent = 'Hide Answer 🙈';
    } else {
      card.classList.remove('flashcard-answer-revealed');
      answerBox.style.display = 'none';
      flipBtn.textContent = 'Reveal Answer 👁️';
    }
  }

  prevFlashcard() {
    if (this.studyState.currentIndex > 0) {
      RuralAudio.playClick();
      this.studyState.currentIndex -= 1;
      this.renderFlashcard();
    }
  }

  nextFlashcard() {
    if (this.studyState.currentIndex < this.studyState.questions.length - 1) {
      RuralAudio.playClick();
      this.studyState.currentIndex += 1;
      this.renderFlashcard();
    }
  }

  speakFlashcard() {
    const current = this.studyState.questions[this.studyState.currentIndex];
    let text = `Question: ${current.q}`;
    if (this.studyState.isFlipped) {
      text += `. Correct answer is: ${current.opts[current.ans]}`;
    }
    RuralAudio.speak(text);
  }

  // ─── Progress & Badges Hub ────────────────────────────────────────────────

  renderProgressScreen() {
    const profile = RuralStorage.loadProfile();
    const history = RuralStorage.loadHistory();
    const rankInfo = RuralStorage.calculateRank(profile.total_xp || 0);

    document.getElementById('prog-avatar-big').textContent = profile.avatar || '🎓';
    document.getElementById('prog-student-name').textContent = profile.student_name || 'Student';
    document.getElementById('prog-student-level').textContent = `${rankInfo.rank.badge} Level ${rankInfo.rank.level}: ${rankInfo.rank.title} (${profile.total_xp || 0} XP)`;

    const totalAnswered = profile.total_questions_answered || 0;
    const totalCorrect = profile.total_correct || 0;
    const overallPct = totalAnswered > 0 ? Math.round((totalCorrect * 100) / totalAnswered) : 0;
    document.getElementById('prog-total-stats').textContent = `${profile.total_quizzes || 0} Quizzes Completed • ${overallPct}% Overall Accuracy • ${profile.longest_streak || 0} Days Best Streak`;

    // Subject Mastery Grid
    const masteryContainer = document.getElementById('prog-subject-mastery-grid');
    masteryContainer.innerHTML = '';

    const subjects = RuralQuestions.getAllSubjects();
    subjects.forEach(subject => {
      const meta = RuralQuestions.getSubjectMeta(subject);
      const best = profile.high_scores?.[subject] || 0;
      const attempts = profile.attempt_counts?.[subject] || 0;
      const allLevels = RuralStorage.getAllLevelsProgress(subject, 100);
      const passedLevels = allLevels.filter(l => l.completed).length;

      const card = document.createElement('div');
      card.className = 'subject-card';
      card.style.padding = '1.25rem';
      card.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <span style="font-size: 1.5rem;">${meta.emoji}</span>
            <strong style="font-size: 1.1rem;">${meta.name}</strong>
          </div>
          <span style="font-weight: 800; color: ${best >= 80 ? 'var(--secondary)' : 'var(--accent-xp)'}; font-size: 1.1rem;">${best}%</span>
        </div>
        <div class="level-bar-bg" style="height: 8px;">
          <div class="level-bar-fill" style="width: ${best}%; background: linear-gradient(90deg, ${meta.colors[0]}, ${meta.colors[1]});"></div>
        </div>
        <div style="display: flex; justify-content: space-between; margin-top: 0.5rem; font-size: 0.8rem; color: var(--text-muted);">
          <span>⭐ ${passedLevels} / 100 Levels Won</span>
          <span>${attempts} ${attempts === 1 ? 'Attempt' : 'Attempts'}</span>
        </div>
      `;
      masteryContainer.appendChild(card);
    });

    // Badges Grid
    const badgesContainer = document.getElementById('prog-badges-grid');
    badgesContainer.innerHTML = '';

    const badges = profile.badges || [];
    const unlockedCount = badges.filter(b => b.unlocked).length;
    document.getElementById('prog-badge-count').textContent = `${unlockedCount} / ${badges.length} Unlocked`;

    badges.forEach(b => {
      const card = document.createElement('div');
      card.className = `badge-card ${b.unlocked ? 'unlocked' : 'locked'}`;

      const dateStr = b.unlockedAt ? new Date(b.unlockedAt).toLocaleDateString() : '';

      card.innerHTML = `
        <div class="badge-icon-box">${b.emoji}</div>
        <div class="badge-details">
          <h4>${b.name}</h4>
          <p>${b.desc}</p>
          ${b.unlocked ? `<div class="badge-unlocked-date">✓ Unlocked ${dateStr}</div>` : `<div style="font-size: 0.72rem; color: var(--text-muted);">🔒 Locked</div>`}
        </div>
      `;
      badgesContainer.appendChild(card);
    });

    // Lifetime History Table
    const tbody = document.getElementById('prog-history-tbody');
    tbody.innerHTML = '';

    if (history.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">
            No quiz attempts recorded yet. Start playing to see your history!
          </td>
        </tr>
      `;
    } else {
      history.slice(0, 20).forEach(att => {
        const tr = document.createElement('tr');
        const scoreColor = att.pct >= 80 ? 'var(--correct)' : (att.pct >= 50 ? 'var(--accent-xp)' : 'var(--wrong)');
        const modeLabel = att.isLevelMode ? `Level ${att.levelNum}` : 'Custom';
        tr.innerHTML = `
          <td>${att.date || 'Recent'}</td>
          <td><strong>${att.subject}</strong> (${modeLabel})</td>
          <td>${att.score} / ${att.total}</td>
          <td style="color: ${scoreColor}; font-weight: 700;">${att.pct}%</td>
          <td style="color: var(--accent-xp); font-weight: 700;">+${att.xp} XP</td>
        `;
        tbody.appendChild(tr);
      });
    }
  }

  // ─── Toast Notification Helper ────────────────────────────────────────────

  showToast(message, icon = 'ℹ️') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <span style="font-size: 1.25rem;">${icon}</span>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
}

// Instantiate app on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  window.RuralAppInstance = new RuralApp();
});
