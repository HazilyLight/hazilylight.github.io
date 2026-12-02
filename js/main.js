/* Site behaviour: grids, lightbox, lab, type play, player, cursor.
   You normally don't need to edit this file; content lives in js/content.js. */
(() => {
const $ = s => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
let mx = -9999, my = -9999;   // pointer in viewport coords
addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; }, { passive: true });

/* ---------- seeded randomness ---------- */
function seedOf(str){ let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(str){ let a = seedOf(str); return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const PALETTES = [["#ff4d1c","#1b1a17","#f1e9da","#ffb199"],["#3dff8c","#0c0c0b","#efece6","#ff4d1c"],["#0e2a47","#f2a541","#f3ead8","#e4572e"],["#2b1d3a","#ff7eb6","#ffd6e8","#7a5cff"]];

/* ---------- generated stand-in art ---------- */
function drawArt(cv, w){
  const r = rng(w.title + w.category), P = PALETTES[Math.floor(r() * PALETTES.length)];
  const dpr = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth || 800, H = cv.clientHeight || 1000;
  cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext("2d"); g.setTransform(dpr,0,0,dpr,0,0);
  const big = Math.min(W, H);
  if (w.category === "Posters") {
    g.fillStyle = P[2]; g.fillRect(0, 0, W, H);
    g.fillStyle = P[0]; g.beginPath(); g.arc(W * (.3 + r() * .4), H * (.3 + r() * .2), big * (.28 + r() * .15), 0, 7); g.fill();
    g.fillStyle = P[1];
    for (let i = 0; i < 5; i++) g.fillRect(0, H * (.62 + i * .05), W * (.3 + r() * .7), H * .022);
    g.font = `800 ${big * .2}px "Bricolage Grotesque", Arial, sans-serif`; g.fillText(w.title.split(" ")[0].toUpperCase(), W * .06, H * .94);
    g.font = `${Math.max(9, big * .025)}px ui-monospace, monospace`; g.fillText(w.year + " — HAZY LIGHT", W * .06, H * .06);
  } else {
    g.fillStyle = P[1]; g.fillRect(0, 0, W, H);
    const cols = 6, rows = 4, cw = W / cols, ch = H / rows;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (r() < .45) continue;
      g.fillStyle = [P[0], P[2], P[3]][Math.floor(r() * 3)];
      if (r() < .5) g.fillRect(x * cw + 4, y * ch + 4, cw - 8, ch - 8); else { g.beginPath(); g.arc(x * cw + cw / 2, y * ch + ch / 2, Math.min(cw, ch) / 2 - 4, 0, 7); g.fill(); }
    }
    g.fillStyle = P[2]; g.font = `800 ${big * .12}px "Bricolage Grotesque", Arial, sans-serif`; g.fillText(w.title.toUpperCase(), W * .05, H * .92);
  }
  const n = Math.floor(W * H / 60);
  for (let i = 0; i < n; i++) { g.fillStyle = r() < .5 ? "rgba(0,0,0,.08)" : "rgba(255,255,255,.06)"; g.fillRect(r() * W, r() * H, 1, 1); }
}

/* ---------- proximity type: letters gain weight + width near the pointer ---------- */
const proxSets = [];   // {els, radius, min:{wght,wdth}, max:{wght,wdth}, hot}
function proximity(els, o){ proxSets.push(Object.assign({ els, radius: 320, min: { wght: 250, wdth: 75 }, max: { wght: 800, wdth: 100 }, arabic: false }, o)); }
function proxTick(){
  for (const s of proxSets) for (const el of s.els) {
    const b = el.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) continue;
    const d = Math.hypot(mx - (b.left + b.width / 2), my - (b.top + b.height / 2));
    const t = Math.max(0, 1 - d / s.radius), e = t * t * (3 - 2 * t);
    el._t = (el._t || 0) + (e - (el._t || 0)) * .18;
    const k = el._t, wg = Math.round(s.min.wght + (s.max.wght - s.min.wght) * k);
    el.style.fontVariationSettings = s.arabic ? `"wght" ${wg}` : `"wght" ${wg},"wdth" ${(s.min.wdth + (s.max.wdth - s.min.wdth) * k).toFixed(1)},"opsz" 96`;
    if (s.arabic) el.style.fontWeight = wg;
    if (s.hot) el.classList.toggle("hot", k > .55);
    if (s.color) el.style.color = k > .5 ? "var(--accent)" : "";
  }
  requestAnimationFrame(proxTick);
}

/* ---------- fill text ---------- */
document.title = CONFIG.name + " — " + CONFIG.realName;
$("#logo").textContent = CONFIG.name;
$("#heroKicker").textContent = CONFIG.kicker;
const h1 = $("#heroName"); h1.setAttribute("aria-label", CONFIG.name);
h1.innerHTML = CONFIG.name.split(" ").map(word => `<span class="word">${[...word].map((c, i) =>
  `<span class="ch" aria-hidden="true" style="transition-delay:${i * 50}ms">${esc(c)}</span>`).join("")}</span>`).join(" ");
