/**
 * game.js — Core game loop, input handling, theme rendering, particles, and level flow.
 */
(function (FC) {
  const THEMES = {
    grassland: {
      floorA: '#2f5e39',
      floorB: '#2a5634',
      path: '#8a7f68',
      pathBorder: '#6e6450',
      wallTop: '#56645a',
      wallFront: '#39433c',
      wallAccent: '#7aa859',
      waterA: '#24667d',
      waterB: '#2f7f99',
      ambientColor: 'rgba(245, 232, 150, 0.55)',
      vignette: 'rgba(14, 28, 16, 0.35)',
      clueGlow: '#ffe066',
    },
    forest: {
      floorA: '#1d362b',
      floorB: '#182d24',
      path: '#4b463c',
      pathBorder: '#35312a',
      wallTop: '#243c2c',
      wallFront: '#142419',
      wallAccent: '#3e6e48',
      waterA: '#163847',
      waterB: '#1f4c5e',
      ambientColor: 'rgba(148, 255, 178, 0.5)',
      vignette: 'rgba(6, 14, 10, 0.5)',
      clueGlow: '#7effb2',
    },
    temple: {
      floorA: '#242b3d',
      floorB: '#1f2535',
      path: '#3b4661',
      pathBorder: '#2b3347',
      wallTop: '#45506e',
      wallFront: '#283044',
      wallAccent: '#58d5f7',
      waterA: '#10273d',
      waterB: '#193b5c',
      ambientColor: 'rgba(104, 226, 255, 0.48)',
      vignette: 'rgba(8, 10, 18, 0.55)',
      clueGlow: '#5ce1ff',
    },
    desert: {
      floorA: '#8b6a43',
      floorB: '#7f603b',
      path: '#c49f68',
      pathBorder: '#9b7a4b',
      wallTop: '#b58a54',
      wallFront: '#7d5b33',
      wallAccent: '#f2cc7e',
      waterA: '#1e6e7d',
      waterB: '#2b8b9c',
      ambientColor: 'rgba(255, 221, 148, 0.45)',
      vignette: 'rgba(42, 24, 8, 0.4)',
      clueGlow: '#ffcf56',
    },
    fortress: {
      floorA: '#231d2b',
      floorB: '#1c1723',
      path: '#5a2433',
      pathBorder: '#3e1722',
      wallTop: '#433852',
      wallFront: '#272030',
      wallAccent: '#f5b841',
      waterA: '#2e1222',
      waterB: '#4a1b34',
      ambientColor: 'rgba(255, 166, 77, 0.52)',
      vignette: 'rgba(10, 6, 14, 0.58)',
      clueGlow: '#ffb84d',
    },
  };

  function drawRoundRect(ctx, x, y, w, h, r) {
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  class Game {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.menuCanvas = document.getElementById('menu-bg-canvas');
      this.menuCtx = this.menuCanvas.getContext('2d');

      this.progress = FC.storage.loadProgress();
      FC.sound.setEnabled(this.progress.soundEnabled);

      this.ui = new FC.UIManager({
        onPlayGame: () => this.startLevel(this.progress.unlockedLevel),
        onOpenLevelSelect: () => {
          this.ui.renderLevelSelect(this.progress);
          this.ui.showScreen('levelSelect');
        },
        onToggleSound: () => this.toggleSound(),
        onResetProgress: () => this.handleResetProgress(),
        onStartLevel: (id) => this.startLevel(id),
        onToggleJournal: () => this.toggleJournal(),
        onTogglePause: () => this.togglePause(),
        onCloseModals: () => this.closeModals(),
        onSubmitCoordinate: (coord) => this.submitCoordinate(coord),
        onRestartLevel: () => this.restartCurrentLevel(),
        onNextLevel: () => this.goToNextLevel(),
        onReturnToMenu: () => this.returnToMenu(),
      });

      this.ui.updateSoundButtons(this.progress.soundEnabled);
      this.ui.updateMenuProgress(this.progress);

      this.mode = 'menu';
      this.currentLevel = null;
      this.player = null;
      this.hazards = [];
      this.collectedClues = new Set();
      this.elapsedSeconds = 0;
      this.score = 0;
      this.wrongAttempts = 0;
      this.nearbyInteractable = null;
      this.particles = [];
      this.ambientMotes = this._createAmbientMotes(36);
      this.menuMotes = this._createAmbientMotes(45);
      this.confirmAnimTimer = 0;
      this.pendingCompleteData = null;

      this.tutState = {
        hasMoved: false,
        hasOpenedJournal: false,
      };

      this.input = {
        up: false,
        down: false,
        left: false,
        right: false,
      };

      this._bindKeyboard();
      this.lastFrameTime = performance.now();
      requestAnimationFrame((t) => this._loop(t));
    }

    _createAmbientMotes(count) {
      const arr = [];
      for (let i = 0; i < count; i++) {
        arr.push({
          x: Math.random() * 960,
          y: Math.random() * 600,
          r: 1.2 + Math.random() * 2.2,
          vx: -12 + Math.random() * 24,
          vy: -18 - Math.random() * 14,
          phase: Math.random() * Math.PI * 2,
        });
      }
      return arr;
    }

    _bindKeyboard() {
      window.addEventListener('keydown', (e) => {
        const key = e.key.toLowerCase();

        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
          if (this.mode !== 'menu') e.preventDefault();
        }

        if (this.ui.isModalOpen('terminal')) {
          if (key === 'arrowleft' || key === 'a') this.ui.moveGridSelection(-1, 0);
          else if (key === 'arrowright' || key === 'd') this.ui.moveGridSelection(1, 0);
          else if (key === 'arrowup' || key === 'w') this.ui.moveGridSelection(0, -1);
          else if (key === 'arrowdown' || key === 's') this.ui.moveGridSelection(0, 1);
          else if (key === ' ' || key === 'enter') {
            this.submitCoordinate(this.ui.getSelectedCoord());
          } else if (key === 'escape') {
            FC.sound.playClick();
            this.closeModals();
          }
          return;
        }

        if (this.ui.isModalOpen('journal')) {
          if (key === 'escape' || key === 'j') {
            FC.sound.playClick();
            this.closeModals();
          }
          return;
        }

        if (key === 'escape') {
          if (this.mode === 'playing' || this.mode === 'paused') {
            FC.sound.playClick();
            this.togglePause();
          }
          return;
        }

        if (this.mode !== 'playing') return;

        if (key === 'arrowup' || key === 'w') this.input.up = true;
        if (key === 'arrowdown' || key === 's') this.input.down = true;
        if (key === 'arrowleft' || key === 'a') this.input.left = true;
        if (key === 'arrowright' || key === 'd') this.input.right = true;

        if (key === 'e') {
          this._handleInteract();
        } else if (key === 'j') {
          FC.sound.playClick();
          this.toggleJournal();
        }
      });

      window.addEventListener('keyup', (e) => {
        const key = e.key.toLowerCase();
        if (key === 'arrowup' || key === 'w') this.input.up = false;
        if (key === 'arrowdown' || key === 's') this.input.down = false;
        if (key === 'arrowleft' || key === 'a') this.input.left = false;
        if (key === 'arrowright' || key === 'd') this.input.right = false;
      });

      window.addEventListener('blur', () => {
        this._clearInputs();
      });
    }

    _clearInputs() {
      this.input.up = false;
      this.input.down = false;
      this.input.left = false;
      this.input.right = false;
    }

    toggleSound() {
      const next = !this.progress.soundEnabled;
      this.progress = FC.storage.setSoundPreference(next);
      FC.sound.setEnabled(next);
      this.ui.updateSoundButtons(next);
    }

    handleResetProgress() {
      if (confirm('Reset all unlocked levels and saved scores?')) {
        this.progress = FC.storage.resetProgress();
        this.ui.updateMenuProgress(this.progress);
        this.ui.renderLevelSelect(this.progress);
        this.ui.showToast('Progress reset.', 'info');
      }
    }

    startLevel(levelId) {
      const cfg = FC.LEVELS.find((l) => l.id === levelId) || FC.LEVELS[0];
      this.currentLevel = FC.parseLevelMap(cfg);
      this.player = new FC.Player(this.currentLevel.spawn.col, this.currentLevel.spawn.row);
      this.hazards = FC.hazards.createHazardsForLevel(this.currentLevel);
      this.collectedClues = new Set();
      this.elapsedSeconds = 0;
      this.score = 0;
      this.wrongAttempts = 0;
      this.nearbyInteractable = null;
      this.particles = [];
      this.confirmAnimTimer = 0;
      this.pendingCompleteData = null;

      this.tutState = {
        hasMoved: false,
        hasOpenedJournal: false,
      };

      this._clearInputs();
      this.ui.hideAllModals();
      this.ui.showScreen('game');
      this.mode = 'playing';

      this._updateTutorial();
      this._syncHUD();
      this.ui.showToast(`Level ${cfg.id}: ${cfg.name}`, 'info', 2500);
    }

    restartCurrentLevel() {
      if (!this.currentLevel) return;
      this.startLevel(this.currentLevel.id);
    }

    returnToMenu() {
      this._clearInputs();
      this.mode = 'menu';
      this.ui.hideAllModals();
      this.progress = FC.storage.loadProgress();
      this.ui.updateMenuProgress(this.progress);
      this.ui.showScreen('menu');
    }

    togglePause() {
      if (this.mode === 'playing') {
        this._clearInputs();
        this.mode = 'paused';
        this.ui.showModal('pause');
      } else if (this.mode === 'paused') {
        this.ui.hideAllModals();
        this.mode = 'playing';
      }
    }

    toggleJournal() {
      if (this.ui.isModalOpen('journal')) {
        this.closeModals();
        return;
      }
      if (this.mode === 'playing') {
        this._clearInputs();
        this.mode = 'modal';
        this.tutState.hasOpenedJournal = true;
        this._updateTutorial();
        this.ui.openJournal(this.currentLevel, this.collectedClues);
      }
    }

    closeModals() {
      this.ui.hideAllModals();
      if (this.mode === 'modal' || this.mode === 'paused') {
        this.mode = 'playing';
      }
    }

    _handleInteract() {
      const TILE_SIZE = FC.TILE_SIZE;
      if (!this.nearbyInteractable) return;

      if (this.nearbyInteractable.type === 'clue') {
        const clue = this.nearbyInteractable.data;
        if (!this.collectedClues.has(clue.id)) {
          this.collectedClues.add(clue.id);
          this.score += 100;
          FC.sound.playClueCollect();

          const pos = this.currentLevel.cluePositions[clue.id];
          this._spawnBurst(
            (pos.col + 0.5) * TILE_SIZE,
            (pos.row + 0.5) * TILE_SIZE,
            THEMES[this.currentLevel.theme].clueGlow,
            20
          );

          this.ui.showToast(`Clue #${clue.id} Collected (+100 pts): "${clue.hint}"`, 'clue', 3800);
          this._updateTutorial();
          this._syncHUD();
        }
      } else if (this.nearbyInteractable.type === 'terminal') {
        const total = this.currentLevel.clues.length;
        if (this.collectedClues.size < total) {
          FC.sound.playLocked();
          this.ui.showToast(
            `Terminal locked: Collect all clues first (${this.collectedClues.size}/${total}).`,
            'warn',
            2800
          );
          return;
        }
        FC.sound.playTerminalOpen();
        this._clearInputs();
        this.mode = 'modal';
        this.ui.openTerminal(this.currentLevel, this.collectedClues);
      }
    }

    submitCoordinate(coord) {
      const TILE_SIZE = FC.TILE_SIZE;
      if (!this.currentLevel || this.mode !== 'modal') return;

      if (coord === this.currentLevel.answer) {
        FC.sound.playClick();
        this.ui.setTerminalFeedback(`Coordinates ${coord} locked! Confirming destination...`, false);

        const cluePoints = this.collectedClues.size * 100;
        const clearBonus = 500;
        const firstAttemptBonus = this.wrongAttempts === 0 ? 200 : 0;
        const noDamageBonus = !this.player.tookDamage ? 150 : 0;
        const total = cluePoints + clearBonus + firstAttemptBonus + noDamageBonus;

        this.score = total;
        this.progress = FC.storage.recordLevelCompletion(this.currentLevel.id, total);
        this.ui.updateMenuProgress(this.progress);
        this._syncHUD();

        this.pendingCompleteData = {
          level: this.currentLevel,
          breakdown: { cluePoints, clearBonus, firstAttemptBonus, noDamageBonus, total },
          isFinalLevel: this.currentLevel.id === 5,
        };

        this.ui.hideAllModals();
        this.ui.setTutorialBanner(null);
        this.mode = 'confirming';
        this.confirmAnimTimer = 1.65;

        const t = this.currentLevel.terminal;
        this._spawnBurst((t.col + 0.5) * TILE_SIZE, (t.row + 0.5) * TILE_SIZE, '#52ffb8', 36);

        if (this.currentLevel.id === 5) {
          FC.sound.playVictory();
        } else {
          FC.sound.playLevelComplete();
        }
      } else {
        this.wrongAttempts += 1;
        FC.sound.playError();
        const hintMsg = FC.clues.getIncorrectFeedback(
          coord,
          this.currentLevel.answer,
          this.currentLevel.clues
        );
        this.ui.setTerminalFeedback(hintMsg, true);
      }
    }

    goToNextLevel() {
      if (!this.currentLevel) return;
      if (this.currentLevel.id >= 5) {
        this.ui.showVictory(this.progress);
      } else {
        this.startLevel(this.currentLevel.id + 1);
      }
    }

    _updateTutorial() {
      if (!this.currentLevel || this.currentLevel.id !== 1) {
        this.ui.setTutorialBanner(null);
        return;
      }

      const cluesCount = this.collectedClues.size;
      const total = this.currentLevel.clues.length;
      const steps = this.currentLevel.tutorialSteps;

      if (cluesCount >= total) {
        this.ui.setTutorialBanner(steps[4].text);
      } else if (cluesCount >= 1 && !this.tutState.hasOpenedJournal) {
        this.ui.setTutorialBanner(steps[2].text);
      } else if (cluesCount >= 1 && this.tutState.hasOpenedJournal) {
        this.ui.setTutorialBanner(steps[3].text);
      } else if (this.tutState.hasMoved) {
        this.ui.setTutorialBanner(steps[1].text);
      } else {
        this.ui.setTutorialBanner(steps[0].text);
      }
    }

    _syncHUD() {
      if (!this.currentLevel || !this.player) return;
      this.ui.updateHUD({
        level: this.currentLevel,
        health: this.player.health,
        maxHealth: this.player.maxHealth,
        cluesFound: this.collectedClues.size,
        totalClues: this.currentLevel.clues.length,
        elapsedSeconds: this.elapsedSeconds,
        score: this.score,
      });
    }

    _spawnBurst(x, y, color, count = 16) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 40 + Math.random() * 110;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.55 + Math.random() * 0.45,
          maxLife: 1.0,
          color,
          size: 2.5 + Math.random() * 3,
        });
      }
    }

    _loop(now) {
      const dt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
      this.lastFrameTime = now;

      if (this.mode === 'menu') {
        this._renderMenuBackground(now / 1000, dt);
      } else if (this.currentLevel) {
        if (this.mode === 'playing') {
          this._updateGameplay(dt);
        } else if (this.mode === 'confirming') {
          this._updateConfirmation(dt);
        } else {
          this._updateParticles(dt);
        }
        this._renderGame(now / 1000);
      }

      requestAnimationFrame((t) => this._loop(t));
    }

    _updateGameplay(dt) {
      const TILE_SIZE = FC.TILE_SIZE;
      this.elapsedSeconds += dt;

      if (this.input.up || this.input.down || this.input.left || this.input.right) {
        if (!this.tutState.hasMoved) {
          this.tutState.hasMoved = true;
          this._updateTutorial();
        }
      }

      for (const h of this.hazards) {
        h.update(dt);
      }

      this.player.update(dt, this.input, this.currentLevel, this.hazards);

      if (this.player.isMoving && Math.random() < 0.25) {
        const c = this.player.getCenter();
        this.particles.push({
          x: c.x + (Math.random() - 0.5) * 10,
          y: c.y + 10,
          vx: (Math.random() - 0.5) * 18,
          vy: -10 - Math.random() * 15,
          life: 0.35,
          maxLife: 0.35,
          color: 'rgba(220, 210, 185, 0.45)',
          size: 2.2,
        });
      }

      const pc = this.player.getCenter();
      for (const cp of this.currentLevel.checkpoints) {
        if (!cp.activated) {
          const cx = (cp.col + 0.5) * TILE_SIZE;
          const cy = (cp.row + 0.5) * TILE_SIZE;
          if (Math.hypot(pc.x - cx, pc.y - cy) < 26) {
            cp.activated = true;
            this.player.setCheckpoint(cp.col, cp.row);
            FC.sound.playCheckpoint();
            this._spawnBurst(cx, cy, '#58f2c8', 18);
            this.ui.showToast('Safe Checkpoint Activated!', 'info', 2200);
          }
        }
      }

      const pBox = this.player.getBox();
      for (const h of this.hazards) {
        if (h.intersectsPlayer(pBox)) {
          const hit = this.player.takeDamage();
          if (hit) {
            FC.sound.playDamage();
            this._spawnBurst(pc.x, pc.y, '#ff595e', 22);
            this._syncHUD();

            if (this.player.health <= 0) {
              this._clearInputs();
              this.mode = 'ended';
              FC.sound.playGameOver();
              this.ui.showModal('gameover');
              return;
            } else {
              this.ui.showToast('Hit by hazard! Returned to safe checkpoint.', 'warn', 2400);
            }
          }
          break;
        }
      }

      this.nearbyInteractable = null;
      let bestDist = 52;

      for (const clue of this.currentLevel.clues) {
        if (this.collectedClues.has(clue.id)) continue;
        const pos = this.currentLevel.cluePositions[clue.id];
        const cx = (pos.col + 0.5) * TILE_SIZE;
        const cy = (pos.row + 0.5) * TILE_SIZE;
        const d = Math.hypot(pc.x - cx, pc.y - cy);
        if (d < bestDist) {
          bestDist = d;
          this.nearbyInteractable = { type: 'clue', data: clue, x: cx, y: cy };
        }
      }

      const tPos = this.currentLevel.terminal;
      const tx = (tPos.col + 0.5) * TILE_SIZE;
      const ty = (tPos.row + 0.5) * TILE_SIZE;
      if (Math.hypot(pc.x - tx, pc.y - ty) < 54) {
        this.nearbyInteractable = { type: 'terminal', data: tPos, x: tx, y: ty };
      }

      this._updateParticles(dt);
      this._updateAmbientMotes(this.ambientMotes, dt);
      this._syncHUD();
    }

    _updateConfirmation(dt) {
      this.confirmAnimTimer -= dt;
      this._updateParticles(dt);
      this._updateAmbientMotes(this.ambientMotes, dt);
      if (this.confirmAnimTimer <= 0 && this.pendingCompleteData) {
        this.mode = 'ended';
        const data = this.pendingCompleteData;
        this.pendingCompleteData = null;
        this.ui.showLevelComplete(data);
      }
    }

    _updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
    }

    _updateAmbientMotes(motes, dt) {
      for (const m of motes) {
        m.x += m.vx * dt + Math.sin(m.phase) * 8 * dt;
        m.y += m.vy * dt;
        m.phase += dt * 1.8;
        if (m.y < -10) m.y = 610;
        if (m.x < -10) m.x = 970;
        if (m.x > 970) m.x = -10;
      }
    }

    _renderMenuBackground(time, dt) {
      this._updateAmbientMotes(this.menuMotes, dt);
      const ctx = this.menuCtx;
      const w = this.menuCanvas.width;
      const h = this.menuCanvas.height;

      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 60, w * 0.5, h * 0.5, w * 0.72);
      grad.addColorStop(0, '#1c2a3a');
      grad.addColorStop(0.55, '#101824');
      grad.addColorStop(1, '#080c12');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.strokeStyle = 'rgba(212, 175, 95, 0.08)';
      ctx.lineWidth = 1;
      const offset = (time * 12) % 60;
      for (let x = offset; x < w; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = offset; y < h; y += 60) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      ctx.translate(w * 0.5, h * 0.5);
      ctx.rotate(time * 0.04);
      ctx.strokeStyle = 'rgba(232, 194, 108, 0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 210, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 170, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate((Math.PI / 4) * i);
        ctx.beginPath();
        ctx.moveTo(0, -170);
        ctx.lineTo(12, -45);
        ctx.lineTo(0, 0);
        ctx.lineTo(-12, -45);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? 'rgba(232, 194, 108, 0.09)' : 'rgba(92, 225, 255, 0.06)';
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      for (const m of this.menuMotes) {
        const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(m.phase));
        ctx.fillStyle = `rgba(255, 214, 112, ${alpha})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _renderGame(time) {
      const TILE_SIZE = FC.TILE_SIZE;
      const ctx = this.ctx;
      const lvl = this.currentLevel;
      const theme = THEMES[lvl.theme];

      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      for (let r = 0; r < lvl.rows; r++) {
        for (let c = 0; c < lvl.cols; c++) {
          const ch = lvl.grid[r][c];
          const x = c * TILE_SIZE;
          const y = r * TILE_SIZE;
          this._drawTile(ctx, ch, c, r, x, y, theme, lvl.theme, time);
        }
      }

      for (const h of this.hazards) {
        if (h.kind === 'patrol') {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 110, 110, 0.22)';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 6]);
          ctx.beginPath();
          h.waypoints.forEach((wp, idx) => {
            if (idx === 0) ctx.moveTo(wp.x, wp.y);
            else ctx.lineTo(wp.x, wp.y);
          });
          if (h.loop && h.waypoints.length > 2) ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }
      }

      for (const h of this.hazards) {
        if (h.kind !== 'patrol') {
          this._drawTimedTrap(ctx, h, lvl.theme, time);
        }
      }

      for (const cp of lvl.checkpoints) {
        this._drawCheckpoint(ctx, cp, time);
      }

      for (const clue of lvl.clues) {
        if (!this.collectedClues.has(clue.id)) {
          const pos = lvl.cluePositions[clue.id];
          this._drawClue(ctx, pos.col, pos.row, clue.id, theme, time);
        }
      }

      this._drawTerminal(ctx, lvl.terminal.col, lvl.terminal.row, time);
      this._drawPlayer(ctx, time);

      for (const h of this.hazards) {
        if (h.kind === 'patrol') {
          this._drawPatrolHazard(ctx, h, time);
        }
      }

      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.fillStyle = theme.ambientColor;
      for (const m of this.ambientMotes) {
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const vig = ctx.createRadialGradient(480, 300, 220, 480, 300, 580);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, theme.vignette);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, 960, 600);

      if (this.player.damageFlashTimer > 0) {
        ctx.fillStyle = `rgba(255, 45, 55, ${this.player.damageFlashTimer * 0.65})`;
        ctx.fillRect(0, 0, 960, 600);
      }

      if (this.mode === 'playing' && this.nearbyInteractable) {
        this._drawInteractPrompt(ctx, this.nearbyInteractable);
      }

      this._drawCompassBadge(ctx);

      if (this.mode === 'confirming') {
        this._drawConfirmAnimation(ctx);
      }
    }

    _drawTile(ctx, ch, col, row, x, y, theme, themeName, time) {
      const TILE_SIZE = FC.TILE_SIZE;
      const checker = (col + row) % 2 === 0;
      ctx.fillStyle = checker ? theme.floorA : theme.floorB;
      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

      const hash = (col * 37 + row * 73) % 11;
      if (ch === '.' || ch === 'P' || ch === 'C' || (ch >= '1' && ch <= '9')) {
        if (hash === 0 || hash === 4) {
          ctx.fillStyle = 'rgba(255,255,255,0.04)';
          ctx.fillRect(x + 10, y + 12, 4, 4);
          ctx.fillRect(x + 25, y + 26, 3, 3);
        }
        if (themeName === 'grassland' && hash === 2) {
          ctx.fillStyle = '#539959';
          ctx.fillRect(x + 14, y + 22, 2, 5);
          ctx.fillRect(x + 17, y + 20, 2, 7);
        }
      }

      if (ch === '=') {
        ctx.fillStyle = theme.pathBorder;
        ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.fillStyle = theme.path;
        ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
        ctx.fillStyle = 'rgba(255,255,255,0.07)';
        ctx.fillRect(x + 6, y + 6, 12, 8);
        ctx.fillRect(x + 21, y + 22, 12, 9);
      } else if (ch === '#') {
        ctx.fillStyle = theme.wallFront;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = theme.wallTop;
        ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 10);

        if (themeName === 'forest' && (col + row) % 3 === 0) {
          ctx.fillStyle = '#1b3622';
          ctx.beginPath();
          ctx.arc(x + 20, y + 18, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = theme.wallAccent;
          ctx.beginPath();
          ctx.arc(x + 18, y + 15, 11, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, 3);
          if (hash < 3) {
            ctx.fillStyle = theme.wallAccent;
            ctx.globalAlpha = 0.25;
            ctx.fillRect(x + 12, y + 12, 16, 4);
            ctx.globalAlpha = 1;
          }
        }
      } else if (ch === '~') {
        ctx.fillStyle = theme.waterA;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        const waveOffset = Math.sin(time * 2.5 + col * 0.9 + row * 0.5) * 3;
        ctx.fillStyle = theme.waterB;
        ctx.fillRect(x + 5, y + 10 + waveOffset * 0.5, 16, 3);
        ctx.fillRect(x + 18, y + 25 - waveOffset * 0.5, 15, 3);
      }
    }

    _drawCheckpoint(ctx, cp, time) {
      const TILE_SIZE = FC.TILE_SIZE;
      const cx = (cp.col + 0.5) * TILE_SIZE;
      const cy = (cp.row + 0.5) * TILE_SIZE;
      ctx.save();
      ctx.fillStyle = '#2d3545';
      ctx.beginPath();
      ctx.arc(cx, cy, 15, 0, Math.PI * 2);
      ctx.fill();

      const pulse = 0.65 + 0.35 * Math.sin(time * 4);
      ctx.strokeStyle = cp.activated ? `rgba(82, 255, 184, ${pulse})` : 'rgba(130, 175, 220, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = cp.activated ? '#52ffb8' : '#7ea8d6';
      ctx.beginPath();
      ctx.arc(cx, cy, cp.activated ? 5.5 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawClue(ctx, col, row, clueId, theme, time) {
      const TILE_SIZE = FC.TILE_SIZE;
      const cx = (col + 0.5) * TILE_SIZE;
      const bob = Math.sin(time * 3.5 + clueId) * 3.5;
      const cy = (row + 0.5) * TILE_SIZE + bob;

      ctx.save();
      const auraR = 17 + Math.sin(time * 4 + clueId) * 3;
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, auraR);
      grad.addColorStop(0, theme.clueGlow);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(cx, cy);
      ctx.fillStyle = '#fff5cc';
      ctx.strokeStyle = '#d48a1c';
      ctx.lineWidth = 2;
      drawRoundRect(ctx, -9, -11, 18, 22, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#8b4c00';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(clueId), 0, 1);
      ctx.restore();
    }

    _drawTerminal(ctx, col, row, time) {
      const TILE_SIZE = FC.TILE_SIZE;
      const cx = (col + 0.5) * TILE_SIZE;
      const cy = (row + 0.5) * TILE_SIZE;
      const allFound = this.collectedClues.size >= this.currentLevel.clues.length;

      ctx.save();
      ctx.fillStyle = '#252b38';
      ctx.strokeStyle = allFound ? '#52ffb8' : '#d49a3a';
      ctx.lineWidth = 2;
      drawRoundRect(ctx, cx - 15, cy - 15, 30, 30, 6);
      ctx.fill();
      ctx.stroke();

      const pulse = 0.6 + 0.4 * Math.sin(time * 4.5);
      const glowColor = allFound ? `rgba(82, 255, 184, ${0.45 * pulse})` : 'rgba(235, 175, 70, 0.25)';
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 28);
      grad.addColorStop(0, glowColor);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = allFound ? '#52ffb8' : '#f2b84b';
      for (let gx = -7; gx <= 4; gx += 5) {
        for (let gy = -6; gy <= 3; gy += 5) {
          ctx.fillRect(cx + gx, cy + gy, 3, 3);
        }
      }
      ctx.restore();
    }

    _drawTimedTrap(ctx, h, themeName, time) {
      const TILE_SIZE = FC.TILE_SIZE;
      const x = h.x;
      const y = h.y;
      ctx.save();

      if (h.kind === 'timed_gate') {
        if (h.state === 'safe') {
          ctx.fillStyle = 'rgba(20, 20, 20, 0.35)';
          ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          ctx.strokeStyle = 'rgba(255, 220, 140, 0.35)';
          ctx.strokeRect(x + 6, y + 6, TILE_SIZE - 12, TILE_SIZE - 12);
        } else if (h.state === 'warning') {
          const blink = 0.4 + 0.5 * Math.sin(time * 18);
          ctx.fillStyle = `rgba(255, 176, 46, ${blink})`;
          ctx.fillRect(x + 3, y + 3, TILE_SIZE - 6, TILE_SIZE - 6);
        } else {
          ctx.fillStyle = themeName === 'fortress' ? '#63284d' : '#9c6e38';
          ctx.fillRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
          ctx.strokeStyle = themeName === 'fortress' ? '#ff70c8' : '#ffd285';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 3, y + 3, TILE_SIZE - 6, TILE_SIZE - 6);
          ctx.beginPath();
          ctx.moveTo(x + 10, y + 10);
          ctx.lineTo(x + 30, y + 30);
          ctx.moveTo(x + 30, y + 10);
          ctx.lineTo(x + 10, y + 30);
          ctx.stroke();
        }
      } else if (h.kind === 'timed_spike') {
        ctx.fillStyle = 'rgba(15, 15, 22, 0.45)';
        ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);

        if (h.state === 'warning') {
          const pulse = 0.45 + 0.5 * Math.sin(time * 18);
          ctx.strokeStyle = `rgba(255, 190, 50, ${pulse})`;
          ctx.lineWidth = 2.5;
          ctx.strokeRect(x + 5, y + 5, TILE_SIZE - 10, TILE_SIZE - 10);
        } else if (h.state === 'active') {
          ctx.fillStyle = 'rgba(255, 65, 85, 0.3)';
          ctx.fillRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          ctx.fillStyle = '#ff6b7a';
          const pts = [
            [11, 12],
            [29, 12],
            [11, 28],
            [29, 28],
            [20, 20],
          ];
          for (const [px, py] of pts) {
            ctx.beginPath();
            ctx.moveTo(x + px, y + py - 6);
            ctx.lineTo(x + px + 4, y + py + 4);
            ctx.lineTo(x + px - 4, y + py + 4);
            ctx.closePath();
            ctx.fill();
          }
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.16)';
          ctx.beginPath();
          ctx.arc(x + 12, y + 12, 2, 0, Math.PI * 2);
          ctx.arc(x + 28, y + 12, 2, 0, Math.PI * 2);
          ctx.arc(x + 12, y + 28, 2, 0, Math.PI * 2);
          ctx.arc(x + 28, y + 28, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    _drawPatrolHazard(ctx, h, time) {
      ctx.save();
      ctx.translate(h.x, h.y);

      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, h.radius + 8);
      grad.addColorStop(0, 'rgba(255, 72, 92, 0.55)');
      grad.addColorStop(1, 'rgba(255, 72, 92, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, h.radius + 8, 0, Math.PI * 2);
      ctx.fill();

      if (h.variant === 'wisp') {
        const pulse = 1 + 0.12 * Math.sin(time * 8);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = '#ff4d6d';
        ctx.beginPath();
        ctx.arc(0, 0, h.radius - 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe5ec';
        ctx.beginPath();
        ctx.arc(-2, -2, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (h.variant === 'sentinel') {
        ctx.rotate(h.angle);
        ctx.fillStyle = '#d93848';
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, -h.radius - 2);
          ctx.lineTo(5, -4);
          ctx.lineTo(-5, -4);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = '#2d3240';
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff8fa3';
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (h.variant === 'scarab') {
        ctx.rotate(h.angle * 1.2);
        ctx.fillStyle = '#e85d04';
        ctx.beginPath();
        ctx.arc(0, 0, h.radius - 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffba08';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, h.radius - 4, 0, Math.PI * 1.4);
        ctx.stroke();
      } else {
        ctx.rotate(h.angle * 0.9);
        ctx.fillStyle = '#9d0208';
        ctx.strokeStyle = '#ff9e00';
        ctx.lineWidth = 2;
        drawRoundRect(ctx, -10, -10, 20, 20, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    _drawPlayer(ctx, time) {
      const p = this.player;
      if (p.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) return;

      const cx = p.x + p.w / 2;
      const cy = p.y + p.h / 2;
      const bob = p.isMoving ? Math.sin(p.walkTime) * 2.2 : Math.sin(time * 2.5) * 0.8;

      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(cx, p.y + p.h + 1, 10, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(cx, cy + bob);

      ctx.fillStyle = '#2d6cdf';
      ctx.strokeStyle = '#0e244d';
      ctx.lineWidth = 2;
      drawRoundRect(ctx, -10, -4, 20, 16, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f4c542';
      ctx.fillRect(-7, 2, 14, 3);

      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.arc(0, -7, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffe5c8';
      if (p.facing !== 'up') {
        const fx = p.facing === 'left' ? -3 : p.facing === 'right' ? 3 : 0;
        ctx.beginPath();
        ctx.arc(fx, -6, 5.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1d2433';
        ctx.fillRect(fx - 2.5, -7, 1.8, 2.2);
        ctx.fillRect(fx + 1.2, -7, 1.8, 2.2);
      }

      const lx = p.facing === 'left' ? -10 : 10;
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.arc(lx, 3, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    _drawInteractPrompt(ctx, item) {
      const label =
        item.type === 'clue'
          ? '[E] Inspect Clue'
          : this.collectedClues.size >= this.currentLevel.clues.length
            ? '[E] Open Coordinate Terminal'
            : `[E] Terminal (${this.collectedClues.size}/${this.currentLevel.clues.length} Clues)`;

      ctx.save();
      ctx.font = '600 12px system-ui, sans-serif';
      const textW = ctx.measureText(label).width;
      const boxW = textW + 20;
      const bx = Math.max(10, Math.min(960 - boxW - 10, item.x - boxW / 2));
      const by = Math.max(8, item.y - 44);

      ctx.fillStyle = 'rgba(13, 18, 28, 0.9)';
      ctx.strokeStyle = item.type === 'clue' ? '#ffd166' : '#52ffb8';
      ctx.lineWidth = 1.5;
      drawRoundRect(ctx, bx, by, boxW, 24, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx + boxW / 2, by + 12);
      ctx.restore();
    }

    _drawCompassBadge(ctx) {
      ctx.save();
      const cx = 924;
      const cy = 36;
      ctx.fillStyle = 'rgba(12, 16, 26, 0.72)';
      ctx.strokeStyle = 'rgba(232, 194, 108, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f2c96d';
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('N', cx, cy - 13);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('S', cx, cy + 13);
      ctx.fillText('W', cx - 13, cy);
      ctx.fillText('E', cx + 13, cy);

      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 7);
      ctx.lineTo(cx + 3, cy);
      ctx.lineTo(cx - 3, cy);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(cx, cy + 7);
      ctx.lineTo(cx + 3, cy);
      ctx.lineTo(cx - 3, cy);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _drawConfirmAnimation(ctx) {
      const TILE_SIZE = FC.TILE_SIZE;
      const t = this.currentLevel.terminal;
      const cx = (t.col + 0.5) * TILE_SIZE;
      const cy = (t.row + 0.5) * TILE_SIZE;
      const prog = 1 - Math.max(0, this.confirmAnimTimer / 1.65);

      ctx.save();
      for (let i = 0; i < 3; i++) {
        const rProg = (prog + i * 0.22) % 1;
        ctx.strokeStyle = `rgba(82, 255, 184, ${1 - rProg})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, 16 + rProg * 140, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(10, 15, 25, 0.85)';
      ctx.strokeStyle = '#52ffb8';
      ctx.lineWidth = 2;
      drawRoundRect(ctx, 270, 250, 420, 96, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#52ffb8';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DESTINATION CONFIRMED', 480, 284);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px system-ui, sans-serif';
      ctx.fillText(`COORDINATE LOCKED: ${this.currentLevel.answer}`, 480, 322);
      ctx.restore();
    }
  }

  FC.Game = Game;
})((window.FC = window.FC || {}));
