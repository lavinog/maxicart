/* MaxiCart — 100% Procedural 16-Bit Web Audio API Music & SFX Synthesizer */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  // MIDI note number -> Hz
  function mtof(n) {
    return 440 * Math.pow(2, (n - 69) / 12);
  }

  // Catchy retro 16-bit racing melodies (arrays of MIDI notes, 0 = rest)
  var THEMES = {
    title: {
      bpm: 136,
      lead: [72, 0, 76, 79, 84, 0, 79, 76, 74, 0, 77, 81, 79, 0, 76, 72,
             77, 0, 81, 84, 83, 0, 79, 74, 72, 74, 76, 79, 84, 0, 0, 0],
      bass: [48, 0, 48, 55, 48, 0, 52, 55, 50, 0, 50, 57, 55, 0, 50, 43,
             53, 0, 53, 57, 55, 0, 55, 50, 48, 0, 55, 0, 48, 0, 55, 0]
    },
    sunny: {
      bpm: 152,
      lead: [76, 79, 84, 0, 81, 79, 76, 0, 74, 77, 81, 79, 76, 0, 72, 0,
             76, 79, 84, 86, 88, 0, 84, 81, 79, 81, 83, 84, 79, 0, 0, 0],
      bass: [48, 55, 48, 55, 53, 57, 53, 57, 50, 57, 55, 59, 48, 55, 48, 55,
             48, 55, 52, 55, 53, 60, 53, 57, 55, 59, 55, 50, 48, 52, 55, 0]
    },
    bouncy: {
      bpm: 156,
      lead: [72, 76, 79, 76, 81, 0, 79, 0, 74, 77, 81, 77, 83, 0, 79, 0,
             84, 0, 81, 79, 76, 79, 81, 0, 79, 77, 76, 74, 72, 0, 79, 0],
      bass: [48, 0, 55, 0, 53, 0, 48, 0, 50, 0, 57, 0, 55, 0, 50, 0,
             45, 0, 52, 0, 53, 0, 57, 0, 55, 0, 55, 50, 48, 55, 48, 0]
    },
    groove: {
      bpm: 148,
      lead: [79, 0, 76, 79, 83, 0, 81, 79, 74, 0, 76, 79, 76, 0, 72, 0,
             81, 0, 84, 81, 79, 0, 76, 74, 76, 79, 81, 83, 84, 0, 0, 0],
      bass: [43, 50, 47, 50, 45, 52, 48, 52, 50, 57, 50, 57, 48, 55, 48, 55,
             53, 60, 53, 60, 48, 55, 48, 55, 50, 57, 55, 59, 48, 55, 48, 0]
    },
    epic: {
      bpm: 162,
      lead: [76, 76, 83, 0, 81, 79, 76, 79, 81, 0, 79, 76, 74, 76, 79, 0,
             83, 83, 88, 0, 86, 83, 81, 79, 81, 83, 86, 83, 88, 0, 0, 0],
      bass: [40, 47, 40, 47, 43, 50, 43, 50, 45, 52, 45, 52, 47, 54, 47, 54,
             40, 47, 40, 47, 45, 52, 43, 50, 45, 52, 47, 54, 40, 47, 52, 0]
    },
    victory: {
      bpm: 142,
      lead: [72, 76, 79, 84, 0, 84, 83, 84, 86, 0, 83, 79, 84, 0, 0, 0,
             77, 81, 84, 88, 0, 86, 84, 81, 79, 83, 86, 88, 84, 0, 0, 0],
      bass: [48, 55, 52, 55, 48, 55, 50, 55, 55, 59, 55, 50, 48, 52, 55, 0,
             53, 57, 60, 57, 50, 57, 53, 57, 55, 59, 62, 59, 48, 55, 48, 0]
    }
  };

  function AudioEngine() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.musicVol = 0.65;
    this.sfxVol = 0.80;
    this.muted = false;

    this.currentTheme = null;
    this.finalLap = false;
    this.stepIdx = 0;
    this.timerId = null;
    this.unlocked = false;
  }

  AudioEngine.prototype.unlock = function () {
    if (this.unlocked && this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Continuous soft engine hum oscillator
      this.engineOsc = this.ctx.createOscillator();
      var engFilter = this.ctx.createBiquadFilter();
      engFilter.type = 'lowpass';
      engFilter.frequency.value = 340;
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 72;
      this.engineOsc.connect(engFilter);
      engFilter.connect(this.engineGain);
      this.engineGain.connect(this.sfxGain);
      this.engineOsc.start();

      this.unlocked = true;
      this.applyVolumes();
    } catch (e) {
      // Ignore if audio blocked
    }
  };

  AudioEngine.prototype.applyVolumes = function () {
    if (!this.ctx) return;
    var now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, now, 0.02);
    this.musicGain.gain.setTargetAtTime(this.musicVol * 0.28, now, 0.03);
    this.sfxGain.gain.setTargetAtTime(this.sfxVol * 0.45, now, 0.03);
  };

  AudioEngine.prototype.setSettings = function (s) {
    if (typeof s.musicVol === 'number') this.musicVol = s.musicVol;
    if (typeof s.sfxVol === 'number') this.sfxVol = s.sfxVol;
    if (typeof s.muted === 'boolean') this.muted = s.muted;
    this.applyVolumes();
  };

  AudioEngine.prototype.setEngine = function (active, speedFrac, boosting, drifting) {
    if (!this.ctx || !this.engineGain) return;
    var now = this.ctx.currentTime;
    if (!active || this.muted) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.05);
      return;
    }
    var pitch = 62 + speedFrac * 96 + (boosting ? 34 : 0) + (drifting ? 14 : 0);
    this.engineOsc.frequency.setTargetAtTime(pitch, now, 0.04);
    this.engineGain.gain.setTargetAtTime(0.08 + speedFrac * 0.06, now, 0.05);
  };

  AudioEngine.prototype.playTone = function (freq, dur, type, vol, dest, freqEnd) {
    if (!this.ctx || this.muted) return;
    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator();
    var g = this.ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + dur);
    }
    g.gain.setValueAtTime(vol || 0.25, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(dest || this.sfxGain);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  };

  AudioEngine.prototype.playNoise = function (dur, vol, filterFreq) {
    if (!this.ctx || this.muted) return;
    var len = Math.floor(this.ctx.sampleRate * dur);
    var buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    var src = this.ctx.createBufferSource();
    src.buffer = buf;
    var filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = filterFreq || 1200;
    var g = this.ctx.createGain();
    var now = this.ctx.currentTime;
    g.gain.setValueAtTime(vol || 0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
  };

  AudioEngine.prototype.startMusic = function (themeName, finalLap) {
    var wantFinal = !!finalLap;
    if (this.currentTheme === themeName && this.finalLap === wantFinal && this.timerId) return;
    this.stopMusic();
    this.currentTheme = themeName;
    this.finalLap = wantFinal;
    this.stepIdx = 0;
    var theme = THEMES[themeName] || THEMES.sunny;
    var bpm = theme.bpm * (wantFinal ? 1.18 : 1.0);
    var stepMs = (60 / bpm / 2) * 1000; // eighth notes
    var self = this;

    this.timerId = window.setInterval(function () {
      if (!self.ctx || self.muted || self.musicVol <= 0.01 || self.ctx.state !== 'running') return;
      var shift = self.finalLap ? 1 : 0;
      var i = self.stepIdx % theme.lead.length;
      var leadNote = theme.lead[i];
      var bassNote = theme.bass[i % theme.bass.length];

      if (leadNote > 0) {
        self.playTone(mtof(leadNote + shift), stepMs * 0.00082, 'square', 0.18, self.musicGain);
      }
      if (bassNote > 0) {
        self.playTone(mtof(bassNote + shift), stepMs * 0.0009, 'triangle', 0.30, self.musicGain);
      }
      // Subtle hi-hat / snare pulse on offbeats
      if (i % 4 === 2) {
        self.playNoise(0.035, 0.05 * self.musicVol, 3200);
      }
      self.stepIdx++;
    }, stepMs);
  };

  AudioEngine.prototype.stopMusic = function () {
    if (this.timerId) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.currentTheme = null;
  };

  // --- GAMEPLAY SFX ---
  AudioEngine.prototype.sfxClick = function () {
    this.playTone(660, 0.05, 'square', 0.18);
  };

  AudioEngine.prototype.sfxCountdown = function (isGo) {
    if (isGo) {
      this.playTone(880, 0.28, 'square', 0.32, this.sfxGain, 1046);
    } else {
      this.playTone(440, 0.14, 'square', 0.26);
    }
  };

  AudioEngine.prototype.sfxCoin = function () {
    var self = this;
    this.playTone(988, 0.06, 'square', 0.2);
    window.setTimeout(function () { self.playTone(1319, 0.12, 'square', 0.2); }, 55);
  };

  AudioEngine.prototype.sfxHop = function () {
    this.playTone(220, 0.07, 'triangle', 0.22, this.sfxGain, 440);
  };

  AudioEngine.prototype.sfxBoost = function () {
    this.playTone(240, 0.26, 'sawtooth', 0.24, this.sfxGain, 760);
    this.playNoise(0.22, 0.14, 1800);
  };

  AudioEngine.prototype.sfxItemTick = function () {
    this.playTone(520 + Math.random() * 340, 0.035, 'square', 0.12);
  };

  AudioEngine.prototype.sfxItemReady = function () {
    var self = this;
    this.playTone(587, 0.07, 'square', 0.22);
    window.setTimeout(function () { self.playTone(880, 0.12, 'square', 0.24); }, 65);
  };

  AudioEngine.prototype.sfxThrow = function () {
    this.playTone(520, 0.11, 'square', 0.22, this.sfxGain, 220);
  };

  AudioEngine.prototype.sfxSpinout = function () {
    this.playTone(480, 0.32, 'sawtooth', 0.26, this.sfxGain, 110);
    this.playNoise(0.25, 0.18, 700);
  };

  AudioEngine.prototype.sfxSquirrel = function () {
    var self = this;
    [980, 740, 1120, 660].forEach(function (f, idx) {
      window.setTimeout(function () { self.playTone(f, 0.06, 'square', 0.2); }, idx * 55);
    });
  };

  AudioEngine.prototype.sfxLap = function (isFinal) {
    var notes = isFinal ? [523, 659, 784, 1046] : [523, 659, 784];
    var self = this;
    notes.forEach(function (f, idx) {
      window.setTimeout(function () { self.playTone(f, 0.11, 'square', 0.26); }, idx * 80);
    });
  };

  // Pet Voice / Horn SFX! (Distinct dog bark, woof, yap, pug snort, cat meow!)
  AudioEngine.prototype.sfxPetVoice = function (voice) {
    if (!voice) return;
    if (voice.type === 'meow') {
      // Bella's cute rising-then-falling cat meow!
      if (!this.ctx || this.muted) return;
      var now = this.ctx.currentTime;
      var osc = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(430, now + 0.24);
      g.gain.setValueAtTime(0.01, now);
      g.gain.linearRampToValueAtTime(0.32, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.27);
    } else if (voice.type === 'snort') {
      // Frank the pug's cute double yap-snort!
      this.playTone(voice.pitch, 0.09, 'sawtooth', 0.22, this.sfxGain, voice.pitchEnd);
      this.playNoise(0.08, 0.14, 900);
    } else {
      // Dog bark / woof / yap
      this.playTone(voice.pitch, voice.dur, 'sawtooth', 0.26, this.sfxGain, voice.pitchEnd);
      this.playNoise(voice.dur * 0.7, 0.12, voice.pitch * 2.5);
    }
  };

  window.MaxiCart.Audio = new AudioEngine();
})();
