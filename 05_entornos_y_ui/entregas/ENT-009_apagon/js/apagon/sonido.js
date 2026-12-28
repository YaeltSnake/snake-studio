// Sonidos hechos por código, provisionales: solo marcan los momentos (Audio hará los buenos).
let ctx, salida, zumbido, mudo = false;
export function encender() {
  if (ctx) return;
  try { ctx = new AudioContext(); } catch { return; }
  salida = ctx.createGain(); salida.gain.value = mudo ? 0 : 0.5; salida.connect(ctx.destination);
}
export function silenciar() { mudo = !mudo; if (salida) salida.gain.value = mudo ? 0 : 0.5; return mudo; }
function golpe(f, dur, vol, ruido = 0, cuando = 0, pan = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + cuando, g = ctx.createGain(), p = ctx.createStereoPanner(); p.pan.value = pan;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(p).connect(salida);
  const o = ctx.createOscillator(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.4, t + dur); o.connect(g); o.start(t); o.stop(t + dur);
  if (ruido) {
    const n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * ruido;
    const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = f * 8;
    s.buffer = b; s.connect(q).connect(g); s.start(t);
  }
}
export function zumbar(on) {
  if (!ctx) return;
  if (on && !zumbido) {
    zumbido = ctx.createGain(); zumbido.gain.value = 0.05; zumbido.connect(salida);
    for (const f of [60, 120, 181]) { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(zumbido); o.start(); }
  }
  if (zumbido) zumbido.gain.setTargetAtTime(on ? 0.05 : 0, ctx.currentTime, 0.03);
}
export const apagon = () => { golpe(90, 0.7, 0.9, 0.5); };
export const portazo = (k = 1) => { golpe(70, 0.45, k, 0.9); golpe(180, 0.12, 0.5 * k, 0.8); };
export const abrir = () => { golpe(260, 0.08, 0.3, 0.6); golpe(120, 0.3, 0.15, 0.4, 0.1); };
export const cerrada = () => { golpe(300, 0.05, 0.3, 0.6); golpe(280, 0.05, 0.3, 0.6, 0.12); };
export const patas = (pan = 0) => { for (const [t, v] of [[0, 1], [0.09, 0.7], [0.42, 1], [0.5, 0.7], [0.86, 0.6], [0.94, 0.4]]) golpe(150, 0.07, 0.35 * v, 0.7, t, pan); };
// La batería avisa que se fue la luz: dos toques cortos, suaves, del lado donde está el rack
export function pitar(vol, pan = 0) {
  if (!ctx) return;
  for (const d of [0, 0.16]) { const t = ctx.currentTime + d, o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner(); o.frequency.value = 2050; p.pan.value = pan; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.setValueAtTime(vol, t + 0.07); g.gain.linearRampToValueAtTime(0, t + 0.1); o.connect(g).connect(p).connect(salida); o.start(t); o.stop(t + 0.12); }
}
export const paso = () => golpe(85, 0.09, 0.12, 0.5);
export const letra = () => golpe(420, 0.05, 0.06);
export const palanca = () => { golpe(160, 0.15, 1, 1); golpe(55, 1.2, 0.7, 0, 0.05); };
// La cascada: un fondo grave que crece con el agua de dígitos y se corta en seco cuando cierra el ojo
let caudal;
export function cascada(on, dura = 11) {
  if (!ctx) return; const t = ctx.currentTime;
  if (caudal) { caudal.g.gain.cancelScheduledValues(t); caudal.g.gain.setTargetAtTime(0, t, 0.015); for (const n of caudal.n) n.stop(t + 0.2); caudal = null; }
  if (!on) return;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + dura * 0.15); g.gain.exponentialRampToValueAtTime(0.5, t + dura); g.connect(salida); const n = [];
  const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0, k = 0; i < d.length; i++) { if (i % 90 === 0) k = Math.random() < 0.3 ? Math.random() * 2 - 1 : 0; d[i] = k * 0.6 + (Math.random() * 2 - 1) * 0.25; }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(2600, t + dura); s.connect(f).connect(g); s.start(); n.push(s);
  for (const [a, z, v] of [[38, 52, 0.8], [57, 74, 0.35], [311, 330, 0.05]]) { const o = ctx.createOscillator(), q = ctx.createGain(); o.frequency.setValueAtTime(a, t); o.frequency.linearRampToValueAtTime(z, t + dura); q.gain.value = v; o.connect(q).connect(g); o.start(); n.push(o); }
  caudal = { g, n };
}
