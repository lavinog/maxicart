/* MaxiCart — Core Racing Engine: Physics, Hop/Drift, 7 Pet Items, Fair AI, Ghost & Input */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  var TOTAL_LAPS = 3;
  var GP_POINTS = [15, 12, 10, 8, 6, 5, 4, 3, 2, 1];
  var ITEM_POOL_FRONT = ['yarn', 'yarn', 'tennis', 'treat'];
  var ITEM_POOL_MID = ['treat', 'tennis', 'squeaky', 'yarn', 'triple_treat'];
  var ITEM_POOL_BACK = ['triple_treat', 'star', 'squirrel', 'squeaky', 'triple_treat'];
  var ALL_ITEMS = ['treat', 'triple_treat', 'tennis', 'squeaky', 'yarn', 'star', 'squirrel'];

  var CC_CONFIG = {
    50:  { speedBase: 146, accelScale: 0.94, aiPace: 0.83 },
    100: { speedBase: 176, accelScale: 1.00, aiPace: 0.93 },
    150: { speedBase: 204, accelScale: 1.08, aiPace: 1.01 }
  };

  function normAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  // --- INPUT MANAGER (Keyboard + Native Chrome Gamepad API) ---
  var keys = {};
  window.addEventListener('keydown', function (e) {
    keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) !== -1) {
      if (window.MaxiCart.inRace) e.preventDefault();
    }
  });
  window.addEventListener('keyup', function (e) {
    keys[e.code] = false;
  });
  window.addEventListener('blur', function () {
    keys = {};
  });

  function readInput(playerIndex, is2P) {
    var inp = { gas: false, brake: false, left: false, right: false, drift: false, item: false, horn: false, rear: false };
    if (!is2P) {
      // 1-Player accepts BOTH Arrows & WASD seamlessly!
      inp.gas = !!(keys.ArrowUp || keys.KeyW);
      inp.brake = !!(keys.ArrowDown || keys.KeyS);
      inp.left = !!(keys.ArrowLeft || keys.KeyA);
      inp.right = !!(keys.ArrowRight || keys.KeyD);
      inp.drift = !!(keys.Space || keys.ShiftLeft || keys.ShiftRight);
      inp.item = !!(keys.KeyX || keys.KeyE || keys.Enter || keys.KeyZ);
      inp.horn = !!(keys.KeyH || keys.KeyC || keys.KeyQ);
      inp.rear = !!keys.KeyV;
    } else if (playerIndex === 0) {
      // 2P Player 1 (Top viewport)
      inp.gas = !!keys.KeyW;
      inp.brake = !!keys.KeyS;
      inp.left = !!keys.KeyA;
      inp.right = !!keys.KeyD;
      inp.drift = !!(keys.ShiftLeft || keys.Space);
      inp.item = !!(keys.KeyE || keys.KeyF);
      inp.horn = !!keys.KeyQ;
      inp.rear = !!keys.KeyR;
    } else {
      // 2P Player 2 (Bottom viewport)
      inp.gas = !!keys.ArrowUp;
      inp.brake = !!keys.ArrowDown;
      inp.left = !!keys.ArrowLeft;
      inp.right = !!keys.ArrowRight;
      inp.drift = !!(keys.ShiftRight || keys.Slash);
      inp.item = !!(keys.Enter || keys.Period);
      inp.horn = !!keys.Quote;
      inp.rear = !!keys.Backslash;
    }

    // Native Chrome Gamepad API support (Gamepad 0 -> P1, Gamepad 1 -> P2)
    try {
      var pads = navigator.getGamepads ? navigator.getGamepads() : [];
      var pad = pads && pads[playerIndex];
      if (pad && pad.connected) {
        var ax = pad.axes[0] || 0;
        if (ax < -0.25 || (pad.buttons[14] && pad.buttons[14].pressed)) inp.left = true;
        if (ax > 0.25 || (pad.buttons[15] && pad.buttons[15].pressed)) inp.right = true;
        if ((pad.buttons[0] && pad.buttons[0].pressed) || (pad.buttons[7] && pad.buttons[7].value > 0.2)) inp.gas = true;
        if ((pad.buttons[1] && pad.buttons[1].pressed) || (pad.buttons[6] && pad.buttons[6].value > 0.2)) inp.brake = true;
        if (pad.buttons[5] && pad.buttons[5].pressed) inp.drift = true;
        if ((pad.buttons[2] && pad.buttons[2].pressed) || (pad.buttons[4] && pad.buttons[4].pressed)) inp.item = true;
        if (pad.buttons[3] && pad.buttons[3].pressed) inp.horn = true;
      }
    } catch (e) {}

    return inp;
  }

  // --- RACE ENGINE ---
  function RaceSession(opts) {
    this.mode = opts.mode; // 'gp' | 'quick' | 'tt' | '2p'
    this.cc = opts.cc || 100;
    this.ccCfg = CC_CONFIG[this.cc] || CC_CONFIG[100];
    this.track = window.MaxiCart.buildTrack(opts.trackId);
    this.totalLaps = TOTAL_LAPS;
    this.p1CharId = opts.p1CharId || 'maxi';
    this.p2CharId = opts.p2CharId || 'tito';
    this.onFinish = opts.onFinish || function () {};

    this.paused = false;
    this.finishedAllHumans = false;
    this.finishDelayTimer = 0;
    this.elapsedMs = 0;
    this.timeSec = 0;
    this.countdownTimer = 3.2;
    this.lastBeepCount = 4;
    this.goBannerTimer = 0;
    this.finalLapMusicTriggered = false;

    // Clone interactive track elements
    this.itemBoxes = this.track.itemBoxes.map(function (b) {
      return { x: b.x, y: b.y, cooldown: 0 };
    });
    this.coins = this.track.coins.map(function (c) {
      return { x: c.x, y: c.y, cooldown: 0 };
    });
    this.hazards = [];
    this.movers = this.track.moversDef.map(function (m) {
      return {
        type: m.type,
        s: m.s,
        amp: m.amp,
        speed: m.speed,
        phase: m.phase,
        x: 0,
        y: 0
      };
    });
    this.updateMovers(0);

    // Time Trial Ghost recording & playback
    this.ghostRecord = [];
    this.ghostSampleAccum = 0;
    this.ghostPlayback = null;
    this.ghostState = { visible: false, x: 0, y: 0, angle: 0, charId: this.p1CharId };
    if (this.mode === 'tt') {
      var rec = window.MaxiCart.Storage.getRecord(this.track.id);
      if (rec && rec.ghost && rec.ghost.length > 2) {
        this.ghostPlayback = rec.ghost;
        this.ghostState.charId = rec.charId || this.p1CharId;
        this.ghostState.visible = true;
      }
    }

    // Build Racer Roster (all 10 pets for GP/Quick/2P; solo for Time Trial)
    this.karts = [];
    this.humanKarts = [];
    this.spawnKarts();
  }

  RaceSession.prototype.spawnKarts = function () {
    var allChars = window.MaxiCart.Characters;
    var order = [];
    if (this.mode === 'tt') {
      order.push({ charDef: window.MaxiCart.getCharacter(this.p1CharId), isHuman: true, playerIdx: 0 });
    } else {
      // Put AI pets first in grid, human player(s) start near back-mid for exciting overtakes!
      var aiChars = allChars.filter(function (c) {
        if (c.id === this.p1CharId) return false;
        if (this.mode === '2p' && c.id === this.p2CharId) return false;
        return true;
      }, this);
      for (var i = 0; i < aiChars.length; i++) {
        order.push({ charDef: aiChars[i], isHuman: false, playerIdx: -1 });
      }
      order.push({ charDef: window.MaxiCart.getCharacter(this.p1CharId), isHuman: true, playerIdx: 0 });
      if (this.mode === '2p') {
        order.push({ charDef: window.MaxiCart.getCharacter(this.p2CharId), isHuman: true, playerIdx: 1 });
      }
    }

    var wps = this.track.waypoints;
    var nWp = wps.length;
    var self = this;

    order.forEach(function (entry, idx) {
      // Place cleanly behind start line (waypoint 0) in 2-wide staggered grid
      var row = Math.floor(idx / 2);
      var col = idx % 2;
      var backSteps = 2 + row * 2;
      var wpIdx = (nWp - backSteps) % nWp;
      var wp = wps[wpIdx];
      var lat = (col === 0 ? -1 : 1) * 20;
      var c = entry.charDef;

      // Balanced Heavy vs Light: Heavy gets stronger straightaway speed (+8% over Light),
      // while handling stays responsive across all classes on wider tracks!
      var baseTop = self.ccCfg.speedBase * (0.91 + c.stats.speed * 0.036);
      var kart = {
        charId: c.id,
        charDef: c,
        isHuman: entry.isHuman,
        playerIdx: entry.playerIdx,
        x: wp.x + wp.nx * lat,
        y: wp.y + wp.ny * lat,
        z: 0,
        vz: 0,
        angle: wp.angle,
        camAngle: wp.angle,
        speed: 0,
        baseMaxSpeed: baseTop,
        maxSpeed: baseTop,
        accel: (116 + c.stats.accel * 17) * self.ccCfg.accelScale,
        turnRate: 2.02 + c.stats.handling * 0.17,
        weight: 0.72 + c.stats.weight * 0.18,
        coins: 0,

        // Drift & Hop
        driftDir: 0,
        driftCharge: 0,
        prevDriftHeld: false,
        prevItemHeld: false,
        prevHornHeld: false,

        // Timers & Status
        boostTimer: 0,
        starTimer: 0,
        spinTimer: 0,
        squirrelTimer: 0,
        fallTimer: 0,
        hornTimer: 0,
        bannerTimer: 0,
        bannerText: '',
        wrongWayTimer: 0,
        animPhase: 0,

        // Items
        item: self.mode === 'tt' ? 'triple_treat' : null,
        itemCharges: self.mode === 'tt' ? 3 : 0,
        itemSpinTimer: 0,
        itemSpinPreview: 'treat',
        itemTickAccum: 0,

        // Progress & Laps
        wpIdx: wpIdx,
        lap: 1,
        sectorMask: 0,
        progress: -0.05 - idx * 0.004,
        rank: idx + 1,
        finished: false,
        finishTimeMs: 0,
        lapStartMs: 0,
        bestLapMs: Infinity,

        // AI personality
        aiLane: (Math.random() - 0.5) * 0.52,
        aiLaneTimer: 2 + Math.random() * 4,
        aiSkill: self.ccCfg.aiPace * (0.94 + Math.random() * 0.11),
        aiItemDelay: 1.5 + Math.random() * 2.5
      };

      self.karts.push(kart);
      if (kart.isHuman) self.humanKarts.push(kart);
    });
  };

  RaceSession.prototype.updateMovers = function (t) {
    var wps = this.track.waypoints;
    var rw = this.track.def.roadWidth;
    for (var i = 0; i < this.movers.length; i++) {
      var m = this.movers[i];
      var wp = this.track.sampleAtS(m.s);
      var off = Math.sin(t * m.speed + m.phase) * Math.min(m.amp, rw * 0.36);
      m.x = wp.x + wp.nx * off;
      m.y = wp.y + wp.ny * off;
    }
  };

  RaceSession.prototype.update = function (dt) {
    if (this.paused) return;
    dt = Math.min(dt, 0.05);
    this.timeSec += dt;
    this.updateMovers(this.timeSec);

    var audio = window.MaxiCart.Audio;

    // 1. Countdown Phase
    if (this.countdownTimer > 0) {
      this.countdownTimer -= dt;
      var secCeil = Math.ceil(this.countdownTimer);
      if (secCeil < this.lastBeepCount && secCeil >= 1 && secCeil <= 3) {
        this.lastBeepCount = secCeil;
        audio.sfxCountdown(false);
      }
      if (this.countdownTimer <= 0) {
        this.countdownTimer = 0;
        this.goBannerTimer = 1.0;
        audio.sfxCountdown(true);
        // Start-line rocket boost if holding gas right at GO!
        for (var h = 0; h < this.humanKarts.length; h++) {
          var hk = this.humanKarts[h];
          var hinp = readInput(hk.playerIdx, this.mode === '2p');
          if (hinp.gas) {
            hk.boostTimer = 0.7;
            hk.speed = hk.baseMaxSpeed * 0.72;
            audio.sfxBoost();
          }
        }
      }
      audio.setEngine(false, 0, false, false);
      return;
    }

    if (this.goBannerTimer > 0) this.goBannerTimer -= dt;
    this.elapsedMs += dt * 1000;

    // 2. Cooldowns on Item Boxes & Coins
    for (var bi = 0; bi < this.itemBoxes.length; bi++) {
      if (this.itemBoxes[bi].cooldown > 0) this.itemBoxes[bi].cooldown -= dt;
    }
    for (var ci = 0; ci < this.coins.length; ci++) {
      if (this.coins[ci].cooldown > 0) this.coins[ci].cooldown -= dt;
    }

    // 3. Update All Karts
    for (var ki = 0; ki < this.karts.length; ki++) {
      this.updateKart(this.karts[ki], dt);
    }

    // 4. Kart-to-Kart Bumping & Star Knockouts
    this.resolveKartCollisions();

    // 5. Update Hazards & Projectiles
    this.updateHazards(dt);

    // 6. Sort Rankings
    this.updateRankings();

    // 7. Time Trial Ghost Record & Playback
    if (this.mode === 'tt' && this.humanKarts[0]) {
      var p1 = this.humanKarts[0];
      if (!p1.finished) {
        this.ghostSampleAccum += dt;
        if (this.ghostSampleAccum >= 0.1) {
          this.ghostSampleAccum -= 0.1;
          this.ghostRecord.push([p1.x, p1.y, p1.angle]);
        }
      }
      if (this.ghostPlayback) {
        var gFloat = (this.elapsedMs / 1000) * 10;
        var gi = Math.floor(gFloat);
        if (gi < this.ghostPlayback.length - 1) {
          var frac = gFloat - gi;
          var a = this.ghostPlayback[gi];
          var b = this.ghostPlayback[gi + 1];
          this.ghostState.x = a[0] + (b[0] - a[0]) * frac;
          this.ghostState.y = a[1] + (b[1] - a[1]) * frac;
          this.ghostState.angle = a[2] + normAngle(b[2] - a[2]) * frac;
          this.ghostState.visible = true;
        } else {
          this.ghostState.visible = false;
        }
      }
    }

    // 8. Engine Audio for Primary Player
    var leadHuman = this.humanKarts[0];
    if (leadHuman && !leadHuman.finished) {
      audio.setEngine(
        true,
        Math.min(1, Math.abs(leadHuman.speed) / leadHuman.baseMaxSpeed),
        leadHuman.boostTimer > 0,
        leadHuman.driftDir !== 0
      );
    } else {
      audio.setEngine(false, 0, false, false);
    }

    // 9. Check Race Completion for All Humans
    var allDone = true;
    for (var hi = 0; hi < this.humanKarts.length; hi++) {
      if (!this.humanKarts[hi].finished) { allDone = false; break; }
    }
    if (allDone && !this.finishedAllHumans) {
      this.finishedAllHumans = true;
      this.finishDelayTimer = 1.6;
      // Estimate finish times for any remaining AI karts cleanly
      for (var ri = 0; ri < this.karts.length; ri++) {
        var rk = this.karts[ri];
        if (!rk.finished) {
          var remLaps = Math.max(0.02, this.totalLaps - rk.progress);
          rk.finishTimeMs = this.elapsedMs + remLaps * 24000;
        }
      }
      audio.setEngine(false, 0, false, false);
      audio.startMusic('victory', false);
    }
    if (this.finishedAllHumans) {
      this.finishDelayTimer -= dt;
      if (this.finishDelayTimer <= 0 && !this._reportedFinish) {
        this._reportedFinish = true;
        this.onFinish(this.buildResults());
      }
    }
  };

  RaceSession.prototype.computeAIInput = function (k, dt) {
    var wps = this.track.waypoints;
    var n = wps.length;
    var rw = this.track.def.roadWidth;

    k.aiLaneTimer -= dt;
    if (k.aiLaneTimer <= 0) {
      k.aiLane = (Math.random() - 0.5) * 0.56;
      k.aiLaneTimer = 2.0 + Math.random() * 3.5;
    }

    // Look ahead 10 waypoints along the racing line for smooth grand-scale turns
    var targetWp = wps[(k.wpIdx + 10) % n];
    var tx = targetWp.x + targetWp.nx * (rw * k.aiLane);
    var ty = targetWp.y + targetWp.ny * (rw * k.aiLane);
    var desiredAngle = Math.atan2(ty - k.y, tx - k.x);
    var diff = normAngle(desiredAngle - k.angle);

    var inp = {
      gas: true,
      brake: false,
      left: diff < -0.07,
      right: diff > 0.07,
      drift: Math.abs(diff) > 0.45 && k.speed > k.baseMaxSpeed * 0.72,
      item: false,
      horn: false,
      rear: false
    };

    // AI item usage after a short delay
    if (k.item && k.itemSpinTimer <= 0) {
      k.aiItemDelay -= dt;
      if (k.aiItemDelay <= 0) {
        inp.item = true;
        k.aiItemDelay = 1.6 + Math.random() * 2.2;
      }
    }
    return inp;
  };

  RaceSession.prototype.updateKart = function (k, dt) {
    var TERRAIN = window.MaxiCart.TERRAIN;
    var audio = window.MaxiCart.Audio;

    // Timers
    if (k.boostTimer > 0) k.boostTimer = Math.max(0, k.boostTimer - dt);
    if (k.starTimer > 0) k.starTimer = Math.max(0, k.starTimer - dt);
    if (k.spinTimer > 0) k.spinTimer = Math.max(0, k.spinTimer - dt);
    if (k.squirrelTimer > 0) k.squirrelTimer = Math.max(0, k.squirrelTimer - dt);
    if (k.hornTimer > 0) k.hornTimer = Math.max(0, k.hornTimer - dt);
    if (k.bannerTimer > 0) k.bannerTimer = Math.max(0, k.bannerTimer - dt);

    // Item Roulette Spin
    if (k.itemSpinTimer > 0) {
      k.itemSpinTimer -= dt;
      k.itemTickAccum += dt;
      if (k.itemTickAccum >= 0.09) {
        k.itemTickAccum = 0;
        k.itemSpinPreview = ALL_ITEMS[Math.floor(Math.random() * ALL_ITEMS.length)];
        if (k.isHuman) audio.sfxItemTick();
      }
      if (k.itemSpinTimer <= 0) {
        k.itemSpinTimer = 0;
        if (k.isHuman) audio.sfxItemReady();
      }
    }

    // Rainbow Road Fall-Off Rescue
    if (k.fallTimer > 0) {
      k.fallTimer -= dt;
      k.z = Math.max(-20, k.z - 60 * dt);
      if (k.fallTimer <= 0) {
        var safeWp = this.track.waypoints[k.wpIdx];
        k.x = safeWp.x;
        k.y = safeWp.y;
        k.angle = safeWp.angle;
        k.camAngle = safeWp.angle;
        k.z = 14;
        k.vz = 0;
        k.speed = 0;
      }
      return;
    }

    // Input (human or AI; finished humans hand over to gentle auto-cruise AI)
    var inp = (k.isHuman && !k.finished)
      ? readInput(k.playerIdx, this.mode === '2p')
      : this.computeAIInput(k, dt);
    k.rearView = inp.rear;

    // Pet Horn!
    if (inp.horn && !k.prevHornHeld && k.hornTimer <= 0) {
      k.hornTimer = 0.8;
      if (k.isHuman) audio.sfxPetVoice(k.charDef.voice);
    }
    k.prevHornHeld = inp.horn;

    // Use Item!
    if (inp.item && !k.prevItemHeld && k.item && k.itemSpinTimer <= 0 && k.spinTimer <= 0) {
      this.activateItem(k);
    }
    k.prevItemHeld = inp.item;

    // Terrain under kart
    var terr = this.track.getTerrain(k.x, k.y);

    // Check Rainbow Fall Void when grounded
    if (terr === TERRAIN.FALL_VOID && k.z <= 0.5) {
      k.fallTimer = 0.85;
      k.driftDir = 0;
      k.driftCharge = 0;
      if (k.isHuman) audio.sfxSpinout();
      return;
    }

    // Boost Pad & Jump Pad triggers
    if (terr === TERRAIN.BOOST && k.z <= 2) {
      if (k.boostTimer < 0.55) {
        k.boostTimer = 0.72;
        if (k.isHuman) audio.sfxBoost();
      }
    } else if (terr === TERRAIN.JUMP && k.z <= 1) {
      k.vz = 115;
      k.boostTimer = Math.max(k.boostTimer, 0.4);
      if (k.isHuman) audio.sfxHop();
    }

    // Compute Effective Top Speed (Treat/Coin bonus + Star + Boost + Terrain + Fair AI Rubberband)
    var coinBonus = Math.min(10, k.coins) * 1.5;
    var topSpd = k.baseMaxSpeed + coinBonus;
    if (!k.isHuman) {
      // Gentle fair rubber-banding relative to leading human racer
      var humanProg = this.humanKarts.length > 0 ? this.humanKarts[0].progress : k.progress;
      var gap = humanProg - k.progress;
      var rb = Math.max(-0.07, Math.min(0.08, gap * 0.28));
      topSpd *= (k.aiSkill + rb);
    }
    if (k.starTimer > 0) topSpd *= 1.26;
    else if (k.boostTimer > 0) topSpd *= 1.32;
    else if (k.squirrelTimer > 0) topSpd *= 0.72;

    var offroadDrag = false;
    if (k.starTimer <= 0 && k.boostTimer <= 0 && k.z <= 1) {
      if (terr === TERRAIN.OFFROAD) {
        topSpd *= 0.62;
        offroadDrag = true;
      } else if (terr === TERRAIN.HAZARD_SLOW) {
        topSpd *= 0.42;
        offroadDrag = true;
      }
    }
    k.maxSpeed = topSpd;

    // Hop & Drift State Machine
    var steerInput = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    if (inp.drift && !k.prevDriftHeld && k.z <= 0.5 && k.spinTimer <= 0) {
      k.vz = 58; // crisp Mario Kart hop!
      if (k.isHuman) audio.sfxHop();
      if (steerInput !== 0 && k.speed > k.baseMaxSpeed * 0.45) {
        k.driftDir = steerInput;
        k.driftCharge = 0;
      }
    }
    if (inp.drift && k.driftDir === 0 && steerInput !== 0 && k.speed > k.baseMaxSpeed * 0.5 && k.spinTimer <= 0) {
      k.driftDir = steerInput;
      k.driftCharge = 0;
    }
    if (!inp.drift && k.driftDir !== 0) {
      // Release Drift -> Grant Mini-Turbo if charged!
      if (k.driftCharge >= 1.15) {
        k.boostTimer = Math.max(k.boostTimer, 0.95);
        if (k.isHuman) audio.sfxBoost();
      } else if (k.driftCharge >= 0.35) {
        k.boostTimer = Math.max(k.boostTimer, 0.52);
        if (k.isHuman) audio.sfxBoost();
      }
      k.driftDir = 0;
      k.driftCharge = 0;
    }
    k.prevDriftHeld = inp.drift;

    // Spinout overrides control briefly
    if (k.spinTimer > 0) {
      k.speed *= Math.pow(0.28, dt);
      k.driftDir = 0;
      k.driftCharge = 0;
    } else {
      // Acceleration & Braking
      if (inp.gas) {
        var acc = k.accel * (k.boostTimer > 0 ? 1.8 : 1.0);
        if (k.speed < topSpd) {
          k.speed = Math.min(topSpd, k.speed + acc * dt);
        } else {
          k.speed = Math.max(topSpd, k.speed - 140 * dt);
        }
      } else if (inp.brake) {
        k.speed = Math.max(-42, k.speed - 185 * dt);
      } else {
        k.speed *= Math.pow(0.32, dt);
        if (Math.abs(k.speed) < 2) k.speed = 0;
      }

      if (offroadDrag && k.speed > topSpd) {
        k.speed = Math.max(topSpd, k.speed - 165 * dt);
      }

      // Steering & Drift Carving
      var speedFactor = Math.min(1, Math.abs(k.speed) / 48);
      var iceFactor = (terr === TERRAIN.ICE) ? 1.28 : 1.0;
      if (k.driftDir !== 0) {
        if (k.speed < 45) {
          k.driftDir = 0;
          k.driftCharge = 0;
        } else {
          // Turning INTO drift tightens arc & charges sparks faster; counter-steering widens arc!
          var curveMod = 1.0 + (steerInput * k.driftDir) * 0.55;
          k.angle += k.driftDir * k.turnRate * 0.88 * curveMod * dt * iceFactor;
          k.driftCharge += dt * (steerInput === k.driftDir ? 1.25 : 0.65);
        }
      } else if (steerInput !== 0) {
        var revSign = k.speed >= 0 ? 1 : -1;
        k.angle += steerInput * k.turnRate * speedFactor * revSign * dt * iceFactor;
      }
    }

    // Vertical Physics (Hop / Jump Ramps)
    if (k.z > 0 || k.vz !== 0) {
      k.z += k.vz * dt;
      k.vz -= 290 * dt;
      if (k.z <= 0) {
        k.z = 0;
        k.vz = 0;
      }
    }

    // Horizontal Movement (slight outward slide when drifting or on ice)
    var moveAngle = k.angle - k.driftDir * 0.16;
    var nx = k.x + Math.cos(moveAngle) * k.speed * dt;
    var ny = k.y + Math.sin(moveAngle) * k.speed * dt;

    // Boundary Wall Slide
    var nextTerr = this.track.getTerrain(nx, ny);
    if (nextTerr === TERRAIN.WALL) {
      k.speed *= 0.55;
      // Nudge gently back toward nearest waypoint
      var wpHome = this.track.waypoints[k.wpIdx];
      k.x += (wpHome.x - k.x) * 0.08;
      k.y += (wpHome.y - k.y) * 0.08;
    } else {
      k.x = nx;
      k.y = ny;
    }

    // Smooth camera follow yaw
    k.camAngle += normAngle(k.angle - k.camAngle) * Math.min(1, dt * 8.5);
    k.animPhase += dt * (Math.abs(k.speed) * 0.11 + 1);

    // Trackside Moving Hazards (Kitchen Roombas & Beach Crabs)
    for (var mi = 0; mi < this.movers.length; mi++) {
      var mv = this.movers[mi];
      var md = Math.hypot(k.x - mv.x, k.y - mv.y);
      if (md < 12 && k.z < 6 && k.spinTimer <= 0) {
        if (k.starTimer <= 0) {
          this.triggerSpinout(k);
        }
      }
    }

    // Item Box Pickups
    if (this.mode !== 'tt') {
      for (var bi = 0; bi < this.itemBoxes.length; bi++) {
        var bx = this.itemBoxes[bi];
        if (bx.cooldown > 0) continue;
        if (Math.hypot(k.x - bx.x, k.y - bx.y) < 15) {
          bx.cooldown = 4.2;
          if (!k.item && k.itemSpinTimer <= 0) {
            this.rollItemFor(k);
          }
        }
      }
    }

    // Collectible Paw Treat / Coin Pickups
    for (var ci = 0; ci < this.coins.length; ci++) {
      var cn = this.coins[ci];
      if (cn.cooldown > 0) continue;
      if (Math.hypot(k.x - cn.x, k.y - cn.y) < 13) {
        cn.cooldown = 7.0;
        k.coins = Math.min(10, k.coins + 1);
        if (k.isHuman) audio.sfxCoin();
      }
    }

    // Update Spline Waypoint Progress & Lap Validation
    this.updateKartProgress(k, dt);
  };

  RaceSession.prototype.rollItemFor = function (k) {
    var pool = k.rank <= 2 ? ITEM_POOL_FRONT : (k.rank <= 6 ? ITEM_POOL_MID : ITEM_POOL_BACK);
    var picked = pool[Math.floor(Math.random() * pool.length)];
    k.item = picked;
    k.itemCharges = picked === 'triple_treat' ? 3 : 1;
    k.itemSpinTimer = k.isHuman ? 1.15 : 0.5;
    k.itemSpinPreview = picked;
  };

  RaceSession.prototype.activateItem = function (k) {
    var audio = window.MaxiCart.Audio;
    var item = k.item;
    if (item === 'treat' || item === 'triple_treat') {
      k.boostTimer = Math.max(k.boostTimer, 1.15);
      if (k.isHuman) audio.sfxBoost();
      k.itemCharges--;
      if (k.itemCharges <= 0) k.item = null;
    } else if (item === 'star') {
      k.starTimer = 5.5;
      k.boostTimer = Math.max(k.boostTimer, 1.0);
      if (k.isHuman) audio.sfxBoost();
      k.item = null;
      k.itemCharges = 0;
    } else if (item === 'yarn') {
      // Drop Yarn Ball behind kart
      this.hazards.push({
        type: 'yarn',
        owner: k,
        x: k.x - Math.cos(k.angle) * 16,
        y: k.y - Math.sin(k.angle) * 16,
        vx: 0,
        vy: 0,
        z: 0,
        life: 35,
        homing: false
      });
      if (k.isHuman) audio.sfxThrow();
      k.item = null;
      k.itemCharges = 0;
    } else if (item === 'tennis' || item === 'squeaky') {
      var spd = item === 'squeaky' ? 285 : 315;
      this.hazards.push({
        type: item,
        owner: k,
        x: k.x + Math.cos(k.angle) * 18,
        y: k.y + Math.sin(k.angle) * 18,
        vx: Math.cos(k.angle) * spd,
        vy: Math.sin(k.angle) * spd,
        z: 3,
        life: 6.5,
        bounces: 3,
        homing: item === 'squeaky',
        speed: spd
      });
      if (k.isHuman) audio.sfxThrow();
      k.item = null;
      k.itemCharges = 0;
    } else if (item === 'squirrel') {
      // Squirrel Distraction hits every racer ahead of the user!
      if (k.isHuman) audio.sfxSquirrel();
      for (var i = 0; i < this.karts.length; i++) {
        var other = this.karts[i];
        if (other !== k && other.rank < k.rank && other.starTimer <= 0 && !other.finished) {
          other.squirrelTimer = 3.2;
          other.spinTimer = Math.max(other.spinTimer, 0.55);
          other.coins = Math.max(0, other.coins - 2);
          if (other.isHuman) {
            other.bannerText = 'SQUIRREL!!';
            other.bannerTimer = 1.4;
            audio.sfxSquirrel();
          }
        }
      }
      k.item = null;
      k.itemCharges = 0;
    }
  };

  RaceSession.prototype.triggerSpinout = function (k) {
    if (k.starTimer > 0 || k.spinTimer > 0) return;
    k.spinTimer = 0.85;
    k.driftDir = 0;
    k.driftCharge = 0;
    k.coins = Math.max(0, k.coins - 2);
    if (k.isHuman) window.MaxiCart.Audio.sfxSpinout();
  };

  RaceSession.prototype.resolveKartCollisions = function () {
    var karts = this.karts;
    for (var i = 0; i < karts.length; i++) {
      for (var j = i + 1; j < karts.length; j++) {
        var a = karts[i];
        var b = karts[j];
        if (a.fallTimer > 0 || b.fallTimer > 0) continue;
        var dx = b.x - a.x;
        var dy = b.y - a.y;
        var d = Math.hypot(dx, dy);
        var minDist = 13.5;
        if (d > 0.01 && d < minDist) {
          var overlap = (minDist - d) * 0.52;
          var nx = dx / d;
          var ny = dy / d;
          var totalW = a.weight + b.weight;
          var pushA = overlap * (b.weight / totalW) * 2;
          var pushB = overlap * (a.weight / totalW) * 2;
          a.x -= nx * pushA;
          a.y -= ny * pushA;
          b.x += nx * pushB;
          b.y += ny * pushB;

          if (a.starTimer > 0 && b.starTimer <= 0) this.triggerSpinout(b);
          if (b.starTimer > 0 && a.starTimer <= 0) this.triggerSpinout(a);
        }
      }
    }
  };

  RaceSession.prototype.updateHazards = function (dt) {
    var TERRAIN = window.MaxiCart.TERRAIN;
    for (var i = this.hazards.length - 1; i >= 0; i--) {
      var hz = this.hazards[i];
      hz.life -= dt;
      if (hz.life <= 0) {
        this.hazards.splice(i, 1);
        continue;
      }

      if (hz.homing) {
        // Seek nearest kart ahead of owner
        var bestTarget = null;
        var bestDist = 420;
        for (var ti = 0; ti < this.karts.length; ti++) {
          var cand = this.karts[ti];
          if (cand === hz.owner || cand.finished || cand.fallTimer > 0) continue;
          var td = Math.hypot(cand.x - hz.x, cand.y - hz.y);
          if (td < bestDist) {
            bestDist = td;
            bestTarget = cand;
          }
        }
        if (bestTarget) {
          var curA = Math.atan2(hz.vy, hz.vx);
          var wantA = Math.atan2(bestTarget.y - hz.y, bestTarget.x - hz.x);
          var newA = curA + normAngle(wantA - curA) * Math.min(1, dt * 6.5);
          hz.vx = Math.cos(newA) * hz.speed;
          hz.vy = Math.sin(newA) * hz.speed;
        }
      }

      if (hz.vx !== 0 || hz.vy !== 0) {
        var nx = hz.x + hz.vx * dt;
        var ny = hz.y + hz.vy * dt;
        var t = this.track.getTerrain(nx, ny);
        if (t === TERRAIN.WALL) {
          if (hz.bounces > 0) {
            hz.bounces--;
            hz.vx = -hz.vx;
            hz.vy = -hz.vy;
          } else {
            this.hazards.splice(i, 1);
            continue;
          }
        } else {
          hz.x = nx;
          hz.y = ny;
        }
      }

      // Check hit against karts
      var hit = false;
      for (var ki = 0; ki < this.karts.length; ki++) {
        var k = this.karts[ki];
        if (k === hz.owner && hz.life > (hz.type === 'yarn' ? 34.4 : 5.25)) continue;
        if (k.fallTimer > 0 || k.z > 8) continue;
        if (Math.hypot(k.x - hz.x, k.y - hz.y) < 12) {
          if (k.starTimer <= 0) this.triggerSpinout(k);
          hit = true;
          break;
        }
      }
      if (hit) this.hazards.splice(i, 1);
    }
  };

  RaceSession.prototype.updateKartProgress = function (k, dt) {
    var wps = this.track.waypoints;
    var n = wps.length;

    // Local search around current wpIdx (fast + handles wide grand tracks cleanly!)
    var bestIdx = k.wpIdx;
    var bestD2 = Infinity;
    for (var offset = -20; offset <= 24; offset++) {
      var idx = (k.wpIdx + offset + n) % n;
      var dx = wps[idx].x - k.x;
      var dy = wps[idx].y - k.y;
      var d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestIdx = idx;
      }
    }
    var prevS = wps[k.wpIdx].s;
    var newS = wps[bestIdx].s;
    k.wpIdx = bestIdx;

    // Sector checkpoint bitmask (bits 0..3)
    var sec = Math.min(3, Math.floor(newS * 4));
    if (sec === 1) k.sectorMask |= 1;
    if (sec === 2 && (k.sectorMask & 1)) k.sectorMask |= 2;
    if (sec === 3 && (k.sectorMask & 2)) k.sectorMask |= 4;

    // Wrong-way check
    var wp = wps[bestIdx];
    var dotFwd = Math.cos(k.angle) * wp.tx + Math.sin(k.angle) * wp.ty;
    if (dotFwd < -0.45 && k.speed > 20) {
      k.wrongWayTimer += dt;
    } else {
      k.wrongWayTimer = Math.max(0, k.wrongWayTimer - dt * 2);
    }

    // Lap Completion (crossed from s > 0.80 -> s < 0.20 with checkpoints cleared!)
    if (prevS > 0.80 && newS < 0.20 && (k.sectorMask & 7) === 7 && !k.finished) {
      var lapTime = this.elapsedMs - k.lapStartMs;
      if (lapTime < k.bestLapMs) k.bestLapMs = lapTime;
      k.lapStartMs = this.elapsedMs;
      k.sectorMask = 0;
      k.lap++;

      if (k.lap > this.totalLaps) {
        k.finished = true;
        k.finishTimeMs = this.elapsedMs;
        if (k.isHuman) {
          k.bannerText = 'FINISH!';
          k.bannerTimer = 2.5;
          window.MaxiCart.Audio.sfxLap(true);
        }
      } else if (k.isHuman) {
        var isFinal = k.lap === this.totalLaps;
        k.bannerText = isFinal ? 'FINAL LAP!' : ('LAP ' + k.lap + '/' + this.totalLaps);
        k.bannerTimer = 1.8;
        window.MaxiCart.Audio.sfxLap(isFinal);
        if (isFinal && !this.finalLapMusicTriggered) {
          this.finalLapMusicTriggered = true;
          window.MaxiCart.Audio.startMusic(this.track.def.musicTheme, true);
        }
      }
    }

    // Compute smooth monotonic race progress for live rankings
    var adjS = (k.lap === 1 && k.sectorMask === 0 && newS > 0.8) ? (newS - 1) : newS;
    k.progress = (k.lap - 1) + adjS;
  };

  RaceSession.prototype.updateRankings = function () {
    var sorted = this.karts.slice().sort(function (a, b) {
      if (a.finished && b.finished) return a.finishTimeMs - b.finishTimeMs;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.progress - a.progress;
    });
    for (var i = 0; i < sorted.length; i++) {
      sorted[i].rank = i + 1;
    }
  };

  RaceSession.prototype.buildResults = function () {
    var sorted = this.karts.slice().sort(function (a, b) {
      return a.rank - b.rank;
    });
    var rows = sorted.map(function (k, idx) {
      return {
        pos: idx + 1,
        charId: k.charId,
        name: k.charDef.name,
        isHuman: k.isHuman,
        playerIdx: k.playerIdx,
        timeMs: k.finishTimeMs || this.elapsedMs,
        bestLapMs: isFinite(k.bestLapMs) ? k.bestLapMs : (k.finishTimeMs || this.elapsedMs),
        points: GP_POINTS[idx] || 1
      };
    }, this);
    return {
      mode: this.mode,
      trackId: this.track.id,
      cc: this.cc,
      rows: rows,
      ghostRecord: this.ghostRecord
    };
  };

  RaceSession.prototype.render = function (renderer, showMinimap) {
    var is2P = this.mode === '2p' && this.humanKarts.length >= 2;
    var camBack = 58;

    if (!is2P) {
      var k1 = this.humanKarts[0];
      var ang1 = k1.rearView ? (k1.camAngle + Math.PI) : k1.camAngle;
      var cx1 = k1.x - Math.cos(ang1) * camBack;
      var cy1 = k1.y - Math.sin(ang1) * camBack;
      renderer.renderViewport({
        track: this.track,
        vy: 0,
        vh: 270,
        horizonY: 98,
        focal: 238,
        camX: cx1,
        camY: cy1,
        camZ: 34 + k1.z * 0.45,
        camAngle: ang1,
        timeSec: this.timeSec,
        karts: this.karts,
        itemBoxes: this.itemBoxes,
        coins: this.coins,
        hazards: this.hazards,
        movers: this.movers,
        ghost: this.ghostState,
        hudKart: k1,
        race: this,
        showMinimap: showMinimap
      });
    } else {
      // 2-Player Horizontal Split-Screen (Top = P1, Bottom = P2)
      for (var p = 0; p < 2; p++) {
        var kp = this.humanKarts[p];
        var ang = kp.rearView ? (kp.camAngle + Math.PI) : kp.camAngle;
        renderer.renderViewport({
          track: this.track,
          vy: p === 0 ? 0 : 136,
          vh: 134,
          horizonY: 46,
          focal: 168,
          camX: kp.x - Math.cos(ang) * camBack,
          camY: kp.y - Math.sin(ang) * camBack,
          camZ: 26 + kp.z * 0.45,
          camAngle: ang,
          timeSec: this.timeSec,
          karts: this.karts,
          itemBoxes: this.itemBoxes,
          coins: this.coins,
          hazards: this.hazards,
          movers: this.movers,
          ghost: null,
          hudKart: kp,
          race: this,
          showMinimap: showMinimap
        });
      }
      renderer.renderSplitDivider();
    }
  };

  window.MaxiCart.RaceSession = RaceSession;
  window.MaxiCart.GP_POINTS = GP_POINTS;
})();