// keep the last two words together so no word sits alone on the final line
const noOrphan = t => esc(t).replace(/ (\S+)$/, "&nbsp;$1");
$("#tagline").innerHTML = `<b>${esc(CONFIG.realName)}</b>, known as ${esc(CONFIG.name)}. ${noOrphan(CONFIG.tagline)}`;
const mqItems = CONFIG.roles.map(r => `<span>${esc(r)}</span>`).join("");
$("#marquee").innerHTML = mqItems + mqItems + mqItems;
$("#aboutNames").innerHTML = `${esc(CONFIG.name)}<br><em>is</em> ${esc(CONFIG.realName)}`;
if (CONFIG.aboutImage) {
  $("#aboutNames").insertAdjacentHTML("afterend", `<figure class="portrait" id="portrait">
    <div class="pframe"><img src="${esc(CONFIG.aboutImage)}" alt="Portrait of ${esc(CONFIG.realName)}" loading="lazy"><span class="haze" aria-hidden="true"></span></div>
    <figcaption class="mono muted"><span>${esc(CONFIG.realName)}</span><span>${esc(CONFIG.portraitCaption || "")}</span></figcaption></figure>`);
  const pf = $("#portrait"), fr = pf.querySelector(".pframe");
  // reveal once on screen; a soft light follows the pointer across the photo
  if ("IntersectionObserver" in window) new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { pf.classList.add("in"); o.disconnect(); } }), { threshold: .25 }).observe(pf);
  else pf.classList.add("in");
  fr.addEventListener("pointermove", e => { const b = fr.getBoundingClientRect(); fr.style.setProperty("--hx", ((e.clientX - b.left) / b.width * 100) + "%"); fr.style.setProperty("--hy", ((e.clientY - b.top) / b.height * 100) + "%"); });
}
$("#aboutBig").innerHTML = noOrphan(CONFIG.aboutBig);
$("#aboutCols").innerHTML = CONFIG.about.map(a => `<div><p class="mono muted" style="margin-bottom:8px">${esc(a.h)}</p><p>${esc(a.p)}</p></div>`).join("");
$("#mail").textContent = CONFIG.email; $("#mail").href = "mailto:" + CONFIG.email;
$("#socials").innerHTML = CONFIG.socials.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} ↗</a>`).join("") + `<button class="copy mono" id="copy">Copy email</button>`;
$("#foot").textContent = "© " + new Date().getFullYear() + " " + CONFIG.name + " / " + CONFIG.realName;

/* ---------- work, grouped by discipline ---------- */
const slug = c => "g-" + c.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const cats = GROUPS.filter(g => WORKS.some(w => w.category === g.name));
$("#filters").innerHTML = cats.map(g => `<a href="#${slug(g.name)}">${esc(g.name)}<sup>${WORKS.filter(w => w.category === g.name).length}</sup></a>`).join("");
const media = w => w.video ? `<video src="${esc(w.video)}" muted loop playsinline autoplay preload="metadata"></video>`
  : w.image ? `<img src="${esc(w.image)}" alt="${esc(w.title)}" loading="lazy">` : `<canvas aria-label="${esc(w.title)}"></canvas>`;
// a group with "subs" gets one heading and grid per sub-section, in that order
const subId = (g, sub) => slug(g.name) + "--" + sub.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function groupGrids(g){
  const items = WORKS.map((w, i) => [w, i]).filter(([w]) => w.category === g.name);
  const grid = list => `<div class="grid">${list.map(([w, i]) => cardHTML(w, i)).join("")}</div>`;
  if (!g.subs) return grid(items);
  const rest = items.filter(([w]) => !g.subs.includes(w.sub));
  return g.subs.map(sub => { const list = items.filter(([w]) => w.sub === sub); if (!list.length) return "";
    return `<div class="sub" id="${subId(g, sub)}"><div class="subhead"><h4>${esc(sub)}</h4><span class="mono muted">${list.length}</span></div>${grid(list)}</div>`; }).join("")
    + (rest.length ? grid(rest) : "");
}
const isVid = s => /\.(mp4|webm|mov)$/i.test(s);
const galleryLabel = g => { const v = g.filter(isVid).length, p = g.length - v; return [p ? p + (p === 1 ? " image" : " images") : "", v ? v + (v === 1 ? " video" : " videos") : ""].filter(Boolean).join(" · "); };
const shotHTML = (s, alt) => isVid(s) ? `<video src="${esc(s)}" controls autoplay loop playsinline></video>` : `<img src="${esc(s)}" alt="${esc(alt)}">`;
const cardHTML = (w, i) => `
  <article class="card ${esc(w.size || "")}" data-i="${i}" data-cat="${esc(w.category)}" data-cursor="${w.video ? "Watch" : "View"}">
    <div class="frame">${media(w)}${w.video ? '<span class="badge mono">▶ Video</span>' : w.gallery ? `<span class="badge mono">${galleryLabel(w.gallery)}</span>` : ""}</div>
    <div class="cap"><h3>${esc(w.title)}</h3><span class="mono muted">${esc(w.year)}</span></div>
  </article>`;
$("#groups").innerHTML = cats.map(g => `
  <div class="group" id="${slug(g.name)}">
    <button class="group-head" aria-expanded="false" aria-controls="${slug(g.name)}-body" data-cursor="Open">
      <span><h3>${esc(g.name)}<sup>${WORKS.filter(w => w.category === g.name).length}</sup></h3><p class="muted gtext">${esc(g.text || "")}</p></span>
      <span class="group-thumbs" aria-hidden="true">${WORKS.filter(w => w.category === g.name && w.image).slice(0, 4).map(w => `<img src="${esc(w.image)}" alt="" loading="lazy">`).join("")}</span>
      <span class="plus" aria-hidden="true">+</span>
    </button>
    <div class="group-body" id="${slug(g.name)}-body"><div>${groupGrids(g)}</div></div>
  </div>`).join("");
// one section open at a time keeps the page short
function setGroup(el, open){ el.classList.toggle("open", open); el.querySelector(".group-head").setAttribute("aria-expanded", open);
  if (open) el.querySelectorAll(".card").forEach((c, k) => setTimeout(() => c.classList.add("in"), 80 + k * 45)); }
function openGroup(el){ document.querySelectorAll(".group.open").forEach(g => g !== el && setGroup(g, false)); setGroup(el, true); }
$("#groups").addEventListener("click", e => { const h = e.target.closest(".group-head"); if (!h) return;
  const g = h.parentElement; if (g.classList.contains("open")) setGroup(g, false);
  else { openGroup(g); setTimeout(() => g.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }), 320); } });
const grid = $("#groups");
const cards = [...grid.querySelectorAll(".card")];
const paint = () => cards.forEach(c => { const cv = c.querySelector("canvas"); if (cv && c.offsetParent) drawArt(cv, WORKS[c.dataset.i]); });
const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; e.isIntersecting && !reduce ? v.play().catch(() => {}) : v.pause(); }), { threshold: .2 });
grid.querySelectorAll("video").forEach(v => vio.observe(v));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .1 });
cards.forEach(c => io.observe(c));
// jump links (section chips and service tags) scroll to a section and flash its title
function jumpTo(id){ const el = document.getElementById(id); if (!el) return;
  const grp = el.closest(".group"); if (grp) openGroup(grp);
  setTimeout(() => el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }), grp ? 320 : 0);
  if (el.classList.contains("group")) { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1600); } }
document.addEventListener("click", e => { const a = e.target.closest('a[href^="#g-"], a[data-jump]'); if (!a) return;
  e.preventDefault(); jumpTo(a.getAttribute("href").slice(1)); });
cards.forEach(c => {
  const f = c.querySelector(".frame");
  c.addEventListener("mousemove", e => { const b = f.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
    f.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`; });
  c.addEventListener("mouseleave", () => f.style.transform = "");
});

