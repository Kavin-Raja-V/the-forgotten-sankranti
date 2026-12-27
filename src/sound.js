import { symbols } from "./mechanics.js";
import { intro, scenes } from "./story.js";
let ctx, bus, fx, amb, filter, noise, dialog;
export function settings(o) {
  if (!ctx) return;
  bus.gain.value = o.mute ? 0 : o.volume / 100;
  fx.gain.value = o.effects / 100;
  dialog.gain.value = o.dialog / 100;
  music.gain.value = o.music / 100;
  if (o.mute || !o.dialog) endLine();
  amb.gain.value = o.ambience / 100;
}
export function start(o) {
  if (ctx) {
    ctx.resume();
    return;
  }
  ctx = new AudioContext();
  bus = ctx.createGain();
  bus.connect(ctx.destination);
  fx = ctx.createGain();
  amb = ctx.createGain();
  dialog = ctx.createGain();
  music = ctx.createGain();
  duck = ctx.createGain();
  duck.connect(music);
  meter = ctx.createAnalyser();
  meter.fftSize = 512;
  meter.connect(dialog);
  for (let g of [fx, amb, dialog, music]) g.connect(bus);
  noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  let data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  let source = ctx.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  filter = ctx.createBiquadFilter();
  filter.frequency.value = 410;
  let level = ctx.createGain();
  level.gain.value = 0.11;
  source.connect(filter).connect(level).connect(amb);
  source.start();
  settings(o);
  for (const id of ["bujji", "key", "paper", "bronze", "storm", "submerge"]) {
    fetch(asset(id))
      .then((r) => r.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data))
      .then((buffer) => clips.set(id, buffer))
      .catch(() => {});
  }
}
export function tone(
  freq = 540,
  d = 0.26,
  vol = 0.12,
  end = freq,
  voice = false,
  pan = 0,
) {
  if (!ctx) return;
  let t = ctx.currentTime,
    g = ctx.createGain(),
    a = freq ? ctx.createOscillator() : ctx.createBufferSource(),
    p = ctx.createStereoPanner();
  if (freq) {
    a.frequency.value = freq;
    a.frequency.exponentialRampToValueAtTime(end, t + d);
  } else a.buffer = noise;
  p.pan.value = Math.max(-1, Math.min(1, pan));
  a.connect(g)
    .connect(p)
    .connect(voice ? dialog : fx);
  g.gain.value = vol;
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  a.start();
  a.stop(t + d);
}
const clips = new Map();
let lastBark = -3;
export function effect(id, gain = 0.45, pan = 0, rate = 1) {
  if (!ctx || !clips.has(id)) return false;
  const node = ctx.createBufferSource(),
    amp = ctx.createGain(),
    stereo = ctx.createStereoPanner();
  node.buffer = clips.get(id);
  node.playbackRate.value = rate;
  stereo.pan.value = Math.max(-1, Math.min(1, pan));
  amp.gain.value = gain;
  node.connect(amp).connect(stereo).connect(fx);
  node.start();
  return true;
}
export function bark(pan = 0) {
  if (!ctx || ctx.currentTime - lastBark < 1.85) return;
  lastBark = ctx.currentTime;
  if (effect("bujji", 0.59, pan, 0.93 + Math.random() * 0.1)) return;
  tone(315, 0.22, 0.21, 91);
  setTimeout(() => tone(364, 0.24, 0.18, 93), 214);
}
export function bell() {
  for (let f of [475, 954, 1439, 2245]) tone(f, 2.9, 0.081);
}
export function environment(n, p, t, dt) {
  if (!ctx) return;
  filter.frequency.value =
    n >= 20 && n < 28
      ? 4900
      : 310 +
        170 * Math.sin(t * 0.44) +
        Math.max(0, 6 - Math.abs(p.z + 23)) * 210;
  if (n >= 20 && n < 28 && Math.random() < dt * 0.12) tone(65, 2, 0.19, 21);
  if (n >= 12 && Math.hypot(p.x, p.z) < 7 && Math.random() < dt * 8)
    tone(0, 0.085, 0.064, 0, false, -p.x / 5);
  if (Math.random() < dt * 0.13 && n < 20)
    tone(1840, 0.43, 0.037, 2630, false, 0.64);
}

