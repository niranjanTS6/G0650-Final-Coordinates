/**
 * ui.js — Menus, HUD, Clue Journal, 8×6 Coordinate Terminal, and Overlays.
 */
(function (FC) {
  class UIManager {
    constructor(callbacks) {
      this.cb = callbacks;
      this.selectedGrid = { colIndex: 0, rowIndex: 0 };
      this.toastTimer = null;

      this._cacheElements();
      this._bindEvents();
      this._buildCoordinateGrid();
    }

    _cacheElements() {
      this.screens = {
        menu: document.getElementById('screen-menu'),
        levelSelect: document.getElementById('screen-level-select'),
        howToPlay: document.getElementById('screen-how-to-play'),
        credits: document.getElementById('screen-credits'),
        game: document.getElementById('screen-game'),
      };

      this.modals = {
        journal: document.getElementById('modal-journal'),
        terminal: document.getElementById('modal-terminal'),
        pause: document.getElementById('modal-pause'),
        gameover: document.getElementById('modal-gameover'),
        complete: document.getElementById('modal-complete'),
        victory: document.getElementById('modal-victory'),
      };

      this.btnPlay = document.getElementById('btn-play');
      this.btnLevelSelect = document.getElementById('btn-level-select');
      this.btnHowTo = document.getElementById('btn-how-to');
      this.btnSoundMenu = document.getElementById('btn-sound-menu');
      this.btnCredits = document.getElementById('btn-credits');
      this.btnResetProgress = document.getElementById('btn-reset-progress');
      this.menuProgressNote = document.getElementById('menu-progress-note');

      this.btnBackFromLevels = document.getElementById('btn-back-levels');
      this.btnBackFromHowTo = document.getElementById('btn-back-howto');
      this.btnBackFromCredits = document.getElementById('btn-back-credits');

      this.levelListEl = document.getElementById('level-select-grid');

      this.hudLevelNum = document.getElementById('hud-level-num');
      this.hudLevelName = document.getElementById('hud-level-name');
      this.hudHealth = document.getElementById('hud-health');
      this.hudClues = document.getElementById('hud-clues');
      this.hudTimer = document.getElementById('hud-timer');
      this.hudScore = document.getElementById('hud-score');
      this.btnHudJournal = document.getElementById('btn-hud-journal');
      this.btnHudSound = document.getElementById('btn-hud-sound');
      this.btnHudPause = document.getElementById('btn-hud-pause');

      this.tutorialBanner = document.getElementById('tutorial-banner');
      this.tutorialText = document.getElementById('tutorial-text');
      this.toastEl = document.getElementById('game-toast');

      this.journalStatusEl = document.getElementById('journal-status');
      this.journalCluesEl = document.getElementById('journal-clues-list');
      this.btnCloseJournal = document.getElementById('btn-close-journal');

      this.coordGridEl = document.getElementById('coord-grid-cells');
      this.terminalSelectedDisplay = document.getElementById('terminal-selected-coord');
      this.terminalFeedbackEl = document.getElementById('terminal-feedback');
      this.terminalCluesRefEl = document.getElementById('terminal-clues-ref');
      this.btnConfirmCoord = document.getElementById('btn-confirm-coord');
      this.btnCloseTerminal = document.getElementById('btn-close-terminal');

      this.btnResume = document.getElementById('btn-resume');
      this.btnRestartPause = document.getElementById('btn-restart-pause');
      this.btnSoundPause = document.getElementById('btn-sound-pause');
      this.btnMenuPause = document.getElementById('btn-menu-pause');

      this.btnRetryGameover = document.getElementById('btn-retry-gameover');
      this.btnMenuGameover = document.getElementById('btn-menu-gameover');

      this.completeTitle = document.getElementById('complete-title');
      this.completeCoordBadge = document.getElementById('complete-coord-badge');
      this.completeBreakdown = document.getElementById('complete-breakdown');
      this.btnNextLevel = document.getElementById('btn-next-level');
      this.btnReplayLevel = document.getElementById('btn-replay-level');
      this.btnMenuComplete = document.getElementById('btn-menu-complete');

      this.victoryLevelsList = document.getElementById('victory-levels-list');
      this.victoryTotalScore = document.getElementById('victory-total-score');
      this.btnVictoryLevels = document.getElementById('btn-victory-levels');
      this.btnVictoryMenu = document.getElementById('btn-victory-menu');
    }

    _bindEvents() {
      const sound = FC.sound;
      const clickWrap = (fn) => () => {
        sound.playClick();
        fn();
      };

      this.btnPlay.addEventListener('click', clickWrap(() => this.cb.onPlayGame()));
      this.btnLevelSelect.addEventListener('click', clickWrap(() => this.cb.onOpenLevelSelect()));
      this.btnHowTo.addEventListener('click', clickWrap(() => this.showScreen('howToPlay')));
      this.btnCredits.addEventListener('click', clickWrap(() => this.showScreen('credits')));
      this.btnSoundMenu.addEventListener('click', () => {
        this.cb.onToggleSound();
        sound.playClick();
      });
      this.btnResetProgress.addEventListener('click', clickWrap(() => this.cb.onResetProgress()));

      this.btnBackFromLevels.addEventListener('click', clickWrap(() => this.showScreen('menu')));
      this.btnBackFromHowTo.addEventListener('click', clickWrap(() => this.showScreen('menu')));
      this.btnBackFromCredits.addEventListener('click', clickWrap(() => this.showScreen('menu')));

      this.btnHudJournal.addEventListener('click', clickWrap(() => this.cb.onToggleJournal()));
      this.btnHudSound.addEventListener('click', () => {
        this.cb.onToggleSound();
        sound.playClick();
      });
      this.btnHudPause.addEventListener('click', clickWrap(() => this.cb.onTogglePause()));

      this.btnCloseJournal.addEventListener('click', clickWrap(() => this.cb.onCloseModals()));
      this.btnCloseTerminal.addEventListener('click', clickWrap(() => this.cb.onCloseModals()));
      this.btnConfirmCoord.addEventListener('click', () => this.cb.onSubmitCoordinate(this.getSelectedCoord()));

      this.btnResume.addEventListener('click', clickWrap(() => this.cb.onTogglePause()));
      this.btnRestartPause.addEventListener('click', clickWrap(() => this.cb.onRestartLevel()));
      this.btnSoundPause.addEventListener('click', () => {
        this.cb.onToggleSound();
        sound.playClick();
      });
      this.btnMenuPause.addEventListener('click', clickWrap(() => this.cb.onReturnToMenu()));

      this.btnRetryGameover.addEventListener('click', clickWrap(() => this.cb.onRestartLevel()));
      this.btnMenuGameover.addEventListener('click', clickWrap(() => this.cb.onReturnToMenu()));

      this.btnNextLevel.addEventListener('click', clickWrap(() => this.cb.onNextLevel()));
      this.btnReplayLevel.addEventListener('click', clickWrap(() => this.cb.onRestartLevel()));
      this.btnMenuComplete.addEventListener('click', clickWrap(() => this.cb.onReturnToMenu()));

      this.btnVictoryLevels.addEventListener('click', clickWrap(() => this.cb.onOpenLevelSelect()));
      this.btnVictoryMenu.addEventListener('click', clickWrap(() => this.cb.onReturnToMenu()));
    }

    _buildCoordinateGrid() {
      const { GRID_COLS, GRID_ROWS, formatCoord } = FC.clues;
      const sound = FC.sound;
      this.coordGridEl.innerHTML = '';
      this.coordCells = [];

      const corner = document.createElement('div');
      corner.className = 'coord-header corner';
      corner.textContent = 'N/W';
      this.coordGridEl.appendChild(corner);

      for (const col of GRID_COLS) {
        const h = document.createElement('div');
        h.className = 'coord-header col-header';
        h.textContent = col;
        this.coordGridEl.appendChild(h);
      }

      for (let r = 0; r < GRID_ROWS.length; r++) {
        const rowHeader = document.createElement('div');
        rowHeader.className = 'coord-header row-header';
        rowHeader.textContent = String(GRID_ROWS[r]);
        this.coordGridEl.appendChild(rowHeader);

        for (let c = 0; c < GRID_COLS.length; c++) {
          const coord = formatCoord(c, r);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'coord-cell';
          btn.dataset.col = String(c);
          btn.dataset.row = String(r);
          btn.textContent = coord;
          btn.addEventListener('click', () => {
            sound.playClick();
            this.selectGridCell(c, r);
          });
          this.coordGridEl.appendChild(btn);
          this.coordCells.push(btn);
        }
      }
    }

    selectGridCell(colIndex, rowIndex) {
      const { GRID_COLS, GRID_ROWS } = FC.clues;
      this.selectedGrid.colIndex = (colIndex + GRID_COLS.length) % GRID_COLS.length;
      this.selectedGrid.rowIndex = (rowIndex + GRID_ROWS.length) % GRID_ROWS.length;
      const activeCoord = this.getSelectedCoord();
      this.terminalSelectedDisplay.textContent = activeCoord;

      for (const btn of this.coordCells) {
        const isSelected =
          Number(btn.dataset.col) === this.selectedGrid.colIndex &&
          Number(btn.dataset.row) === this.selectedGrid.rowIndex;
        btn.classList.toggle('selected', isSelected);
      }
    }

    moveGridSelection(dx, dy) {
      this.selectGridCell(this.selectedGrid.colIndex + dx, this.selectedGrid.rowIndex + dy);
    }

    getSelectedCoord() {
      return FC.clues.formatCoord(this.selectedGrid.colIndex, this.selectedGrid.rowIndex);
    }

    showScreen(name) {
      Object.entries(this.screens).forEach(([key, el]) => {
        el.classList.toggle('active', key === name);
      });
      if (name !== 'game') {
        this.hideAllModals();
      }
    }

    hideAllModals() {
      Object.values(this.modals).forEach((el) => el.classList.remove('active'));
    }

    showModal(name) {
      this.hideAllModals();
      if (this.modals[name]) {
        this.modals[name].classList.add('active');
      }
    }

    isModalOpen(name) {
      return name
        ? this.modals[name]?.classList.contains('active')
        : Object.values(this.modals).some((el) => el.classList.contains('active'));
    }

    updateSoundButtons(enabled) {
      const label = enabled ? 'Sound: ON' : 'Sound: OFF';
      this.btnSoundMenu.textContent = label;
      this.btnSoundPause.textContent = label;
      this.btnHudSound.textContent = enabled ? '🔊' : '🔇';
      this.btnHudSound.title = label;
    }

    updateMenuProgress(progress) {
      const done = progress.completedLevels.length;
      if (done === 0) {
        this.btnPlay.textContent = 'Play Game';
        this.menuProgressNote.textContent = 'Begin your expedition at Level 1.';
      } else if (done < 5) {
        this.btnPlay.textContent = `Continue (Level ${progress.unlockedLevel})`;
        this.menuProgressNote.textContent = `Progress: ${done}/5 levels cleared • Total Score: ${progress.totalScore}`;
      } else {
        this.btnPlay.textContent = 'Replay Expedition';
        this.menuProgressNote.textContent = `All 5/5 levels cleared! Best Score: ${progress.totalScore}`;
      }
    }

    renderLevelSelect(progress) {
      const LEVELS = FC.LEVELS;
      const sound = FC.sound;
      this.levelListEl.innerHTML = '';
      for (const lvl of LEVELS) {
        const unlocked = lvl.id <= progress.unlockedLevel;
        const completed = progress.completedLevels.includes(lvl.id);
        const bestScore = progress.levelScores[lvl.id] || 0;

        const card = document.createElement('div');
        card.className = `level-card theme-${lvl.theme} ${unlocked ? 'unlocked' : 'locked'} ${completed ? 'completed' : ''}`;

        card.innerHTML = `
          <div class="level-card-top">
            <span class="level-badge">Level ${lvl.id}</span>
            <span class="level-status">${completed ? '✓ Cleared' : unlocked ? 'Unlocked' : '🔒 Locked'}</span>
          </div>
          <h3>${lvl.name}</h3>
          <div class="level-env">${lvl.subtitle} • <span>${lvl.difficulty}</span></div>
          <p class="level-desc">${lvl.description}</p>
          <div class="level-card-footer">
            <span class="level-best">${bestScore > 0 ? `Best: ${bestScore} pts` : `${lvl.clues.length} Clues`}</span>
            <button type="button" class="btn ${unlocked ? 'btn-primary' : 'btn-disabled'}" ${unlocked ? '' : 'disabled'}>
              ${unlocked ? (completed ? 'Replay' : 'Play') : 'Locked'}
            </button>
          </div>
        `;

        if (unlocked) {
          card.querySelector('button').addEventListener('click', () => {
            sound.playClick();
            this.cb.onStartLevel(lvl.id);
          });
        }

        this.levelListEl.appendChild(card);
      }
    }

    updateHUD({ level, health, maxHealth, cluesFound, totalClues, elapsedSeconds, score }) {
      this.hudLevelNum.textContent = `LVL ${level.id}`;
      this.hudLevelName.textContent = level.name;

      let hearts = '';
      for (let i = 0; i < maxHealth; i++) {
        hearts += `<span class="heart ${i < health ? 'full' : 'empty'}">♥</span>`;
      }
      this.hudHealth.innerHTML = hearts;

      this.hudClues.textContent = `${cluesFound}/${totalClues}`;
      this.hudClues.classList.toggle('all-found', cluesFound >= totalClues);

      const mins = Math.floor(elapsedSeconds / 60);
      const secs = Math.floor(elapsedSeconds % 60);
      this.hudTimer.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      this.hudScore.textContent = String(score);
    }

    setTutorialBanner(text) {
      if (!text) {
        this.tutorialBanner.classList.remove('visible');
        return;
      }
      this.tutorialText.textContent = text;
      this.tutorialBanner.classList.add('visible');
    }

    showToast(message, type = 'info', durationMs = 2800) {
      if (this.toastTimer) clearTimeout(this.toastTimer);
      this.toastEl.textContent = message;
      this.toastEl.className = `game-toast visible toast-${type}`;
      this.toastTimer = setTimeout(() => {
        this.toastEl.classList.remove('visible');
      }, durationMs);
    }

    openJournal(level, collectedIds) {
      const total = level.clues.length;
      const count = collectedIds.size;
      const allFound = count >= total;

      this.journalStatusEl.className = `journal-status ${allFound ? 'ready' : 'pending'}`;
      this.journalStatusEl.textContent = allFound
        ? `All ${total}/${total} clues discovered! Head to the Coordinate Terminal and enter the destination.`
        : `Discovered ${count} of ${total} clues. Keep exploring to uncover the remaining hints.`;

      this.journalCluesEl.innerHTML = '';
      for (const clue of level.clues) {
        const found = collectedIds.has(clue.id);
        const item = document.createElement('div');
        item.className = `journal-clue-card ${found ? 'found' : 'missing'}`;
        if (found) {
          item.innerHTML = `
            <div class="clue-card-head">
              <span class="clue-num">Clue #${clue.id}</span>
              <h4>${clue.title}</h4>
            </div>
            <p class="clue-desc">${clue.description}</p>
            <div class="clue-hint"><strong>Coordinate Hint:</strong> ${clue.hint}</div>
          `;
        } else {
          item.innerHTML = `
            <div class="clue-card-head">
              <span class="clue-num">Clue #${clue.id}</span>
              <h4>Undiscovered Relic</h4>
            </div>
            <p class="clue-desc muted">Explore the area to locate this glowing clue and press E to collect it.</p>
          `;
        }
        this.journalCluesEl.appendChild(item);
      }

      this.showModal('journal');
    }

    openTerminal(level, collectedIds) {
      this.terminalFeedbackEl.textContent = 'Select a grid cell (click or Arrow/WASD) and press Space or Confirm.';
      this.terminalFeedbackEl.className = 'terminal-feedback';

      this.terminalCluesRefEl.innerHTML = '';
      for (const clue of level.clues) {
        const found = collectedIds.has(clue.id);
        const li = document.createElement('li');
        li.className = found ? 'ref-found' : 'ref-missing';
        li.innerHTML = found
          ? `<span class="ref-tag">#${clue.id}</span> ${clue.hint}`
          : `<span class="ref-tag">#${clue.id}</span> <em>Not collected yet</em>`;
        this.terminalCluesRefEl.appendChild(li);
      }

      this.selectGridCell(this.selectedGrid.colIndex, this.selectedGrid.rowIndex);
      this.showModal('terminal');
    }

    setTerminalFeedback(message, isError = true) {
      this.terminalFeedbackEl.textContent = message;
      this.terminalFeedbackEl.className = `terminal-feedback ${isError ? 'error' : 'success'}`;
    }

    showLevelComplete({ level, breakdown, isFinalLevel }) {
      this.completeTitle.textContent = `Level ${level.id} Complete — ${level.name}`;
      this.completeCoordBadge.textContent = `Confirmed Coordinates: ${level.answer}`;
      this.completeBreakdown.innerHTML = `
        <div class="score-row"><span>Clues Collected (${level.clues.length} × 100)</span><span>+${breakdown.cluePoints}</span></div>
        <div class="score-row"><span>Level Completion</span><span>+${breakdown.clearBonus}</span></div>
        <div class="score-row ${breakdown.firstAttemptBonus > 0 ? 'bonus-earned' : 'bonus-missed'}">
          <span>First-Attempt Coordinate Bonus</span>
          <span>${breakdown.firstAttemptBonus > 0 ? `+${breakdown.firstAttemptBonus}` : '+0'}</span>
        </div>
        <div class="score-row ${breakdown.noDamageBonus > 0 ? 'bonus-earned' : 'bonus-missed'}">
          <span>No-Damage Bonus</span>
          <span>${breakdown.noDamageBonus > 0 ? `+${breakdown.noDamageBonus}` : '+0'}</span>
        </div>
        <div class="score-row total"><span>Level Total Score</span><span>${breakdown.total}</span></div>
      `;
      this.btnNextLevel.textContent = isFinalLevel ? 'View Final Victory' : `Next: Level ${level.id + 1}`;
      this.showModal('complete');
    }

    showVictory(progress) {
      const LEVELS = FC.LEVELS;
      this.victoryLevelsList.innerHTML = '';
      for (const lvl of LEVELS) {
        const score = progress.levelScores[lvl.id] || 0;
        const row = document.createElement('div');
        row.className = 'victory-level-row';
        row.innerHTML = `
          <span><strong>Level ${lvl.id}:</strong> ${lvl.name} <em>(${lvl.answer})</em></span>
          <span class="victory-lvl-score">${score} pts</span>
        `;
        this.victoryLevelsList.appendChild(row);
      }
      this.victoryTotalScore.textContent = String(progress.totalScore);
      this.showModal('victory');
    }
  }

  FC.UIManager = UIManager;
})((window.FC = window.FC || {}));