/* ---------- hover flipbook: cards with several images flick through them ---------- */
if (matchMedia("(hover: hover)").matches && !reduce) cards.forEach(c => {
  const w = WORKS[c.dataset.i], img = c.querySelector(".frame img"); if (!w.gallery || w.gallery.length < 2 || !img) return;
  const badge = c.querySelector(".badge"), g = w.gallery.filter(s => !isVid(s)), cover = img.getAttribute("src"); let k = 0, iv = null;
  if (g.length < 2) return;
  const preload = n => { const s = g[n % g.length]; if (!preload.done[s]) { preload.done[s] = 1; const im = new Image(); im.src = s; } }; preload.done = {};
  c.addEventListener("mouseenter", () => { preload(1); preload(2);
    iv = setInterval(() => { k = (k + 1) % g.length; img.src = g[k]; preload(k + 1); preload(k + 2); if (badge) badge.textContent = (k + 1) + " / " + g.length; }, 450); });
  c.addEventListener("mouseleave", () => { clearInterval(iv); k = 0; img.src = cover; if (badge) badge.textContent = galleryLabel(w.gallery); });
});

/* ---------- lightbox ---------- */
let cur = 0;
const visible = () => cards.filter(c => c.dataset.cat === WORKS[cur].category).map(c => +c.dataset.i);
function openLB(i){
  cur = i; const w = WORKS[i], m = $("#lbMedia");
  m.classList.toggle("has-gallery", !!w.gallery);
  if (w.gallery) {
    m.innerHTML = `<div class="lb-main">${shotHTML(w.gallery[0], w.title)}</div><div class="lb-thumbs">${w.gallery.map((g, k) =>
      `<button data-k="${k}" class="${k ? "" : "on"}${isVid(g) ? " vid" : ""}" aria-label="${isVid(g) ? "Video" : "Image"} ${k + 1}">${isVid(g) ? `<video src="${esc(g)}" muted playsinline preload="metadata"></video>` : `<img src="${esc(g)}" alt="">`}</button>`).join("")}</div>`;
    m.querySelector(".lb-thumbs").onclick = e => { const b = e.target.closest("button"); if (!b) return; showShot(+b.dataset.k); };
    shot = 0;
  } else m.innerHTML = w.video ? `<video src="${esc(w.video)}" controls autoplay loop playsinline></video>`
    : w.image ? `<img src="${esc(w.image)}" alt="${esc(w.title)}">`
    : `<canvas style="width:min(100%,${innerWidth > 860 ? 900 : innerWidth}px);aspect-ratio:${w.size === "wide" ? "16/10" : "4/5"}"></canvas>`;
  $("#lbCat").textContent = w.category + " — " + w.year; $("#lbTitle").textContent = w.title;
  $("#lbText").textContent = w.text || ""; $("#lbTools").textContent = w.tools || "";
  $("#lb").classList.add("open"); document.body.style.overflow = "hidden";
  const cv = m.querySelector("canvas"); if (cv) requestAnimationFrame(() => drawArt(cv, w));
}
let shot = 0;
function showShot(k){ const w = WORKS[cur]; if (!w.gallery) return false; shot = (k + w.gallery.length) % w.gallery.length;
  $("#lbMedia .lb-main").innerHTML = shotHTML(w.gallery[shot], w.title);
  document.querySelectorAll(".lb-thumbs button").forEach((b, j) => { b.classList.toggle("on", j === shot); if (j === shot) b.scrollIntoView({ block: "nearest", inline: "center" }); }); return true; }
function closeLB(){ $("#lb").classList.remove("open"); document.body.style.overflow = ""; $("#lbMedia").innerHTML = ""; }
function step(d){ const v = visible(), k = v.indexOf(cur); openLB(v[(k + d + v.length) % v.length]); }
grid.addEventListener("click", e => { const c = e.target.closest(".card"); if (c) openLB(+c.dataset.i); });
$("#lbClose").onclick = closeLB; $("#lbPrev").onclick = () => step(-1); $("#lbNext").onclick = () => step(1);
addEventListener("keydown", e => { if (!$("#lb").classList.contains("open")) return;
  // arrows move through a project's images first, then to the next project
  const g = WORKS[cur].gallery;
  if (e.key === "Escape") closeLB();
  if (e.key === "ArrowRight") { if (g && shot < g.length - 1) showShot(shot + 1); else step(1); }
  if (e.key === "ArrowLeft") { if (g && shot > 0) showShot(shot - 1); else step(-1); } });

