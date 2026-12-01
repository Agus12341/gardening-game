// WebAudio synth: no audio files, every sound is made in code - water pour,
// plant thunk, harvest pop, coin chime, birdsong and rain.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let rainNodes = null;
  function ac() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type = 'sine', vol = 0.15, when = 0) {
    const c = ac(); if (!c || muted) return;
    const t = c.currentTime + when;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol = 0.08, filterFreq = 1200) {
    const c = ac(); if (!c || muted) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filterFreq;
    const g = c.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(c.destination);
    src.start();
  }
  return {
    unlock() { ac(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    plant() { tone(180, 0.12, 'triangle', 0.2); noise(0.08, 0.1, 600); },
    water() { noise(0.35, 0.12, 1800); tone(520, 0.2, 'sine', 0.05); },
    harvest() { tone(660, 0.1, 'sine', 0.18); tone(880, 0.14, 'sine', 0.18, 0.07); },
    coin() { tone(990, 0.12, 'square', 0.08); tone(1320, 0.2, 'square', 0.08, 0.08); },
    weed() { noise(0.15, 0.12, 900); },
    error() { tone(140, 0.18, 'sawtooth', 0.08); },
    dawn() { tone(523, 0.5, 'sine', 0.12); tone(659, 0.5, 'sine', 0.12, 0.12); tone(784, 0.7, 'sine', 0.12, 0.24); },
    bird() { tone(2200 + Math.random() * 800, 0.09, 'sine', 0.05); tone(2600 + Math.random() * 600, 0.08, 'sine', 0.04, 0.1); },
    startRain() {
      if (rainNodes || muted) return;
      const c = ac(); if (!c) return;
      const len = c.sampleRate * 2;
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
      const g = c.createGain(); g.gain.value = 0.04;
      src.connect(f); f.connect(g); g.connect(c.destination);
      src.start();
      rainNodes = { src, g };
    },
    stopRain() {
      if (!rainNodes) return;
      try { rainNodes.src.stop(); } catch { /* already stopped */ }
      rainNodes = null;
    },
  };
}
