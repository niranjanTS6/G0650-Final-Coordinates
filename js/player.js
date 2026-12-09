/**
 * player.js — Player movement, collision resolution, health, and checkpoints.
 */
(function (FC) {
  class Player {
    constructor(spawnCol, spawnRow) {
      this.w = 24;
      this.h = 24;
      this.speed = 175;

      this.setCheckpoint(spawnCol, spawnRow);
      this.x = this.checkpointX;
      this.y = this.checkpointY;

      this.vx = 0;
      this.vy = 0;
      this.facing = 'down';
      this.walkTime = 0;
      this.isMoving = false;

      this.maxHealth = 3;
      this.health = 3;
      this.tookDamage = false;
      this.invulnTimer = 0;
      this.damageFlashTimer = 0;
    }

    setCheckpoint(col, row) {
      const TILE_SIZE = FC.TILE_SIZE;
      this.checkpointCol = col;
      this.checkpointRow = row;
      this.checkpointX = col * TILE_SIZE + (TILE_SIZE - this.w) / 2;
      this.checkpointY = row * TILE_SIZE + (TILE_SIZE - this.h) / 2;
    }

    respawnAtCheckpoint() {
      this.x = this.checkpointX;
      this.y = this.checkpointY;
      this.vx = 0;
      this.vy = 0;
    }

    getCenter() {
      return {
        x: this.x + this.w / 2,
        y: this.y + this.h / 2,
      };
    }

    getBox() {
      return { x: this.x, y: this.y, w: this.w, h: this.h };
    }

    update(dt, input, levelData, hazards) {
      const TILE_SIZE = FC.TILE_SIZE;
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (this.damageFlashTimer > 0) this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);

      let ix = 0;
      let iy = 0;
      if (input.left) ix -= 1;
      if (input.right) ix += 1;
      if (input.up) iy -= 1;
      if (input.down) iy += 1;

      if (ix !== 0 && iy !== 0) {
        const inv = 1 / Math.SQRT2;
        ix *= inv;
        iy *= inv;
      }

      this.vx = ix * this.speed;
      this.vy = iy * this.speed;
      this.isMoving = ix !== 0 || iy !== 0;

      if (this.isMoving) {
        this.walkTime += dt * 10;
        if (Math.abs(ix) >= Math.abs(iy)) {
          this.facing = ix > 0 ? 'right' : 'left';
        } else {
          this.facing = iy > 0 ? 'down' : 'up';
        }
      } else {
        this.walkTime = 0;
      }

      this._resolveGateOverlap(hazards);

      if (this.vx !== 0) {
        this.x += this.vx * dt;
        this._resolveCollisions(levelData, hazards, 'x');
      }
      if (this.vy !== 0) {
        this.y += this.vy * dt;
        this._resolveCollisions(levelData, hazards, 'y');
      }

      const maxW = levelData.cols * TILE_SIZE - this.w;
      const maxH = levelData.rows * TILE_SIZE - this.h;
      this.x = Math.max(0, Math.min(maxW, this.x));
      this.y = Math.max(0, Math.min(maxH, this.y));
    }

    _resolveGateOverlap(hazards) {
      const TILE_SIZE = FC.TILE_SIZE;
      for (const h of hazards) {
        if (h.kind === 'timed_gate' && h.isBlocking()) {
          if (
            this.x < h.x + TILE_SIZE &&
            this.x + this.w > h.x &&
            this.y < h.y + TILE_SIZE &&
            this.y + this.h > h.y
          ) {
            const pc = this.getCenter();
            const gc = { x: h.x + TILE_SIZE / 2, y: h.y + TILE_SIZE / 2 };
            const dx = pc.x - gc.x;
            const dy = pc.y - gc.y;
            if (Math.abs(dx) > Math.abs(dy)) {
              this.x = dx >= 0 ? h.x + TILE_SIZE : h.x - this.w;
            } else {
              this.y = dy >= 0 ? h.y + TILE_SIZE : h.y - this.h;
            }
          }
        }
      }
    }

    _resolveCollisions(levelData, hazards, axis) {
      const solids = this._getNearbySolids(levelData, hazards);
      for (const rect of solids) {
        if (
          this.x < rect.x + rect.w &&
          this.x + this.w > rect.x &&
          this.y < rect.y + rect.h &&
          this.y + this.h > rect.y
        ) {
          if (axis === 'x') {
            if (this.vx > 0) this.x = rect.x - this.w;
            else if (this.vx < 0) this.x = rect.x + rect.w;
          } else {
            if (this.vy > 0) this.y = rect.y - this.h;
            else if (this.vy < 0) this.y = rect.y + rect.h;
          }
        }
      }
    }

    _getNearbySolids(levelData, hazards) {
      const TILE_SIZE = FC.TILE_SIZE;
      const solids = [];
      const minCol = Math.max(0, Math.floor(this.x / TILE_SIZE) - 1);
      const maxCol = Math.min(levelData.cols - 1, Math.floor((this.x + this.w) / TILE_SIZE) + 1);
      const minRow = Math.max(0, Math.floor(this.y / TILE_SIZE) - 1);
      const maxRow = Math.min(levelData.rows - 1, Math.floor((this.y + this.h) / TILE_SIZE) + 1);

      for (let r = minRow; r <= maxRow; r++) {
        for (let c = minCol; c <= maxCol; c++) {
          const ch = levelData.grid[r][c];
          if (ch === '#' || ch === '~') {
            solids.push({
              x: c * TILE_SIZE,
              y: r * TILE_SIZE,
              w: TILE_SIZE,
              h: TILE_SIZE,
            });
          } else if (ch === 'T') {
            solids.push({
              x: c * TILE_SIZE + 6,
              y: r * TILE_SIZE + 6,
              w: TILE_SIZE - 12,
              h: TILE_SIZE - 12,
            });
          }
        }
      }

      for (const h of hazards) {
        if (h.kind === 'timed_gate' && h.isBlocking()) {
          solids.push({
            x: h.x,
            y: h.y,
            w: TILE_SIZE,
            h: TILE_SIZE,
          });
        }
      }

      return solids;
    }

    takeDamage() {
      if (this.invulnTimer > 0) return false;
      this.health = Math.max(0, this.health - 1);
      this.tookDamage = true;
      this.invulnTimer = 1.6;
      this.damageFlashTimer = 0.45;
      if (this.health > 0) {
        this.respawnAtCheckpoint();
      }
      return true;
    }
  }

  FC.Player = Player;
})((window.FC = window.FC || {}));
