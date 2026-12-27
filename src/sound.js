let ctx, bus, fx, amb, filter, noise, dialog;
export function settings(o) {
  if (!ctx) return;
  bus.gain.value = o.mute ? 0 : o.volume / 100;
  fx.gain.value = o.effects / 100;
  dialog.gain.value = o.dialog / 100;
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
  for (let g of [fx, amb, dialog]) g.connect(bus);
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
export function bark() {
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
