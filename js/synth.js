/* HL-24: a six-voice polysynth after the Juno-60, with a Chladni plate that
   shows what you play. Self-contained: it builds its own audio graph on the
   first key press (browsers only allow sound after a click or key). */
(() => {
const $ = s => document.querySelector(s);
const root = $("#synth"); if (!root) return;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- sound settings (all 0..1) ---------- */
const INIT = { saw: .8, pulse: .25, sub: .3, noise: 0, cutoff: .55, reso: .2, envAmt: .4, lfoFilter: 0,
               attack: .03, decay: .4, sustain: .65, release: .4, lfoRate: .35, lfoPitch: 0, volume: .7, arpRate: .5 };
const PRESETS = {
  Init:  {},
  Pad:   { saw: .8, pulse: .45, sub: .2, cutoff: .5, reso: .12, envAmt: .2, attack: .55, decay: .6, sustain: .85, release: .75, lfoPitch: .06, lfoFilter: .12, chorus: 2 },
  Brass: { saw: 1, pulse: 0, sub: .25, cutoff: .32, reso: .08, envAmt: .62, attack: .16, decay: .45, sustain: .62, release: .3, chorus: 1 },
  Bass:  { saw: .6, pulse: .55, sub: .9, cutoff: .28, reso: .35, envAmt: .45, attack: 0, decay: .3, sustain: .3, release: .12, chorus: 0 },
  Pluck: { saw: .7, pulse: .3, sub: .1, cutoff: .24, reso: .42, envAmt: .78, attack: 0, decay: .3, sustain: 0, release: .35, chorus: 1 },
};
const P = { ...INIT, chorus: 1, octave: 0, arp: "off" };
const KNOBS = [
  ["DCO", [["saw", "Saw"], ["pulse", "Pulse"], ["sub", "Sub"], ["noise", "Noise"]]],
  ["VCF", [["cutoff", "Freq"], ["reso", "Res"], ["envAmt", "Env"], ["lfoFilter", "LFO"]]],
  ["ENV", [["attack", "A"], ["decay", "D"], ["sustain", "S"], ["release", "R"]]],
  ["LFO", [["lfoRate", "Rate"], ["lfoPitch", "Vib"]]],
  ["OUT", [["volume", "Vol"], ["arpRate", "Arp rate"]]],
];
const cutoffHz = () => 60 * Math.pow(2, P.cutoff * 8.2);
const qOf = () => .7 + P.reso * 17;
const atk = () => .003 + P.attack * P.attack * 3;
const dec = () => .03 + P.decay * P.decay * 3;
const rel = () => .03 + P.release * P.release * 4;

/* ---------- audio graph ---------- */
let ac, bus, master, analyser, lfo, lfoPitch, lfoFilter, noiseBuf, chorusLfo, chorusDepthL, chorusDepthR, wet;
function init(){
  if (ac) { if (ac.state === "suspended") ac.resume(); return; }
  ac = new (window.AudioContext || window.webkitAudioContext)();
  bus = ac.createGain(); master = ac.createGain(); master.gain.value = P.volume * .45;
  analyser = ac.createAnalyser(); analyser.fftSize = 2048;
  // Juno-style stereo chorus: two short delay lines swept in opposite directions
  const dl = ac.createDelay(.05), dr = ac.createDelay(.05); dl.delayTime.value = dr.delayTime.value = .0035;
  chorusLfo = ac.createOscillator(); chorusDepthL = ac.createGain(); chorusDepthR = ac.createGain();
  chorusLfo.connect(chorusDepthL).connect(dl.delayTime); chorusLfo.connect(chorusDepthR).connect(dr.delayTime); chorusLfo.start();
  const pl = ac.createStereoPanner(), pr = ac.createStereoPanner(); pl.pan.value = -1; pr.pan.value = 1;
  wet = ac.createGain();
  bus.connect(master); bus.connect(dl); bus.connect(dr); dl.connect(pl).connect(wet); dr.connect(pr).connect(wet); wet.connect(master);
  master.connect(analyser); analyser.connect(ac.destination);
  // one LFO shared by every voice: vibrato (pitch) and filter sweep
  lfo = ac.createOscillator(); lfoPitch = ac.createGain(); lfoFilter = ac.createGain(); lfo.connect(lfoPitch); lfo.connect(lfoFilter); lfo.start();
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  applyAll();
}
function applyAll(){ ["volume", "lfoRate", "lfoPitch", "lfoFilter", "reso", "cutoff"].forEach(apply); setChorus(P.chorus); }
function apply(k){
  if (!ac) return; const t = ac.currentTime;
  if (k === "volume") master.gain.setTargetAtTime(P.volume * .45, t, .02);
  if (k === "lfoRate") lfo.frequency.setTargetAtTime(.1 + P.lfoRate * P.lfoRate * 12, t, .02);
  if (k === "lfoPitch") lfoPitch.gain.setTargetAtTime(P.lfoPitch * 60, t, .02);           // cents
  if (k === "lfoFilter") lfoFilter.gain.setTargetAtTime(P.lfoFilter * 2400, t, .02);      // cents
  if (k === "reso") voices.forEach(v => v.vcf.Q.setTargetAtTime(qOf(), t, .02));
  if (k === "cutoff") voices.forEach(v => { v.base = cutoffHz(); v.vcf.frequency.setTargetAtTime(v.base, t, .03); });
}
function setChorus(mode){
  P.chorus = mode; root.querySelectorAll("[data-chorus]").forEach(b => b.classList.toggle("on", +b.dataset.chorus === mode));
  if (!ac) return; const t = ac.currentTime;
  wet.gain.setTargetAtTime(mode ? .75 : 0, t, .03);
  chorusLfo.frequency.setTargetAtTime(mode === 2 ? .83 : .5, t, .03);
  const depth = mode === 2 ? .0026 : .0017; chorusDepthL.gain.setTargetAtTime(depth, t, .03); chorusDepthR.gain.setTargetAtTime(-depth, t, .03);
}

/* ---------- voices (6, like the Juno-60) ---------- */
const voices = new Map();
function noteOn(midi, vel = .9){
  init(); if (voices.has(midi)) kill(midi);
  if (voices.size >= 6) kill(voices.keys().next().value);
  const t = ac.currentTime, f = 440 * Math.pow(2, (midi - 69) / 12);
  const mix = ac.createGain(), vcf = ac.createBiquadFilter(), vca = ac.createGain(), srcs = [];
  mix.gain.value = .28; vcf.type = "lowpass"; vcf.Q.value = qOf(); vca.gain.value = 0;
  const add = (type, freq, level) => { if (level < .01) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = freq; g.gain.value = level; o.connect(g).connect(mix); lfoPitch.connect(o.detune); o.start(t); srcs.push(o); };
  add("sawtooth", f, P.saw); add("square", f, P.pulse * .75); add("square", f / 2, P.sub * .65);
  if (P.noise > .01) { const n = ac.createBufferSource(), g = ac.createGain(); n.buffer = noiseBuf; n.loop = true; g.gain.value = P.noise * .5; n.connect(g).connect(mix); n.start(t); srcs.push(n); }
  mix.connect(vcf).connect(vca).connect(bus); lfoFilter.connect(vcf.detune);
  const base = cutoffHz(), peak = Math.min(18000, base * Math.pow(2, P.envAmt * 6)), a = atk();
  vcf.frequency.setValueAtTime(base, t); vcf.frequency.linearRampToValueAtTime(peak, t + a); vcf.frequency.setTargetAtTime(base + (peak - base) * P.sustain, t + a, dec() / 3);
  vca.gain.setValueAtTime(0, t); vca.gain.linearRampToValueAtTime(vel, t + a); vca.gain.setTargetAtTime(vel * P.sustain, t + a, dec() / 3);
  voices.set(midi, { vca, vcf, srcs, base, f });
  lastNotes = [...voices.keys()]; paintKeys();
}
function noteOff(midi, fast){
  const v = voices.get(midi); if (!v) return; voices.delete(midi);
  const t = ac.currentTime, r = fast ? .015 : rel();
  v.vca.gain.cancelScheduledValues(t); v.vca.gain.setValueAtTime(v.vca.gain.value, t); v.vca.gain.setTargetAtTime(0, t, r / 4);
  v.vcf.frequency.cancelScheduledValues(t); v.vcf.frequency.setValueAtTime(v.vcf.frequency.value, t); v.vcf.frequency.setTargetAtTime(v.base, t, r / 4);
  v.srcs.forEach(s => { try { s.stop(t + r + .2); } catch (e) {} });
  paintKeys();
}
const kill = m => noteOff(m, true);
function allOff(){ [...voices.keys()].forEach(kill); }

/* ---------- arpeggiator ---------- */
const held = new Set(); let arpTimer = null, arpStep = 0, arpNote = null, arpDir = 1;
const baseMidi = () => 48 + P.octave * 12;
function arpTick(){
  if (arpNote != null) { noteOff(arpNote); arpNote = null; }
  const notes = [...held].sort((a, b) => a - b).map(o => baseMidi() + o); if (!notes.length) return;
  let i;
  if (P.arp === "up") i = arpStep % notes.length;
  else if (P.arp === "down") i = notes.length - 1 - (arpStep % notes.length);
  else { const cyc = Math.max(1, notes.length * 2 - 2), s = arpStep % cyc; i = s < notes.length ? s : cyc - s; }
  arpStep++; arpNote = notes[i]; noteOn(arpNote, .8);
}
function setArp(mode){
  P.arp = mode; root.querySelectorAll("[data-arp]").forEach(b => b.classList.toggle("on", b.dataset.arp === mode));
  clearInterval(arpTimer); arpTimer = null; if (arpNote != null) { noteOff(arpNote); arpNote = null; }
  if (mode === "off") { held.forEach(o => noteOn(baseMidi() + o)); return; }
  allOff(); arpStep = 0; restartArp();
}
function restartArp(){ clearInterval(arpTimer); if (P.arp === "off") return; arpTimer = setInterval(arpTick, 60000 / (70 + P.arpRate * 330) / 2); }

/* ---------- keys: mouse, touch and computer keyboard ---------- */
const kb = $("#keys"), NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const KEYMAP = "zsxdcvgbhnjmq2w3er5t6y7u";
const isBlack = o => [1, 3, 6, 8, 10].includes(o % 12);
(() => {
  let whites = 0, html = "";
  for (let o = 0; o < 24; o++) {
    const label = KEYMAP[o].toUpperCase();
    if (isBlack(o)) html += `<button class="key black" data-o="${o}" style="--x:${whites}" aria-label="${NAMES[o % 12]}" tabindex="-1"><span>${label}</span></button>`;
    else { html += `<button class="key white" data-o="${o}" style="--x:${whites}" aria-label="${NAMES[o % 12]}" tabindex="-1"><span>${label}</span></button>`; whites++; }
  }
  kb.innerHTML = html; kb.style.setProperty("--whites", whites);
})();
function press(o){ if (held.has(o)) return; held.add(o); if (P.arp === "off") noteOn(baseMidi() + o); else { init(); if (!arpTimer) restartArp(); } paintKeys(); }
function release(o){ if (!held.delete(o)) return; if (P.arp === "off") noteOff(baseMidi() + o); paintKeys(); }
function paintKeys(){ const b = baseMidi(); kb.querySelectorAll(".key").forEach(k => { const o = +k.dataset.o; k.classList.toggle("down", held.has(o) || voices.has(b + o)); }); }
let ptr = null;
kb.addEventListener("pointerdown", e => { const k = e.target.closest(".key"); if (!k) return; e.preventDefault(); kb.setPointerCapture(e.pointerId); ptr = +k.dataset.o; press(ptr); });
kb.addEventListener("pointermove", e => { if (ptr == null) return; const k = document.elementFromPoint(e.clientX, e.clientY)?.closest(".key"); const o = k ? +k.dataset.o : null; if (o !== ptr) { if (ptr != null) release(ptr); if (o != null) press(o); ptr = o; } });
const up = () => { if (ptr != null) release(ptr); ptr = null; };
kb.addEventListener("pointerup", up); kb.addEventListener("pointercancel", up); kb.addEventListener("lostpointercapture", up);
const typing = e => e.target.closest && e.target.closest("input, textarea, [contenteditable]");
let synthInView = false;
addEventListener("keydown", e => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || typing(e) || !synthInView) return;
  const o = KEYMAP.indexOf(e.key.toLowerCase()); if (o < 0) return; e.preventDefault(); press(o);
});
addEventListener("keyup", e => { const o = KEYMAP.indexOf(e.key.toLowerCase()); if (o >= 0) release(o); });
addEventListener("blur", () => { held.clear(); allOff(); paintKeys(); });

