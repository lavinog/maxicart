/* MaxiCart — SNES Mode 7 Pseudo-3D Canvas Renderer (1P Fullscreen & 2P Split-Screen) */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  var INTERNAL_W = 480;
  var INTERNAL_H = 270;

  var ITEM_LABELS = {
    treat: 'ZOOMIES',
    triple_treat: '3x TREAT',
    tennis: 'TENNIS',
    squeaky: 'SQUEAKY',
    yarn: 'YARN',
    star: 'CATNIP!',
    squirrel: 'SQUIRREL!'
  };

  function Renderer(canvas) {
    this.canvas = canvas;
    this.canvas.width = INTERNAL_W;
    this.canvas.height = INTERNAL_H;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.ctx.imageSmoothingEnabled = false;

    // Reusable ImageData buffers keyed by groundRows (zero per-frame GC!)
    this.groundBuffers = {};
  }

  // Draw retro parallax horizon skybox for a viewport region
  Renderer.prototype.drawSky = function (ctx, trackDef, camAngle, vy, vw, horizonY, timeSec) {
    var grad = ctx.createLinearGradient(0, vy, 0, vy + horizonY);
    grad.addColorStop(0, trackDef.skyTop);
    grad.addColorStop(1, trackDef.skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, vy, vw, horizonY);

    var scroll = (((camAngle / (Math.PI * 2)) % 1) + 1) % 1;
    var pxShift = Math.floor(scroll * vw * 2);

    if (trackDef.horizonType === 'space') {
      // Twinkling cosmic starfield!
      ctx.fillStyle = '#ffffff';
      for (var s = 0; s < 54; s++) {
        var sx = (((s * 97) - pxShift * (1 + (s % 2))) % vw + vw) % vw;
        var sy = vy + 4 + ((s * 53) % Math.max(8, horizonY - 8));
        var tw = ((Math.floor(timeSec * 4 + s) % 5) === 0) ? 2 : 1;
        ctx.fillStyle = (s % 7 === 0) ? '#ffe066' : ((s % 5 === 0) ? '#7ce8ff' : '#ffffff');
        ctx.fillRect(sx, sy, tw, tw);
      }
      return;
    }

    // Drifting pixel clouds (except indoor kitchen/night)
    if (trackDef.horizonType !== 'kitchen' && trackDef.horizonType !== 'city') {
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      for (var c = 0; c < 6; c++) {
        var cx = (((c * 140 - pxShift * 0.5 + timeSec * 4) % (vw + 80)) + (vw + 80)) % (vw + 80) - 40;
        var cy = vy + 10 + (c % 3) * Math.floor(horizonY * 0.18);
        ctx.fillRect(Math.floor(cx), Math.floor(cy), 34, 8);
        ctx.fillRect(Math.floor(cx) + 6, Math.floor(cy) - 5, 20, 6);
      }
    }

    // Parallax silhouette hills / buildings / cabinets at horizon
    var baseY = vy + horizonY;
    var step = 32;
    var offset = pxShift % step;
    for (var x = -step; x < vw + step; x += step) {
      var idx = Math.floor((x + pxShift) / step);
      var h = 14 + Math.abs((idx * 37) % 24);
      if (horizonY < 60) h = Math.floor(h * 0.55);

      if (trackDef.horizonType === 'park') {
        ctx.fillStyle = '#3b8c3b';
        ctx.fillRect(x - offset, baseY - h, step + 2, h);
        ctx.fillStyle = '#2d702d';
        ctx.fillRect(x - offset + 4, baseY - h - 4, step - 8, 5);
      } else if (trackDef.horizonType === 'kitchen') {
        // Kitchen cabinets & fridge silhouettes
        ctx.fillStyle = (idx % 3 === 0) ? '#9aa3b0' : '#f2ede4';
        ctx.fillRect(x - offset + 1, baseY - h - 8, step - 2, h + 8);
        ctx.fillStyle = '#6f7785';
        ctx.fillRect(x - offset + step - 6, baseY - h, 2, 10);
      } else if (trackDef.horizonType === 'beach') {
        ctx.fillStyle = '#188fa8';
        ctx.fillRect(x - offset, baseY - Math.floor(h * 0.45), step + 2, Math.floor(h * 0.45));
        if (idx % 5 === 0) {
          ctx.fillStyle = '#ffe082';
          ctx.fillRect(x - offset + 8, baseY - h - 6, 14, 14);
        }
      } else if (trackDef.horizonType === 'snow') {
        // Jagged snow-capped peaks
        ctx.fillStyle = '#5c7fa3';
        ctx.beginPath();
        ctx.moveTo(x - offset - 6, baseY);
        ctx.lineTo(x - offset + step * 0.5, baseY - h - 10);
        ctx.lineTo(x - offset + step + 6, baseY);
        ctx.fill();
        ctx.fillStyle = '#eef8ff';
        ctx.beginPath();
        ctx.moveTo(x - offset + step * 0.5 - 7, baseY - h - 1);
        ctx.lineTo(x - offset + step * 0.5, baseY - h - 10);
        ctx.lineTo(x - offset + step * 0.5 + 7, baseY - h - 1);
        ctx.fill();
      } else if (trackDef.horizonType === 'city') {
        // Moonlit city skyline + neon windows
        ctx.fillStyle = '#161130';
        ctx.fillRect(x - offset + 1, baseY - h - 10, step - 2, h + 10);
        ctx.fillStyle = (idx % 2 === 0) ? '#ffe066' : '#38f2ff';
        for (var wy = baseY - h - 6; wy < baseY - 4; wy += 6) {
          if (((idx + wy) % 3) !== 0) {
            ctx.fillRect(x - offset + 6, wy, 4, 3);
            ctx.fillRect(x - offset + 16, wy, 4, 3);
          }
        }
      } else if (trackDef.horizonType === 'toybox') {
        var tcols = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#9b5de5'];
        ctx.fillStyle = tcols[Math.abs(idx) % tcols.length];
        ctx.fillRect(x - offset + 2, baseY - h, step - 4, h);
      }
    }
  };

  // Mode 7 ground scanline rasterizer for a viewport [vy .. vy + vh)
  Renderer.prototype.renderMode7Ground = function (track, camX, camY, camZ, camAngle, vy, vh, horizonY, focal, timeSec) {
    var W = INTERNAL_W;
    var tex = track.texPixels;
    var tSize = track.size;
    var tMask = tSize - 1;
    var tShift = (tSize === 2048) ? 11 : 10;
    var isRainbow = !!track.def.isRainbow;
    var fog = track.def.fogColor;
    var fogR = fog[0], fogG = fog[1], fogB = fog[2];

    var fx = Math.cos(camAngle);
    var fy = Math.sin(camAngle);
    var rx = -fy;
    var ry = fx;

    var groundRows = vh - horizonY;
    var cached = this.groundBuffers[groundRows];
    if (!cached) {
      var img = this.ctx.createImageData(W, groundRows);
      cached = { img: img, out32: new Uint32Array(img.data.buffer) };
      this.groundBuffers[groundRows] = cached;
    }
    var groundImg = cached.img;
    var out32 = cached.out32;
    var halfW = W * 0.5;

    // Fallback border color outside 0..1023
    var fallbackPixel = isRainbow ? ((255 << 24) | (36 << 16) | (10 << 8) | 12) : tex[0];

    for (var row = 0; row < groundRows; row++) {
      var dy = row + 1;
      var fwd = (camZ * focal) / dy;
      var stepScale = fwd / focal;
      var dWx = rx * stepScale;
      var dWy = ry * stepScale;

      var wx = camX + fx * fwd - dWx * halfW;
      var wy = camY + fy * fwd - dWy * halfW;

      // Subtle atmospheric distance fog near the horizon (fade first 22 scanlines)
      var fogAmt = row < 26 ? (1 - row / 26) * 0.55 : 0;
      var invFog = 1 - fogAmt;
      var rowOffset = row * W;

      for (var sx = 0; sx < W; sx++) {
        var ix = wx | 0;
        var iy = wy | 0;
        var pixel;
        if (ix >= 0 && ix < tSize && iy >= 0 && iy < tSize) {
          pixel = tex[(iy << tShift) | ix];
          if (isRainbow && (pixel >>> 24) === 0) {
            // Twinkling space void below Rainbow Collar Road
            var hash = ((ix * 73856093) ^ (iy * 19349663)) & 255;
            if (hash < 2) {
              pixel = 0xffffffff;
            } else {
              pixel = fallbackPixel;
            }
          }
        } else if (isRainbow) {
          pixel = fallbackPixel;
        } else {
          // Tile outer grass/sand/snow seamlessly past edges
          pixel = tex[((iy & tMask) << tShift) | (ix & tMask)];
        }

        if (fogAmt > 0.01) {
          var r = pixel & 255;
          var g = (pixel >> 8) & 255;
          var b = (pixel >> 16) & 255;
          r = (r * invFog + fogR * fogAmt) | 0;
          g = (g * invFog + fogG * fogAmt) | 0;
          b = (b * invFog + fogB * fogAmt) | 0;
          pixel = (255 << 24) | (b << 16) | (g << 8) | r;
        }

        out32[rowOffset + sx] = pixel;
        wx += dWx;
        wy += dWy;
      }
    }

    this.ctx.putImageData(groundImg, 0, vy + horizonY);
  };

  // Render a single camera viewport (used once for 1P, twice for 2P split-screen, or orbit cam for Title!)
  Renderer.prototype.renderViewport = function (opts) {
    var ctx = this.ctx;
    var track = opts.track;
    var sprites = window.MaxiCart.Sprites;
    var vy = opts.vy;
    var vh = opts.vh;
    var vw = INTERNAL_W;
    var horizonY = opts.horizonY;
    var focal = opts.focal;
    var camX = opts.camX;
    var camY = opts.camY;
    var camZ = opts.camZ;
    var camAngle = opts.camAngle;
    var timeSec = opts.timeSec;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, vy, vw, vh);
    ctx.clip();

    // 1. Skybox & Parallax Horizon
    this.drawSky(ctx, track.def, camAngle, vy, vw, horizonY, timeSec);

    // 2. Mode 7 Ground Plane
    this.renderMode7Ground(track, camX, camY, camZ, camAngle, vy, vh, horizonY, focal, timeSec);

    // 3. Gather & Depth-Sort All 3D Billboards (Painter's Algorithm back-to-front)
    var fx = Math.cos(camAngle);
    var fy = Math.sin(camAngle);
    var rx = -fy;
    var ry = fx;
    var halfW = vw * 0.5;
    var drawList = [];

    function projectPush(x, y, z, wWorld, hWorld, drawFn) {
      var dx = x - camX;
      var dy = y - camY;
      var fwd = dx * fx + dy * fy;
      if (fwd < 5 || fwd > 920) return;
      var side = dx * rx + dy * ry;
      var sx = halfW + (side / fwd) * focal;
      var scale = focal / fwd;
      var dw = wWorld * scale;
      if (sx + dw < -12 || sx - dw > vw + 12) return;
      var sy = vy + horizonY + ((camZ - z) / fwd) * focal;
      var dh = hWorld * scale;
      drawList.push({
        fwd: fwd,
        sx: sx,
        sy: sy,
        dw: dw,
        dh: dh,
        scale: scale,
        drawFn: drawFn
      });
    }

    // 3a. Trackside Scenery Props
    var props = track.props;
    for (var pi = 0; pi < props.length; pi++) {
      var pr = props[pi];
      var pImg = sprites.props[pr.type];
      if (!pImg) continue;
      (function (img, pScale) {
        projectPush(pr.x, pr.y, 0, 34 * pScale, 42 * pScale, function (s) {
          ctx.drawImage(img, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
        });
      })(pImg, pr.scale);
    }

    // 3b. Moving Track Hazards (Kitchen Roombas, Beach Crabs)
    var movers = opts.movers || [];
    for (var mi = 0; mi < movers.length; mi++) {
      var mv = movers[mi];
      var mImg = sprites.props[mv.type];
      if (!mImg) continue;
      (function (img) {
        projectPush(mv.x, mv.y, 0, 20, 22, function (s) {
          ctx.drawImage(img, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
        });
      })(mImg);
    }

    // 3c. Item Boxes (floating & gently bobbing!)
    var boxes = opts.itemBoxes || [];
    var boxBob = Math.sin(timeSec * 5) * 2.2 + 3.5;
    for (var bi = 0; bi < boxes.length; bi++) {
      var bx = boxes[bi];
      if (bx.cooldown > 0) continue;
      projectPush(bx.x, bx.y, boxBob, 14, 14, function (s) {
        ctx.drawImage(sprites.items.box, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
      });
    }

    // 3d. Collectible Paw Treats / Coins
    var coins = opts.coins || [];
    var coinBob = Math.sin(timeSec * 6.5) * 1.4 + 2.2;
    for (var ci = 0; ci < coins.length; ci++) {
      var cn = coins[ci];
      if (cn.cooldown > 0) continue;
      projectPush(cn.x, cn.y, coinBob, 9, 9, function (s) {
        ctx.drawImage(sprites.items.coin, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
      });
    }

    // 3e. Dropped Hazards (Yarn Balls) & Flying Projectiles (Tennis Balls, Squeaky Toys)
    var hazards = opts.hazards || [];
    for (var hi = 0; hi < hazards.length; hi++) {
      var hz = hazards[hi];
      var hImg = sprites.items[hz.type] || sprites.items.yarn;
      (function (img) {
        projectPush(hz.x, hz.y, hz.z || 0, 12, 12, function (s) {
          ctx.drawImage(img, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
        });
      })(hImg);
    }

    // 3f. Ghost Racer (Time Trial)
    if (opts.ghost && opts.ghost.visible) {
      var gh = opts.ghost;
      var ghSprites = sprites.karts[gh.charId];
      if (ghSprites) {
        var relG = gh.angle - camAngle;
        var gDir = ((Math.round((relG / (Math.PI * 2)) * 8) % 8) + 8) % 8;
        projectPush(gh.x, gh.y, 0, 17, 17, function (s) {
          ctx.save();
          ctx.globalAlpha = 0.45;
          ctx.drawImage(ghSprites[gDir][0], Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
          ctx.restore();
        });
      }
    }

    // 3g. All 10 Pet Karts!
    var karts = opts.karts || [];
    for (var ki = 0; ki < karts.length; ki++) {
      var k = karts[ki];
      (function (kart) {
        // Compute relative viewing angle for 8-direction kart sprite!
        var visualAngle = kart.angle + (kart.spinTimer > 0 ? kart.spinTimer * 18 : 0) + (kart.driftDir * 0.24);
        var rel = visualAngle - camAngle;
        var dirIdx = ((Math.round((rel / (Math.PI * 2)) * 8) % 8) + 8) % 8;
        var frameIdx = Math.floor(kart.animPhase) % 2;
        var kImg = sprites.karts[kart.charId][dirIdx][frameIdx];
        var shrink = kart.squirrelTimer > 0 ? 0.68 : 1.0;

        projectPush(kart.x, kart.y, kart.z, 17 * shrink, 17 * shrink, function (s) {
          var dx0 = Math.floor(s.sx - s.dw * 0.5);
          var dy0 = Math.floor(s.sy - s.dh);
          var dw = Math.ceil(s.dw);
          var dh = Math.ceil(s.dh);

          // Catnip Star rainbow aura!
          if (kart.starTimer > 0) {
            var starCols = ['#ff4d6d', '#ffd54f', '#4ade80', '#38bdf8', '#c084fc'];
            ctx.fillStyle = starCols[Math.floor(timeSec * 16) % starCols.length];
            ctx.globalAlpha = 0.42;
            ctx.fillRect(dx0 - 2, dy0 - 2, dw + 4, dh + 4);
            ctx.globalAlpha = 1;
          }

          ctx.drawImage(kImg, dx0, dy0, dw, dh);

          // Drift Mini-Turbo Sparks!
          if (kart.driftDir !== 0 && kart.driftCharge > 0.25) {
            var sparkCol = kart.driftCharge >= 1.15 ? '#ff7b00' : '#38e8ff';
            ctx.fillStyle = sparkCol;
            var spSize = Math.max(2, Math.floor(s.scale * 2.2));
            for (var sp = 0; sp < 3; sp++) {
              var jitterX = ((Math.sin(timeSec * 30 + sp * 2.1) * 0.35) * dw);
              ctx.fillRect(Math.floor(s.sx + jitterX), Math.floor(s.sy - spSize * 2), spSize, spSize);
            }
          }

          // Boost exhaust flame!
          if (kart.boostTimer > 0 && dirIdx === 0) {
            ctx.fillStyle = (Math.floor(timeSec * 24) % 2 === 0) ? '#ffea00' : '#ff5400';
            var fw = Math.max(3, Math.floor(dw * 0.16));
            var fh = Math.max(3, Math.floor(dh * 0.2));
            ctx.fillRect(Math.floor(s.sx - dw * 0.2), Math.floor(s.sy - fh), fw, fh);
            ctx.fillRect(Math.floor(s.sx + dw * 0.06), Math.floor(s.sy - fh), fw, fh);
          }

          // Squirrel distraction alert icon above head!
          if (kart.squirrelTimer > 0) {
            var sqSz = Math.max(8, Math.floor(dw * 0.45));
            ctx.drawImage(sprites.items.squirrel, Math.floor(s.sx - sqSz * 0.5), Math.floor(dy0 - sqSz - 2), sqSz, sqSz);
          }

          // Horn speech bubble ("WOOF!" / "MEOW!")
          if (kart.hornTimer > 0) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(Math.floor(s.sx - 16), Math.floor(dy0 - 13), 32, 10);
            ctx.fillStyle = '#111116';
            ctx.font = 'bold 7px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(kart.charDef.species === 'cat' ? 'MEOW!' : 'WOOF!', Math.floor(s.sx), Math.floor(dy0 - 6));
          }
        });
      })(k);
    }

    // Painter's sort farthest -> nearest
    drawList.sort(function (a, b) { return b.fwd - a.fwd; });
    for (var di = 0; di < drawList.length; di++) {
      drawList[di].drawFn(drawList[di]);
    }

    // 4. Per-Viewport Retro Pixel HUD (only during active race)
    if (opts.hudKart) {
      this.drawHUD(ctx, opts, vy, vh, vw);
    }

    ctx.restore();
  };

  Renderer.prototype.drawHUD = function (ctx, opts, vy, vh, vw) {
    var kart = opts.hudKart;
    var race = opts.race;
    var sprites = window.MaxiCart.Sprites;
    var compact = vh < 160;

    // Position Badge (Bottom-Left)
    var pos = kart.rank || 1;
    var suffix = pos === 1 ? 'st' : (pos === 2 ? 'nd' : (pos === 3 ? 'rd' : 'th'));
    var posColors = { 1: '#ffd700', 2: '#e2e8f0', 3: '#e09153' };
    ctx.fillStyle = 'rgba(10,14,28,0.72)';
    ctx.fillRect(6, vy + vh - (compact ? 30 : 42), compact ? 44 : 58, compact ? 24 : 34);
    ctx.strokeStyle = posColors[pos] || '#7aa6ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(6, vy + vh - (compact ? 30 : 42), compact ? 44 : 58, compact ? 24 : 34);

    ctx.fillStyle = posColors[pos] || '#ffffff';
    ctx.font = compact ? 'bold 15px monospace' : 'bold 22px monospace';
    ctx.textAlign = 'left';
    var posStr = String(pos);
    ctx.fillText(posStr, 11, vy + vh - (compact ? 12 : 16));
    var numW = ctx.measureText(posStr).width;
    ctx.font = compact ? 'bold 9px monospace' : 'bold 12px monospace';
    ctx.fillText(suffix, 12 + numW, vy + vh - (compact ? 17 : 23));

    // Character Portrait + Lap & Treat/Coin Counter (Top-Left)
    ctx.fillStyle = 'rgba(10,14,28,0.76)';
    ctx.fillRect(6, vy + 6, compact ? 124 : 148, compact ? 26 : 36);
    ctx.strokeStyle = kart.charDef.kartColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(6, vy + 6, compact ? 124 : 148, compact ? 26 : 36);

    var pSize = compact ? 22 : 30;
    ctx.drawImage(sprites.portraits[kart.charId], 9, vy + 9, pSize, pSize);

    ctx.fillStyle = '#ffffff';
    ctx.font = compact ? 'bold 9px monospace' : 'bold 11px monospace';
    ctx.textAlign = 'left';
    var dispLap = Math.min(kart.lap, race.totalLaps);
    ctx.fillText('LAP ' + dispLap + '/' + race.totalLaps, 14 + pSize, vy + (compact ? 17 : 20));

    // Treat/Coin count
    ctx.drawImage(sprites.items.coin, 13 + pSize, vy + (compact ? 19 : 24), 10, 10);
    ctx.fillStyle = '#ffd54f';
    ctx.fillText('x' + kart.coins, 26 + pSize, vy + (compact ? 28 : 34));

    // Speed & Drift Gauge (Bottom-Center-Left)
    var barX = compact ? 56 : 72;
    var barY = vy + vh - (compact ? 16 : 20);
    var barW = compact ? 70 : 96;
    ctx.fillStyle = 'rgba(10,14,28,0.75)';
    ctx.fillRect(barX, barY, barW, 10);
    var spdFrac = Math.max(0, Math.min(1, kart.speed / (kart.maxSpeed * 1.15)));
    ctx.fillStyle = kart.boostTimer > 0 ? '#ff6b00' : (kart.driftCharge >= 1.15 ? '#ff9e00' : (kart.driftCharge > 0.25 ? '#38e8ff' : '#4ade80'));
    ctx.fillRect(barX + 1, barY + 1, Math.floor((barW - 2) * spdFrac), 8);
    ctx.strokeStyle = '#7aa6ff';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, 10);

    // Item Roulette Box (Top-Center)
    if (race.mode !== 'tt') {
      var boxSz = compact ? 28 : 36;
      var bx0 = Math.floor(vw * 0.5 - boxSz * 0.5);
      var by0 = vy + 5;
      ctx.fillStyle = 'rgba(12,18,36,0.84)';
      ctx.fillRect(bx0, by0, boxSz, boxSz);
      ctx.strokeStyle = kart.itemSpinTimer > 0 ? '#ffd54f' : '#a8c4ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx0, by0, boxSz, boxSz);

      var showItem = kart.itemSpinTimer > 0 ? kart.itemSpinPreview : kart.item;
      if (showItem && sprites.items[showItem]) {
        ctx.drawImage(sprites.items[showItem], bx0 + 4, by0 + 4, boxSz - 8, boxSz - 8);
        if (kart.itemCharges > 1 && kart.itemSpinTimer <= 0) {
          ctx.fillStyle = '#ffd54f';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'right';
          ctx.fillText('x' + kart.itemCharges, bx0 + boxSz - 2, by0 + boxSz - 2);
        }
        if (!compact && kart.itemSpinTimer <= 0 && ITEM_LABELS[showItem]) {
          ctx.fillStyle = '#ffe880';
          ctx.font = 'bold 8px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(ITEM_LABELS[showItem], bx0 + boxSz * 0.5, by0 + boxSz + 9);
        }
      }
    }

    // Race Timer (Top-Right below quick buttons or shifted left of quick buttons)
    var tStr = formatMs(race.elapsedMs);
    ctx.fillStyle = 'rgba(10,14,28,0.72)';
    ctx.fillRect(vw - 92, vy + (compact ? 6 : 26), 86, 16);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(tStr, vw - 10, vy + (compact ? 18 : 38));

    // Corner Minimap (Bottom-Right)
    if (opts.showMinimap) {
      var mmSz = compact ? 52 : 76;
      var mmX = vw - mmSz - 8;
      var mmY = vy + vh - mmSz - 6;
      ctx.fillStyle = 'rgba(8,12,24,0.68)';
      ctx.fillRect(mmX - 2, mmY - 2, mmSz + 4, mmSz + 4);
      ctx.strokeStyle = '#5c78c2';
      ctx.lineWidth = 1;
      ctx.strokeRect(mmX - 2, mmY - 2, mmSz + 4, mmSz + 4);
      ctx.drawImage(opts.track.minimap, mmX, mmY, mmSz, mmSz);

      // Draw all 10 racer dots on minimap
      var karts = opts.karts;
      for (var k = 0; k < karts.length; k++) {
        var rk = karts[k];
        var dotX = mmX + (rk.x / opts.track.size) * mmSz;
        var dotY = mmY + (rk.y / opts.track.size) * mmSz;
        var isMe = rk === kart;
        ctx.fillStyle = isMe ? '#ffffff' : rk.charDef.kartColor;
        var rSz = isMe ? 4 : 3;
        ctx.fillRect(Math.floor(dotX - rSz * 0.5), Math.floor(dotY - rSz * 0.5), rSz, rSz);
      }
    }

    // Countdown Lights ("3, 2, 1, GO!")
    if (race.countdownTimer > 0 || race.goBannerTimer > 0) {
      var msg = race.goBannerTimer > 0 ? 'GO!' : String(Math.ceil(race.countdownTimer));
      var col = race.goBannerTimer > 0 ? '#4ade80' : (msg === '1' ? '#ffd54f' : '#ff595e');
      ctx.fillStyle = '#000000';
      ctx.font = compact ? 'bold 28px monospace' : 'bold 42px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(msg, vw * 0.5 + 2, vy + vh * 0.45 + 2);
      ctx.fillStyle = col;
      ctx.fillText(msg, vw * 0.5, vy + vh * 0.45);
    }

    // Banners: FINAL LAP / WRONG WAY / FINISHED!
    if (kart.wrongWayTimer > 0.7 && !kart.finished) {
      ctx.fillStyle = '#ff3b3b';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('WRONG WAY!', vw * 0.5, vy + vh * 0.35);
    } else if (kart.bannerTimer > 0 && kart.bannerText) {
      ctx.fillStyle = '#000';
      ctx.font = compact ? 'bold 15px monospace' : 'bold 22px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(kart.bannerText, vw * 0.5 + 2, vy + vh * 0.34 + 2);
      ctx.fillStyle = '#ffd54f';
      ctx.fillText(kart.bannerText, vw * 0.5, vy + vh * 0.34);
    }
  };

  function formatMs(ms) {
    var totalSec = Math.max(0, ms / 1000);
    var mins = Math.floor(totalSec / 60);
    var secs = Math.floor(totalSec % 60);
    var hund = Math.floor((totalSec * 100) % 100);
    return mins + ':' + (secs < 10 ? '0' : '') + secs + '.' + (hund < 10 ? '0' : '') + hund;
  }

  Renderer.prototype.renderSplitDivider = function () {
    this.ctx.fillStyle = '#0b0e1a';
    this.ctx.fillRect(0, 134, INTERNAL_W, 2);
    this.ctx.fillStyle = '#ffd54f';
    this.ctx.fillRect(0, 134, INTERNAL_W, 1);
  };

  window.MaxiCart.Renderer = Renderer;
  window.MaxiCart.formatMs = formatMs;
})();
