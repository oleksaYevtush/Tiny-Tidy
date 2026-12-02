let audioCtx: AudioContext | null = null;

const getAudioContext = (): AudioContext | null => {
  if (typeof window === 'undefined') {
    return null;
  }
  const AudioCtor = window.AudioContext;
  if (!AudioCtor) {
    return null;
  }
  if (!audioCtx) {
    audioCtx = new AudioCtor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
};

const playTone = (
  enabled: boolean,
  freqHz: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak: number,
  delaySec = 0
): void => {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqHz, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(gainPeak, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.02);
  } catch {
    // Ignore audio errors in restricted embedded webviews
  }
};

export const playPickupSound = (enabled: boolean): void => {
  playTone(enabled, 392, 0.06, 'triangle', 0.08);
};

export const playPlaceSound = (enabled: boolean): void => {
  playTone(enabled, 523.25, 0.07, 'triangle', 0.1);
  playTone(enabled, 659.25, 0.08, 'triangle', 0.08, 0.04);
};

export const playInvalidSound = (enabled: boolean): void => {
  playTone(enabled, 196, 0.11, 'square', 0.05);
};

export const playRotateSound = (enabled: boolean): void => {
  playTone(enabled, 440, 0.05, 'triangle', 0.07);
};

export const playVictorySound = (enabled: boolean): void => {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((note, index) => {
    playTone(enabled, note, 0.16, 'triangle', 0.1, index * 0.09);
  });
};
