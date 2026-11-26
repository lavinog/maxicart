/* MaxiCart — 2 Cups / 8 Themed Tracks (2048x2048 Grand Scale for Sweeping Curves & Long Straights) */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  var TEX_SIZE = 2048;
  var TERRAIN = {
    OFFROAD: 0,
    ROAD: 1,
    CURB: 2,
    BOOST: 3,
    JUMP: 4,
    HAZARD_SLOW: 5,
    ICE: 6,
    FALL_VOID: 7,
    WALL: 8
  };

  var CUPS = [
    {
      id: 'puppy',
      name: 'Puppy Cup',
      subtitle: 'Sunny parks, kitchen tiles, beach boardwalks & backyard mud!',
      tracks: ['bark_park', 'kitchen_tile', 'sandy_paws', 'backyard_mud']
    },
    {
      id: 'zoomies',
      name: 'Zoomies Cup',
      subtitle: 'Snowy peaks, moonlit alleys, toybox turns & cosmic rainbow speed!',
      tracks: ['husky_peaks', 'midnight_alley', 'toybox_speedway', 'rainbow_collar']
    }
  ];

  // Control points normalized in [0.11 .. 0.89] of TEX_SIZE (2048x2048)
  // Designed with generous straightaways for boost items & heavy-racer top speed, plus wide flowing corners!
  var TRACK_DEFS = [
    {
      id: 'bark_park',
      cup: 'puppy',
      name: 'Bark Park',
      tagline: 'Wide sunny circuit with long straights & sweeping park bends!',
      musicTheme: 'sunny',
      roadWidth: 118,
      skyTop: '#2b8cff',
      skyBot: '#9fe3ff',
      horizonColor: '#56a847',
      horizonType: 'park',
      fogColor: [165, 224, 255],
      offroadPalette: ['#3d9941', '#358a39', '#49ab4d', '#2f7d33'],
      roadPalette: ['#5e6673', '#565e6b', '#67707e'],
      curbColors: ['#e63946', '#f7f7f7'],
      propTypes: ['tree_oak', 'hydrant', 'doghouse'],
      boostIndices: [0.12, 0.36, 0.72, 0.90],
      jumpIndices: [],
      itemBoxIndices: [0.16, 0.44, 0.76],
      mudPatches: [],
      icePatches: [],
      movers: [],
      points: [
        [0.18, 0.80], [0.16, 0.50], [0.18, 0.22], [0.42, 0.15],
        [0.72, 0.16], [0.86, 0.32], [0.82, 0.54], [0.64, 0.62],
        [0.78, 0.80], [0.52, 0.86]
      ]
    },
    {
      id: 'kitchen_tile',
      cup: 'puppy',
      name: 'Kitchen Tile Dash',
      tagline: 'Long tiled straightaways, cozy rug boosts & roaming Roombas!',
      musicTheme: 'bouncy',
      roadWidth: 112,
      skyTop: '#dfe6f2',
      skyBot: '#f5efe6',
      horizonColor: '#b8a898',
      horizonType: 'kitchen',
      fogColor: [232, 226, 218],
      offroadPalette: ['#8a8279', '#7f776e', '#948c83', '#756d65'],
      roadPalette: ['#a8a39d', '#9c9791', '#b5b0aa'],
      curbColors: ['#3b4252', '#d8dee9'],
      tileStyle: 'kitchen',
      propTypes: ['stool', 'doghouse'],
      boostIndices: [0.11, 0.35, 0.62, 0.87],
      jumpIndices: [],
      itemBoxIndices: [0.15, 0.42, 0.72],
      mudPatches: [
        { s: 0.29, side: 0.26, r: 34, color: '#58b4e8' },
        { s: 0.75, side: -0.26, r: 34, color: '#58b4e8' }
      ],
      icePatches: [],
      movers: [
        { type: 'roomba', s: 0.25, amp: 32, speed: 1.4, phase: 0 },
        { type: 'roomba', s: 0.57, amp: 34, speed: 1.6, phase: 2.1 },
        { type: 'roomba', s: 0.84, amp: 30, speed: 1.3, phase: 4.0 }
      ],
      points: [
        [0.16, 0.82], [0.15, 0.50], [0.16, 0.18], [0.46, 0.15],
        [0.64, 0.34], [0.84, 0.20], [0.87, 0.52], [0.84, 0.82],
        [0.56, 0.84], [0.36, 0.85]
      ]
    },
    {
      id: 'sandy_paws',
      cup: 'puppy',
      name: 'Sandy Paws Beach',
      tagline: 'Wide boardwalk straightaways, palm shade, surf & beach crabs!',
      musicTheme: 'groove',
      roadWidth: 114,
      skyTop: '#1ca3ec',
      skyBot: '#ffd285',
      horizonColor: '#1995ad',
      horizonType: 'beach',
      fogColor: [242, 212, 162],
      offroadPalette: ['#ebd197', '#e0c484', '#f2da9e', '#32b8cc'],
      roadPalette: ['#b8834b', '#a8743e', '#c79156'],
      curbColors: ['#ffd54f', '#2ec4b6'],
      tileStyle: 'boardwalk',
      propTypes: ['palm', 'umbrella'],
      boostIndices: [0.14, 0.37, 0.74, 0.91],
      jumpIndices: [0.54],
      itemBoxIndices: [0.18, 0.46, 0.80],
      mudPatches: [{ s: 0.63, side: 0.34, r: 36, color: '#29b6cc' }],
      icePatches: [],
      movers: [
        { type: 'crab', s: 0.31, amp: 34, speed: 1.9, phase: 0.5 },
        { type: 'crab', s: 0.82, amp: 32, speed: 2.0, phase: 3.1 }
      ],
      points: [
        [0.18, 0.80], [0.15, 0.48], [0.22, 0.18], [0.54, 0.15],
        [0.84, 0.22], [0.86, 0.54], [0.64, 0.56], [0.76, 0.82],
        [0.48, 0.86], [0.28, 0.84]
      ]
    },
    {
      id: 'backyard_mud',
      cup: 'puppy',
      name: 'Backyard Mudway',
      tagline: 'Fast dirt straights, ramp jumps & big squishy mud pits!',
      musicTheme: 'sunny',
      roadWidth: 110,
      skyTop: '#3e8ede',
      skyBot: '#b6e2a1',
      horizonColor: '#5c4028',
      horizonType: 'park',
      fogColor: [188, 218, 178],
      offroadPalette: ['#4a7a34', '#3f6b2b', '#578a3e', '#694a2e'],
      roadPalette: ['#9e7144', '#8f6338', '#ad7e4e'],
      curbColors: ['#d97706', '#fef3c7'],
      propTypes: ['doghouse', 'tree_oak', 'hydrant'],
      boostIndices: [0.10, 0.42, 0.70, 0.90],
      jumpIndices: [0.30, 0.80],
      itemBoxIndices: [0.15, 0.48, 0.76],
      mudPatches: [
        { s: 0.24, side: -0.25, r: 36, color: '#59371c' },
        { s: 0.56, side: 0.24, r: 38, color: '#59371c' },
        { s: 0.86, side: 0.0, r: 34, color: '#59371c' }
      ],
      icePatches: [],
      movers: [],
      points: [
        [0.18, 0.82], [0.16, 0.50], [0.30, 0.40], [0.20, 0.16],
        [0.54, 0.15], [0.84, 0.20], [0.86, 0.52], [0.68, 0.64],
        [0.78, 0.84], [0.46, 0.86]
      ]
    },
    {
      id: 'husky_peaks',
      cup: 'zoomies',
      name: 'Husky Snow Peaks',
      tagline: "Maxi & Tito's grand snowy highway with sweeping icy drifts!",
      musicTheme: 'groove',
      roadWidth: 112,
      skyTop: '#1e3c72',
      skyBot: '#a7d8ff',
      horizonColor: '#d9f0ff',
      horizonType: 'snow',
      fogColor: [195, 228, 255],
      offroadPalette: ['#e6f4ff', '#d5ebfc', '#f2faff', '#c3e0f7'],
      roadPalette: ['#6c88a8', '#5e7a9c', '#7c98b8'],
      curbColors: ['#38bdf8', '#ffffff'],
      propTypes: ['pine_snow', 'snowman'],
      boostIndices: [0.12, 0.40, 0.66, 0.89],
      jumpIndices: [0.48],
      itemBoxIndices: [0.16, 0.50, 0.80],
      mudPatches: [],
      icePatches: [
        { s: 0.24, len: 0.11 },
        { s: 0.68, len: 0.12 }
      ],
      movers: [],
      points: [
        [0.16, 0.80], [0.15, 0.44], [0.20, 0.16], [0.50, 0.16],
        [0.64, 0.32], [0.85, 0.20], [0.87, 0.52], [0.72, 0.66],
        [0.80, 0.84], [0.44, 0.86]
      ]
    },
    {
      id: 'midnight_alley',
      cup: 'zoomies',
      name: 'Midnight Cat Alley',
      tagline: "Bella's neon rooftop speedway with turbo straightaways!",
      musicTheme: 'epic',
      roadWidth: 106,
      skyTop: '#0b0c24',
      skyBot: '#2e1a54',
      horizonColor: '#191338',
      horizonType: 'city',
      fogColor: [36, 22, 68],
      offroadPalette: ['#1c1836', '#16122b', '#231e42', '#2b244f'],
      roadPalette: ['#3b3d52', '#323447', '#464963'],
      curbColors: ['#ff2e97', '#38f2ff'],
      propTypes: ['neon_cat'],
      boostIndices: [0.10, 0.36, 0.62, 0.86],
      jumpIndices: [0.28, 0.72],
      itemBoxIndices: [0.15, 0.44, 0.76],
      mudPatches: [],
      icePatches: [],
      movers: [
        { type: 'roomba', s: 0.54, amp: 30, speed: 2.0, phase: 1.2 }
      ],
      points: [
        [0.16, 0.82], [0.15, 0.48], [0.28, 0.38], [0.18, 0.16],
        [0.54, 0.15], [0.84, 0.18], [0.87, 0.48], [0.64, 0.58],
        [0.82, 0.82], [0.46, 0.86]
      ]
    },
    {
      id: 'toybox_speedway',
      cup: 'zoomies',
      name: 'Toybox Speedway',
      tagline: 'Giant checkered playroom straightaways & rapid boost strips!',
      musicTheme: 'bouncy',
      roadWidth: 108,
      skyTop: '#ff9a5a',
      skyBot: '#ffe699',
      horizonColor: '#ff6b6b',
      horizonType: 'toybox',
      fogColor: [255, 224, 158],
      offroadPalette: ['#4ecdc4', '#45b7af', '#ffd166', '#ef476f'],
      roadPalette: ['#f0f3fa', '#d8e0f0', '#e4eaf7'],
      curbColors: ['#ff595e', '#ffca3a'],
      tileStyle: 'checker',
      propTypes: ['toy_block'],
      boostIndices: [0.10, 0.32, 0.58, 0.84],
      jumpIndices: [0.22, 0.72],
      itemBoxIndices: [0.14, 0.45, 0.78],
      mudPatches: [],
      icePatches: [],
      movers: [],
      points: [
        [0.16, 0.82], [0.15, 0.46], [0.18, 0.16], [0.44, 0.16],
        [0.50, 0.40], [0.68, 0.16], [0.86, 0.24], [0.85, 0.58],
        [0.72, 0.84], [0.42, 0.86]
      ]
    },
    {
      id: 'rainbow_collar',
      cup: 'zoomies',
      name: 'Rainbow Collar Road',
      tagline: 'Epic cosmic highway with blazing straights & starry turns!',
      musicTheme: 'epic',
      roadWidth: 102,
      isRainbow: true,
      skyTop: '#050514',
      skyBot: '#181040',
      horizonColor: '#0a0824',
      horizonType: 'space',
      fogColor: [18, 12, 52],
      offroadPalette: ['#000000'],
      roadPalette: ['#ff4d6d', '#ff9e00', '#ffd54f', '#4ade80', '#38bdf8', '#a855f7'],
      curbColors: ['#fff6b0', '#ffffff'],
      propTypes: ['rainbow_pillar'],
      boostIndices: [0.11, 0.34, 0.55, 0.76, 0.91],
      jumpIndices: [0.24, 0.65],
      itemBoxIndices: [0.15, 0.44, 0.73],
      mudPatches: [],
      icePatches: [],
      movers: [],
      points: [
        [0.16, 0.80], [0.14, 0.42], [0.28, 0.15], [0.58, 0.18],
        [0.82, 0.16], [0.88, 0.46], [0.68, 0.56], [0.82, 0.80],
        [0.52, 0.87], [0.32, 0.76]
      ]
    }
  ];

  // Deterministic pseudo-random for crisp repeatable pixel textures & prop placement
  function mulberry32(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function catmullRom(p0, p1, p2, p3, t) {
    var t2 = t * t;
    var t3 = t2 * t;
    return 0.5 * (
      (2 * p1) +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3
    );
  }

  function buildWaypoints(normPoints) {
    var n = normPoints.length;
    var samplesPerSeg = 36;
    var raw = [];
    for (var i = 0; i < n; i++) {
      var p0 = normPoints[(i - 1 + n) % n];
      var p1 = normPoints[i];
      var p2 = normPoints[(i + 1) % n];
      var p3 = normPoints[(i + 2) % n];
      for (var j = 0; j < samplesPerSeg; j++) {
        var t = j / samplesPerSeg;
        var x = catmullRom(p0[0], p1[0], p2[0], p3[0], t) * TEX_SIZE;
        var y = catmullRom(p0[1], p1[1], p2[1], p3[1], t) * TEX_SIZE;
        raw.push({ x: x, y: y });
      }
    }
    var totalLen = 0;
    var m = raw.length;
    var waypoints = [];
    for (var k = 0; k < m; k++) {
      var cur = raw[k];
      var nxt = raw[(k + 1) % m];
      var prv = raw[(k - 1 + m) % m];
      var dx = nxt.x - prv.x;
      var dy = nxt.y - prv.y;
      var len = Math.hypot(dx, dy) || 1;
      var tx = dx / len;
      var ty = dy / len;
      var nx = -ty;
      var ny = tx;
      var segDist = Math.hypot(nxt.x - cur.x, nxt.y - cur.y);
      waypoints.push({
        x: cur.x,
        y: cur.y,
        tx: tx,
        ty: ty,
        nx: nx,
        ny: ny,
        angle: Math.atan2(ty, tx),
        dist: totalLen,
        s: 0
      });
      totalLen += segDist;
    }
    for (var q = 0; q < m; q++) {
      waypoints[q].s = waypoints[q].dist / totalLen;
    }
    return { waypoints: waypoints, totalLen: totalLen };
  }

  function sampleAtS(waypoints, s) {
    s = ((s % 1) + 1) % 1;
    var idx = Math.floor(s * waypoints.length) % waypoints.length;
    return waypoints[idx];
  }

  var trackCache = {};

  function buildTrack(trackId) {
    if (trackCache[trackId]) return trackCache[trackId];
    var def = null;
    for (var i = 0; i < TRACK_DEFS.length; i++) {
      if (TRACK_DEFS[i].id === trackId) { def = TRACK_DEFS[i]; break; }
    }
    if (!def) def = TRACK_DEFS[0];

    var rand = mulberry32(trackId.split('').reduce(function (a, ch) { return a * 31 + ch.charCodeAt(0); }, 7));
    var spline = buildWaypoints(def.points);
    var waypoints = spline.waypoints;
    var W = TEX_SIZE;
    var H = TEX_SIZE;

    var texCanvas = document.createElement('canvas');
    texCanvas.width = W;
    texCanvas.height = H;
    var ctx = texCanvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    // 1. Paint off-road pixel pattern (or transparent void for Rainbow Collar Road!)
    if (def.isRainbow) {
      ctx.clearRect(0, 0, W, H);
    } else {
      ctx.fillStyle = def.offroadPalette[0];
      ctx.fillRect(0, 0, W, H);
      var tileStep = def.tileStyle === 'kitchen' ? 24 : 16;
      for (var ty = 0; ty < H; ty += tileStep) {
        for (var tx = 0; tx < W; tx += tileStep) {
          if (def.tileStyle === 'kitchen') {
            var plankOffset = ((ty / tileStep) % 2) * 36;
            var col = def.offroadPalette[Math.floor(rand() * def.offroadPalette.length)];
            ctx.fillStyle = col;
            ctx.fillRect(tx, ty, tileStep, tileStep - 2);
            ctx.fillStyle = '#5e5750';
            ctx.fillRect(tx, ty + tileStep - 2, tileStep, 2);
            if (((tx + plankOffset) % 72) === 0) {
              ctx.fillRect(tx, ty, 2, tileStep);
            }
          } else if (def.tileStyle === 'checker') {
            var ci = (((tx / tileStep) + (ty / tileStep)) & 1) ? 0 : 1;
            ctx.fillStyle = def.offroadPalette[ci];
            ctx.fillRect(tx, ty, tileStep, tileStep);
            if (rand() < 0.08) {
              ctx.fillStyle = def.offroadPalette[2 + (Math.floor(rand() * 2))];
              ctx.fillRect(tx + 3, ty + 3, 8, 8);
            }
          } else {
            if (rand() < 0.45) {
              ctx.fillStyle = def.offroadPalette[1 + Math.floor(rand() * (def.offroadPalette.length - 1))];
              ctx.fillRect(tx, ty, 6 + Math.floor(rand() * 8), 6 + Math.floor(rand() * 8));
            }
          }
        }
      }
      if (def.id === 'sandy_paws') {
        ctx.strokeStyle = '#1ca3c7';
        ctx.lineWidth = 180;
        ctx.strokeRect(0, 0, W, H);
        ctx.strokeStyle = '#6fe3f2';
        ctx.lineWidth = 14;
        ctx.strokeRect(94, 94, W - 188, H - 188);
      }
    }

    // 2. Build terrain map canvas
    var maskCanvas = document.createElement('canvas');
    maskCanvas.width = W;
    maskCanvas.height = H;
    var mctx = maskCanvas.getContext('2d');
    mctx.imageSmoothingEnabled = false;
    mctx.fillStyle = def.isRainbow ? 'rgb(7,0,0)' : 'rgb(0,0,0)';
    mctx.fillRect(0, 0, W, H);

    if (!def.isRainbow) {
      mctx.strokeStyle = 'rgb(8,0,0)';
      mctx.lineWidth = 48;
      mctx.strokeRect(24, 24, W - 48, H - 48);
    }

    function traceSpline(c2d) {
      c2d.beginPath();
      c2d.moveTo(waypoints[0].x, waypoints[0].y);
      for (var wi = 1; wi < waypoints.length; wi++) {
        c2d.lineTo(waypoints[wi].x, waypoints[wi].y);
      }
      c2d.closePath();
    }

    var rw = def.roadWidth;

    // 3. Draw Curbs
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    mctx.lineJoin = 'round';
    mctx.lineCap = 'round';

    traceSpline(mctx);
    mctx.strokeStyle = 'rgb(2,0,0)';
    mctx.lineWidth = rw + 22;
    mctx.stroke();

    for (var ci2 = 0; ci2 < waypoints.length; ci2++) {
      var a = waypoints[ci2];
      var b = waypoints[(ci2 + 1) % waypoints.length];
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = def.curbColors[Math.floor(ci2 / 2) % 2];
      ctx.lineWidth = rw + 22;
      ctx.stroke();
    }

    // 4. Draw Main Road surface
    traceSpline(mctx);
    mctx.strokeStyle = 'rgb(1,0,0)';
    mctx.lineWidth = rw;
    mctx.stroke();

    if (def.isRainbow) {
      var cols = def.roadPalette;
      var stripW = rw / cols.length;
      for (var si = 0; si < waypoints.length; si++) {
        var wa = waypoints[si];
        var wb = waypoints[(si + 1) % waypoints.length];
        for (var band = 0; band < cols.length; band++) {
          var off = -rw * 0.5 + (band + 0.5) * stripW;
          ctx.beginPath();
          ctx.moveTo(wa.x + wa.nx * off, wa.y + wa.ny * off);
          ctx.lineTo(wb.x + wb.nx * off, wb.y + wb.ny * off);
          ctx.strokeStyle = cols[(band + Math.floor(si / 6)) % cols.length];
          ctx.lineWidth = stripW + 3;
          ctx.stroke();
        }
      }
    } else {
      traceSpline(ctx);
      ctx.strokeStyle = def.roadPalette[0];
      ctx.lineWidth = rw;
      ctx.stroke();

      for (var ri = 0; ri < waypoints.length; ri++) {
        var p = waypoints[ri];
        var pNext = waypoints[(ri + 1) % waypoints.length];
        if (def.tileStyle === 'boardwalk') {
          ctx.beginPath();
          ctx.moveTo(p.x - p.nx * (rw * 0.48), p.y - p.ny * (rw * 0.48));
          ctx.lineTo(p.x + p.nx * (rw * 0.48), p.y + p.ny * (rw * 0.48));
          ctx.strokeStyle = (ri % 2 === 0) ? '#8a5a2b' : '#c99357';
          ctx.lineWidth = 3;
          ctx.stroke();
        } else if (def.tileStyle === 'kitchen') {
          if (ri % 3 === 0) {
            ctx.beginPath();
            ctx.moveTo(p.x - p.nx * (rw * 0.48), p.y - p.ny * (rw * 0.48));
            ctx.lineTo(p.x + p.nx * (rw * 0.48), p.y + p.ny * (rw * 0.48));
            ctx.strokeStyle = '#78736d';
            ctx.lineWidth = 3;
            ctx.stroke();
          }
        } else if (def.tileStyle === 'checker') {
          if (ri % 2 === 0) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pNext.x, pNext.y);
            ctx.strokeStyle = '#cdd6eb';
            ctx.lineWidth = rw * 0.5;
            ctx.stroke();
          }
        }
        if (ri % 4 < 2) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pNext.x, pNext.y);
          ctx.strokeStyle = def.id === 'midnight_alley' ? '#38f2ff' : 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 5;
          ctx.stroke();
        }
      }
    }

    // 5. Ice patches
    (def.icePatches || []).forEach(function (ice) {
      var startIdx = Math.floor(ice.s * waypoints.length);
      var count = Math.max(5, Math.floor(ice.len * waypoints.length));
      ctx.beginPath();
      mctx.beginPath();
      for (var j = 0; j <= count; j++) {
        var wp = waypoints[(startIdx + j) % waypoints.length];
        if (j === 0) { ctx.moveTo(wp.x, wp.y); mctx.moveTo(wp.x, wp.y); }
        else { ctx.lineTo(wp.x, wp.y); mctx.lineTo(wp.x, wp.y); }
      }
      ctx.strokeStyle = '#9ce4ff';
      ctx.lineWidth = rw * 0.86;
      ctx.stroke();
      ctx.strokeStyle = '#d4f5ff';
      ctx.lineWidth = rw * 0.42;
      ctx.stroke();

      mctx.strokeStyle = 'rgb(6,0,0)';
      mctx.lineWidth = rw * 0.86;
      mctx.stroke();
    });

    // 6. Mud / Water puddles
    (def.mudPatches || []).forEach(function (mp) {
      var wp = sampleAtS(waypoints, mp.s);
      var mx = wp.x + wp.nx * (rw * mp.side);
      var my = wp.y + wp.ny * (rw * mp.side);
      ctx.fillStyle = mp.color;
      ctx.beginPath();
      ctx.arc(mx, my, mp.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.arc(mx - mp.r * 0.25, my - mp.r * 0.25, mp.r * 0.35, 0, Math.PI * 2);
      ctx.fill();

      mctx.fillStyle = 'rgb(5,0,0)';
      mctx.beginPath();
      mctx.arc(mx, my, mp.r, 0, Math.PI * 2);
      mctx.fill();
    });

    // 7. Boost Pads (generous strips along straightaways!)
    (def.boostIndices || []).forEach(function (bs) {
      var wp = sampleAtS(waypoints, bs);
      ctx.save();
      ctx.translate(wp.x, wp.y);
      ctx.rotate(wp.angle);
      var bw = 46, bh = rw * 0.56;
      if (def.id === 'kitchen_tile') {
        ctx.fillStyle = '#c94c4c';
        ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
        ctx.fillStyle = '#ffd54f';
        ctx.fillRect(-bw * 0.38, -bh * 0.38, bw * 0.76, bh * 0.76);
      } else {
        ctx.fillStyle = '#ff5400';
        ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
        ctx.fillStyle = '#ffea00';
        ctx.fillRect(-bw * 0.28, -bh * 0.42, bw * 0.56, bh * 0.84);
        ctx.fillStyle = '#38f2ff';
        ctx.fillRect(4, -bh * 0.28, 12, bh * 0.56);
      }
      ctx.restore();

      mctx.save();
      mctx.translate(wp.x, wp.y);
      mctx.rotate(wp.angle);
      mctx.fillStyle = 'rgb(3,0,0)';
      mctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
      mctx.restore();
    });

    // 8. Jump Pads
    (def.jumpIndices || []).forEach(function (js) {
      var wp = sampleAtS(waypoints, js);
      ctx.save();
      ctx.translate(wp.x, wp.y);
      ctx.rotate(wp.angle);
      var jw = 34, jh = rw * 0.72;
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(-jw * 0.5, -jh * 0.5, jw, jh);
      ctx.fillStyle = '#1b1d26';
      for (var st = -jh * 0.45; st < jh * 0.45; st += 14) {
        ctx.fillRect(-jw * 0.5, st, jw, 6);
      }
      ctx.restore();

      mctx.save();
      mctx.translate(wp.x, wp.y);
      mctx.rotate(wp.angle);
      mctx.fillStyle = 'rgb(4,0,0)';
      mctx.fillRect(-jw * 0.5, -jh * 0.5, jw, jh);
      mctx.restore();
    });

    // 9. Checkered Start / Finish Line at waypoint[0]
    var startWp = waypoints[0];
    ctx.save();
    ctx.translate(startWp.x, startWp.y);
    ctx.rotate(startWp.angle);
    var sq = 10;
    var halfW = rw * 0.5;
    for (var row = -2; row < 2; row++) {
      for (var col2 = -Math.ceil(halfW / sq); col2 < Math.ceil(halfW / sq); col2++) {
        ctx.fillStyle = ((row + col2) & 1) ? '#111116' : '#ffffff';
        ctx.fillRect(row * sq, col2 * sq, sq, sq);
      }
    }
    ctx.restore();

    var imgData = ctx.getImageData(0, 0, W, H);
    var texPixels = new Uint32Array(imgData.data.buffer);
    var maskData = mctx.getImageData(0, 0, W, H).data;
    var terrain = new Uint8Array(W * H);
    for (var pi = 0; pi < W * H; pi++) {
      terrain[pi] = maskData[pi * 4];
    }

    // 10. Place Item Box rows (5 wide across the grander road!)
    var itemBoxes = [];
    (def.itemBoxIndices || []).forEach(function (sPos) {
      var wp = sampleAtS(waypoints, sPos);
      [-0.36, -0.18, 0, 0.18, 0.36].forEach(function (lane) {
        itemBoxes.push({
          x: wp.x + wp.nx * (rw * lane),
          y: wp.y + wp.ny * (rw * lane),
          cooldown: 0
        });
      });
    });

    // 11. Place Collectible Paw Treats / Coins in lines along straights & curves
    var coins = [];
    for (var cStep = 0.05; cStep < 0.96; cStep += 0.10) {
      var laneSide = (Math.floor(cStep * 20) % 2 === 0) ? -0.22 : 0.22;
      for (var cc = 0; cc < 4; cc++) {
        var wpCoin = sampleAtS(waypoints, cStep + cc * 0.011);
        coins.push({
          x: wpCoin.x + wpCoin.nx * (rw * laneSide),
          y: wpCoin.y + wpCoin.ny * (rw * laneSide),
          cooldown: 0
        });
      }
    }

    // 12. Place Trackside Props safely outside the wider road
    var props = [];
    var propStep = 10;
    for (var wi2 = 0; wi2 < waypoints.length; wi2 += propStep) {
      var wp2 = waypoints[wi2];
      var sides = [-1, 1];
      for (var si2 = 0; si2 < sides.length; si2++) {
        var distOut = rw * 0.5 + 38 + rand() * 58;
        var px2 = wp2.x + wp2.nx * sides[si2] * distOut;
        var py2 = wp2.y + wp2.ny * sides[si2] * distOut;
        if (px2 < 48 || px2 > W - 48 || py2 < 48 || py2 > H - 48) continue;
        var tCode = terrain[(Math.floor(py2) * W) + Math.floor(px2)];
        if ((!def.isRainbow && tCode === TERRAIN.OFFROAD) || (def.isRainbow && tCode === TERRAIN.FALL_VOID && distOut < rw * 0.5 + 48)) {
          var pType = def.propTypes[Math.floor(rand() * def.propTypes.length)];
          props.push({
            x: px2,
            y: py2,
            type: pType,
            scale: 0.9 + rand() * 0.4
          });
        }
      }
    }

    // 13. Build crisp 96x96 Minimap canvas
    var miniCanvas = document.createElement('canvas');
    miniCanvas.width = 96;
    miniCanvas.height = 96;
    var mn = miniCanvas.getContext('2d');
    mn.imageSmoothingEnabled = false;
    mn.clearRect(0, 0, 96, 96);
    mn.lineJoin = 'round';
    mn.lineCap = 'round';
    mn.beginPath();
    for (var mi = 0; mi < waypoints.length; mi++) {
      var mx2 = (waypoints[mi].x / W) * 96;
      var my2 = (waypoints[mi].y / H) * 96;
      if (mi === 0) mn.moveTo(mx2, my2);
      else mn.lineTo(mx2, my2);
    }
    mn.closePath();
    mn.strokeStyle = '#0d1326';
    mn.lineWidth = 8;
    mn.stroke();
    mn.strokeStyle = def.isRainbow ? '#ffd54f' : '#dce6ff';
    mn.lineWidth = 4.5;
    mn.stroke();
    var smx = (startWp.x / W) * 96;
    var smy = (startWp.y / H) * 96;
    mn.fillStyle = '#ff3b3b';
    mn.fillRect(smx - 3, smy - 3, 6, 6);

    var built = {
      id: def.id,
      def: def,
      size: W,
      waypoints: waypoints,
      totalLen: spline.totalLen,
      texPixels: texPixels,
      terrain: terrain,
      itemBoxes: itemBoxes,
      coins: coins,
      props: props,
      moversDef: def.movers || [],
      minimap: miniCanvas,
      sampleAtS: function (s) { return sampleAtS(waypoints, s); },
      getTerrain: function (x, y) {
        var ix = Math.floor(x);
        var iy = Math.floor(y);
        if (ix < 0 || ix >= W || iy < 0 || iy >= H) {
          return def.isRainbow ? TERRAIN.FALL_VOID : TERRAIN.WALL;
        }
        return terrain[iy * W + ix];
      }
    };

    trackCache[trackId] = built;
    return built;
  }

  window.MaxiCart.TERRAIN = TERRAIN;
  window.MaxiCart.CUPS = CUPS;
  window.MaxiCart.TRACK_DEFS = TRACK_DEFS;
  window.MaxiCart.getTrackDef = function (id) {
    for (var i = 0; i < TRACK_DEFS.length; i++) {
      if (TRACK_DEFS[i].id === id) return TRACK_DEFS[i];
    }
    return TRACK_DEFS[0];
  };
  window.MaxiCart.getCup = function (cupId) {
    for (var i = 0; i < CUPS.length; i++) {
      if (CUPS[i].id === cupId) return CUPS[i];
    }
    return CUPS[0];
  };
  window.MaxiCart.buildTrack = buildTrack;
})();