/* ---------- audio-visual lab ---------- */
const lab = $("#labCanvas"), lg = lab.getContext("2d");
let LW = 0, LH = 0, labMode = "pins", labOn = false, press = 0, pressing = false, lp = { x: -999, y: -999 }, parts = [];
const MODES = {
  pins:    { label: "Pin art", hud: ["mode: pin art", "move: push the pins", "hold: deeper + glow"], note: "After my TouchDesigner pin wall" },
  loom:    { label: "Loom",    hud: ["mode: loom", "move: bend the threads", "hold: grab and pull"], note: "After my Loom piece" },
  chladni: { label: "Chladni", hud: ["mode: chladni", "move: change the frequency", "hold: shake the plate"], note: "Sand settling on a vibrating plate" },
};
$("#labModes").innerHTML = Object.entries(MODES).map(([k, m]) => `<button data-m="${k}" class="${k === labMode ? "on" : ""}">${m.label}</button>`).join("");
function setMode(m){ labMode = m; document.querySelectorAll("#labModes button").forEach(b => b.classList.toggle("on", b.dataset.m === m));
  $("#labHud").innerHTML = MODES[m].hud.map(esc).join("<br>"); $("#labNote").textContent = MODES[m].note; lg.clearRect(0, 0, LW, LH); if (m === "chladni") seedSand(); }
$("#labModes").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setMode(b.dataset.m); });
function sizeLab(){ const dpr = Math.min(devicePixelRatio || 1, 2); LW = lab.clientWidth; LH = lab.clientHeight; lab.width = LW * dpr; lab.height = LH * dpr; lg.setTransform(dpr, 0, 0, dpr, 0, 0); if (labMode === "chladni") seedSand(); }
function seedSand(){ parts = Array.from({ length: Math.min(9000, Math.floor(LW * LH / 60)) }, () => ({ x: Math.random(), y: Math.random() })); }
lab.addEventListener("pointermove", e => { const b = lab.getBoundingClientRect(); lp.x = e.clientX - b.left; lp.y = e.clientY - b.top; });
lab.addEventListener("pointerleave", () => { lp.x = lp.y = -999; pressing = false; });
lab.addEventListener("pointerdown", e => { pressing = true; const b = lab.getBoundingClientRect(); lp.x = e.clientX - b.left; lp.y = e.clientY - b.top; });
addEventListener("pointerup", () => pressing = false);
new IntersectionObserver(es => { labOn = es[0].isIntersecting; }).observe(lab);
let cn = 3, cm = 5;
function labFrame(t){
  requestAnimationFrame(labFrame);
  if (!labOn) return;
  press += ((pressing ? 1 : 0) - press) * .08;
  const G = "61,255,140", hasP = lp.x > -900, px = hasP ? lp.x : LW / 2 + Math.cos(t / 1400) * LW * .25, py = hasP ? lp.y : LH / 2 + Math.sin(t / 1100) * LH * .25;
  if (labMode === "pins") {
    lg.fillStyle = "#050605"; lg.fillRect(0, 0, LW, LH);
    const sp = LW < 600 ? 11 : 13, R = 130 + press * 110;
    for (let y = sp / 2; y < LH + sp; y += sp) for (let x = sp / 2; x < LW; x += sp) {
      const d = Math.hypot(x - px, y - py), bump = Math.exp(-(d * d) / (2 * R * R)) * (1 + press * .8);
      const wave = .12 * (Math.sin(x * .02 + t * .0012) + Math.cos(y * .025 - t * .0009));
      const h = Math.max(0, bump + wave * .5);
      const yy = y - h * 26, rad = .8 + h * 2.6;
      lg.fillStyle = `rgba(${G},${Math.min(1, .16 + h * .9)})`;
      lg.beginPath(); lg.arc(x, yy, rad, 0, 7); lg.fill();
    }
  } else if (labMode === "loom") {
    lg.fillStyle = "rgba(5,6,5,.35)"; lg.fillRect(0, 0, LW, LH);
    const N = LW < 600 ? 42 : 72, R = 150 + press * 120;
    lg.lineWidth = 1.4;
    for (let i = 0; i <= N; i++) {
      const x0 = i / N * LW; lg.beginPath();
      let heat = 0;
      for (let y = 0; y <= LH; y += 8) {
        const dy = y - py, dx = x0 - px, fall = Math.exp(-(dy * dy) / (2 * R * R)), side = Math.exp(-(dx * dx) / (2 * (R * 1.1) ** 2));
        const push = (pressing ? -dx * .85 : Math.sign(dx || 1) * 60) * fall * side * (1 + press);
        const x = x0 + push + Math.sin(y * .02 + t * .001 + i * .3) * 3;
        heat = Math.max(heat, fall * side);
        y ? lg.lineTo(x, y) : lg.moveTo(x, y);
      }
      const hc = Math.min(1, heat * 1.6);
      lg.strokeStyle = `rgb(${Math.round(60 + 195 * hc)},${Math.round(120 - 20 * hc + 40 * (1 - hc))},${Math.round(255 - 160 * hc)})`;
      lg.shadowColor = lg.strokeStyle; lg.shadowBlur = 6 + hc * 10; lg.stroke();
    }
    lg.shadowBlur = 0;
  } else {
    lg.fillStyle = "rgba(5,6,5,.6)"; lg.fillRect(0, 0, LW, LH);
    const idle = Math.floor(t / 6000) % 5;   // without a pointer, step through patterns every 6s
    const tn = hasP ? 1 + Math.round(px / LW * 6) : [2, 3, 1, 4, 3][idle], tm = hasP ? 1 + Math.round(py / LH * 6) : [5, 7, 4, 6, 2][idle];
    cn = tn; cm = tm === tn ? tm + 1 : tm;
    const amp = .025 + press * .06;
    lg.fillStyle = `rgba(${G},.85)`;
    for (const p of parts) {
      const X = p.x * Math.PI, Y = p.y * Math.PI;
      const f = Math.cos(cn * X) * Math.cos(cm * Y) - Math.cos(cm * X) * Math.cos(cn * Y);
      const s = Math.abs(f) * amp + .0003;
      p.x += (Math.random() - .5) * s; p.y += (Math.random() - .5) * s * LW / LH;
      if (p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) { p.x = Math.random(); p.y = Math.random(); }
      lg.fillRect(p.x * LW, p.y * LH, 1.3, 1.3);
    }
    lg.fillStyle = `rgba(${G},.9)`; lg.font = "11px ui-monospace, monospace"; lg.textAlign = "right";
    lg.fillText(`n=${cn}  m=${cm}`, LW - 14, 22); lg.textAlign = "left";
  }
}

