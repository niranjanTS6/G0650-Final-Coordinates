/**
 * hazards.js — Moving patrol hazards, timed floor traps, and shifting gates.
 */
(function (FC) {
  const TILE_SIZE = 40;

  class PatrolHazard {
    constructor(config) {
      this.kind = 'patrol';
      this.variant = config.variant || 'wisp';
      this.waypoints = config.waypoints.map((wp) => ({
        x: (wp.col + 0.5) * TILE_SIZE,
        y: (wp.row + 0.5) * TILE_SIZE,
      }));
      this.speed = config.speed || 90;
      this.radius = config.radius || 13;
      this.loop = config.loop !== undefined ? config.loop : false;
      this.pauseAtEnds = config.pauseAtEnds || 0.25;

      this.x = this.waypoints[0].x;
      this.y = this.waypoints[0].y;
      this.targetIndex = this.waypoints.length > 1 ? 1 : 0;
      this.direction = 1;
      this.pauseTimer = config.initialDelay || 0;
      this.angle = 0;
    }

    reset() {
      this.x = this.waypoints[0].x;
      this.y = this.waypoints[0].y;
      this.targetIndex = this.waypoints.length > 1 ? 1 : 0;
      this.direction = 1;
      this.pauseTimer = 0;
    }

    update(dt) {
      this.angle += dt * 4.2;
      if (this.waypoints.length < 2) return;

      if (this.pauseTimer > 0) {
        this.pauseTimer -= dt;
        return;
      }

      const target = this.waypoints[this.targetIndex];
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= this.speed * dt) {
        this.x = target.x;
        this.y = target.y;
        this._advanceWaypoint();
      } else if (dist > 0.001) {
        this.x += (dx / dist) * this.speed * dt;
        this.y += (dy / dist) * this.speed * dt;
      }
    }

    _advanceWaypoint() {
      if (this.loop) {
        this.targetIndex = (this.targetIndex + 1) % this.waypoints.length;
        if (this.targetIndex === 0) this.pauseTimer = this.pauseAtEnds;
      } else {
        if (this.targetIndex === this.waypoints.length - 1) {
          this.direction = -1;
          this.pauseTimer = this.pauseAtEnds;
        } else if (this.targetIndex === 0) {
          this.direction = 1;
          this.pauseTimer = this.pauseAtEnds;
        }
        this.targetIndex += this.direction;
      }
    }

    intersectsPlayer(playerBox) {
      const r = Math.max(6, this.radius - 2);
      const closestX = Math.max(playerBox.x, Math.min(this.x, playerBox.x + playerBox.w));
      const closestY = Math.max(playerBox.y, Math.min(this.y, playerBox.y + playerBox.h));
      const dx = this.x - closestX;
      const dy = this.y - closestY;
      return dx * dx + dy * dy < r * r;
    }
  }

  class TimedTrap {
    constructor(config) {
      this.kind = config.kind || 'timed_spike';
      this.col = config.col;
      this.row = config.row;
      this.x = config.col * TILE_SIZE;
      this.y = config.row * TILE_SIZE;
      this.period = config.period || 4.0;
      this.activeDuration = config.activeDuration || 1.4;
      this.warningDuration = config.warningDuration || 0.7;
      this.phaseOffset = config.phaseOffset || 0;
      this.timer = this.phaseOffset % this.period;
      this.state = 'safe';
      this.progress = 0;
      this._computeState();
    }

    reset() {
      this.timer = this.phaseOffset % this.period;
      this._computeState();
    }

    update(dt) {
      this.timer = (this.timer + dt) % this.period;
      this._computeState();
    }

    _computeState() {
      const safeDuration = Math.max(0.4, this.period - this.activeDuration - this.warningDuration);
      if (this.timer < safeDuration) {
        this.state = 'safe';
        this.progress = this.timer / safeDuration;
      } else if (this.timer < safeDuration + this.warningDuration) {
        this.state = 'warning';
        this.progress = (this.timer - safeDuration) / this.warningDuration;
      } else {
        this.state = 'active';
        this.progress = (this.timer - safeDuration - this.warningDuration) / this.activeDuration;
      }
    }

    isBlocking() {
      return this.kind === 'timed_gate' && this.state === 'active';
    }

    intersectsPlayer(playerBox) {
      if (this.kind !== 'timed_spike' || this.state !== 'active') return false;
      const pad = 6;
      return (
        playerBox.x < this.x + TILE_SIZE - pad &&
        playerBox.x + playerBox.w > this.x + pad &&
        playerBox.y < this.y + TILE_SIZE - pad &&
        playerBox.y + playerBox.h > this.y + pad
      );
    }
  }

  function createHazardsForLevel(levelConfig) {
    const patrols = (levelConfig.patrols || []).map((p) => new PatrolHazard(p));
    const timed = (levelConfig.timed || []).map((t) => new TimedTrap(t));
    return [...patrols, ...timed];
  }

  FC.TILE_SIZE = TILE_SIZE;
  FC.hazards = { PatrolHazard, TimedTrap, createHazardsForLevel };
})((window.FC = window.FC || {}));
