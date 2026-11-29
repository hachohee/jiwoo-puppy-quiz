/* 🔊 귀여운 소리(WebAudio로 직접 합성) + 영어 읽어 주기(Web Speech) */
(function (global) {
  'use strict';

  let ctx = null;
  let muted = false;

  function ac() {
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, start, dur, type, gainVal, slideTo) {
    const c = ac();
    if (!c || muted) return;
    const t0 = c.currentTime + start;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainVal || 0.18, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  const SFX = {
    setMuted(v) { muted = !!v; },
    isMuted() { return muted; },
    unlock() { ac(); },
    pop() { tone(720, 0, 0.09, 'sine', 0.12, 900); },
    tap() { tone(520, 0, 0.07, 'sine', 0.09); },
    correct() {
      tone(784, 0, 0.14, 'triangle', 0.16);
      tone(988, 0.09, 0.16, 'triangle', 0.16);
      tone(1319, 0.18, 0.26, 'triangle', 0.14);
    },
    wrong() {
      tone(330, 0, 0.16, 'sine', 0.14, 260);
      tone(247, 0.13, 0.22, 'sine', 0.12, 196);
    },
    bone() { tone(880, 0, 0.07, 'square', 0.07, 1180); },
    fanfare() {
      const notes = [523, 659, 784, 1047, 784, 1047, 1319];
      notes.forEach((n, i) => tone(n, i * 0.11, 0.22, 'triangle', 0.15));
      tone(1568, 0.92, 0.5, 'sine', 0.12);
      tone(2093, 1.02, 0.5, 'sine', 0.08);
    },
    levelup() {
      [523, 659, 784, 1047].forEach((n, i) => tone(n, i * 0.09, 0.3, 'sine', 0.14));
    },
    shy() {
      tone(440, 0, 0.18, 'sine', 0.1, 392);
      tone(392, 0.16, 0.26, 'sine', 0.09, 330);
    }
  };

  /* 영어 읽어 주기 */
  let voices = [];
  function loadVoices() {
    if (!('speechSynthesis' in global)) return;
    voices = global.speechSynthesis.getVoices() || [];
  }
  if ('speechSynthesis' in global) {
    loadVoices();
    global.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function speak(text, lang) {
    if (muted) return false;
    if (!('speechSynthesis' in global) || !text) return false;
    try {
      global.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const want = lang || 'en-US';
      u.lang = want;
      u.rate = 0.8;
      u.pitch = 1.15;
      if (!voices.length) loadVoices();
      const v = voices.find(x => (x.lang || '').replace('_', '-').toLowerCase().startsWith(want.slice(0, 2)))
        || voices.find(x => /en/i.test(x.lang || ''));
      if (v) u.voice = v;
      global.speechSynthesis.speak(u);
      return true;
    } catch (e) {
      return false;
    }
  }

  global.SFX = SFX;
  global.speak = speak;
})(window);
