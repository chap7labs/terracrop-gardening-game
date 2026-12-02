export function createGardenAudio() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) ctx = new AudioCtor();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gainVal = 0.08, delay = 0) {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const t0 = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainVal, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    setMuted(next) {
      muted = Boolean(next);
    },
    playSplash() {
      tone(540, 0.11, 'sine', 0.06, 0);
      tone(720, 0.13, 'triangle', 0.05, 0.04);
      tone(920, 0.12, 'sine', 0.04, 0.08);
    },
    playPlant() {
      tone(220, 0.09, 'triangle', 0.07, 0);
      tone(310, 0.08, 'sine', 0.05, 0.03);
    },
    playHarvest() {
      tone(523.25, 0.11, 'triangle', 0.08, 0);
      tone(659.25, 0.12, 'triangle', 0.08, 0.06);
      tone(783.99, 0.16, 'sine', 0.08, 0.12);
    },
    playCoin() {
      tone(987.77, 0.09, 'sine', 0.07, 0);
      tone(1318.51, 0.16, 'sine', 0.07, 0.05);
    },
    playDayEnd() {
      tone(392.0, 0.25, 'sine', 0.07, 0);
      tone(493.88, 0.3, 'sine', 0.06, 0.12);
    },
  };
}