/* ---------- type playground ---------- */
const typeLine = $("#typeLine");
function setType(word){
  typeLine.innerHTML = [...(word || CONFIG.name.toUpperCase())].map(c => c === " " ? "<span>&nbsp;</span>" : `<span>${esc(c)}</span>`).join("");
  proxSets.splice(0, proxSets.length, ...proxSets.filter(s => s.tag !== "type"));
  proximity([...typeLine.children], { radius: 300, min: { wght: 200, wdth: 75 }, max: { wght: 800, wdth: 100 }, hot: true, tag: "type" });
}
setType("");
$("#typeInput").addEventListener("input", e => setType(e.target.value.toUpperCase()));
$("#typeOutline").onclick = () => typeLine.classList.toggle("outline");
$("#typeReset").onclick = () => { $("#typeInput").value = ""; setType(""); typeLine.classList.remove("outline"); };

/* ---------- services ---------- */
$("#svc").innerHTML = SERVICES.map((s, i) => `
  <div class="svc-row">
    <button aria-expanded="false" data-cursor="Open"><span class="mono muted">${String(i + 1).padStart(2, "0")}</span><h3>${esc(s.name)}</h3><span class="plus">+</span></button>
    <div class="svc-body"><div><div class="in"><span></span><p>${esc(s.text)}</p><ul class="mono">${s.list.map(x => `<li><a href="#${esc(x.to)}" data-jump>${esc(x.label)} ↘</a></li>`).join("")}</ul></div></div></div>
  </div>`).join("");
$("#svc").addEventListener("click", e => { const b = e.target.closest(".svc-row>button"); if (!b) return;
  const row = b.parentElement, open = !row.classList.contains("open"); row.classList.toggle("open", open); b.setAttribute("aria-expanded", open); });

/* ---------- sound player ---------- */
const PLAY = '<svg viewBox="0 0 10 10"><path d="M2 1l7 4-7 4z"/></svg>', PAUSE = '<svg viewBox="0 0 10 10"><path d="M2 1h2v8H2zM6 1h2v8H6z"/></svg>';
const fmt = s => isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "0:00";
$("#tracks").innerHTML = TRACKS.map((t, i) => `
  <li class="track" data-i="${i}">
    ${t.cover ? `<img class="tcover" src="${esc(t.cover)}" alt="${esc(t.album || t.title)} cover">` : `<span class="mono muted">${String(i + 1).padStart(2, "0")}</span>`}
    <div style="min-width:0"><div class="t">${esc(t.title)}</div><div class="d muted">${esc(t.type)} · ${esc(t.year)}${t.audio ? "" : " · preview sketch"}</div></div>
    <span class="mono muted dur">${t.audio ? "—" : "0:16"}</span>
    <button class="pbtn" aria-label="Play ${esc(t.title)}" data-cursor="Play">${PLAY}</button>
  </li>`).join("");
if (CONFIG.album) { const al = $("#album"); al.hidden = false;
  al.innerHTML = `<img src="${esc(CONFIG.album.cover)}" alt="${esc(CONFIG.album.title)} album cover"><div><p class="mono muted">${esc(CONFIG.album.kind || "Album")}</p><p style="font-family:var(--display);font-variation-settings:'wght' 300,'wdth' 75;font-size:28px;line-height:1.05;text-wrap:balance">${esc(CONFIG.album.title)}</p><p class="muted">${esc(CONFIG.album.text)}${CONFIG.album.url ? ` <a href="${esc(CONFIG.album.url)}" target="_blank" rel="noopener" style="color:var(--accent)">${esc(CONFIG.album.link || "Listen")} ↗</a>` : ""}</p></div>`; }
const coverImgs = {}; TRACKS.forEach(t => { if (t.cover && !coverImgs[t.cover]) { const im = new Image(); im.src = t.cover; coverImgs[t.cover] = im; } });
if (TRACKS.some(t => !t.audio)) $("#sketchNote").textContent = "Tracks marked “preview sketch” play a short generated piece until the real audio is added.";
TRACKS.forEach((t, i) => { if (!t.audio) return; const a = new Audio(); a.preload = "metadata"; a.src = t.audio;
  a.onloadedmetadata = () => document.querySelectorAll(".track .dur")[i].textContent = fmt(a.duration); });

