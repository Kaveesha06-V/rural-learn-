/**
 * RuralLearn - Web Audio Sound Engine & Speech Synthesizer
 * Zero-dependency procedural sound effects and voice narration for rural education
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.speechSynth = window.speechSynthesis || null;
    this.currentUtterance = null;
  }

  _initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setEnabled(val) {
    this.enabled = !!val;
  }

  // ─── Procedural Audio Tones ──────────────────────────────────────────────

  playClick() {
    if (!this.enabled) return;
    this._initContext();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch (e) {}
  }

  playCorrect() {
    if (!this.enabled) return;
    this._initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6

      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.06);

        gain.gain.setValueAtTime(0, now + i * 0.06);
        gain.gain.linearRampToValueAtTime(0.18, now + i * 0.06 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.25);
      });
    } catch (e) {}
  }

  playWrong() {
    if (!this.enabled) return;
    this._initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(140, now + 0.25);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.25);
    } catch (e) {}
  }

  playFanfare() {
    if (!this.enabled) return;
    this._initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const chords = [
        { freqs: [392.00, 523.25, 659.25], start: 0, dur: 0.2 },      // G4, C5, E5
        { freqs: [392.00, 523.25, 659.25], start: 0.22, dur: 0.2 },
        { freqs: [392.00, 523.25, 659.25], start: 0.44, dur: 0.2 },
        { freqs: [440.00, 554.37, 659.25], start: 0.66, dur: 0.4 },   // A4, C#5, E5
        { freqs: [523.25, 659.25, 783.99, 1046.50], start: 1.1, dur: 0.9 } // C5, E5, G5, C6
      ];

      chords.forEach(chord => {
        chord.freqs.forEach(f => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now + chord.start);

          gain.gain.setValueAtTime(0, now + chord.start);
          gain.gain.linearRampToValueAtTime(0.12, now + chord.start + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, now + chord.start + chord.dur);

          osc.connect(gain);
          gain.connect(this.ctx.destination);

          osc.start(now + chord.start);
          osc.stop(now + chord.start + chord.dur);
        });
      });
    } catch (e) {}
  }

  playBadgeUnlock() {
    if (!this.enabled) return;
    this._initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const notes = [440, 554.37, 659.25, 880, 1108.73]; // A major sparkle

      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);

        gain.gain.setValueAtTime(0.15, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.35);
      });
    } catch (e) {}
  }

  playTimerTick() {
    if (!this.enabled) return;
    this._initContext();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(900, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.03);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.03);
    } catch (e) {}
  }

  // ─── Text-to-Speech (Web Speech API) ──────────────────────────────────────

  speak(text, onEnd = null) {
    if (!this.speechSynth) return;
    this.stopSpeaking();

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95; // Clear pace for learners
      utterance.pitch = 1.0;
      utterance.lang = 'en-US';

      // Pick a clean natural English voice if available
      const voices = this.speechSynth.getVoices();
      const preferred = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha') || v.name.includes('Jenny')));
      if (preferred) {
        utterance.voice = preferred;
      }

      if (onEnd) {
        utterance.onend = onEnd;
      }

      this.currentUtterance = utterance;
      this.speechSynth.speak(utterance);
    } catch (e) {
      console.warn("TTS speak error:", e);
    }
  }

  speakQuestion(questionObj, onEnd = null) {
    if (!this.speechSynth) return;
    const text = `${questionObj.q}. ` + questionObj.opts.map((opt, i) => `Option ${i + 1}: ${opt}`).join('. ');
    this.speak(text, onEnd);
  }

  stopSpeaking() {
    if (this.speechSynth && (this.speechSynth.speaking || this.speechSynth.pending)) {
      this.speechSynth.cancel();
    }
    this.currentUtterance = null;
  }

  isSpeaking() {
    return this.speechSynth ? this.speechSynth.speaking : false;
  }
}

window.RuralAudio = new SoundEngine();
