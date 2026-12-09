/**
 * audio.js — Procedural Web Audio synthesizer for crisp adventure SFX.
 */
(function (FC) {
  class SoundManager {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    setEnabled(enabled) {
      this.enabled = Boolean(enabled);
    }

    _ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    _playTone({ freq, endFreq = null, duration = 0.15, type = 'sine', volume = 0.14, delay = 0 }) {
      const ctx = this._ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playClick() {
      this._playTone({ freq: 520, endFreq: 680, duration: 0.07, type: 'triangle', volume: 0.08 });
    }

    playClueCollect() {
      this._playTone({ freq: 523.25, duration: 0.14, type: 'triangle', volume: 0.14, delay: 0 });
      this._playTone({ freq: 659.25, duration: 0.16, type: 'triangle', volume: 0.14, delay: 0.08 });
      this._playTone({ freq: 783.99, duration: 0.24, type: 'sine', volume: 0.15, delay: 0.16 });
      this._playTone({ freq: 1046.5, duration: 0.35, type: 'sine', volume: 0.12, delay: 0.24 });
    }

    playCheckpoint() {
      this._playTone({ freq: 440, duration: 0.14, type: 'sine', volume: 0.1, delay: 0 });
      this._playTone({ freq: 554.37, duration: 0.2, type: 'sine', volume: 0.1, delay: 0.09 });
    }

    playTerminalOpen() {
      this._playTone({ freq: 330, endFreq: 520, duration: 0.15, type: 'sine', volume: 0.1 });
      this._playTone({ freq: 660, duration: 0.18, type: 'triangle', volume: 0.08, delay: 0.09 });
    }

    playLocked() {
      this._playTone({ freq: 240, endFreq: 180, duration: 0.14, type: 'sawtooth', volume: 0.06 });
    }

    playError() {
      this._playTone({ freq: 210, endFreq: 150, duration: 0.18, type: 'sawtooth', volume: 0.1, delay: 0 });
      this._playTone({ freq: 170, endFreq: 120, duration: 0.22, type: 'sawtooth', volume: 0.1, delay: 0.12 });
    }

    playDamage() {
      this._playTone({ freq: 180, endFreq: 55, duration: 0.28, type: 'sawtooth', volume: 0.16 });
      this._playTone({ freq: 120, endFreq: 45, duration: 0.25, type: 'square', volume: 0.1, delay: 0.03 });
    }

    playLevelComplete() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this._playTone({ freq: n, duration: 0.22, type: 'triangle', volume: 0.14, delay: idx * 0.1 });
      });
    }

    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.51];
      const delays = [0, 0.11, 0.22, 0.34, 0.48, 0.6, 0.75];
      notes.forEach((n, idx) => {
        this._playTone({
          freq: n,
          duration: idx === notes.length - 1 ? 0.65 : 0.24,
          type: idx % 2 === 0 ? 'triangle' : 'sine',
          volume: 0.15,
          delay: delays[idx],
        });
      });
    }

    playGameOver() {
      const notes = [392.0, 349.23, 311.13, 261.63];
      notes.forEach((n, idx) => {
        this._playTone({
          freq: n,
          duration: idx === notes.length - 1 ? 0.45 : 0.22,
          type: 'triangle',
          volume: 0.12,
          delay: idx * 0.16,
        });
      });
    }
  }

  FC.sound = new SoundManager();
})((window.FC = window.FC || {}));
