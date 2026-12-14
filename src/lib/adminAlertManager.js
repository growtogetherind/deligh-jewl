// src/lib/adminAlertManager.js
// Continuous audible chimes and notifications for incoming orders until acknowledged by Admin.

let audioCtx = null;
let alertIntervalId = null;
let currentAlert = null;
const listeners = new Set();

export const registerAdminServiceWorker = async () => {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      return reg;
    } catch (err) {
      console.warn('SW registration skipped:', err);
      return null;
    }
  }
  return null;
};

const getAudioContext = () => {
  if (!audioCtx && typeof window !== 'undefined') {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

// Play distinct 3-tone melodic chime
export const playSingleChime = () => {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const tones = [587.33, 739.99, 880.00]; // D5, F#5, A5
    tones.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.12);

      gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.12);
      gain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + idx * 0.12 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.12 + 0.38);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + idx * 0.12);
      osc.stop(ctx.currentTime + idx * 0.12 + 0.4);
    });
  } catch (err) {
    console.warn("Audio chime prevented by autoplay policy:", err);
  }
};

export const startContinuousOrderAlert = (alertData) => {
  currentAlert = alertData;
  listeners.forEach((cb) => cb(currentAlert));

  if (alertIntervalId) clearInterval(alertIntervalId);

  playSingleChime();
  if ('vibrate' in navigator) {
    try { navigator.vibrate([300, 150, 300, 150, 500]); } catch (e) {}
  }

  alertIntervalId = setInterval(() => {
    playSingleChime();
    if ('vibrate' in navigator) {
      try { navigator.vibrate([300, 150, 300, 150, 500]); } catch (e) {}
    }
  }, 3500);
};

export const stopContinuousOrderAlert = () => {
  if (alertIntervalId) {
    clearInterval(alertIntervalId);
    alertIntervalId = null;
  }
  currentAlert = null;
  listeners.forEach((cb) => cb(null));
};

export const subscribeAlertState = (callback) => {
  listeners.add(callback);
  callback(currentAlert);
  return () => {
    listeners.delete(callback);
  };
};