let ac, analyser, playing = -1, el = null, synth = null, synthStart = 0;
const SYN_LEN = 16;
function ensureAC(){ if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); analyser = ac.createAnalyser(); analyser.fftSize = 256; analyser.connect(ac.destination); } if (ac.state === "suspended") ac.resume(); }
function playSketch(t){
  ensureAC(); const r = rng(t.title), out = ac.createGain(); out.gain.value = .5; out.connect(analyser);
  const now = ac.currentTime + .05, root = 110 * Math.pow(2, Math.floor(r() * 7) / 12);
  const scale = [0, 1, 4, 5, 7, 8, 11, 12];   // Hijaz-flavoured scale
  const bpm = t.type === "Live set" ? 118 + r() * 8 : 84 + r() * 24, beat = 60 / bpm;
  for (let b = 0; b * beat < SYN_LEN - .5; b++) {
    const at = now + b * beat;
    if (r() < .7) { const o = ac.createOscillator(), g = ac.createGain();
      o.type = b % 4 === 0 ? "triangle" : "sine"; o.frequency.value = root * 2 * Math.pow(2, scale[Math.floor(r() * scale.length)] / 12);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.2, at + .02); g.gain.exponentialRampToValueAtTime(.001, at + beat * 1.8);
      o.connect(g).connect(out); o.start(at); o.stop(at + beat * 2); }
    if (t.type === "Live set" || b % 2 === 0) { const k = ac.createOscillator(), kg = ac.createGain(); k.frequency.setValueAtTime(140, at); k.frequency.exponentialRampToValueAtTime(42, at + .25);
      kg.gain.setValueAtTime(.65, at); kg.gain.exponentialRampToValueAtTime(.001, at + .3); k.connect(kg).connect(out); k.start(at); k.stop(at + .35); }
  }
  const pad = ac.createOscillator(), pg = ac.createGain(), lp = ac.createBiquadFilter(); pad.type = "sawtooth"; pad.frequency.value = root; lp.frequency.value = 520;
  pg.gain.setValueAtTime(0, now); pg.gain.linearRampToValueAtTime(.08, now + 2); pg.gain.linearRampToValueAtTime(0, now + SYN_LEN);
  pad.connect(lp).connect(pg).connect(out); pad.start(now); pad.stop(now + SYN_LEN);
  synth = out; synthStart = now;
}
function stopAll(){
  if (el) { el.pause(); el = null; } if (synth) { synth.disconnect(); synth = null; }
  document.querySelectorAll(".track").forEach(x => { x.classList.remove("playing"); x.querySelector(".pbtn").innerHTML = PLAY; });
  playing = -1; $("#nowTitle").textContent = "Nothing playing"; $("#progBar").style.width = "0";
}
function play(i){
  if (typeof muteLoops === "function") muteLoops(null);
  // same track with real audio: pause and resume from the same spot
  if (playing === i && el) {
    const btn = document.querySelectorAll(".track")[i].querySelector(".pbtn");
    if (el.paused) { el.play(); btn.innerHTML = PAUSE; btn.setAttribute("aria-label", "Pause " + TRACKS[i].title); }
    else { el.pause(); btn.innerHTML = PLAY; btn.setAttribute("aria-label", "Play " + TRACKS[i].title); }
    return;
  }
  const was = playing; stopAll(); if (was === i) return;
  const t = TRACKS[i], row = document.querySelectorAll(".track")[i];
  playing = i; row.classList.add("playing"); row.querySelector(".pbtn").innerHTML = PAUSE; $("#nowTitle").textContent = t.title;
  if (t.audio) { el = new Audio(t.audio);
    if (location.protocol.startsWith("http")) { try { ensureAC(); ac.createMediaElementSource(el).connect(analyser); } catch (e) {} }
    el.play(); el.onended = stopAll;
  } else playSketch(t);
}
$("#tracks").addEventListener("click", e => { const row = e.target.closest(".track"); if (row) play(+row.dataset.i); });
$("#prog").addEventListener("click", e => { if (!el || !el.duration) return; const b = e.currentTarget.getBoundingClientRect(); el.currentTime = (e.clientX - b.left) / b.width * el.duration; });

const viz = $("#viz"), vg = viz.getContext("2d"), bins = new Uint8Array(128);
// the Play button in the menu bar mirrors the player and starts the ambient track
const hdrPlay = $("#hdrPlay"), hdrLabel = $("#hdrPlayLabel"); let hdrOn = null;
hdrPlay.addEventListener("click", () => { if (playing >= 0) play(playing); else play(Math.max(0, TRACKS.findIndex(t => t.title === CONFIG.ambientTrack))); });
function syncHdr(){ const on = playing >= 0 && ((el && !el.paused) || !!synth); if (on === hdrOn) return; hdrOn = on;
  hdrPlay.classList.toggle("on", on); hdrPlay.setAttribute("aria-pressed", on); hdrLabel.textContent = on ? "Pause" : "Play"; hdrPlay.setAttribute("aria-label", on ? "Pause music" : "Play music"); }
