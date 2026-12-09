/**
 * storage.js — Persistent game progress and settings via localStorage.
 */
(function (FC) {
  const STORAGE_KEY = 'g0650_final_coordinates_save_v1';

  const DEFAULT_STATE = {
    unlockedLevel: 1,
    completedLevels: [],
    levelScores: {},
    totalScore: 0,
    soundEnabled: true,
  };

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_STATE, completedLevels: [], levelScores: {} };
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: Math.max(1, Math.min(5, Number(parsed.unlockedLevel) || 1)),
        completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
        levelScores: parsed.levelScores && typeof parsed.levelScores === 'object' ? parsed.levelScores : {},
        totalScore: Number(parsed.totalScore) || 0,
        soundEnabled: parsed.soundEnabled !== undefined ? Boolean(parsed.soundEnabled) : true,
      };
    } catch (err) {
      console.warn('Could not load saved progress:', err);
      return { ...DEFAULT_STATE, completedLevels: [], levelScores: {} };
    }
  }

  function saveProgress(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Could not save progress:', err);
    }
  }

  function recordLevelCompletion(levelId, score) {
    const state = loadProgress();
    if (!state.completedLevels.includes(levelId)) {
      state.completedLevels.push(levelId);
      state.completedLevels.sort((a, b) => a - b);
    }

    const prevBest = state.levelScores[levelId] || 0;
    if (score > prevBest) {
      state.levelScores[levelId] = score;
    }

    state.totalScore = Object.values(state.levelScores).reduce((sum, val) => sum + val, 0);

    if (levelId >= state.unlockedLevel && levelId < 5) {
      state.unlockedLevel = levelId + 1;
    }

    saveProgress(state);
    return state;
  }

  function setSoundPreference(enabled) {
    const state = loadProgress();
    state.soundEnabled = Boolean(enabled);
    saveProgress(state);
    return state;
  }

  function resetProgress() {
    const current = loadProgress();
    const fresh = {
      ...DEFAULT_STATE,
      completedLevels: [],
      levelScores: {},
      soundEnabled: current.soundEnabled,
    };
    saveProgress(fresh);
    return fresh;
  }

  FC.storage = {
    loadProgress,
    saveProgress,
    recordLevelCompletion,
    setSoundPreference,
    resetProgress,
  };
})((window.FC = window.FC || {}));
