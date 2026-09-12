(() => {
  'use strict';
   const $ = (id) => document.getElementById(id);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const random = (min, max) => min + Math.random() * (max - min);
  const formatScore = (value) => Math.floor(value).toString().padStart(6, '0');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLORS = { lime: '#73f7a1', purple: '#59d6ff', pink: '#ff9bd0', cyan: '#7df4ff', white: '#f1efdc' };
  const DIFFICULTIES = {
      chill: { speed: .76, fire: 1.38, points: .8, hint: 'A softer landing. A little breathing room.' },
      classic: { speed: 1, fire: 1, points: 1, hint: "The original challenge. You've got this." },
      chaos: { speed: 1.28, fire: .77, points: 1.5, hint: 'A beautiful, slightly unfair kind of chaos.' }
  };
  const GLYPHS = {
    A:['01110','11011','11011','11111','11011','11011','11011'],
    B:['11110','11011','11011','11110','11011','11011','11110'],
    C:['01111','11000','11000','11000','11000','11000','01111'],
    D:['11110','11011','11011','11011','11011','11011','11110'],
    E:['11111','11000','11000','11110','11000','11000','11111'],
    F:['11111','11000','11000','11110','11000','11000','11000'],
    G:['01111','11000','11000','11011','11011','11011','01111'],
    H:['11011','11011','11011','11111','11011','11011','11011'],
    I:['11111','00100','00100','00100','00100','00100','11111'],
    J:['00111','00011','00011','00011','11011','11011','01110'],
    K:['11011','11011','11110','11100','11110','11011','11011'],
    L:['11000','11000','11000','11000','11000','11000','11111'],
    M:['10001','11011','11111','10101','10001','10001','10001'],
    N:['11001','11001','11101','11111','11011','11011','11001'],
    O:['01110','11011','11011','11011','11011','11011','01110'],
    P:['11110','11011','11011','11110','11000','11000','11000'],
    Q:['01110','11011','11011','11011','11011','01110','00011'],
    R:['11110','11011','11011','11110','11100','11010','11011'],
    S:['01111','11000','11000','01110','00011','00011','11110'],
    T:['11111','00100','00100','00100','00100','00100','00100'],
    U:['11011','11011','11011','11011','11011','11011','01110'],
    V:['11011','11011','11011','11011','11011','01110','00100'],
    W:['10001','10001','10001','10101','11111','11011','10001'],
    X:['11011','11011','01110','00100','01110','11011','11011'],
    Y:['11011','11011','01110','00100','00100','00100','00100'],
    Z:['11111','00011','00110','00100','01100','11000','11111'],
    '0':['01110','11011','11011','11011','11011','11011','01110'],
    '1':['00100','01100','00100','00100','00100','00100','01110'],
    '2':['01110','11011','00011','00110','01100','11000','11111'],
    '3':['11110','00011','00011','01110','00011','00011','11110'],
    '4':['11011','11011','11011','11111','00011','00011','00011'],
    '5':['11111','11000','11000','11110','00011','00011','11110'],
    '6':['01110','11000','11000','11110','11011','11011','01110'],
    '7':['11111','00011','00011','00110','00100','01100','01100'],
    '8':['01110','11011','11011','01110','11011','11011','01110'],
    '9':['01110','11011','11011','01111','00011','00011','01110'],
    ' ':['000','000','000','000','000','000','000']
  };
   // The wordmarks and sprites are drawn locally, so the arcade artwork needs no assets.
  document.querySelectorAll('[data-pixel-text]').forEach(svg => {
    let cursor = 0;
    for (const character of svg.dataset.pixelText) {
      const glyph = GLYPHS[character] || GLYPHS[' '];
      for (let y = 0; y < glyph.length; y++) {
        for (let x = 0; x < glyph[y].length; x++) {
          if (glyph[y][x] !== '1') continue;
          const pixel = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          pixel.setAttribute('x', cursor + x);
          pixel.setAttribute('y', y);
          pixel.setAttribute('width', '1');
          pixel.setAttribute('height', '1');
          svg.appendChild(pixel);
        }
      }
      cursor += glyph[0].length + 1;
    }
    svg.setAttribute('viewBox', `0 0 ${cursor - 1} 7`);
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('shape-rendering', 'crispEdges');
  });
   const PATTERNS = {
    player: [
      '0000001000000','0000012100000','0000012100000','0000112110000',
      '0000123210000','0001123211000','0001123211000','0011123211100',
      '0114123214110','1114123214111','1121112111211','1100012100011','1000002000001'
    ],
    drifter: [
      '00100000100','00010001000','00111111100','01121112110','11111111111',
      '10111111101','10100000101','00011011000','00110001100'
    ],
    weaver: [
      '1000000000001','1100000000011','1110011100111','0111111111110',
      '0011322231100','0001122211000','0000111110000','0001010101000','0010000000100'
    ],
    sentry: [
      '00011111000','00111111100','01121112110','11111111111','11113331111',
      '01111111110','00101110100','01101110110','11000100011','10000100001'
    ],
    boss: [
      '0000000111111111110000000','0000011112222211111100000',
      '0001111222222222221111000','0011112211122211122111100',
      '0111122111122211112211110','1111222113122213112221111',
      '1111222111122211112221111','1111111222222222221111111',
      '0111111111111111111111110','0001111333333333331111000',
      '0000111333111113331110000','0001111100000000111110000',
      '0011111000000000011111000','0011100000000000000111000'
    ]
  };
   function makeSprite(pattern, palette, scale = 3) {
    const sprite = document.createElement('canvas');
    sprite.width = Math.max(...pattern.map(row => row.length)) * scale;
    sprite.height = pattern.length * scale;
    const painter = sprite.getContext('2d');
    pattern.forEach((row, y) => [...row].forEach((pixel, x) => {
      if (pixel === '0') return;
      painter.fillStyle = palette[pixel] || '#fff';
      painter.fillRect(x * scale, y * scale, scale, scale);
    }));
    return sprite;
  }
  const SPRITES = {
    player: makeSprite(PATTERNS.player, { 1: COLORS.lime, 2: '#f2f6d4', 3: '#8174b0', 4: '#798954' }),
    enemies: [
      makeSprite(PATTERNS.drifter, { 1: '#59d6ff', 2: '#123c4d', 3: '#c9f2ff' }),
      makeSprite(PATTERNS.weaver, { 1: '#ff9bd0', 2: '#f8c0d6', 3: '#5d2b47' }),
      makeSprite(PATTERNS.sentry, { 1: '#7df4ff', 2: '#124d54', 3: '#d8fbff' })
    ],
    boss: makeSprite(PATTERNS.boss, { 1: '#73f7a1', 2: '#59d6ff', 3: '#ff9bd0' }, 5)
  };

  const PLAYER_IMAGE = new Image();
  PLAYER_IMAGE.src = './assets/ryku-player.png';
   document.querySelectorAll('[data-enemy-preview]').forEach(preview => {
    const sprite = SPRITES.enemies[Number(preview.dataset.enemyPreview)];
    preview.width = 48;
    preview.height = 36;
    preview.getContext('2d').drawImage(sprite, (48 - sprite.width) / 2, (36 - sprite.height) / 2);
  });
   let persistentStorage = true;
  const storage = {
    get(key, fallback) {
      try {
        const value = localStorage.getItem(`rykuspace.${key}`);
        return value === null ? fallback : JSON.parse(value);
      } catch (_) { persistentStorage = false; return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(`rykuspace.${key}`, JSON.stringify(value)); }
      catch (_) { persistentStorage = false; }
        $('storage-note').textContent = persistentStorage ? 'Saved on this device. Make it count.' : 'Storage unavailable. Scores last this session.';
    }
  };
  const cleanName = name => String(name || '').toUpperCase().replace(/[^A-Z0-9 _-]/g, '').trim().slice(0, 8) || 'PILOT';
  const storedScores = storage.get('scores.v1', []);
  let highScores = (Array.isArray(storedScores) ? storedScores : [])
    .filter(entry => entry && Number.isFinite(entry.score) && entry.score >= 0 && entry.score <= 1e12)
    .map(entry => ({ id: String(entry.id || ''), name: cleanName(entry.name), score: Math.floor(entry.score), wave: Math.max(1, Math.floor(Number(entry.wave) || 1)), date: Number(entry.date) || 0, mode: Object.hasOwn(DIFFICULTIES, entry.mode) ? entry.mode : 'classic' }))
    .sort((a, b) => b.score - a.score || b.wave - a.wave || b.date - a.date).slice(0, 5);
  let pilotName = cleanName(storage.get('callsign', 'PILOT'));
  const savedDifficulty = storage.get('difficulty', 'classic');
  let selectedDifficulty = Object.hasOwn(DIFFICULTIES, savedDifficulty) ? savedDifficulty : 'classic';
  let autoFire = storage.get('autofire', false) === true;
  // Global leaderboard (Cloudflare D1 via /api/scores). Falls back to local when offline.
  let globalScores = [];
  let boardSource = 'local';
  let globalOnline = false;
  const syncedRuns = new Set();
  function updateNetworkBadge() {
    $('network-badge').dataset.online = String(globalOnline);
    $('network-note').textContent = globalOnline ? 'GLOBAL LEADERBOARD · LIVE' : 'GLOBAL LEADERBOARD · OFFLINE';
  }
  function loadGlobalScores() {
    fetch('./api/scores?limit=5').then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    }).then(data => {
      globalScores = (Array.isArray(data.scores) ? data.scores : []).slice(0, 5)
        .map(entry => ({ id: String(entry.id || ''), name: cleanName(entry.name), score: Math.floor(Number(entry.score) || 0), wave: Math.max(1, Math.floor(Number(entry.wave)) || 1), date: Number(entry.date) || 0, mode: Object.hasOwn(DIFFICULTIES, entry.mode) ? entry.mode : 'classic' }));
      globalOnline = true;
    }).catch(() => { globalOnline = false; })
      .finally(() => {
        updateNetworkBadge();
        $('board-global').disabled = !globalOnline;
        if (boardSource === 'global') renderLeaderboard(game.entryId);
      });
  }
  function submitGlobalScore(entry) {
    if (!entry || syncedRuns.has(entry.id)) return;
    syncedRuns.add(entry.id);
    return fetch('./api/scores', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: entry.id, name: entry.name, score: entry.score, wave: entry.wave, mode: entry.mode })
    }).then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    }).then(data => {
      globalOnline = true; updateNetworkBadge();
      loadGlobalScores();
      const rank = Number(data.rank);
      if (Number.isFinite(rank)) game.setStatus(`SYNCED TO GLOBAL BOARD — WORLD RANK #${rank}`, 4);
      return true;
    }).catch(() => {
      globalOnline = false; updateNetworkBadge();
      syncedRuns.delete(entry.id);
      game.setStatus('GLOBAL SYNC OFFLINE — SAVED LOCALLY', 3);
      return false;
    });
  }
   function renderLeaderboard(activeId = '') {
    const body = $('leaderboard-body');
    const entries = boardSource === 'global' ? globalScores : highScores;
    const isGlobal = boardSource === 'global';
    body.replaceChildren();
    for (let i = 0; i < 5; i++) {
      const entry = entries[i];
      const row = document.createElement('tr');
      if (!entry) row.className = 'empty';
      else if (entry.id === activeId) row.className = 'is-you';
        const values = [String(i + 1).padStart(2, '0'), entry ? entry.name : (i === 0 ? (isGlobal ? 'BE THE FIRST' : 'YOUR NAME HERE') : '---'), entry ? formatScore(entry.score) : '------'];
      values.forEach(value => { const cell = document.createElement('td'); cell.textContent = value; row.appendChild(cell); });
        if (entry) row.title = `Wave ${entry.wave} / ${({ chill: 'Chill', classic: 'Classic', chaos: 'Chaos' })[entry.mode] || 'Classic'} mode`;
      body.appendChild(row);
    }
        $('storage-note').textContent = isGlobal
          ? (globalOnline ? 'Synced live from every pilot.' : 'Global board offline right now.')
          : (persistentStorage ? 'Saved on this device. Make it count.' : 'Storage unavailable. Scores last this session.');
  }
   function pilotStats() {
    const best = highScores[0] || { score: 0, wave: 1 };
    return {
      score: Math.max(best.score || 0, 0),
      wave: Math.max(best.wave || 1, 1),
      missions: Math.max(highScores.length, storage.get('missions', 0) || 0)
    };
  }
   function updatePilotCard() {
    const stats = pilotStats();
    $('pilot-input').value = pilotName;
    $('pilot-best-score').textContent = formatScore(stats.score);
    $('pilot-best-wave').textContent = String(stats.wave).padStart(2, '0');
    $('pilot-missions').textContent = String(stats.missions).padStart(3, '0');
      $('pilot-rank').textContent = stats.score >= 50000 ? 'ACE · LOCAL' : stats.score >= 10000 ? 'VETERAN · LOCAL' : 'CADET · LOCAL';
  }
   class SoundEngine {
    constructor() {
      this.enabled = storage.get('sound', true) !== false;
      this.context = null;
      this.master = null;
      this.noise = null;
      this.musicTimer = 0;
      this.step = 0;
    }
    ready() {
      if (!this.enabled) return;
      try {
        if (!this.context) {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          if (!AudioContext) return;
          this.context = new AudioContext();
          this.master = this.context.createGain();
          this.master.gain.value = .34;
          this.master.connect(this.context.destination);
          this.noise = this.context.createBuffer(1, Math.floor(this.context.sampleRate * .5), this.context.sampleRate);
          const samples = this.noise.getChannelData(0);
          for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
        }
        if (this.context.state !== 'running') this.context.resume().catch(() => {});
      } catch (_) { this.context = null; }
    }
    tone(frequency, endFrequency, duration, volume, type = 'square', delay = 0) {
      if (!this.enabled || !this.context || this.context.state !== 'running') return;
      const now = this.context.currentTime + delay;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
      gain.gain.setValueAtTime(.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + .005);
      gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
      oscillator.connect(gain);
      gain.connect(this.master);
      oscillator.start(now);
      oscillator.stop(now + duration + .015);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    }
    burst(duration, volume, cutoff = 1200) {
      if (!this.enabled || !this.context || this.context.state !== 'running') return;
      const now = this.context.currentTime;
      const source = this.context.createBufferSource();
      const filter = this.context.createBiquadFilter();
      const gain = this.context.createGain();
      source.buffer = this.noise;
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, now);
      filter.frequency.exponentialRampToValueAtTime(70, now + duration);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
      source.connect(filter); filter.connect(gain); gain.connect(this.master);
      source.start(now); source.stop(now + duration);
      source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
    }
    play(name) {
      switch (name) {
        case 'shoot': this.tone(740, 220, .075, .055); break;
        case 'impact': this.tone(160, 70, .045, .04, 'triangle'); break;
        case 'explode': this.burst(.17, .17); this.tone(110, 38, .15, .12, 'triangle'); break;
        case 'hit': this.burst(.32, .36, 1800); this.tone(220, 40, .3, .18, 'sawtooth'); break;
        case 'shield': this.tone(860, 220, .3, .14, 'sine'); break;
        case 'power': [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => this.tone(n, n, .14, .12, 'square', i * .07)); break;
        case 'start': [220, 330, 440, 660].forEach((n, i) => this.tone(n, n, .18, .12, 'triangle', i * .075)); break;
        case 'clear': [392, 523.25, 659.25].forEach((n, i) => this.tone(n, n, .24, .09, 'triangle', i * .1)); break;
        case 'over': this.burst(.48, .3, 2000); [330, 277, 220, 110].forEach((n, i) => this.tone(n, n * .75, .28, .14, 'triangle', i * .14)); break;
        case 'click': this.tone(440, 540, .05, .07, 'triangle'); break;
      }
    }
    music(dt) {
      if (!this.enabled || !this.context || this.context.state !== 'running') return;
      this.musicTimer += dt;
      if (this.musicTimer < .21) return;
      this.musicTimer -= .21;
      const melody = [329.63, 0, 493.88, 0, 440, 0, 293.66, 0, 261.63, 0, 392, 0, 329.63, 293.66, 246.94, 0];
      const note = melody[this.step % melody.length];
      if (note) this.tone(note, note, .13, .016, 'triangle');
      if (this.step % 4 === 0) {
        const bass = [82.41, 73.42, 65.41, 73.42][Math.floor(this.step / 4) % 4];
        this.tone(bass, bass, .32, .031, 'triangle');
      }
      this.step++;
    }
    toggle() {
      this.enabled = !this.enabled;
      storage.set('sound', this.enabled);
      if (this.enabled) { this.ready(); this.play('click'); }
      if (this.master && this.context) {
        this.master.gain.cancelScheduledValues(this.context.currentTime);
        this.master.gain.setTargetAtTime(this.enabled ? .34 : 0, this.context.currentTime, .025);
      }
      updateSoundButton();
    }
  }
   const sound = new SoundEngine();
  function updateSoundButton() {
    $('sound-button').setAttribute('aria-pressed', String(sound.enabled));
    $('sound-button').setAttribute('aria-label', sound.enabled ? 'Sound on. Click to mute' : 'Sound off. Click to enable');
      $('sound-label').textContent = sound.enabled ? 'SOUND ON' : 'SOUND OFF';
    $('sound-icon').setAttribute('href', sound.enabled ? '#i-sound' : '#i-muted');
  }
   const input = { keys: new Set(), left: false, right: false, up: false, down: false, fire: false, dragging: false, targetX: 0, targetY: 0, pointerId: null, dragStart: 0, dragStartY: 0, playerStart: 0, playerStartY: 0 };
  const touchBindings = [];
  function clearInput() {
    touchBindings.forEach(({ button, pointers }) => {
      const activePointers = [...pointers]; pointers.clear();
      activePointers.forEach(id => { if (button.hasPointerCapture(id)) button.releasePointerCapture(id); });
    });
    const canvas = $('game-canvas');
    if (input.pointerId !== null && canvas.hasPointerCapture(input.pointerId)) canvas.releasePointerCapture(input.pointerId);
    input.keys.clear(); input.left = false; input.right = false; input.up = false; input.down = false; input.fire = false;
    input.dragging = false; input.pointerId = null;
    document.querySelectorAll('.touch-button').forEach(button => button.classList.remove('held'));
  }
   function overlaps(a, b) {
    return Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - b.y) * 2 < a.h + b.h;
  }
   class Bullet {
    constructor(x, y, vx, vy, friendly = true) {
      this.x = x; this.y = y; this.previousX = x; this.previousY = y;
      this.vx = vx; this.vy = vy; this.friendly = friendly;
      this.w = friendly ? 5 : 8; this.h = friendly ? 17 : 9;
      this.alive = true; this.age = 0;
    }
    update(dt, game) {
      this.previousX = this.x; this.previousY = this.y;
      this.x += this.vx * dt; this.y += this.vy * dt; this.age += dt;
      if (this.y < -40 || this.y > game.H + 40 || this.x < -40 || this.x > game.W + 40 || this.age > 8) this.alive = false;
    }
    hits(target) {
      // Swept AABB keeps fast shots from passing through sprites on slower frames.
      const x = (this.x + this.previousX) / 2;
      const y = (this.y + this.previousY) / 2;
      const w = this.w + Math.abs(this.x - this.previousX);
      const h = this.h + Math.abs(this.y - this.previousY);
      return Math.abs(x - target.x) * 2 < w + target.w && Math.abs(y - target.y) * 2 < h + target.h;
    }
    draw(ctx) {
      const x = Math.round(this.x), y = Math.round(this.y);
      if (this.friendly) {
        ctx.fillStyle = '#73f7a119'; ctx.fillRect(x - 5, y - 10, 10, 29);
        ctx.fillStyle = '#3ac77e'; ctx.fillRect(x - 2, y + 4, 4, 9);
        ctx.fillStyle = COLORS.lime; ctx.fillRect(x - 2, y - 9, 4, 17);
        ctx.fillStyle = '#ffffe0'; ctx.fillRect(x - 1, y - 9, 2, 8);
      } else {
        ctx.fillStyle = '#ff9bd020'; ctx.fillRect(x - 6, y - 7, 12, 15);
        ctx.fillStyle = '#f06faa'; ctx.fillRect(x - 3, y - 4, 6, 8);
        ctx.fillStyle = '#ffe1ef'; ctx.fillRect(x - 1, y - 2, 2, 3);
      }
    }
  }
   class Particle {
    constructor(x, y, color, intensity = 1) {
      this.x = x; this.y = y; this.color = color;
      const angle = random(0, Math.PI * 2), speed = random(35, 210) * intensity;
      this.vx = Math.cos(angle) * speed; this.vy = Math.sin(angle) * speed;
      this.maxLife = this.life = random(.2, .65);
      this.size = Math.random() > .8 ? 5 : random(2, 4);
    }
    update(dt) {
      this.life -= dt; this.x += this.vx * dt; this.y += this.vy * dt;
      const drag = Math.exp(-3 * dt); this.vx *= drag; this.vy = this.vy * drag + dt * 35;
    }
    draw(ctx) {
      ctx.globalAlpha = Math.max(0, this.life / this.maxLife);
      ctx.fillStyle = this.color; ctx.fillRect(Math.round(this.x), Math.round(this.y), this.size, this.size);
    }
  }
   class Player {
    constructor(game) {
      this.x = game.W / 2; this.y = game.H - 67;
      this.w = 25; this.h = 44; this.lives = 3;
      this.invincible = 0; this.shotTimer = 0; this.twinTime = 0; this.shield = false;
      this.bank = 0;
    }
    update(dt, game) {
      this.invincible = Math.max(0, this.invincible - dt);
      this.twinTime = Math.max(0, this.twinTime - dt);
      this.shotTimer -= dt;
      const left = input.keys.has('ArrowLeft') || input.keys.has('KeyA') || input.left;
      const right = input.keys.has('ArrowRight') || input.keys.has('KeyD') || input.right;
      const up = input.keys.has('ArrowUp') || input.keys.has('KeyW') || input.up;
      const down = input.keys.has('ArrowDown') || input.keys.has('KeyS') || input.down;
      const direction = Number(right) - Number(left);
      const vertical = Number(down) - Number(up);
      const oldX = this.x;
      const minY = game.playerMinY(), maxY = game.H - 40;
      if (direction) this.x += direction * 510 * dt;
      else if (input.dragging) this.x += clamp(input.targetX - this.x, -1350 * dt, 1350 * dt);
      if (vertical) this.y += vertical * 510 * dt;
      else if (input.dragging) this.y += clamp(input.targetY - this.y, -1350 * dt, 1350 * dt);
      this.x = clamp(this.x, 24, game.W - 24);
      this.y = clamp(this.y, minY, maxY);
      this.bank += (clamp((this.x - oldX) * .014, -.1, .1) - this.bank) * Math.min(1, dt * 14);
      if ((input.keys.has('Space') || input.fire || input.dragging || autoFire) && this.shotTimer <= 0) this.shoot(game);
    }
    shoot(game) {
      this.shotTimer = this.twinTime > 0 ? .12 : .145;
      if (this.twinTime > 0) {
        game.bullets.push(new Bullet(this.x - 11, this.y - 21, -12, -780));
        game.bullets.push(new Bullet(this.x + 11, this.y - 21, 12, -780));
      } else game.bullets.push(new Bullet(this.x, this.y - 24, 0, -780));
      sound.play('shoot');
    }
    hit(game) {
      if (this.invincible > 0 || game.state !== 'PLAYING') return;
      if (this.shield) {
        this.shield = false; this.invincible = 1;
        game.explode(this.x, this.y, COLORS.cyan, 25, .8);
        game.float(this.x, this.y - 32, 'SHIELD SAVED YOU', COLORS.cyan);
        sound.play('shield'); game.setStatus('SHIELD ABSORBED THE HIT', 2.5);
        return;
      }
      this.lives--; this.invincible = 2.1; this.twinTime = Math.max(0, this.twinTime - 3);
      game.combo = 0; game.comboTime = 0;
      game.shake = reducedMotion ? 0 : 11;
      game.flash = reducedMotion ? .04 : .19;
      game.explode(this.x, this.y, COLORS.lime, 38, 1.3);
      game.updateHUD();
      if (this.lives <= 0) game.end();
      else {
          sound.play('hit'); game.setStatus(`${this.lives} LIVES. STILL IN THE FIGHT.`, 2.5);
          $('announcer').textContent = `Hit. ${this.lives} lives remaining.`;
      }
    }
    draw(ctx, time, scale = 1) {
      if (this.lives <= 0) return;
      ctx.save();
      ctx.translate(Math.round(this.x), Math.round(this.y));
      ctx.scale(scale, scale); ctx.rotate(this.bank);
      if (this.invincible > 0 && Math.floor(time * 15) % 2 === 0) ctx.globalAlpha = .25;
      const thrust = 8 + Math.floor((Math.sin(time * 36) + 1) * 4);
      ctx.fillStyle = '#73f7a1'; ctx.fillRect(-5, 29, 10, thrust + 6);
      ctx.fillStyle = '#59d6ff'; ctx.fillRect(-3, 29, 6, thrust + 1);
      ctx.fillStyle = '#f2f6d4'; ctx.fillRect(-1, 29, 2, thrust - 3);
      if (PLAYER_IMAGE.complete && PLAYER_IMAGE.naturalWidth > 0) {
        ctx.drawImage(PLAYER_IMAGE, -19.5, -31.5, 39, 63);
      } else {
        ctx.drawImage(SPRITES.player, -SPRITES.player.width / 2, -SPRITES.player.height / 2);
      }
      if (this.shield) {
        ctx.strokeStyle = '#7df4ffaa'; ctx.lineWidth = 2; ctx.beginPath();
        for (let i = 0; i <= 6; i++) {
          const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
          const x = Math.cos(angle) * 30, y = Math.sin(angle) * 33;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      if (this.twinTime > 0) {
        ctx.fillStyle = '#45582a'; ctx.fillRect(-18, 40, 36, 2);
        ctx.fillStyle = COLORS.lime; ctx.fillRect(-18, 40, 36 * Math.min(1, this.twinTime / 12), 2);
      }
      ctx.restore();
    }
  }
   class Enemy {
    constructor(game, type, fraction, row, index) {
      this.type = type; this.boss = type === 3;
      this.x = this.baseX = fraction * game.W; this.y = this.boss ? -100 : -30;
      this.w = this.boss ? 112 : (type === 1 ? 33 : 28);
      this.h = this.boss ? 58 : 26;
      this.hp = this.maxHP = this.boss ? 38 + game.wave * 5 : type === 2 ? 3 : type === 1 && game.wave >= 6 ? 2 : 1;
      this.points = this.boss ? 2500 + game.wave * 100 : [100, 175, 300][type];
      this.targetY = this.boss ? Math.min(104, game.H * .25) : Math.min(65 + row * 51, game.H * .52);
      this.age = 0; this.phase = index * 1.71; this.amplitude = Math.min(66, game.W * .1);
      this.entering = true; this.alive = true; this.hitFlash = 0;
      this.shotTimer = (this.boss ? 1.5 : random(2, 4.8)) * game.difficulty.fire;
      this.shots = 0;
    }
    update(dt, game) {
      this.age += dt; this.hitFlash = Math.max(0, this.hitFlash - dt);
      if (this.entering) {
        this.y = Math.min(this.targetY, this.y + (this.boss ? 110 : 230) * dt);
        if (this.y >= this.targetY) this.entering = false;
      } else if (this.boss) {
        this.x = game.W / 2 + Math.sin(this.age * .65) * Math.max(0, game.W * .32 - 30);
        this.y = this.targetY + Math.sin(this.age * 1.1) * 17;
      } else {
        const speed = (24 + game.wave * 2.8) * game.difficulty.speed;
        if (this.type === 0) this.y += speed * dt;
        if (this.type === 1) {
          this.y += speed * .87 * dt;
          this.x = clamp(this.baseX + Math.sin(this.age * 2 + this.phase) * this.amplitude, 25, game.W - 25);
        }
        if (this.type === 2) {
          this.x = clamp(this.baseX + Math.sin(this.age * .85 + this.phase) * 29, 25, game.W - 25);
          this.y += this.age > 8 ? speed * .75 * dt : Math.sin(this.age * 2) * dt * 3;
        }
      }
      this.shotTimer -= dt;
      if (this.shotTimer <= 0 && this.y > 28 && this.y < game.H - 130) this.shoot(game);
      if (this.y > game.H + 36) { this.alive = false; game.combo = 0; }
    }
    shoot(game) {
      const pace = Math.max(.48, 1 - game.wave * .027) * game.difficulty.fire;
      this.shotTimer = (this.boss ? 1.15 : this.type === 2 ? random(1.8, 2.8) : random(3.8, 6)) * pace;
      const speed = Math.min(290, (125 + game.wave * 6) * game.difficulty.speed);
      const angle = Math.atan2(game.player.x - this.x, game.player.y - this.y);
      if (this.boss) {
        const angles = this.shots % 2 === 0 ? [-.52, -.26, 0, .26, .52] : [angle - .15, angle, angle + .15];
        angles.forEach(a => game.bullets.push(new Bullet(this.x, this.y + 28, Math.sin(a) * speed, Math.cos(a) * speed, false)));
      } else {
        const a = this.type === 0 ? random(-.09, .09) : angle;
        game.bullets.push(new Bullet(this.x, this.y + 14, Math.sin(a) * speed, Math.cos(a) * speed, false));
        if (this.type === 2 && game.wave >= 4) game.bullets.push(new Bullet(this.x + 9, this.y + 14, Math.sin(a + .18) * speed, Math.cos(a + .18) * speed, false));
      }
      this.shots++;
    }
    damage(game) {
      this.hp--; this.hitFlash = .075;
      if (this.hp <= 0) {
        this.alive = false; game.kills++;
        game.combo = game.comboTime > 0 ? game.combo + 1 : 1;
        game.comboTime = 2.5;
        const multiplier = Math.min(4, 1 + Math.floor(game.combo / 5));
        const points = Math.round(this.points * game.difficulty.points * multiplier);
        game.addScore(points);
        const color = this.boss ? COLORS.pink : [COLORS.purple, COLORS.pink, COLORS.cyan][this.type];
        game.explode(this.x, this.y, color, this.boss ? 85 : 22, this.boss ? 2.2 : 1);
        game.float(this.x, this.y - 8, `+${points}`, COLORS.lime);
        game.rings.push({ x: this.x, y: this.y, radius: 6, life: .28, color });
        if (!reducedMotion) game.shake = Math.max(game.shake, this.boss ? 12 : 1.6);
          if (multiplier > 1 && game.combo % 5 === 0) { game.setStatus(`${multiplier}X MULTIPLIER. NICE SHOOTING.`, 2); game.float(game.player.x, game.player.y - 65, `${multiplier}X COMBO`, COLORS.lime); }
        if (this.boss) {
          sound.play('hit');
          game.powerups.push(new PowerUp(this.x, this.y, 'repair'));
          game.bullets.forEach(bullet => { if (!bullet.friendly) bullet.alive = false; });
        } else {
          sound.play('explode');
          if (game.kills === 3 || game.kills % 9 === 0 || Math.random() < .09) {
            const type = game.kills === 3 ? 'twin' : game.player.lives < 3 && Math.random() < .4 ? 'repair' : Math.random() < .6 ? 'twin' : 'shield';
            game.powerups.push(new PowerUp(this.x, this.y, type));
          }
        }
      } else {
        sound.play('impact');
        game.explode(this.x + random(-10, 10), this.y + 12, '#e6e1f1', 4, .45);
      }
    }
    draw(ctx) {
      const sprite = this.boss ? SPRITES.boss : SPRITES.enemies[this.type];
      ctx.save();
      ctx.translate(Math.round(this.x), Math.round(this.y));
      ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
      if (this.hitFlash > 0) {
        ctx.globalAlpha = .5; ctx.fillStyle = '#fff5ea';
        ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
      }
      if (!this.boss && this.maxHP > 1 && this.hp < this.maxHP) {
        ctx.fillStyle = '#ffffff23'; ctx.fillRect(-12, -this.h / 2 - 8, 24, 2);
        ctx.fillStyle = COLORS.cyan; ctx.fillRect(-12, -this.h / 2 - 8, 24 * this.hp / this.maxHP, 2);
      }
      ctx.restore();
    }
  }
   class PowerUp {
    constructor(x, y, type) { this.x = x; this.y = y; this.type = type; this.w = 31; this.h = 31; this.alive = true; this.age = 0; }
    update(dt, game) { this.y += 77 * dt; this.age += dt; if (this.y > game.H + 25) this.alive = false; }
    collect(game) {
      this.alive = false;
      let label;
        if (this.type === 'twin') { game.player.twinTime = 12; label = 'TWIN SHOT'; }
        else if (this.type === 'shield') { game.player.shield = true; label = 'SHIELD UP'; }
        else if (game.player.lives < 3) { game.player.lives++; label = '+1 LIFE'; }
      else { game.addScore(300); label = '+300 BONUS'; }
      const color = this.type === 'twin' ? COLORS.lime : this.type === 'shield' ? COLORS.cyan : COLORS.pink;
      game.explode(this.x, this.y, color, 27, .7);
      game.float(this.x, this.y - 35, label, color);
        game.setStatus(`${label}. A LITTLE ORBITAL LUCK.`, 3);
      game.updateHUD(); sound.play('power');
        $('announcer').textContent = `Power-up collected: ${label}.`;
    }
    draw(ctx, time) {
      const color = this.type === 'twin' ? COLORS.lime : this.type === 'shield' ? COLORS.cyan : COLORS.pink;
      const bob = reducedMotion ? 0 : Math.sin(time * 5) * 3;
      const x = Math.round(this.x), y = Math.round(this.y + bob);
      ctx.fillStyle = '#11101cec'; ctx.fillRect(x - 12, y - 12, 24, 24);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.strokeRect(x - 12, y - 12, 24, 24);
      ctx.globalAlpha = .2 + Math.sin(time * 5) * .08; ctx.strokeRect(x - 16, y - 16, 32, 32); ctx.globalAlpha = 1;
      ctx.fillStyle = color;
      if (this.type === 'twin') { ctx.fillRect(x - 5, y - 6, 3, 12); ctx.fillRect(x + 2, y - 6, 3, 12); }
      else if (this.type === 'repair') { ctx.fillRect(x - 6, y - 2, 12, 4); ctx.fillRect(x - 2, y - 6, 4, 12); }
      else {
        ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 6, y - 3); ctx.lineTo(x + 4, y + 4); ctx.lineTo(x, y + 7); ctx.lineTo(x - 4, y + 4); ctx.lineTo(x - 6, y - 3); ctx.closePath(); ctx.stroke();
      }
    }
  }
   function makePlanet() {
    const canvas = document.createElement('canvas'); canvas.width = 160; canvas.height = 112;
    const ctx = canvas.getContext('2d');
    const ring = (front) => {
      ctx.save(); ctx.translate(80, 56); ctx.rotate(-.37);
      ctx.strokeStyle = front ? '#796282' : '#43314f'; ctx.lineWidth = front ? 4 : 5;
      ctx.beginPath(); ctx.ellipse(0, 0, 69, 15, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#3d2a4d'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 61, 12, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); ctx.stroke(); ctx.restore();
    };
    ring(false);
    const bands = ['#826484','#785b7f','#70537a','#674b73','#5a4069','#503960','#453054','#3b284b'];
    for (let y = -29; y <= 29; y++) {
      const width = Math.floor(Math.sqrt(29 * 29 - y * y));
      ctx.fillStyle = bands[clamp(Math.floor((y + 29) / 8), 0, bands.length - 1)];
      ctx.fillRect(80 - width, 56 + y, width * 2, 1);
      if (y > -17 && y < -9) { ctx.fillStyle = '#9d789044'; ctx.fillRect(80 - width + 3, 56 + y, width + 3, 1); }
    }
    ring(true);
    return canvas;
  }
   class Game {
    constructor() {
      this.canvas = $('game-canvas'); this.ctx = this.canvas.getContext('2d', { alpha: false });
      this.W = 1068; this.H = 600; this.time = 0; this.state = 'MENU';
      this.score = 0; this.best = highScores[0]?.score || 0; this.wave = 1;
      this.difficulty = DIFFICULTIES[selectedDifficulty]; this.mode = selectedDifficulty;
      this.player = new Player(this); this.enemies = []; this.bullets = []; this.particles = [];
      this.powerups = []; this.floats = []; this.rings = []; this.spawnQueue = [];
      this.stars = []; this.meteors = []; this.meteorTimer = 4;
      this.planet = makePlanet(); this.shake = 0; this.flash = 0; this.combo = 0; this.comboTime = 0;
      this.waveTime = 0; this.waveResolved = false; this.clearTimer = 0;
      this.announcementTime = 0; this.statusTime = 0; this.kills = 0; this.entryId = '';
      this.resize(); this.updateHUD(); this.updateScreens();
    }
    // Free flight ceiling: the pilot may roam the whole field but never fly above the mothership line.
    playerMinY() {
      const bossLine = Math.min(104, this.H * .25) + 29;
      const boss = this.enemies.find(enemy => enemy.boss && enemy.alive);
      const limit = boss ? boss.y + boss.h / 2 : bossLine;
      return Math.max(limit + 30, 64);
    }
    resize() {
      const bounds = this.canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const previousWidth = this.W, previousHeight = this.H;
      // Short landscape screens use a smaller world so ships stay readable.
      this.H = clamp(bounds.height * 1.3, 360, 600);
      this.W = this.H * bounds.width / bounds.height;
      const ratio = this.W / previousWidth, verticalRatio = this.H / previousHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(bounds.width * dpr); this.canvas.height = Math.round(bounds.height * dpr);
      this.ctx.imageSmoothingEnabled = false;
      for (const collection of [this.enemies, this.bullets, this.particles, this.powerups, this.floats, this.rings, this.stars, this.meteors]) {
        collection.forEach(entity => {
          entity.x *= ratio; entity.y *= verticalRatio;
          if (entity.baseX !== undefined) entity.baseX *= ratio;
          if (entity.previousX !== undefined) entity.previousX *= ratio;
          if (entity.previousY !== undefined) entity.previousY *= verticalRatio;
          if (entity.targetY !== undefined) entity.targetY *= verticalRatio;
        });
      }
      this.enemies.forEach(enemy => { enemy.amplitude = Math.min(66, this.W * .1); });
      this.player.x = clamp(this.player.x * ratio, 24, this.W - 24);
      this.player.y = clamp(this.player.y, this.playerMinY(), this.H - 40);
      input.targetX *= ratio; input.dragStart *= ratio; input.playerStart *= ratio;
      input.targetY = this.player.y; input.playerStartY = this.player.y; input.dragStartY = 0;
      if (!this.stars.length) {
        const count = Math.min(170, Math.round(this.W / 6) + 40);
        for (let i = 0; i < count; i++) this.stars.push({ x: random(0, this.W), y: random(0, this.H), layer: random(.2, 1), phase: random(0, Math.PI * 2), cross: Math.random() > .96 });
      }
      this.nebula = this.ctx.createRadialGradient(this.W * .5, this.H * .42, 5, this.W * .5, this.H * .4, this.W * .66);
      this.nebula.addColorStop(0, '#23162f'); this.nebula.addColorStop(.55, '#171021'); this.nebula.addColorStop(1, '#100d18');
    }
    start() {
      clearInput(); sound.ready(); sound.musicTimer = 0; sound.step = 0;
      this.state = 'PLAYING'; this.score = 0; this.wave = 1; this.kills = 0; this.combo = 0; this.comboTime = 0;
      this.mode = selectedDifficulty; this.difficulty = DIFFICULTIES[this.mode];
      this.player = new Player(this); this.player.invincible = .8;
      this.enemies = []; this.bullets = []; this.particles = []; this.powerups = []; this.floats = []; this.rings = [];
      this.shake = 0; this.flash = 0; this.entryId = ''; this.statusTime = 0;
      this.beginWave(); this.updateHUD(); this.updateScreens(); this.refreshStatus();
      this.canvas.focus({ preventScroll: true }); sound.play('start');
      if (window.matchMedia('(max-width: 720px)').matches && !document.fullscreenElement && !$('game-console').classList.contains('is-expanded')) $('game-console').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
    beginWave() {
      this.waveTime = 0; this.waveResolved = false; this.clearTimer = 0; this.spawnQueue = [];
      this.bullets = this.bullets.filter(bullet => bullet.friendly);
      const isBoss = this.wave % 5 === 0;
      if (isBoss) {
        this.spawnQueue.push({ at: .25, type: 3, fraction: .5, row: 0, index: 0 });
        for (let i = 0; i < Math.min(6, 2 + this.wave / 5); i++) this.spawnQueue.push({ at: 2 + i * .65, type: i % 2, fraction: i % 2 === 0 ? .16 : .84, row: 1, index: i });
      } else {
        let columns = clamp(Math.floor(this.W / 105), 3, 9);
        if (columns % 2 === 0) columns--;
        const order = Array.from({ length: columns }, (_, i) => i).sort((a, b) => Math.abs(a - (columns - 1) / 2) - Math.abs(b - (columns - 1) / 2));
        const count = Math.min(30, 7 + this.wave * 2);
        const types = [0, 0, 1, 0, 2, 1, 0, 2, 1];
        for (let i = 0; i < count; i++) {
          const row = Math.floor(i / columns);
          this.spawnQueue.push({ at: .2 + i * .14 + row * .25, type: types[(i + (this.wave - 1) * 2) % types.length], fraction: (order[i % columns] + 1) / (columns + 1), row: Math.min(row, 5), index: i });
        }
      }
        this.announce(isBoss ? 'RAIKU MOTHERSHIP' : `WAVE ${String(this.wave).padStart(2, '0')}`, isBoss ? 'BIG SHIP. BIGGER PROBLEMS.' : this.wave === 1 ? "LET'S MAKE SOME ORBIT DUST." : 'NEW WAVE. SAME LITTLE PILOT.', isBoss ? 2 : 1.5);
      this.updateHUD(); this.refreshStatus();
    }
    announce(title, subtitle, duration = 1.6) {
      $('wave-title').textContent = title; $('wave-subtitle').textContent = subtitle;
      $('wave-announcement').classList.add('visible'); this.announcementTime = duration;
      $('announcer').textContent = `${title}. ${subtitle}`;
    }
    pause() {
      if (this.state !== 'PLAYING') return;
      this.state = 'PAUSED'; clearInput(); this.updateScreens(); this.refreshStatus();
      $('resume-button').focus({ preventScroll: true });
    }
    resume() {
      if (this.state !== 'PAUSED' || $('help-dialog').open) return;
      clearInput(); sound.ready(); this.state = 'PLAYING'; this.updateScreens(); this.refreshStatus();
      this.canvas.focus({ preventScroll: true });
    }
    togglePause() { if (this.state === 'PLAYING') this.pause(); else if (this.state === 'PAUSED') this.resume(); }
    menu() {
      this.state = 'MENU'; clearInput(); this.enemies = []; this.bullets = []; this.powerups = []; this.spawnQueue = [];
      this.particles = []; this.floats = []; this.rings = []; this.score = 0; this.wave = 1; this.shake = 0; this.flash = 0;
      this.player = new Player(this); this.announcementTime = 0; this.statusTime = 0;
      $('wave-announcement').classList.remove('visible');
      this.updateScreens(); this.updateHUD(); this.refreshStatus(); $('start-button').focus({ preventScroll: true });
    }
    end() {
      if (this.state !== 'PLAYING') return;
      this.state = 'GAME_OVER'; clearInput(); sound.play('over');
      const record = this.score > this.best;
      this.best = Math.max(this.best, this.score);
      this.entryId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      highScores.push({ id: this.entryId, name: pilotName, score: this.score, wave: this.wave, mode: this.mode, date: Date.now() });
      highScores.sort((a, b) => b.score - a.score || b.wave - a.wave || b.date - a.date);
      highScores = highScores.slice(0, 5); storage.set('scores.v1', highScores);
      const missions = (storage.get('missions', 0) || 0) + 1;
      storage.set('missions', missions);
      renderLeaderboard(this.entryId); updatePilotCard();
      $('final-score').textContent = formatScore(this.score); $('final-best').textContent = formatScore(this.best);
        const modeLabels = { chill: 'CHILL', classic: 'CLASSIC', chaos: 'CHAOS' };
        $('result-wave').textContent = `WAVE ${String(this.wave).padStart(2, '0')} / ${modeLabels[this.mode] || 'CLASSIC'} MODE`;
        $('run-note').textContent = record ? 'NEW PERSONAL BEST. THAT ONE GOES ON THE BOARD.' : "Good run, pilot. There's always one more.";
      $('run-note').classList.toggle('record', record);
      $('callsign-form').hidden = !highScores.some(entry => entry.id === this.entryId);
      $('callsign-input').value = pilotName === 'PILOT' ? '' : pilotName;
      $('save-score-button').disabled = false; $('save-score-button').textContent = 'SAVE NAME';
      $('wave-announcement').classList.remove('visible');
      this.updateScreens(); this.updateHUD(); this.refreshStatus();
        $('announcer').textContent = `Game over. Final score ${this.score}. Wave ${this.wave}. ${record ? 'New personal best.' : ''} Press R to play again.`;
    }
    updateScreens() {
      $('start-screen').hidden = this.state !== 'MENU';
      $('pause-screen').hidden = this.state !== 'PAUSED';
      $('gameover-screen').hidden = this.state !== 'GAME_OVER';
      $('pause-button').disabled = this.state !== 'PLAYING' && this.state !== 'PAUSED';
      const paused = this.state === 'PAUSED';
      $('pause-icon').setAttribute('href', paused ? '#i-play' : '#i-pause');
      $('pause-button').setAttribute('aria-label', paused ? 'Resume game (P)' : 'Pause game (P)');
      $('pause-button').title = paused ? 'Resume (P)' : 'Pause (P)';
      document.querySelectorAll('.touch-button').forEach(button => button.disabled = this.state !== 'PLAYING');
      document.querySelectorAll('.difficulty-button').forEach(button => button.disabled = this.state === 'PLAYING' || this.state === 'PAUSED');
      $('console-status').dataset.state = this.state;
      $('game-console').dataset.state = this.state;
      updateDifficultyUI();
    }
    updateHUD() {
      $('score-value').textContent = formatScore(this.score);
      $('best-value').textContent = formatScore(Math.max(this.score, this.best));
      $('wave-value').textContent = String(this.wave).padStart(2, '0');
        $('lives-icons').setAttribute('aria-label', `${this.player.lives} lives remaining`);
      [...$('lives-icons').children].forEach((icon, i) => icon.classList.toggle('lost', i >= this.player.lives));
    }
    addScore(points) {
      this.score += points; this.updateHUD();
      if (!reducedMotion && $('score-value').animate) $('score-value').animate([{ color: COLORS.lime, transform: 'translateY(-2px)' }, { color: '#effaf4', transform: 'translateY(0)' }], { duration: 240 });
    }
    setStatus(message, duration = 0) { $('status-text').textContent = message; this.statusTime = duration; }
    refreshStatus() {
      this.statusTime = 0;
        const messages = { MENU: 'ALL SYSTEMS GO', PLAYING: `SECTOR ${String(this.wave).padStart(2, '0')} / STAY SHARP`, PAUSED: 'TRANSMISSION PAUSED', GAME_OVER: 'THE ORBIT WANTS A REMATCH' };
      this.setStatus(messages[this.state]);
    }
    explode(x, y, color, count = 20, intensity = 1) {
      const total = reducedMotion ? Math.ceil(count * .4) : count;
      for (let i = 0; i < total && this.particles.length < 450; i++) this.particles.push(new Particle(x, y, i % 5 === 0 ? '#f5efd5' : color, intensity));
    }
    float(x, y, text, color) { this.floats.push({ x, y, text, color, life: 1, maxLife: 1 }); }
    updateBackground(dt) {
      if (reducedMotion && this.state !== 'PLAYING') return;
      const pace = this.state === 'PLAYING' ? 1.15 : .45;
      for (const star of this.stars) {
        star.y += (7 + star.layer * 31) * pace * dt;
        if (star.y > this.H + 4) { star.y = -4; star.x = random(0, this.W); }
      }
      this.meteorTimer -= dt;
      if (this.meteorTimer <= 0) { this.meteorTimer = random(5, 9); this.meteors.push({ x: random(this.W * .2, this.W), y: random(0, this.H * .4), life: .65 }); }
      this.meteors.forEach(meteor => { meteor.x -= dt * 370; meteor.y += dt * 170; meteor.life -= dt; });
      this.meteors = this.meteors.filter(meteor => meteor.life > 0);
    }
    update(dt) {
      this.time += dt; this.updateBackground(dt);
      if (this.state !== 'PAUSED') {
        this.particles.forEach(particle => particle.update(dt)); this.particles = this.particles.filter(particle => particle.life > 0);
        this.floats.forEach(text => { text.y -= dt * 32; text.life -= dt; }); this.floats = this.floats.filter(text => text.life > 0);
        this.rings.forEach(ring => { ring.radius += dt * 105; ring.life -= dt; }); this.rings = this.rings.filter(ring => ring.life > 0);
        this.shake = Math.max(0, this.shake - dt * 25); this.flash = Math.max(0, this.flash - dt * .8);
      }
      if (this.state !== 'PLAYING') return;
      sound.music(dt);
      if (this.announcementTime > 0) {
        this.announcementTime -= dt;
        if (this.announcementTime <= 0) $('wave-announcement').classList.remove('visible');
      }
      if (this.statusTime > 0) { this.statusTime -= dt; if (this.statusTime <= 0) this.refreshStatus(); }
      this.comboTime = Math.max(0, this.comboTime - dt);
      this.waveTime += dt;
      while (this.spawnQueue.length && this.waveTime >= this.spawnQueue[0].at) {
        const spawn = this.spawnQueue.shift(); this.enemies.push(new Enemy(this, spawn.type, spawn.fraction, spawn.row, spawn.index));
      }
      this.player.update(dt, this);
      this.enemies.forEach(enemy => { if (enemy.alive) enemy.update(dt, this); });
      this.bullets.forEach(bullet => { if (bullet.alive) bullet.update(dt, this); });
      this.powerups.forEach(power => { if (power.alive) power.update(dt, this); });
      this.checkCollisions();
      this.enemies = this.enemies.filter(enemy => enemy.alive);
      this.bullets = this.bullets.filter(bullet => bullet.alive);
      this.powerups = this.powerups.filter(power => power.alive);
      if (this.state !== 'PLAYING') return;
      if (!this.enemies.length && !this.spawnQueue.length && this.waveTime > .6) {
        if (!this.waveResolved) {
          this.waveResolved = true; this.clearTimer = 1.75;
          const bonus = this.wave * 100; this.addScore(bonus);
            this.announce('SECTOR CLEAR', `+${bonus} WAVE BONUS / KEEP IT GOING`, 1.4); sound.play('clear');
        }
        this.clearTimer -= dt;
        if (this.clearTimer <= 0) { this.wave++; this.beginWave(); }
      }
    }
    checkCollisions() {
      for (const bullet of this.bullets) {
        if (!bullet.alive) continue;
        if (bullet.friendly) {
          for (const enemy of this.enemies) {
            if (enemy.alive && bullet.hits(enemy)) { bullet.alive = false; enemy.damage(this); break; }
          }
        } else if (this.player.invincible <= 0 && bullet.hits(this.player)) {
          bullet.alive = false; this.player.hit(this);
          if (this.state !== 'PLAYING') return;
        }
      }
      for (const enemy of this.enemies) {
        if (enemy.alive && overlaps(enemy, this.player) && this.player.invincible <= 0) {
          if (!enemy.boss) { enemy.alive = false; this.explode(enemy.x, enemy.y, COLORS.purple, 22); }
          this.player.hit(this);
          if (this.state !== 'PLAYING') return;
        }
      }
      for (const power of this.powerups) if (power.alive && overlaps(power, { x: this.player.x, y: this.player.y, w: 40, h: 43 })) power.collect(this);
    }
    drawBackground(ctx) {
      ctx.fillStyle = this.nebula || '#16101f'; ctx.fillRect(0, 0, this.W, this.H);
      const inMenu = this.state === 'MENU';
      ctx.globalAlpha = inMenu ? .65 : .21;
      const planetWidth = Math.min(275, this.W * .32);
      ctx.drawImage(this.planet, this.W * .82 - planetWidth / 2, this.H * .15 + (reducedMotion ? 0 : Math.sin(this.time * .2) * 4), planetWidth, planetWidth * .7);
      ctx.globalAlpha = 1;
      for (const star of this.stars) {
        const twinkle = reducedMotion ? .75 : .66 + Math.sin(this.time * 1.2 + star.phase) * .25;
        ctx.globalAlpha = star.layer * twinkle;
        ctx.fillStyle = star.layer > .78 ? '#c5b8d1' : '#9278aa';
        const size = star.layer > .78 ? 2 : 1;
        const x = Math.round(star.x), y = Math.round(star.y);
        ctx.fillRect(x, y, size, size);
        if (star.cross) { ctx.globalAlpha *= .45; ctx.fillRect(x - 3, y, 7, 1); ctx.fillRect(x, y - 3, 1, 7); }
      }
      this.meteors.forEach(meteor => {
        ctx.globalAlpha = Math.min(.45, meteor.life); ctx.strokeStyle = '#ad92ca'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(meteor.x, meteor.y); ctx.lineTo(meteor.x + 36, meteor.y - 16); ctx.stroke();
      });
      ctx.globalAlpha = 1;
    }
    drawMenu(ctx) {
      const bob = reducedMotion ? 0 : Math.sin(this.time * 1.4) * 8;
      const positions = [
        { x: this.W * .145, y: this.H * .29 + bob, type: 0, scale: 1.05, alpha: .63 },
        { x: this.W * .86, y: this.H * .57 - bob * .8, type: 1, scale: 1.05, alpha: .47 },
        { x: this.W * .115, y: this.H * .72 - bob, type: 2, scale: .83, alpha: .32 }
      ];
      positions.forEach(position => {
        const sprite = SPRITES.enemies[position.type]; ctx.globalAlpha = position.alpha;
        ctx.drawImage(sprite, position.x - sprite.width * position.scale / 2, position.y, sprite.width * position.scale, sprite.height * position.scale);
      });
      ctx.globalAlpha = 1;
      this.player.x = this.W / 2; this.player.y = this.H * .864 + bob * .4;
      this.player.draw(ctx, this.time, 1.13);
      const y = this.H * .93;
      ctx.fillStyle = '#897499'; ctx.globalAlpha = .28;
      ctx.fillRect(this.W / 2 - 3, y, 6, 2); ctx.fillRect(this.W / 2 - 2, y + 7, 4, 2); ctx.fillRect(this.W / 2 - 1, y + 14, 2, 2);
      ctx.globalAlpha = .2; ctx.strokeStyle = '#8b6aa2'; ctx.lineWidth = 1;
      const corners = [[20,20,1,1],[this.W-20,20,-1,1],[20,this.H-20,1,-1],[this.W-20,this.H-20,-1,-1]];
      corners.forEach(([x,y,dx,dy]) => { ctx.beginPath(); ctx.moveTo(x + dx * 10, y); ctx.lineTo(x,y); ctx.lineTo(x,y + dy * 10); ctx.stroke(); });
      ctx.globalAlpha = 1;
    }
    draw() {
      const ctx = this.ctx;
      ctx.setTransform(this.canvas.width / this.W, 0, 0, this.canvas.height / this.H, 0, 0);
      ctx.globalAlpha = 1; this.drawBackground(ctx); ctx.save();
      if (this.shake > 0 && this.state !== 'PAUSED' && !reducedMotion) ctx.translate(random(-this.shake, this.shake), random(-this.shake, this.shake));
      if (this.state === 'MENU') this.drawMenu(ctx);
      else {
        this.powerups.forEach(power => power.draw(ctx, this.time));
        this.bullets.forEach(bullet => bullet.draw(ctx));
        this.enemies.forEach(enemy => enemy.draw(ctx));
        this.player.draw(ctx, this.time);
        const boss = this.enemies.find(enemy => enemy.boss && enemy.alive);
        if (boss) {
          const width = Math.min(330, this.W - 90), x = (this.W - width) / 2;
            ctx.font = '9px "Space Mono", monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#b39abe'; ctx.fillText('R A I K U   M O T H E R S H I P', this.W / 2, 22);
          ctx.fillStyle = '#3a2542'; ctx.fillRect(x, 30, width, 4); ctx.fillStyle = COLORS.pink; ctx.fillRect(x, 30, width * boss.hp / boss.maxHP, 4);
        }
      }
      this.rings.forEach(ring => { ctx.globalAlpha = Math.max(0, ring.life / .28) * .5; ctx.strokeStyle = ring.color; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2); ctx.stroke(); });
      this.particles.forEach(particle => particle.draw(ctx));
      ctx.textAlign = 'center'; ctx.font = 'bold 12px "Space Mono", monospace';
      this.floats.forEach(text => { ctx.globalAlpha = Math.min(1, text.life * 2); ctx.fillStyle = text.color; ctx.fillText(text.text, text.x, text.y); });
      ctx.globalAlpha = 1; ctx.restore();
      if (this.flash > 0) { ctx.globalAlpha = this.flash; ctx.fillStyle = '#eec7e5'; ctx.fillRect(0, 0, this.W, this.H); ctx.globalAlpha = 1; }
    }
  }
   function updateDifficultyUI() {
    document.querySelectorAll('.difficulty-button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.difficulty === selectedDifficulty)));
    const locked = $('game-console').dataset.state === 'PLAYING' || $('game-console').dataset.state === 'PAUSED';
    const labels = { chill: 'CHILL', classic: 'CLASSIC', chaos: 'CHAOS' };
    $('difficulty-hint').textContent = locked ? `${labels[selectedDifficulty]} mode. Locked in for this flight.` : DIFFICULTIES[selectedDifficulty].hint;
  }
   const game = new Game();
  document.querySelectorAll('.board-tab').forEach(button => button.addEventListener('click', () => {
    if (button.disabled || button.getAttribute('aria-pressed') === 'true') return;
    boardSource = button.id === 'board-global' ? 'global' : 'local';
    document.querySelectorAll('.board-tab').forEach(tab => tab.setAttribute('aria-pressed', String(tab === button)));
    renderLeaderboard(game.entryId);
    sound.ready(); sound.play('click');
  }));
  updateNetworkBadge(); loadGlobalScores();
  renderLeaderboard(); updateSoundButton(); updateDifficultyUI(); updatePilotCard();
  $('autofire-button').setAttribute('aria-checked', String(autoFire));
   $('start-button').addEventListener('click', () => game.start());
  $('play-again-button').addEventListener('click', () => game.start());
  $('restart-button').addEventListener('click', () => game.start());
  $('resume-button').addEventListener('click', () => game.resume());
  $('pause-button').addEventListener('click', () => game.togglePause());
  $('pause-home-button').addEventListener('click', () => game.menu());
  $('gameover-home-button').addEventListener('click', () => game.menu());
  $('sound-button').addEventListener('click', () => { sound.toggle(); if (game.state === 'PLAYING') game.canvas.focus({ preventScroll: true }); });
  $('autofire-button').addEventListener('click', (event) => {
    autoFire = !autoFire; storage.set('autofire', autoFire);
    event.currentTarget.setAttribute('aria-checked', String(autoFire));
    sound.ready(); sound.play('click');
    if (game.state === 'PLAYING') game.canvas.focus({ preventScroll: true });
  });
  document.querySelectorAll('.difficulty-button').forEach(button => button.addEventListener('click', () => {
    if (game.state === 'PLAYING' || game.state === 'PAUSED') return;
    selectedDifficulty = button.dataset.difficulty; storage.set('difficulty', selectedDifficulty);
    updateDifficultyUI(); sound.ready(); sound.play('click');
  }));
   $('pilot-form').addEventListener('submit', event => {
    event.preventDefault();
    pilotName = cleanName($('pilot-input').value);
    storage.set('callsign', pilotName);
    highScores.forEach(entry => { entry.name = pilotName; });
    storage.set('scores.v1', highScores);
    renderLeaderboard(game.entryId); updatePilotCard();
    $('pilot-save').textContent = 'SAVED';
    window.setTimeout(() => { $('pilot-save').textContent = 'SAVE'; }, 1200);
    $('announcer').textContent = `Pilot name saved as ${pilotName}.`;
    sound.ready(); sound.play('click');
  });
   $('callsign-form').addEventListener('submit', event => {
    event.preventDefault(); pilotName = cleanName($('callsign-input').value);
    $('callsign-input').value = pilotName; storage.set('callsign', pilotName);
    const entry = highScores.find(score => score.id === game.entryId);
    if (entry) { entry.name = pilotName; storage.set('scores.v1', highScores); }
    renderLeaderboard(game.entryId);
    if (entry) submitGlobalScore(entry);
    $('save-score-button').textContent = 'SAVED'; $('save-score-button').disabled = true;
    $('announcer').textContent = `Score saved as ${pilotName}.`;
    sound.ready(); sound.play('click'); $('play-again-button').focus({ preventScroll: true });
  });
  $('callsign-input').addEventListener('input', () => { $('save-score-button').disabled = false; $('save-score-button').textContent = 'SAVE NAME'; });
   let helpWasPlaying = false;
  const helpDialog = $('help-dialog');
  function openHelp() {
    helpWasPlaying = game.state === 'PLAYING';
    if (helpWasPlaying) game.pause();
    helpDialog.showModal();
      $('help-play-button').innerHTML = `<svg class="icon play-solid" aria-hidden="true"><use href="#i-play"/></svg>${game.state === 'PAUSED' ? 'BACK TO THE FLIGHT' : "LET'S FLY"}`;
  }
  function closeHelp(resume = true) {
    helpDialog.close();
    if (resume && helpWasPlaying && !document.hidden) game.resume();
    helpWasPlaying = false;
  }
  $('help-button').addEventListener('click', openHelp);
  $('close-help-button').addEventListener('click', () => closeHelp());
  helpDialog.addEventListener('cancel', event => { event.preventDefault(); closeHelp(); });
  helpDialog.addEventListener('click', event => { if (event.target === helpDialog) { const r = helpDialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeHelp(); } });
  $('help-play-button').addEventListener('click', () => { closeHelp(false); if (game.state === 'PAUSED') game.resume(); else if (game.state !== 'PLAYING') game.start(); });
   function syncFullscreen() {
    const expanded = !!document.fullscreenElement || $('game-console').classList.contains('is-expanded');
    $('fullscreen-button').setAttribute('aria-pressed', String(expanded));
    $('fullscreen-button').setAttribute('aria-label', expanded ? 'Exit fullscreen (F)' : 'Enter fullscreen (F)');
    $('fullscreen-button').title = expanded ? 'Exit fullscreen (F)' : 'Fullscreen (F)';
    $('fullscreen-icon').setAttribute('href', expanded ? '#i-shrink' : '#i-expand');
    requestAnimationFrame(() => game.resize());
  }
  async function toggleFullscreen() {
    const consoleElement = $('game-console');
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (consoleElement.classList.contains('is-expanded')) { consoleElement.classList.remove('is-expanded'); document.body.classList.remove('no-scroll'); }
      else if (consoleElement.requestFullscreen && document.fullscreenEnabled) await consoleElement.requestFullscreen();
      else { consoleElement.classList.add('is-expanded'); document.body.classList.add('no-scroll'); }
    } catch (_) {
      consoleElement.classList.toggle('is-expanded');
      document.body.classList.toggle('no-scroll', consoleElement.classList.contains('is-expanded'));
    }
    syncFullscreen();
    if (game.state === 'PLAYING') game.canvas.focus({ preventScroll: true });
  }
  $('fullscreen-button').addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', syncFullscreen);
   window.addEventListener('keydown', event => {
    if (event.target instanceof HTMLElement && event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
    if (helpDialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
    const code = event.code;
    const buttonFocused = event.target instanceof HTMLElement && event.target.closest('button');
    if ((code === 'Space' || code === 'Enter') && buttonFocused) return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyA', 'KeyD', 'KeyW', 'KeyS'].includes(code)) {
      if (game.state === 'PLAYING') {
        event.preventDefault(); input.keys.add(code);
        if (!event.repeat) {
          if (code === 'Space' && game.player.shotTimer <= 0) game.player.shoot(game);
          else if (code === 'ArrowLeft' || code === 'KeyA') game.player.x = Math.max(24, game.player.x - 8);
          else if (code === 'ArrowRight' || code === 'KeyD') game.player.x = Math.min(game.W - 24, game.player.x + 8);
          else if (code === 'ArrowUp' || code === 'KeyW') game.player.y = Math.max(game.playerMinY(), game.player.y - 8);
          else if (code === 'ArrowDown' || code === 'KeyS') game.player.y = Math.min(game.H - 40, game.player.y + 8);
        }
      }
      return;
    }
    if (event.repeat) return;
    if (code === 'Enter') { event.preventDefault(); if (game.state === 'MENU' || game.state === 'GAME_OVER') game.start(); else if (game.state === 'PAUSED') game.resume(); }
    else if (code === 'KeyP' || code === 'Escape') {
      event.preventDefault();
      if (code === 'Escape' && $('game-console').classList.contains('is-expanded')) { $('game-console').classList.remove('is-expanded'); document.body.classList.remove('no-scroll'); syncFullscreen(); }
      game.togglePause();
    }
    else if (code === 'KeyR' && (game.state === 'GAME_OVER' || game.state === 'PAUSED')) { event.preventDefault(); game.start(); }
    else if (code === 'KeyM') { event.preventDefault(); sound.toggle(); }
    else if (code === 'KeyF') { event.preventDefault(); toggleFullscreen(); }
  });
  window.addEventListener('keyup', event => { input.keys.delete(event.code); });
  window.addEventListener('blur', () => { clearInput(); if (game.state === 'PLAYING') game.pause(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearInput(); if (game.state === 'PLAYING') game.pause();
      if (sound.context?.state === 'running') sound.context.suspend().catch(() => {});
    }
  });
   // Pointer capture allows steering and firing to continue outside a button's edges.
  function bindTouchButton(id, key) {
    const button = $(id);
    const pointers = new Set();
    touchBindings.push({ button, pointers });
    const tap = () => {
      if (game.state !== 'PLAYING') return;
      if (key === 'fire') { if (game.player.shotTimer <= 0) game.player.shoot(game); }
      else if (key === 'left' || key === 'right') game.player.x = clamp(game.player.x + (key === 'left' ? -18 : 18), 24, game.W - 24);
      else game.player.y = clamp(game.player.y + (key === 'up' ? -18 : 18), game.playerMinY(), game.H - 40);
    };
    button.addEventListener('pointerdown', event => {
      if (game.state !== 'PLAYING' || (event.pointerType === 'mouse' && event.button !== 0)) return;
      event.preventDefault(); pointers.add(event.pointerId); button.setPointerCapture(event.pointerId);
      input[key] = true; button.classList.add('held'); sound.ready(); tap();
    });
    const release = event => { pointers.delete(event.pointerId); input[key] = pointers.size > 0; button.classList.toggle('held', input[key]); };
    button.addEventListener('pointerup', release); button.addEventListener('pointercancel', release); button.addEventListener('lostpointercapture', release);
    button.addEventListener('click', event => { if (event.detail === 0) tap(); });
    button.addEventListener('contextmenu', event => event.preventDefault());
  }
  bindTouchButton('touch-left', 'left'); bindTouchButton('touch-right', 'right'); bindTouchButton('touch-up', 'up'); bindTouchButton('touch-down', 'down'); bindTouchButton('touch-fire', 'fire');
  game.canvas.addEventListener('pointerdown', event => {
    if (game.state !== 'PLAYING' || input.pointerId !== null || (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.preventDefault(); game.canvas.setPointerCapture(event.pointerId); game.canvas.focus({ preventScroll: true });
    const bounds = game.canvas.getBoundingClientRect();
    input.dragStart = (event.clientX - bounds.left) / bounds.width * game.W;
    input.dragStartY = (event.clientY - bounds.top) / bounds.height * game.H;
    input.playerStart = game.player.x; input.targetX = game.player.x;
    input.playerStartY = game.player.y; input.targetY = game.player.y;
    input.pointerId = event.pointerId; input.dragging = true; sound.ready();
    if (game.player.shotTimer <= 0) game.player.shoot(game);
  });
  game.canvas.addEventListener('pointermove', event => {
    if (!input.dragging || input.pointerId !== event.pointerId || game.state !== 'PLAYING') return;
    const bounds = game.canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width * game.W;
    const y = (event.clientY - bounds.top) / bounds.height * game.H;
    input.targetX = clamp(input.playerStart + x - input.dragStart, 24, game.W - 24);
    input.targetY = clamp(input.playerStartY + y - input.dragStartY, game.playerMinY(), game.H - 40);
  });
  const stopDrag = event => { if (input.pointerId === event.pointerId) { input.dragging = false; input.pointerId = null; } };
  game.canvas.addEventListener('pointerup', stopDrag); game.canvas.addEventListener('pointercancel', stopDrag); game.canvas.addEventListener('lostpointercapture', stopDrag);
  game.canvas.addEventListener('contextmenu', event => event.preventDefault());
   let resizePending = false;
  const requestResize = () => {
    if (resizePending) return; resizePending = true;
    requestAnimationFrame(() => { game.resize(); resizePending = false; });
  };
  if ('ResizeObserver' in window) new ResizeObserver(requestResize).observe($('stage'));
  window.addEventListener('resize', requestResize);
   let lastTime = 0, fpsTime = 0, fpsFrames = 0;
  function frame(timestamp) {
    const rawDelta = lastTime ? (timestamp - lastTime) / 1000 : 1 / 60;
    lastTime = timestamp;
    const dt = Math.min(.04, rawDelta);
    game.update(dt); game.draw();
    fpsTime += rawDelta; fpsFrames++;
    if (fpsTime >= 1) {
    $('fps-value').textContent = game.state === 'MENU' ? 'RYKU ARCADE / 01' : `${Math.round(fpsFrames / fpsTime)} FPS`;
      fpsTime = 0; fpsFrames = 0;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