function drawViz(time){
  requestAnimationFrame(drawViz); syncHdr();
  const dpr = Math.min(devicePixelRatio || 1, 2), W = viz.clientWidth, H = viz.clientHeight; if (!W) return;
  if (viz.width !== Math.round(W * dpr)) { viz.width = W * dpr; viz.height = H * dpr; }
  vg.setTransform(dpr, 0, 0, dpr, 0, 0);
  const acc = css("--accent"), fg = css("--fg");
  vg.fillStyle = css("--bg"); vg.fillRect(0, 0, W, H);
  const live = playing >= 0 && analyser && (synth || (el && location.protocol.startsWith("http")));
  if (live) analyser.getByteFrequencyData(bins);
  const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .22, N = 96;
  vg.lineWidth = 2; vg.strokeStyle = playing >= 0 ? acc : fg; vg.globalAlpha = playing >= 0 ? 1 : .35;
  for (let k = 0; k < N; k++) {
    const a = k / N * Math.PI * 2 - Math.PI / 2;
    const v = live ? bins[Math.floor((k < N / 2 ? k : N - k) * 1.1)] / 255
      : playing >= 0 ? (.35 + .35 * Math.sin(time / 180 + k * .6) * Math.sin(time / 420 + k * .13)) : .04 + .03 * Math.sin(time / 900 + k * .3);
    const len = R * .1 + v * R * 1.1;
    vg.beginPath(); vg.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); vg.lineTo(cx + Math.cos(a) * (R + len), cy + Math.sin(a) * (R + len)); vg.stroke();
  }
  vg.globalAlpha = 1;
  const ci = playing >= 0 && TRACKS[playing].cover && coverImgs[TRACKS[playing].cover];
  if (ci && ci.complete && ci.naturalWidth) { vg.save(); vg.beginPath(); vg.arc(cx, cy, R * .9, 0, 7); vg.clip(); vg.drawImage(ci, cx - R * .9, cy - R * .9, R * 1.8, R * 1.8); vg.restore(); }
  else { vg.fillStyle = fg; vg.font = "12px ui-monospace, monospace"; vg.textAlign = "center";
    vg.fillText(playing >= 0 ? TRACKS[playing].type.toUpperCase() : "PICK A TRACK", cx, cy + 4); }
  if (playing >= 0) {
    let p = 0, s = 0;
    if (el && el.duration) { s = el.currentTime; p = s / el.duration; } else if (synth) { s = Math.max(0, ac.currentTime - synthStart); p = s / SYN_LEN; if (p >= 1) stopAll(); }
    $("#progBar").style.width = Math.min(100, p * 100) + "%"; $("#nowTime").textContent = fmt(s);
  }
}

/* ---------- sound design loops ---------- */
$("#sdGrid").innerHTML = SOUND_DESIGN.map((d, i) => `<div>
  <button class="sd-tile" data-k="${i}" aria-pressed="false" aria-label="Play ${esc(d.title)} with sound" data-cursor="Listen">
    <video src="${esc(d.video)}" muted loop playsinline autoplay preload="metadata"></video><span class="sd-badge mono">Sound off</span></button>
  <div class="sd-cap"><span>${esc(d.title)}</span><span class="mono muted">Sound design</span></div></div>`).join("");
const sdTiles = [...document.querySelectorAll(".sd-tile")];
function muteLoops(except){ sdTiles.forEach(t => { if (t === except) return; t.querySelector("video").muted = true; t.classList.remove("on"); t.setAttribute("aria-pressed", "false"); t.querySelector(".sd-badge").textContent = "Sound off"; }); }
$("#sdGrid").addEventListener("click", e => { const t = e.target.closest(".sd-tile"); if (!t) return;
  const v = t.querySelector("video"), on = v.muted;
  if (on && playing >= 0) stopAll();
  muteLoops(t); v.muted = !on; if (on) { v.currentTime = 0; v.play().catch(() => {}); }
  t.classList.toggle("on", on); t.setAttribute("aria-pressed", on); t.querySelector(".sd-badge").textContent = on ? "Sound on" : "Sound off"; });
const sdio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; e.isIntersecting && !reduce ? v.play().catch(() => {}) : v.pause(); }), { threshold: .2 });
sdTiles.forEach(t => sdio.observe(t.querySelector("video")));

/* ---------- hero: particles that gather into the name ---------- */
const fc = $("#field"), fx = fc.getContext("2d"); let FW, FH, flowParts = [], fm = { x: -999, y: -999 };
function sizeField(){ const dpr = Math.min(devicePixelRatio || 1, 2); FW = fc.clientWidth; FH = fc.clientHeight; fc.width = FW * dpr; fc.height = FH * dpr; fx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const free = Math.min(700, Math.floor(FW * FH / 1800));
  flowParts = Array.from({ length: free }, () => ({ x: Math.random() * FW, y: Math.random() * FH, h: Math.random(), tx: null }));
  assignTargets(); }