// Each cue ends in silence. Let the village come back between story beats.
const score = [
  [0, "dawn"],
  [4, "sluice"],
  [6, "dawn"],
  [9, "sluice"],
  [12, "dawn"],
  [17, "flight"],
  [18, "sluice"],
  [21, "sluice"],
  [24, "flight"],
  [26, "sluice"],
  [28, "dawn"],
  [30, "dawn"],
  [34, "flight"],
];
const cast = new Map([
  [intro[3][1], "photograph"],
  [scenes[0][0][1], "road"],
  [scenes[1][0][1], "population"],
  [scenes[3][0][1], "calendar"],
  [scenes[12][0][1], "morning"],
  [scenes[13][0][1], "newspaper"],
  ...symbols.map((entry, i) => [entry[1], "memory" + i]),
  [scenes[23][0][1], "report"],
  [scenes[28][0][1], "envelopes"],
  [scenes[30][0][1], "warmth"],
  [scenes[33][0][1], "leaves"],
  [intro[6][1], "farmer"],
  [scenes[7][1][1], "register"],
  [scenes[15][0][1], "amma"],
  [scenes[20][1][1], "reply"],
  [scenes[21][1][1], "instructions"],
  [scenes[24][1][1], "vigil"],
]);
let music, duck, meter, bed, voice;
const samples = new Uint8Array(512);
const asset = (name) => "./audio/" + name + ".mp3";
export function underscore(n, restart = false) {
  if (!ctx) return;
  const cue = score.findLast(([from]) => n >= from);
  if (!restart && bed?.cue === cue) return;
  if (bed) {
    const { player, level } = bed;
    level.gain.setTargetAtTime(0, ctx.currentTime, 0.26);
    setTimeout(() => {
      player.pause();
      level.disconnect();
    }, 1600);
    bed = null;
  }
  if (!cue) return;
  const player = new Audio(asset(cue[1])),
    level = ctx.createGain();
  level.gain.value = 0;
  level.gain.setTargetAtTime(1, ctx.currentTime, 0.25);
  ctx.createMediaElementSource(player).connect(level).connect(duck);
  bed = { cue, player, level };
  player.play().catch(() => {});
}
export function endLine() {
  if (!voice) return;
  const old = voice;
  voice = null;
  old.controller.abort();
  old.el.dataset.speaking = "false";
  old.source?.stop();
  duck.gain.setTargetAtTime(1, ctx.currentTime, 0.3);
}
export async function perform(body, el) {
  endLine();
  const name = cast.get(body);
  if (!name || !ctx || !dialog.gain.value || !bus.gain.value) return;
  const line = (voice = { name, el, controller: new AbortController() });
  el.dataset.speaking = "true";
  const timeout = setTimeout(() => line.controller.abort(), 8000);
  try {
    const file = await fetch(asset(name), { signal: line.controller.signal });
    if (!file.ok) throw Error("Unavailable dialogue");
    const buffer = await ctx.decodeAudioData(await file.arrayBuffer());
    if (voice !== line) return;
    const replay = el.querySelector(".replay");
    if (replay) replay.hidden = false;
    const source = (line.source = ctx.createBufferSource());
    source.buffer = buffer;
    source.connect(meter);
    source.onended = () => {
      source.disconnect();
      if (voice === line) endLine();
    };
    duck.gain.setTargetAtTime(0.32, ctx.currentTime, 0.065);
    source.start();
    el.dataset.voiced = "true";
  } catch {
    // A missing file or cancelled request must never trap the player in a scene.
    if (voice === line) endLine();
  } finally {
    clearTimeout(timeout);
  }
}
export function articulation() {
  if (!voice?.source) return 0;
  meter.getByteTimeDomainData(samples);
  let energy = 0;
  for (let v of samples) energy += (v - 128) ** 2;
  return Math.min(1, Math.sqrt(energy / samples.length) * 0.072);
}
