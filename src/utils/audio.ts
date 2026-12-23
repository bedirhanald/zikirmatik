let sharedCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === "suspended") {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.03);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    // Exponentially decaying short white noise transient for tactile click
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.0045));
  }
  noiseBuffer = buffer;
  return buffer;
}

/**
 * Zero-latency synthesized soft mechanical tasbih / counter click.
 */
export function playTickSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // 1. Short crisp mechanical transient
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1950, now);
  filter.Q.setValueAtTime(2.6, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.22, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.028);

  // 2. Subtle wooden/mechanical body thump
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(165, now + 0.028);

  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0.11, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.035);
}

/**
 * Soft, serene notification chime played when reaching a dhikr target.
 */
export function playTargetChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [
    { freq: 523.25, delay: 0, gain: 0.11, dur: 0.85 }, // C5
    { freq: 659.25, delay: 0.09, gain: 0.09, dur: 0.95 }, // E5
    { freq: 783.99, delay: 0.18, gain: 0.08, dur: 1.15 }, // G5
  ];

  for (const n of notes) {
    const start = now + n.delay;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(n.freq, start);

    const harmonic = ctx.createOscillator();
    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(n.freq * 2, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(n.gain, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + n.dur);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.0001, start);
    harmGain.gain.linearRampToValueAtTime(n.gain * 0.18, start + 0.012);
    harmGain.gain.exponentialRampToValueAtTime(0.0004, start + n.dur * 0.6);

    osc.connect(gain);
    gain.connect(ctx.destination);
    harmonic.connect(harmGain);
    harmGain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + n.dur + 0.05);
    harmonic.start(start);
    harmonic.stop(start + n.dur + 0.05);
  }
}

/**
 * Gentle two-note chime for prayer time and pre-prayer reminder alerts.
 */
export function playPrayerReminderChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [
    { freq: 440, delay: 0, gain: 0.1, dur: 0.65 }, // A4
    { freq: 587.33, delay: 0.14, gain: 0.11, dur: 0.9 }, // D5
    { freq: 659.25, delay: 0.3, gain: 0.07, dur: 1.05 }, // E5
  ];

  for (const n of notes) {
    const start = now + n.delay;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(n.freq, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(n.gain, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + n.dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + n.dur + 0.04);
  }
}
