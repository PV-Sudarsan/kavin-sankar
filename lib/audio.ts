/**
 * The film's sound, synthesised with the Web Audio API so no audio files are
 * downloaded. Nothing plays until the visitor opts in.
 *
 * - Score: a slow pad whose chord changes with each act, through a generated
 *   hall reverb, with sparse bell notes placed across the stereo field.
 * - Room: low filtered noise, the air of a large empty hall.
 * - Screens: each project screen hums softly from its side of the hall.
 * - Effects: UI blips, a whoosh between stops, a swell when the camera dives.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let bus: GainNode | null = null; // dry signal, also feeds the reverb
let enabled = false;
let started = false;

let padFilter: BiquadFilterNode | null = null;
let padVoices: OscillatorNode[] = [];
let roomGain: GainNode | null = null;
let humGain: GainNode | null = null;
let humPan: StereoPannerNode | null = null;
let bellTimer: ReturnType<typeof setTimeout> | null = null;
let act = 0;

// One chord per act, low to high: a slow walk that resolves at the invitation.
// Frequencies in Hz (A minor colour, opening up toward the end).
const CHORDS = [
  [55.0, 110.0, 164.81, 220.0, 261.63], // I    the studio: Am
  [43.65, 87.31, 130.81, 174.61, 261.63], // II   the designer: Fmaj7 shape
  [36.71, 73.42, 110.0, 174.61, 220.0], // III  the craft: Dm7
  [49.0, 98.0, 146.83, 196.0, 246.94], // IV   the work: G
  [43.65, 87.31, 130.81, 196.0, 293.66], // V    the method: Fadd9, lifting
  [41.2, 82.41, 123.47, 164.81, 246.94], // VI   the path: Em
  [43.65, 87.31, 130.81, 220.0, 329.63], // VII  the ideas: Fmaj9 colour
  [65.41, 130.81, 196.0, 261.63, 329.63], // VIII the invitation: C, home
];

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0;
  // a gentle limiter so layered sounds never clip
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 4;
  master.connect(comp).connect(ctx.destination);

  bus = ctx.createGain();
  bus.connect(master);
  const verb = ctx.createConvolver();
  verb.buffer = impulse(ctx, 3.6, 2.4);
  const wet = ctx.createGain();
  wet.gain.value = 0.55;
  bus.connect(verb).connect(wet).connect(master);
  return ctx;
}

/** A synthetic hall impulse response: stereo noise with an exponential tail. */
function impulse(c: AudioContext, seconds: number, decay: number) {
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

function noiseBuffer(c: AudioContext, seconds: number, brown: boolean) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    } else d[i] = w;
  }
  return buf;
}

function start() {
  if (!ctx || !bus || started) return;
  started = true;
  const c = ctx;

  // pad: five detuned voices through a slowly breathing low-pass
  padFilter = c.createBiquadFilter();
  padFilter.type = 'lowpass';
  padFilter.frequency.value = 480;
  padFilter.Q.value = 0.7;
  const padGain = c.createGain();
  padGain.gain.value = 0.06;
  padFilter.connect(padGain).connect(bus);
  padVoices = CHORDS[act].map((f, i) => {
    const o = c.createOscillator();
    o.type = i === 0 ? 'sine' : i % 2 ? 'sawtooth' : 'triangle';
    o.frequency.value = f;
    o.detune.value = (i - 2) * 5;
    const g = c.createGain();
    g.gain.value = i === 0 ? 0.55 : i % 2 ? 0.07 : 0.2;
    o.connect(g).connect(padFilter!);
    o.start();
    return o;
  });
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.05;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 160;
  lfo.connect(lfoGain).connect(padFilter.frequency);
  lfo.start();

  // room tone
  const room = c.createBufferSource();
  room.buffer = noiseBuffer(c, 4, true);
  room.loop = true;
  const roomLp = c.createBiquadFilter();
  roomLp.type = 'lowpass';
  roomLp.frequency.value = 260;
  roomGain = c.createGain();
  roomGain.gain.value = 0.05;
  room.connect(roomLp).connect(roomGain).connect(master!);
  room.start();

  // screen hum: mains-like fundamental and two harmonics, panned to the screen's side
  humGain = c.createGain();
  humGain.gain.value = 0;
  humPan = c.createStereoPanner();
  const humLp = c.createBiquadFilter();
  humLp.type = 'lowpass';
  humLp.frequency.value = 700;
  [100, 200, 300].forEach((f, i) => {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    const g = c.createGain();
    g.gain.value = [0.5, 0.25, 0.12][i];
    o.connect(g).connect(humLp);
    o.start();
  });
  humLp.connect(humGain).connect(humPan).connect(bus);

  scheduleBell();
}