/* ---------- knobs (drag up/down, arrow keys, double-click to reset) ---------- */
const setters = {};
$("#synthKnobs").innerHTML = KNOBS.map(([g, items]) => `<div class="kgroup"><p class="kg-title">${g}</p><div class="kg-row">${items.map(([k, l]) =>
  `<div class="knob"><div class="dial" role="slider" tabindex="0" aria-label="${esc(g + " " + l)}" aria-valuemin="0" aria-valuemax="100" data-k="${k}"><i></i></div><span>${esc(l)}</span></div>`).join("")}</div></div>`).join("");
root.querySelectorAll(".dial").forEach(dial => {
  const k = dial.dataset.k;
  const set = v => { P[k] = Math.min(1, Math.max(0, v)); dial.style.setProperty("--a", (-135 + P[k] * 270) + "deg"); dial.setAttribute("aria-valuenow", Math.round(P[k] * 100)); apply(k); if (k === "arpRate") restartArp(); };
  setters[k] = set; set(P[k]);
  let y0 = null, v0 = 0;
  dial.addEventListener("pointerdown", e => { e.preventDefault(); dial.setPointerCapture(e.pointerId); y0 = e.clientY; v0 = P[k]; dial.classList.add("turning"); });
  dial.addEventListener("pointermove", e => { if (y0 != null) set(v0 + (y0 - e.clientY) / 160); });
  const end = () => { y0 = null; dial.classList.remove("turning"); };
  dial.addEventListener("pointerup", end); dial.addEventListener("pointercancel", end);
  dial.addEventListener("keydown", e => { const s = e.shiftKey ? .01 : .05;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") { set(P[k] + s); e.preventDefault(); }
    if (e.key === "ArrowDown" || e.key === "ArrowLeft") { set(P[k] - s); e.preventDefault(); } });
  dial.addEventListener("dblclick", () => set(INIT[k]));
  dial.addEventListener("wheel", e => { e.preventDefault(); set(P[k] - e.deltaY / 800); }, { passive: false });
});

