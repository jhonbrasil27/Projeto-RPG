/* Trilha procedural original em 4/4. Cada compasso tem 16 passos.
   O primeiro valor dos acordes é o baixo. As outras notas são intervalos
   em semitons a partir da tônica MIDI de cada cena. */
(() => {
  'use strict';
  const chords = {
    i: [0, 0, 3, 7, 14], VI: [-4, 0, 3, 8, 12], iv: [5, -4, 0, 5, 10],
    VII: [-2, 0, 2, 5, 10], III: [3, 0, 3, 7, 10], V: [-5, -1, 4, 7, 10],
    IIb: [1, 1, 5, 8, 12], v: [-5, -2, 3, 7, 10], IV: [5, -3, 0, 5, 12],
    I: [0, 0, 4, 7, 14], vi: [-3, 0, 4, 9, 12], Vs: [-5, 0, 2, 7, 12]
  };
  // Melodia em colcheias. Cada entrada contém instante, nota e duração.
  const scores = [
    { key: 62, bpm: 76, changes: 'i VI III VII iv i VI Vs', tone: 'flute',
      theme: [[0,7,3],[3,10,1],[4,12,3],[8,15,4],[14,12,2],[16,10,3],[20,7,3],[24,5,2],[26,7,2],[28,2,3],
        [33,5,2],[35,7,1],[36,8,3],[40,7,4],[46,3,2],[48,0,3],[51,3,1],[52,7,2],[54,8,2],[56,7,5]] },
    { key: 64, bpm: 92, changes: 'i v VI VII i III iv Vs', tone: 'bell',
      theme: [[1,12,2],[4,7,3],[7,3,1],[9,2,4],[15,3,1],[17,8,2],[20,12,2],[22,15,1],[25,14,4],
        [32,12,2],[34,7,2],[37,3,2],[41,7,4],[48,8,2],[50,7,1],[51,5,2],[55,0,1],[57,2,3]] },
    { key: 60, bpm: 116, changes: 'i IIb i v VI iv IIb i', tone: 'reed',
      theme: [[0,0,2],[3,7,1],[6,3,2],[8,1,5],[16,0,2],[19,7,1],[22,10,2],[24,7,3],[28,3,2],
        [32,8,2],[35,12,1],[36,15,2],[40,12,2],[43,8,1],[46,5,2],[48,1,3],[52,5,2],[56,3,2],[58,1,2],[60,0,3]] },
    { key: 63, bpm: 104, changes: 'i IV III Vs VI VII i IV', tone: 'bell',
      theme: [[0,7,2],[2,14,2],[5,15,2],[8,17,4],[13,12,1],[16,10,2],[20,7,2],[24,14,4],
        [32,12,2],[34,15,1],[37,20,2],[40,17,3],[44,14,2],[48,15,3],[51,14,1],[52,12,3],[58,9,2],[61,12,2]] },
    { key: 62, bpm: 88, changes: 'I IV vi Vs I vi IV I', tone: 'flute',
      theme: [[0,4,2],[2,7,2],[4,12,3],[8,17,2],[10,16,2],[12,12,3],[16,9,2],[20,7,3],[24,14,4],
        [32,16,3],[35,14,1],[36,12,2],[40,9,4],[48,5,2],[50,9,2],[52,12,2],[56,12,6]] }
  ];
  scores.forEach(score => {
    score.bars = score.changes.split(' ').map(id => chords[id]);
    score.notes = new Map(score.theme.map(([t, n, len]) => [t, [n, len]]));
  });
  const hz = midi => 440 * Math.pow(2, (midi - 69) / 12);
  const waves = {}, live = new Set(), last = new Map();
  const canPlay = () => !muted && !paused && !document.hidden;
  let ac, master, music, fx, noise, timer, next, slot = 0, scene = -1;
  let boss = false, muted = false, paused = false;
  let fadeTimer;
  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ac = new Audio();
    const limiter = ac.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.knee.value = 9;
    limiter.ratio.value = 5;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.14;
    limiter.connect(ac.destination);
    function gain(out, level) {
      const g = ac.createGain();
      g.gain.value = level; g.connect(out);
      return g;
    }
    master = gain(limiter, 0);
    fx = gain(master, 0.9);
    music = gain(master, 0.76);
    const echo = ac.createDelay();
    echo.delayTime.value = 0.33;
    const damp = ac.createBiquadFilter();
    damp.frequency.value = 2200;
    music.connect(echo); echo.connect(damp);
    damp.connect(gain(master, 0.21)); damp.connect(gain(echo, 0.26));
    const shapes = {
      flute: [0, 1, 0.075, 0.19, 0, 0.04],
      bell: [0, 1, 0.26, 0, 0.14, 0, 0.06, 0.02],
      reed: [0, 1, 0.33, 0.26, 0.09, 0.13, 0, 0.06],
      harp: [0, 1, 0.35, 0.15, 0.07, 0, 0.04]
    };
    for (const [k, harmonics] of Object.entries(shapes)) {
      waves[k] = ac.createPeriodicWave(new Float32Array(harmonics.length), Float32Array.from(harmonics));
    }
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    ac.addEventListener('statechange', begin);
  }

  function voice(bus, type, t, f, end, seconds, level, attack = .005, hold = .01) {
    // Reserva de 16 vozes para efeitos durante acordes cheios.
    if (live.size >= (bus === music ? 32 : 48)) return;
    const gain = ac.createGain();
    gain.gain.value = 0;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(level, t + attack);
    gain.gain.setValueAtTime(level, t + attack + hold);
    gain.gain.exponentialRampToValueAtTime(.0001, t + seconds);
    gain.connect(bus);
    let source, filter;
    if (type === 'noise') {
      source = ac.createBufferSource(); source.buffer = noise;
      filter = ac.createBiquadFilter();
      filter.type = 'bandpass'; filter.Q.value = 0.72;
      filter.frequency.setValueAtTime(f, t);
      filter.frequency.exponentialRampToValueAtTime(end, t + seconds);
      source.connect(filter); filter.connect(gain);
    } else {
      source = ac.createOscillator();
      if (waves[type]) source.setPeriodicWave(waves[type]);
      else source.type = type;
      source.frequency.setValueAtTime(f, t);
      if (end !== f) source.frequency.exponentialRampToValueAtTime(end, t + seconds);
      source.connect(gain);
    }
    const item = {bus, source, gain};
    live.add(item);
    source.onended = () => {
      live.delete(item); source.disconnect(); gain.disconnect();
      if (filter) filter.disconnect();
    };
    source.start(t); source.stop(t + seconds + .01);
  }

  function scoreStep(t, beat) {
    const score = scores[scene + 1], step = slot % 16, bar = Math.floor(slot / 16) % 8;
    const c = score.bars[bar], battle = scene >= 0 && scene <= 2;
    function note(type, semitones, length, level, attack = .01, hold = .01, delay = 0) {
      const f = hz(score.key + semitones);
      voice(music, type, t + delay, f, f, length * beat, level, attack, hold);
    }
    if (!step) {
      [1, 2, 3].forEach(i => note('flute', c[i] - 12, 21, .031, .36, 9 * beat, i * .027));
    }
    const bassHits = boss ? [0, 3, 6, 8, 11, 14] : scene === 1 ? [0, 4, 6, 8, 12] : [0, 8];
    if (bassHits.includes(step)) {
      note('triangle', c[0] - 24 + (step === 14 ? 7 : 0), boss ? 4 : 9, .09, .02, beat);
    }
    const pattern = scene === 1 ? [1,3,2,3,1,2,3,4] : [1,3,4,3,2,4,3,2];
    if (step % 2 === 0 && (boss || step % 4 === 0 || scene === 2 || bar % 2 === 1)) {
      note('harp', c[pattern[step / 2]], 5, .043);
    }
    const phrase = score.notes.get((slot % 128) / 2);
    if (phrase) {
      const [interval, len] = phrase;
      const tone = slot >= 128 ? 'harp' : score.tone;
      note(tone, interval, len * 2 + 4, .068, .026, tone === 'flute' || tone === 'reed' ? len * beat : .055);
    }
    if (!battle) return;
    const drum = boss || scene === 1;
    if (step === 0 || step === 8 || (drum && (step === 6 || step === 11))) {
      voice(music, 'sine', t, 136, 38, .31, drum ? .13 : .077);
    }
    if (drum && (step === 4 || step === 12)) {
      voice(music, 'noise', t, 2100, 480, .2, .049);
      voice(music, 'triangle', t, 216, 118, .16, .053);
    } else if (step % 4 === 2 || (boss && step % 2 === 1)) {
      voice(music, 'noise', t, 5600, 3200, .085, .024);
    }
  }

  function tick() {
    if (!canPlay() || ac.state !== 'running') return;
    const step = 15 / (scores[scene + 1].bpm + (boss ? 14 : 0));
    if (next < ac.currentTime) next = ac.currentTime + .015;
    while (next < ac.currentTime + .12) {
      scoreStep(next, step);
      next += step;
      slot = (slot + 1) % 256;
    }
  }
  function fade(bus) {
    const now = ac.currentTime;
    for (const item of live) {
      if (bus && item.bus !== bus) continue;
      const g = item.gain.gain;
      if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(now);
      else {
        const value = g.value;
        g.cancelScheduledValues(now);
        g.setValueAtTime(value, now);
      }
      g.setTargetAtTime(0, now, .012);
      item.source.stop(now + .06);
    }
  }
  function begin() {
    if (!canPlay() || ac.state !== 'running' || timer) return;
    master.gain.setTargetAtTime(.7, ac.currentTime, .022);
    next = ac.currentTime + .025;
    tick(); timer = setInterval(tick, 42);
  }
  function sync() {
    if (!ac) return;
    clearTimeout(fadeTimer);
    if (!canPlay()) {
      clearInterval(timer); timer = null;
      last.clear();
      master.gain.setTargetAtTime(0, ac.currentTime, .008);
      fade();
      fadeTimer = setTimeout(() => {
        if (!canPlay() && ac.state === 'running') ac.suspend().catch(() => {});
      }, 1000); // esvazia também o eco
      return;
    }
    if (ac.state === 'running') begin();
    else ac.resume().then(begin).catch(() => {});
  }

  const cooldown = {hit:.073, slash:.11, arrow:.095, bolt:.095, kill:.086, pickup:.07, warn:.23, hurt:.14, explode:.16};
  function play(id) {
    if (!ac || !canPlay() || ac.state !== 'running') return;
    const now = ac.currentTime;
    if (now - (last.get(id) ?? -1) < (cooldown[id] || .065)) return;
    last.set(id, now);
    const sound = (type, f, end, seconds, level, wait = 0) =>
      voice(fx, type, now + .004 + wait, f, end, seconds, level);
    const chord = (keys, pace = .07, level = .10, type = 'bell') =>
      keys.forEach((n, i) => sound(type, hz(n), hz(n), .45, level, i * pace));
    switch (id) {
      case 'ui': sound('triangle', 675, 890, .085, .096); break;
      case 'slash': sound('noise', 3700, 360, .19, .17); sound('triangle', 310, 80, .11, .066); break;
      case 'arrow': sound('noise', 770, 5500, .18, .16); sound('harp', 520, 170, .16, .054); break;
      case 'bolt': sound('bell', 890, 270, .23, .092); break;
      case 'skill': chord([60, 67, 74, 79], .045); sound('noise', 280, 3500, .54, .12); break;
      case 'dash': sound('noise', 1500, 195, .28, .21); sound('sine', 182, 500, .18, .065); break;
      case 'hit': sound('noise', 1140, 290, .12, .13); sound('triangle', 161, 51, .13, .13); break;
      case 'hurt': sound('reed', 175, 42, .27, .19); sound('noise', 470, 120, .32, .24); break;
      case 'kill': sound('noise', 720, 140, .34, .15); sound('harp', 239, 60, .31, .13); break;
      case 'pickup': chord([76, 83], .05, .067); break;
      case 'heal': chord([64, 71, 76, 83], .087); break;
      case 'warn': sound('reed', 415, 329, .16, .098); sound('reed', 415, 329, .18, .105, .17); break;
      case 'explode': sound('sine', 132, 29, .64, .29); sound('noise', 1200, 60, .79, .31); break;
      case 'level': chord([62, 66, 69, 74], .087); break;
      case 'win': chord([62, 69, 74, 78, 81, 86], .12, .15, 'harp'); break;
      case 'lose': chord([65, 60, 57, 50], .18, .15, 'reed'); break;
    }
  }

  window.Sound = Object.freeze({
    start() {
      if (ac && !canPlay()) return;
      if (!ac) {
        try { init(); } catch (_) { return; }
      }
      sync();
    },
    scene(id) {
      if (id === scene || !Number.isInteger(id) || !scores[id + 1]) return;
      scene = id; boss = false; slot = 0;
      if (ac) { fade(music); next = ac.currentTime + .075; }
    },
    boss(value) { boss = !!value; },
    mute(value) { if (muted !== !!value) { muted = !!value; sync(); } },
    pause(value) { if (paused !== !!value) { paused = !!value; sync(); } },
    play
  });
  document.addEventListener('visibilitychange', sync);
})();