/** Sparse bell notes from the current chord, somewhere in the stereo field. */
function scheduleBell() {
  if (bellTimer) clearTimeout(bellTimer);
  bellTimer = setTimeout(
    () => {
      if (enabled) bell();
      scheduleBell();
    },
    2600 + Math.random() * 4200,
  );
}

function bell() {
  if (!ctx || !bus) return;
  const c = ctx;
  const t = c.currentTime;
  const chord = CHORDS[act];
  const f = chord[2 + Math.floor(Math.random() * 3)] * (Math.random() < 0.5 ? 2 : 4);
  const pan = c.createStereoPanner();
  pan.pan.value = Math.random() * 1.6 - 0.8;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.035, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
  [1, 2.76].forEach((ratio, i) => {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = f * ratio;
    const og = c.createGain();
    og.gain.value = i ? 0.25 : 1;
    o.connect(og).connect(g);
    o.start(t);
    o.stop(t + 3);
  });
  g.connect(pan).connect(bus);
}

export function setSoundEnabled(on: boolean) {
  enabled = on;
  const c = ensure();
  if (!c || !master) return;
  if (on) {
    void c.resume();
    start();
  }
  master.gain.cancelScheduledValues(c.currentTime);
  master.gain.setTargetAtTime(on ? 0.9 : 0, c.currentTime, 0.4);
}

/** Move the score to an act's chord, gliding over a couple of seconds. */
export function setAct(next: number) {
  const a = Math.max(0, Math.min(CHORDS.length - 1, next));
  if (a === act) return;
  act = a;
  if (!ctx || !padVoices.length) return;
  const t = ctx.currentTime;
  padVoices.forEach((o, i) => o.frequency.setTargetAtTime(CHORDS[act][i], t, 0.9));
}

let lastMix = 0;
/**
 * Called every frame by the camera; applied at most ten times a second.
 * `pan` is -1..1 for the nearest screen's side, `hum` 0..1 for how close it is,
 * `flood` 0..1 for the house lights (which open the score up).
 */
export function setMix(pan: number, hum: number, flood: number) {
  if (!ctx || !started) return;
  const now = performance.now();
  if (now - lastMix < 100) return;
  lastMix = now;
  const t = ctx.currentTime;
  humPan?.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), t, 0.2);
  humGain?.gain.setTargetAtTime(0.018 * hum, t, 0.3);
  padFilter?.frequency.setTargetAtTime(480 + 1400 * flood, t, 0.25);
  roomGain?.gain.setTargetAtTime(0.05 + 0.05 * flood, t, 0.3);
}

export function blip(freq = 880, length = 0.08, level = 0.06) {
  if (!enabled || !ctx || !master) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * 1.5, t + length);
  g.gain.setValueAtTime(level, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(bus ?? master);
  o.start(t);
  o.stop(t + length + 0.02);
}

export function whoosh() {
  if (!enabled || !ctx || !master) return;
  const t = ctx.currentTime;
  const len = 0.7;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx, len, false);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(260, t);
  bp.frequency.exponentialRampToValueAtTime(1600, t + len);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.028, t + 0.18);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  src.connect(bp).connect(g).connect(bus ?? master);
  src.start(t);
}

/** A rising swell for the dive into a screen. */
export function swell(seconds = 1.2) {
  if (!enabled || !ctx || !bus) return;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx, seconds + 0.3, false);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 2;
  bp.frequency.setValueAtTime(180, t);
  bp.frequency.exponentialRampToValueAtTime(3200, t + seconds);
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(CHORDS[act][1], t);
  o.frequency.exponentialRampToValueAtTime(CHORDS[act][1] * 4, t + seconds);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.06, t + seconds * 0.9);
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds + 0.25);
  src.connect(bp).connect(g);
  o.connect(g);
  g.connect(bus);
  src.start(t);
  o.start(t);
  o.stop(t + seconds + 0.3);
}