/* ---------- switches ---------- */
$("#synthPresets").innerHTML = Object.keys(PRESETS).map(n => `<button data-preset="${n}">${n}</button>`).join("");
$("#synthPresets").addEventListener("click", e => { const b = e.target.closest("[data-preset]"); if (!b) return;
  const p = { ...INIT, chorus: 1, ...PRESETS[b.dataset.preset] };
  Object.keys(INIT).forEach(k => setters[k] && setters[k](p[k])); setChorus(p.chorus);
  root.querySelectorAll("[data-preset]").forEach(x => x.classList.toggle("on", x === b)); });
root.querySelector('[data-preset="Init"]').classList.add("on");
root.addEventListener("click", e => {
  const c = e.target.closest("[data-chorus]"); if (c) { init(); setChorus(+c.dataset.chorus); }
  const a = e.target.closest("[data-arp]"); if (a) setArp(a.dataset.arp);
  const o = e.target.closest("[data-oct]"); if (o) { allOff(); held.clear(); P.octave = Math.max(-2, Math.min(2, P.octave + +o.dataset.oct)); $("#octVal").textContent = (P.octave > 0 ? "+" : "") + P.octave; paintKeys(); }
});
setChorus(1); setArp("off");

/* ---------- Chladni plate: the notes choose the pattern, the loudness shakes the sand ---------- */
const cv = $("#chladni"), g = cv.getContext("2d"), hud = $("#chHud");
const MODES = [[1, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 4], [1, 5], [3, 5], [2, 7], [4, 5], [3, 7], [5, 6]];
let lastNotes = [], parts = [], CW = 0, CH = 0, n = 2, m = 5, buf = null, visible = false;
function sizeCv(){ const dpr = Math.min(devicePixelRatio || 1, 2); CW = cv.clientWidth; CH = cv.clientHeight; cv.width = CW * dpr; cv.height = CH * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = CW < 500 ? 4000 : 7000; if (parts.length !== count) parts = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random() })); }
function modeFor(notes){
  if (!notes.length) return [n, m];
  const s = [...notes].sort((a, b) => a - b), lo = MODES[s[0] % 12], hi = MODES[s[s.length - 1] % 12];
  let a = lo[0] + Math.floor((s[0] - 36) / 24), b = (s.length > 1 ? hi[1] : lo[1]) + Math.floor((s[s.length - 1] - 48) / 24);
  a = Math.max(1, a); b = Math.max(1, b); if (a === b) b++; return [a, b];
}
function frame(){
  requestAnimationFrame(frame); if (!visible) return;
  let rms = 0;
  if (analyser) { buf = buf || new Float32Array(analyser.fftSize); analyser.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i += 4) s += buf[i] * buf[i]; rms = Math.sqrt(s / (buf.length / 4)); }
  const sounding = [...voices.keys()]; if (sounding.length) [n, m] = modeFor(sounding);
  const css = v => getComputedStyle(root).getPropertyValue(v).trim();
  g.fillStyle = css("--panel") || "#141311"; g.globalAlpha = .35; g.fillRect(0, 0, CW, CH); g.globalAlpha = 1;
  const amp = .0015 + Math.min(.06, rms * .5), hot = Math.min(1, rms * 6);
  g.fillStyle = hot > .15 ? `rgba(255,${Math.round(150 - hot * 70)},${Math.round(90 - hot * 60)},.9)` : "rgba(236,230,218,.85)";
  for (const p of parts) {
    const X = p.x * Math.PI, Y = p.y * Math.PI;
    const f = Math.cos(n * X) * Math.cos(m * Y) - Math.cos(m * X) * Math.cos(n * Y);
    const s = Math.abs(f) * amp + .0002;
    p.x += (Math.random() - .5) * s; p.y += (Math.random() - .5) * s;
    if (p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) { p.x = Math.random(); p.y = Math.random(); }
    g.fillRect(p.x * CW, p.y * CH, 1.3, 1.3);
  }
  hud.textContent = (sounding.length ? sounding.map(x => NAMES[x % 12] + (Math.floor(x / 12) - 1)).join(" ") : "—") + `   n=${n} m=${m}`;
}
new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(cv);
new IntersectionObserver(es => { synthInView = es[0].isIntersecting; if (!synthInView) { held.clear(); allOff(); paintKeys(); } }, { threshold: .15 }).observe(root);
let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(sizeCv, 200); });
sizeCv(); requestAnimationFrame(frame);
})();
