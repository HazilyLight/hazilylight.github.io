/* HL-24: a six-voice polysynth after the Juno-60, plus a visual screen with
   four views (Stage, Chladni, Pin art, Loom) that react to what you play.
   It builds its own audio graph on the first key press (browsers only allow
   sound after a click or key). */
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
  Strings: { saw: .9, pulse: .2, sub: 0, cutoff: .46, reso: .05, envAmt: .15, attack: .42, decay: .5, sustain: .9, release: .6, lfoPitch: .04, chorus: 2 },
};
const P = { ...INIT, chorus: 1, octave: 0, arp: "off" };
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
  analyser = ac.createAnalyser(); analyser.fftSize = 2048; analyser.smoothingTimeConstant = .7;
  // Juno-style stereo chorus: two short delay lines swept in opposite directions
  const dl = ac.createDelay(.05), dr = ac.createDelay(.05); dl.delayTime.value = dr.delayTime.value = .0035;
  chorusLfo = ac.createOscillator(); chorusDepthL = ac.createGain(); chorusDepthR = ac.createGain();
  chorusLfo.connect(chorusDepthL).connect(dl.delayTime); chorusLfo.connect(chorusDepthR).connect(dr.delayTime); chorusLfo.start();
  const pl = ac.createStereoPanner(), pr = ac.createStereoPanner(); pl.pan.value = -1; pr.pan.value = 1;
  wet = ac.createGain();
  bus.connect(master); bus.connect(dl); bus.connect(dr); dl.connect(pl).connect(wet); dr.connect(pr).connect(wet); wet.connect(master);
  master.connect(analyser); analyser.connect(ac.destination);
  lfo = ac.createOscillator(); lfoPitch = ac.createGain(); lfoFilter = ac.createGain(); lfo.connect(lfoPitch); lfo.connect(lfoFilter); lfo.start();
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  ["volume", "lfoRate", "lfoPitch", "lfoFilter"].forEach(apply); setChorus(P.chorus);
}
function apply(k){
  if (!ac) return; const t = ac.currentTime;
  if (k === "volume") master.gain.setTargetAtTime(P.volume * .45, t, .02);
  if (k === "lfoRate") lfo.frequency.setTargetAtTime(.1 + P.lfoRate * P.lfoRate * 12, t, .02);
  if (k === "lfoPitch") lfoPitch.gain.setTargetAtTime(P.lfoPitch * 60, t, .02);
  if (k === "lfoFilter") lfoFilter.gain.setTargetAtTime(P.lfoFilter * 2400, t, .02);
  if (k === "reso") voices.forEach(v => v.vcf.Q.setTargetAtTime(qOf(), t, .02));
  if (k === "cutoff") voices.forEach(v => { v.base = cutoffHz(); v.vcf.frequency.setTargetAtTime(v.base, t, .03); });
}
function setChorus(mode){
  P.chorus = +mode; root.querySelectorAll("[data-chorus]").forEach(b => b.classList.toggle("on", +b.dataset.chorus === P.chorus));
  if (!ac) return; const t = ac.currentTime;
  wet.gain.setTargetAtTime(P.chorus ? .75 : 0, t, .03);
  chorusLfo.frequency.setTargetAtTime(P.chorus === 2 ? .83 : .5, t, .03);
  const depth = P.chorus === 2 ? .0026 : .0017; chorusDepthL.gain.setTargetAtTime(depth, t, .03); chorusDepthR.gain.setTargetAtTime(-depth, t, .03);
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
  voices.set(midi, { vca, vcf, srcs, base });
  stageHit(midi, vel); paintKeys();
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
const allOff = () => [...voices.keys()].forEach(kill);

/* ---------- arpeggiator ---------- */
const held = new Set(); let arpTimer = null, arpStep = 0, arpNote = null;
const baseMidi = () => 48 + P.octave * 12;
function arpTick(){
  if (arpNote != null) { noteOff(arpNote); arpNote = null; }
  const notes = [...held].sort((a, b) => a - b).map(o => baseMidi() + o); if (!notes.length) return;
  let i;
  if (P.arp === "up") i = arpStep % notes.length;
  else if (P.arp === "down") i = notes.length - 1 - (arpStep % notes.length);
  else { const cyc = Math.max(1, notes.length * 2 - 2), s = arpStep % cyc; i = s < notes.length ? s : cyc - s; }
  arpStep++; if (arpStep % 16 === 0) cut(); arpNote = notes[i]; noteOn(arpNote, .8);
}
function setArp(mode){
  P.arp = mode; root.querySelectorAll("[data-arp]").forEach(b => b.classList.toggle("on", b.dataset.arp === mode));
  clearInterval(arpTimer); arpTimer = null; if (arpNote != null) { noteOff(arpNote); arpNote = null; }
  if (mode === "off") { held.forEach(o => noteOn(baseMidi() + o)); return; }
  allOff(); arpStep = 0; restartArp();
}
function restartArp(){ clearInterval(arpTimer); if (P.arp === "off") return; arpTimer = setInterval(arpTick, 60000 / (70 + P.arpRate * 330) / 2); }

/* ---------- panel: knobs (drag up/down, arrow keys, scroll, double-click to reset) ---------- */
const KNOBS = [
  ["DCO", [["saw", "Saw"], ["pulse", "Pulse"], ["sub", "Sub"], ["noise", "Noise"]]],
  ["VCF", [["cutoff", "Freq"], ["reso", "Res"], ["envAmt", "Env"], ["lfoFilter", "LFO"]]],
  ["ENV", [["attack", "A"], ["decay", "D"], ["sustain", "S"], ["release", "R"]]],
  ["LFO", [["lfoRate", "Rate"], ["lfoPitch", "Vib"]]],
  ["OUT", [["volume", "Vol"], ["arpRate", "Arp rate"]]],
];
$("#synthKnobs").innerHTML = KNOBS.map(([g, items]) => `<div class="kgroup"><p class="kg-title">${g}</p><div class="kg-row">${items.map(([k, l]) =>
  `<div class="knob"><div class="dial" role="slider" tabindex="0" aria-label="${esc(g + " " + l)}" aria-valuemin="0" aria-valuemax="100" data-k="${k}"><i></i></div><span>${esc(l)}</span></div>`).join("")}</div></div>`).join("");
const setters = {};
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
$("#synthPresets").innerHTML = Object.keys(PRESETS).map(n => `<button data-preset="${n}">${n}</button>`).join("");
root.addEventListener("click", e => {
  const p = e.target.closest("[data-preset]");
  if (p) { const v = { ...INIT, chorus: 1, ...PRESETS[p.dataset.preset] }; Object.keys(INIT).forEach(k => setters[k] && setters[k](v[k])); setChorus(v.chorus);
    root.querySelectorAll("[data-preset]").forEach(x => x.classList.toggle("on", x === p)); }
  const c = e.target.closest("[data-chorus]"); if (c) { init(); setChorus(c.dataset.chorus); }
  const a = e.target.closest("[data-arp]"); if (a) setArp(a.dataset.arp);
  const o = e.target.closest("[data-oct]"); if (o) { allOff(); held.clear(); P.octave = Math.max(-2, Math.min(2, P.octave + +o.dataset.oct)); $("#octVal").textContent = (P.octave > 0 ? "+" : "") + P.octave; paintKeys(); }
});
root.querySelector('[data-preset="Init"]').classList.add("on");
setChorus(1); setArp("off");

/* ---------- keys: mouse, touch and computer keyboard ---------- */
const kb = $("#keys"), NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const KEYMAP = "zsxdcvgbhnjmq2w3er5t6y7u";
const isBlack = o => [1, 3, 6, 8, 10].includes(o % 12);
(() => { let whites = 0, html = "";
  for (let o = 0; o < 24; o++) { const cls = isBlack(o) ? "black" : "white";
    html += `<button class="key ${cls}" data-o="${o}" style="--x:${whites}" aria-label="${NAMES[o % 12]}" tabindex="-1"><span>${KEYMAP[o].toUpperCase()}</span></button>`; if (!isBlack(o)) whites++; }
  kb.innerHTML = html; kb.style.setProperty("--whites", whites); })();
function press(o){ if (held.has(o)) return; if (!held.size) cut(); held.add(o); if (P.arp === "off") noteOn(baseMidi() + o); else { init(); if (!arpTimer) restartArp(); } paintKeys(); }
function release(o){ if (!held.delete(o)) return; if (P.arp === "off") noteOff(baseMidi() + o); paintKeys(); }
function paintKeys(){ const b = baseMidi(); kb.querySelectorAll(".key").forEach(k => { const o = +k.dataset.o; k.classList.toggle("down", held.has(o) || voices.has(b + o)); }); }
let ptr = null;
kb.addEventListener("pointerdown", e => { const k = e.target.closest(".key"); if (!k) return; e.preventDefault(); try { kb.setPointerCapture(e.pointerId); } catch (x) {} ptr = +k.dataset.o; press(ptr); });
kb.addEventListener("pointermove", e => { if (ptr == null) return; const k = document.elementFromPoint(e.clientX, e.clientY)?.closest(".key"); const o = k ? +k.dataset.o : null; if (o !== ptr) { if (ptr != null) release(ptr); if (o != null) press(o); ptr = o; } });
const up = () => { if (ptr != null) release(ptr); ptr = null; };
kb.addEventListener("pointerup", up); kb.addEventListener("pointercancel", up);
const typing = e => e.target.closest && e.target.closest("input, textarea, [contenteditable]");
let synthInView = false;
addEventListener("keydown", e => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || typing(e) || !synthInView) return;
  const o = KEYMAP.indexOf(e.key.toLowerCase()); if (o < 0) return; e.preventDefault(); press(o);
});
addEventListener("keyup", e => { const o = KEYMAP.indexOf(e.key.toLowerCase()); if (o >= 0) release(o); });
addEventListener("blur", () => { held.clear(); allOff(); paintKeys(); });