// sample the name's letter shapes at the position of the (invisible) h1
function wordTargets(){
  const h1 = $("#heroName"), word = h1.querySelector(".word") || h1, r = word.getBoundingClientRect(), b = fc.getBoundingClientRect();
  if (!r.width) return [];
  const off = document.createElement("canvas"); off.width = Math.ceil(FW); off.height = Math.ceil(FH); const o = off.getContext("2d");
  const size = parseFloat(getComputedStyle(h1).fontSize);
  o.font = `300 ${size}px "Bricolage Grotesque", "Helvetica Neue", Arial, sans-serif`; try { o.fontStretch = "condensed"; } catch (e) {}
  const w = o.measureText(CONFIG.name).width || 1;
  o.save(); o.translate(r.left - b.left, r.top - b.top + r.height * .8); o.scale(r.width / w, 1); o.fillStyle = "#fff"; o.fillText(CONFIG.name, 0, 0); o.restore();
  const d = o.getImageData(0, 0, off.width, off.height).data, pts = [], step = Math.max(3, Math.round(size / 64));
  for (let y = 0; y < off.height; y += step) for (let x = 0; x < off.width; x += step) if (d[(y * off.width + x) * 4 + 3] > 120) pts.push([x, y]);
  return pts;
}
function assignTargets(){
  flowParts = flowParts.filter(p => !p.word);
  const pts = wordTargets(), max = FW < 600 ? 1100 : 2800, k = Math.max(1, pts.length / max);
  for (let n = 0; n < pts.length; n += k) { const [tx, ty] = pts[Math.floor(n)];
    flowParts.push(reduce ? { x: tx, y: ty, tx, ty, h: Math.random(), word: true } : { x: Math.random() * FW, y: Math.random() * FH, tx, ty, h: Math.random(), word: true }); }
}
$("#hero").addEventListener("pointermove", e => { const b = fc.getBoundingClientRect(); fm.x = e.clientX - b.left; fm.y = e.clientY - b.top; });
$("#hero").addEventListener("pointerleave", () => fm.x = fm.y = -999);
let flowStart = 0;
function flow(t){
  if (!flowStart) flowStart = t;
  const bg = css("--bg"), acc = css("--accent"), fg = css("--fg"), age = t - flowStart;
  const pull = Math.min(.09, .012 + age / 2600 * .08);           // the name condenses over ~2.5s
  fx.globalAlpha = .1; fx.fillStyle = bg; fx.fillRect(0, 0, FW, FH); fx.globalAlpha = 1;
  for (const p of flowParts) {
    const a = Math.sin(p.x * .004 + t * .0002) * 2 + Math.cos(p.y * .005 - t * .00015) * 2;
    let vx = Math.cos(a), vy = Math.sin(a);
    const dx = p.x - fm.x, dy = p.y - fm.y, d2 = dx * dx + dy * dy;
    if (d2 < 22000) { const f = (22000 - d2) / 22000 * (p.word ? 9 : 4); vx += dx / Math.sqrt(d2 + 1) * f; vy += dy / Math.sqrt(d2 + 1) * f; }
    if (p.word) {
      // drift with the field a little, scatter from the cursor, then ease back into the letter
      p.x += vx * .35 + (p.tx - p.x) * pull; p.y += vy * .35 + (p.ty - p.y) * pull;
      fx.fillStyle = p.h < .08 ? acc : fg; fx.globalAlpha = p.h < .08 ? .95 : .85; fx.fillRect(p.x, p.y, 2, 2);
    } else {
      p.x += vx * 1.2; p.y += vy * 1.2;
      if (p.x < 0 || p.x > FW || p.y < 0 || p.y > FH) { p.x = Math.random() * FW; p.y = Math.random() * FH; }
      fx.fillStyle = p.h < .12 ? acc : fg; fx.globalAlpha = p.h < .12 ? .9 : .3; fx.fillRect(p.x, p.y, 1.4, 1.4);
    }
  }
  fx.globalAlpha = 1;
  if (!reduce) requestAnimationFrame(flow);
}
document.fonts && document.fonts.ready.then(() => assignTargets());

/* ---------- "Experienced in ___" ---------- */
(() => { const EXP = CONFIG.experienced || [], wb = $("#expWord"); if (!EXP.length) { $("#exp").hidden = true; return; }
  let ei = 0;
  const show = i => { const e = EXP[i]; wb.textContent = e.label; wb.style.color = e.color; wb.dataset.to = e.to; wb.setAttribute("aria-label", e.label + ": open this section"); };
  show(0);
  if (!reduce) setInterval(() => {
    if (wb.matches(":hover")) return;                     // hold still while the cursor is on it
    wb.classList.add("out");
    setTimeout(() => { ei = (ei + 1) % EXP.length; show(ei); wb.classList.remove("out"); wb.classList.add("in-start");
      requestAnimationFrame(() => requestAnimationFrame(() => wb.classList.remove("in-start"))); }, 360);
  }, 2400);
  wb.addEventListener("click", () => jumpTo(wb.dataset.to));
})();

/* ---------- cursor ---------- */
const cd = $("#cur"), ring = $("#ring"), lab2 = $("#ringLabel"); let rx = 0, ry = 0;
(function loop(){ rx += (mx - rx) * .18; ry += (my - ry) * .18;
  cd.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`; ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
addEventListener("mouseover", e => { const t = e.target.closest("[data-cursor]"); ring.classList.toggle("big", !!t); if (t) lab2.textContent = t.dataset.cursor; });

/* ---------- misc ---------- */
const tick = () => $("#clock").textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " local";
tick(); setInterval(tick, 10000);
let theme = "dark"; try { theme = localStorage.getItem("hl-theme") || "dark"; } catch (e) {}
const applyTheme = () => { document.documentElement.dataset.theme = theme; $("#theme").textContent = theme === "dark" ? "Light" : "Dark"; };
applyTheme();
$("#theme").onclick = () => { theme = theme === "dark" ? "light" : "dark"; applyTheme(); try { localStorage.setItem("hl-theme", theme); } catch (e) {} setTimeout(paint, 50); };
document.addEventListener("click", async e => { if (e.target.id !== "copy") return;
  try { await navigator.clipboard.writeText(CONFIG.email); } catch (err) { location.href = "mailto:" + CONFIG.email; return; }
  const t = $("#toast"); t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 1600); });
let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { paint(); sizeField(); sizeLab(); }, 200); });

/* ---------- start ---------- */
sizeField(); sizeLab(); setMode("pins"); paint();
requestAnimationFrame(proxTick); requestAnimationFrame(drawViz); requestAnimationFrame(labFrame);
let n = 0; const cnt = $("#count");
const go = () => { $("#loader").classList.add("done"); document.body.classList.add("ready"); requestAnimationFrame(flow); };
if (reduce) go(); else { const iv = setInterval(() => { n = Math.min(100, n + Math.ceil(Math.random() * 9)); cnt.textContent = n; if (n >= 100) { clearInterval(iv); setTimeout(go, 250); } }, 35); }
document.fonts && document.fonts.ready.then(paint);
})();