/* =================================================================
   VISUAL SCREEN: four views that all listen to the synth
   ================================================================= */
const cv = $("#vis"), g = cv.getContext("2d"), hud = $("#chHud"), visWrap = $("#visWrap");
const VIEWS = {
  auto:    { label: "Auto",    cap: "Auto: cuts between the four views by itself, on a new chord, a loud hit, or every few bars of the arpeggiator." },
  stage:   { label: "Stage",   cap: "Black and white stage visuals: every note throws a shape, loud hits flash and glitch." },
  chladni: { label: "Chladni", cap: "Chladni plate: the notes pick the pattern, the sound shakes the sand into its lines." },
  pins:    { label: "Pin art", cap: "Pin wall: each column is a slice of the spectrum, low notes on the left." },
  loom:    { label: "Loom",    cap: "Loom: the threads bend with the waveform you are playing." },
};
// Auto mode: which view is on screen, and when it last cut
let autoView = "stage", lastCut = 0, flashUntil = 0;
const SCENES = ["stage", "chladni", "pins", "loom"];
function cut(){
  if (view !== "auto") return; const now = performance.now(); if (now - lastCut < 1200) return;
  lastCut = now; const opts = SCENES.filter(v => v !== autoView); autoView = opts[Math.random() * opts.length | 0];
  flashUntil = now + 90; g.globalAlpha = 1; g.fillStyle = "#000"; g.fillRect(0, 0, CW, CH);
}
let view = "stage", CW = 0, CH = 0, DPR = 1, visible = false, fbuf, tbuf, rms = 0, prevRms = 0, pointer = { x: -1, y: -1 };
$("#visViews").innerHTML = Object.entries(VIEWS).map(([k, v]) => `<button role="tab" data-view="${k}">${v.label}</button>`).join("");
function setView(v){ view = v; root.querySelectorAll("[data-view]").forEach(b => { const on = b.dataset.view === v; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
  $("#visCap").textContent = VIEWS[v].cap; g.globalAlpha = 1; g.fillStyle = "#000"; g.fillRect(0, 0, CW, CH); if (v === "chladni") seedSand(); }
$("#visViews").addEventListener("click", e => { const b = e.target.closest("[data-view]"); if (b) setView(b.dataset.view); });
$("#visFull").addEventListener("click", () => { const el = visWrap; if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); });
document.addEventListener("fullscreenchange", () => setTimeout(sizeCv, 60));
cv.addEventListener("pointermove", e => { const b = cv.getBoundingClientRect(); pointer.x = e.clientX - b.left; pointer.y = e.clientY - b.top; });
cv.addEventListener("pointerleave", () => pointer.x = pointer.y = -1);
function sizeCv(){ DPR = Math.min(devicePixelRatio || 1, 2); CW = cv.clientWidth; CH = cv.clientHeight; cv.width = Math.round(CW * DPR); cv.height = Math.round(CH * DPR); g.setTransform(DPR, 0, 0, DPR, 0, 0); seedSand(); }
// spectrum helper: x in 0..1 (log scale) -> 0..1
const band = x => fbuf ? fbuf[Math.min(fbuf.length - 1, Math.floor(2 + (Math.pow(2, x * 9) - 1) / 511 * (fbuf.length * .6)))] / 255 : 0;

/* --- Chladni --- */
const MODES = [[1, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 4], [1, 5], [3, 5], [2, 7], [4, 5], [3, 7], [5, 6]];
let sand = [], n = 2, m = 5;
function seedSand(){ const c = CW < 500 ? 4000 : 7000; sand = Array.from({ length: c }, () => ({ x: Math.random(), y: Math.random() })); }
function modeFor(notes){ const s = [...notes].sort((a, b) => a - b), lo = MODES[s[0] % 12], hi = MODES[s[s.length - 1] % 12];
  let a = Math.max(1, lo[0] + Math.floor((s[0] - 36) / 24)), b = Math.max(1, (s.length > 1 ? hi[1] : lo[1]) + Math.floor((s[s.length - 1] - 48) / 24)); if (a === b) b++; return [a, b]; }
function drawChladni(){
  const side = Math.min(CW, CH) * .94, ox = (CW - side) / 2, oy = (CH - side) / 2;
  g.globalAlpha = .35; g.fillStyle = "#0b0b0a"; g.fillRect(0, 0, CW, CH); g.globalAlpha = 1;
  g.strokeStyle = "rgba(236,230,218,.12)"; g.strokeRect(ox, oy, side, side);
  const amp = .0015 + Math.min(.06, rms * .5), hot = Math.min(1, rms * 6);
  g.fillStyle = hot > .15 ? `rgba(255,${Math.round(150 - hot * 70)},${Math.round(90 - hot * 60)},.9)` : "rgba(236,230,218,.85)";
  for (const p of sand) {
    const X = p.x * Math.PI, Y = p.y * Math.PI, f = Math.cos(n * X) * Math.cos(m * Y) - Math.cos(m * X) * Math.cos(n * Y), s = Math.abs(f) * amp + .0002;
    p.x += (Math.random() - .5) * s; p.y += (Math.random() - .5) * s;
    if (p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) { p.x = Math.random(); p.y = Math.random(); }
    g.fillRect(ox + p.x * side, oy + p.y * side, 1.3, 1.3);
  }
}

/* --- Pin art: spectrum across the wall --- */
function drawPins(t){
  g.fillStyle = "#050605"; g.fillRect(0, 0, CW, CH);
  const sp = CW < 600 ? 10 : 12;
  for (let x = sp / 2; x < CW; x += sp) {
    const b = band(x / CW);
    for (let y = sp / 2; y < CH + sp; y += sp) {
      const mid = 1 - Math.abs(y / CH - .55) * 1.3;
      let h = Math.max(0, b * mid * 1.5) + .08 * (Math.sin(x * .02 + t * .0012) + Math.cos(y * .025 - t * .0009));
      if (pointer.x >= 0) { const d = Math.hypot(x - pointer.x, y - pointer.y); h += Math.exp(-(d * d) / 18000) * (.6 + rms * 3); }
      h = Math.max(0, h);
      g.fillStyle = `rgba(61,255,140,${Math.min(1, .14 + h * .85)})`;
      const r = .8 + h * 2.4; g.fillRect(x - r / 2, y - h * 22 - r / 2, r, r);
    }
  }
}

/* --- Loom: threads bent by the waveform --- */
function drawLoom(t){
  g.fillStyle = "rgba(5,6,5,.35)"; g.fillRect(0, 0, CW, CH);
  const N = CW < 600 ? 42 : 72, amp = CW * .14 * (1 + rms * 4); g.lineWidth = 1.4;
  for (let i = 0; i <= N; i++) {
    const x0 = i / N * CW, b = band(i / N), hc = Math.min(1, b * 1.4 + rms * 2); g.beginPath();
    for (let y = 0; y <= CH; y += 8) {
      const s = tbuf ? tbuf[Math.floor((y / CH) * (tbuf.length - 1) * .5 + i * 7) % tbuf.length] : 0;
      let x = x0 + s * amp * (.5 + b) + Math.sin(y * .02 + t * .001 + i * .3) * 3;
      if (pointer.x >= 0) { const dx = x0 - pointer.x, dy = y - pointer.y; x += Math.sign(dx || 1) * 50 * Math.exp(-(dx * dx + dy * dy) / 20000); }
      y ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.strokeStyle = `rgb(${Math.round(60 + 195 * hc)},${Math.round(160 - 60 * hc)},${Math.round(255 - 160 * hc)})`; g.stroke();
  }
}

/* --- Stage: TouchDesigner-style black and white shapes --- */
const shapes = []; let invertUntil = 0, lastAmbient = 0;
const TYPES = ["rect", "ring", "bars", "grid", "line", "tri", "cross", "disc"];
function stageHit(midi, vel){
  if (!CW) return; const big = Math.max(.15, 1 - (midi - 30) / 70), count = 1 + (Math.random() * 2 | 0), now = performance.now();
  for (let i = 0; i < count; i++) shapes.push({ type: TYPES[Math.random() * TYPES.length | 0], x: Math.random() * CW, y: Math.random() * CH,
    s: (.12 + big * .45 + Math.random() * .15) * Math.min(CW, CH), a: (Math.random() * 4 | 0) * Math.PI / 4, born: now, life: 500 + Math.random() * 1100 * (.5 + P.release), fill: Math.random() < .45, v: vel });
  if (vel > .85 && Math.random() < .35) invertUntil = now + 70;
  if (shapes.length > 48) shapes.splice(0, shapes.length - 48);
}
function shape(sh, k, col){
  const s = sh.s * (1 + k * .5); g.save(); g.translate(sh.x, sh.y); g.rotate(sh.a + k * .4); g.globalAlpha = Math.max(0, 1 - k) * (.6 + sh.v * .4);
  g.strokeStyle = g.fillStyle = col; g.lineWidth = Math.max(1, s * .02);
  if (sh.type === "rect") sh.fill ? g.fillRect(-s / 2, -s / 3, s, s * .66) : g.strokeRect(-s / 2, -s / 3, s, s * .66);
  if (sh.type === "ring") { g.beginPath(); g.arc(0, 0, s / 2, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, s / 3, 0, 7); g.stroke(); }
  if (sh.type === "disc") { g.beginPath(); g.arc(0, 0, s / 2.4, 0, 7); g.fill(); }
  if (sh.type === "bars") for (let i = -4; i <= 4; i++) g.fillRect(i * s / 9 - s / 40, -s / 2, s / 20, s);
  if (sh.type === "grid") for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) g.fillRect(i * s / 7 - 1.5, j * s / 7 - 1.5, 3, 3);
  if (sh.type === "line") g.fillRect(-CW, -s * .02, CW * 2, Math.max(2, s * .04));
  if (sh.type === "tri") { g.beginPath(); g.moveTo(0, -s / 2); g.lineTo(s / 2, s / 2.5); g.lineTo(-s / 2, s / 2.5); g.closePath(); sh.fill ? g.fill() : g.stroke(); }
  if (sh.type === "cross") { g.fillRect(-s / 2, -s * .04, s, s * .08); g.fillRect(-s * .04, -s / 2, s * .08, s); }
  g.restore();
}
function drawStage(t){
  if (rms - prevRms > .06) invertUntil = t + 60;                      // flash on a sharp attack
  const inv = t < invertUntil, fg = inv ? "#000" : "#fff";
  g.globalAlpha = 1; g.fillStyle = inv ? "#fff" : "#000"; g.fillRect(0, 0, CW, CH);
  // mirrored spectrum blocks from the centre line
  const nb = 40, w = CW / nb / 2; g.fillStyle = fg;
  for (let k = 0; k < nb; k++) { const v = band(k / nb), h = v * v * CH * .5; if (h < 1) continue; g.globalAlpha = .85;
    g.fillRect(CW / 2 + k * w, CH / 2 - h / 2, w - 1, h); g.fillRect(CW / 2 - (k + 1) * w, CH / 2 - h / 2, w - 1, h); }
  // quiet: slow drifting scan lines and the odd small shape so the screen never dies
  g.globalAlpha = .18; for (let i = 0; i < 6; i++) { const y = ((t * .02 * (i + 1)) % (CH + 40)) - 20; g.fillRect(0, y, CW, 1); }
  if (t - lastAmbient > 1100 && !voices.size) { lastAmbient = t; shapes.push({ type: TYPES[Math.random() * TYPES.length | 0], x: Math.random() * CW, y: Math.random() * CH, s: Math.min(CW, CH) * (.05 + Math.random() * .12), a: 0, born: t, life: 1400, fill: false, v: .4 }); }
  for (let i = shapes.length - 1; i >= 0; i--) { const sh = shapes[i], k = (t - sh.born) / sh.life; if (k >= 1) { shapes.splice(i, 1); continue; } shape(sh, k, fg); }
  g.globalAlpha = 1;
  // glitch: shift a few horizontal slices of the frame when it's loud
  if (rms > .05) for (let i = 0, c = Math.min(8, rms * 60 | 0); i < c; i++) {
    const y = Math.random() * CH, h = 3 + Math.random() * 26, dx = (Math.random() - .5) * rms * 600;
    g.drawImage(cv, 0, Math.round(y * DPR), cv.width, Math.max(1, Math.round(h * DPR)), dx, y, CW, h);
  }
}

function frame(t){
  requestAnimationFrame(frame); if (!visible || !CW) return;
  prevRms = rms * .7 + prevRms * .3; rms = 0;
  if (analyser) {
    fbuf = fbuf || new Uint8Array(analyser.frequencyBinCount); tbuf = tbuf || new Float32Array(analyser.fftSize);
    analyser.getByteFrequencyData(fbuf); analyser.getFloatTimeDomainData(tbuf);
    let s = 0; for (let i = 0; i < tbuf.length; i += 4) s += tbuf[i] * tbuf[i]; rms = Math.sqrt(s / (tbuf.length / 4));
  }
  const sounding = [...voices.keys()]; if (sounding.length) [n, m] = modeFor(sounding);
  if (view === "auto") { if (rms - prevRms > .09) cut(); else if (sounding.length && t - lastCut > 8000) cut(); }   // loud hit, or a long held passage
  const v = view === "auto" ? autoView : view;
  if (v === "stage") drawStage(t); else if (v === "chladni") drawChladni(); else if (v === "pins") drawPins(t); else drawLoom(t);
  if (t < flashUntil) { g.globalAlpha = .55; g.fillStyle = "#fff"; g.fillRect(0, 0, CW, CH); g.globalAlpha = 1; }
  hud.textContent = (sounding.length ? sounding.map(x => NAMES[x % 12] + (Math.floor(x / 12) - 1)).join(" ") : "play a note")
    + (view === "auto" ? `  ·  auto → ${VIEWS[autoView].label}` : "") + (v === "chladni" ? `  ·  n=${n} m=${m}` : "");
}
new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(cv);
new IntersectionObserver(es => { synthInView = es[0].isIntersecting; if (!synthInView) { held.clear(); allOff(); paintKeys(); } }, { threshold: .1 }).observe(root);
let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(sizeCv, 200); });
sizeCv(); setView("auto"); if (!reduce || true) requestAnimationFrame(frame);
})();
