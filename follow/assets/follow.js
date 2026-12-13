// Pompo — "Follow the ball". Source: github.com/dseguins/dseguins-pompo (folder follow/)
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const isMobile = () => matchMedia("(max-width: 900px)").matches;

/* 1. Hero video: the right file for the screen, played only when visible. */
const video = document.querySelector(".hero-video");
if (video) {
  const mobile = isMobile();
  video.src = mobile ? video.dataset.mobile : video.dataset.desktop;
  if (mobile) video.poster = video.dataset.mobilePoster;
  if (reduced) { video.removeAttribute("autoplay"); video.pause(); }
  else {
    new IntersectionObserver(([entry]) => { if (entry.isIntersecting) video.play().catch(() => {}); else video.pause(); }).observe(video);
  }
}

/* Header: big logo at the top, it shrinks into the bar once the visitor scrolls. */
const header = document.querySelector(".site-header");
const onHeaderScroll = () => header.classList.toggle("is-scrolled", scrollY > 40);
addEventListener("scroll", onHeaderScroll, { passive: true });
onHeaderScroll();

/* 2. Hero parallax: soft depth that follows the mouse (desktop) or the scroll (phones). */
const layers = [...document.querySelectorAll("[data-depth]")];
let mx = 0, my = 0, cx = 0, cy = 0;
if (finePointer && !reduced) {
  addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
}

/* 3. Cards: max 4° tilt. */
document.querySelectorAll(".tilt").forEach((card) => {
  if (!finePointer || reduced) return;
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--rx", `${((0.5 - (e.clientY - r.top) / r.height) * 8).toFixed(2)}deg`);
    card.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(2)}deg`);
    // The photo inside slides the other way: a little depth, like a window.
    card.style.setProperty("--px", `${((0.5 - (e.clientX - r.left) / r.width) * 3).toFixed(2)}%`);
    card.style.setProperty("--py", `${((0.5 - (e.clientY - r.top) / r.height) * 3).toFixed(2)}%`);
  });
  card.addEventListener("pointerleave", () => { ["--rx", "--ry"].forEach((k) => card.style.setProperty(k, "0deg")); ["--px", "--py"].forEach((k) => card.style.setProperty(k, "0%")); });
});
/* Pet cards: the photo stays still; the animal's clip plays only while the mouse is over the card. */
document.querySelectorAll(".pet-card video[data-src]").forEach((clip) => {
  const card = clip.closest(".pet-card");
  if (!finePointer || reduced) return;
  card.addEventListener("pointerenter", () => {
    if (!clip.src) clip.src = clip.dataset.src;
    clip.currentTime = 0;
    clip.play().then(() => card.classList.add("is-playing")).catch(() => {});
  });
  card.addEventListener("pointerleave", () => {
    card.classList.remove("is-playing");
    clip.pause();
  });
});

/* 4. "Built to be chewed on": the benefits light up one by one. */
const checks = [...document.querySelectorAll(".checks li")];
new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    checks.forEach((li, i) => setTimeout(() => li.classList.add("is-on"), reduced ? 0 : 250 * i));
    observer.disconnect();
  });
}, { threshold: 0.6 }).observe(document.querySelector(".checks"));

/* 5. Follow the ball: the green ball from the hero rolls down the page along a paw trail
      and stops beside "Shop dog toys". */
const main = document.querySelector("main");
const runner = document.querySelector(".runner");
const paws = document.querySelector(".paws");
const NS = "http://www.w3.org/2000/svg";
let path = [], total = 0, prints = [];

function pawSymbol() {
  const defs = document.createElementNS(NS, "defs");
  defs.innerHTML = '<symbol id="paw" viewBox="0 0 64 64"><ellipse cx="32" cy="42" rx="14" ry="12"/><ellipse cx="14" cy="25" rx="6" ry="7.5"/><ellipse cx="25" cy="15" rx="6" ry="8"/><ellipse cx="39" cy="15" rx="6" ry="8"/><ellipse cx="50" cy="25" rx="6" ry="7.5"/></symbol>';
  paws.appendChild(defs);
}

function layout() {
  const base = main.getBoundingClientRect();
  const width = main.clientWidth;
  const mobile = isMobile();
  path = [...document.querySelectorAll(".ball-stop")].sort((a, b) => a.dataset.stop - b.dataset.stop).map((stop) => {
    const r = stop.getBoundingClientRect();
    const fraction = mobile ? stop.dataset.mx : stop.dataset.x;
    const x = fraction !== undefined ? width * Number(fraction) : r.left - base.left + r.width / 2;
    const y = r.top - base.top + r.height / 2;
    return { x, y };
  });
  // The last stretch runs down the margin, then rolls in beside the button (never across the text).
  if (path.length > 2) {
    const last = path[path.length - 1], before = path[path.length - 2];
    path.splice(path.length - 1, 0, { x: before.x, y: last.y });
  }
  // Smooth the corners: points along a Catmull-Rom curve through the stops.
  const dense = [];
  for (let i = 0; i < path.length - 1; i += 1) {
    const p0 = path[i - 1] || path[i], p1 = path[i], p2 = path[i + 1], p3 = path[i + 2] || p2;
    for (let t = 0; t < 1; t += 0.02) {
      const t2 = t * t, t3 = t2 * t;
      dense.push({
        x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  dense.push(path[path.length - 1]);
  total = 0;
  path = dense.map((p, i) => { if (i) total += Math.hypot(p.x - dense[i - 1].x, p.y - dense[i - 1].y); return { ...p, d: total }; });

  // Paw prints every ~150px, alternating left/right of the trail.
  paws.innerHTML = ""; pawSymbol(); prints = [];
  const step = mobile ? 150 : 190, size = mobile ? 18 : 24;
  for (let d = 180, side = 1; d < total - 80; d += step, side *= -1) {
    const p = pointAt(d), q = pointAt(d + 4);
    const angle = Math.atan2(q.y - p.y, q.x - p.x);
    const ox = Math.cos(angle + Math.PI / 2) * 16 * side, oy = Math.sin(angle + Math.PI / 2) * 16 * side;
    const use = document.createElementNS(NS, "use");
    use.setAttribute("href", "#paw");
    use.setAttribute("width", size); use.setAttribute("height", size);
    use.setAttribute("transform", `translate(${(p.x + ox - size / 2).toFixed(1)} ${(p.y + oy - size / 2).toFixed(1)}) rotate(${(angle * 180 / Math.PI + 90).toFixed(0)} ${size / 2} ${size / 2})`);
    paws.appendChild(use);
    prints.push({ el: use, d });
  }
}

function pointAt(d) {
  if (!path.length) return { x: 0, y: 0 };
  if (d <= 0) return path[0];
  if (d >= total) return path[path.length - 1];
  let lo = 0, hi = path.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (path[mid].d < d) lo = mid; else hi = mid; }
  const a = path[lo], b = path[hi], t = (d - a.d) / Math.max(0.001, b.d - a.d);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

let travelled = 0, shown = false;
function frame() {
  // Parallax
  cx += (mx - cx) * 0.08; cy += (my - cy) * 0.08;
  const heroScroll = Math.min(scrollY, innerHeight);
  layers.forEach((layer) => {
    const depth = Number(layer.dataset.depth);
    const scrollShift = isMobile() ? heroScroll * 0.04 * Math.sign(depth) : 0;
    layer.style.transform = `translate3d(${(-cx * depth * 2).toFixed(2)}px, ${(-cy * depth * 2 + scrollShift).toFixed(2)}px, 0)${layer.classList.contains("hero-copy") && !isMobile() ? " translateY(-44%)" : ""}`;
  });

  // Ball: follows a point 62% down the screen, never past the last stop.
  if (path.length) {
    const base = main.getBoundingClientRect().top + scrollY;
    const targetY = scrollY + innerHeight * 0.62 - base;
    let d = 0;
    for (let i = 0; i < path.length; i += 1) {
      if (path[i].y <= targetY) { d = path[i].d; continue; }
      const prev = path[i - 1];
      if (prev && path[i].y > prev.y) d = prev.d + (path[i].d - prev.d) * ((targetY - prev.y) / (path[i].y - prev.y));
      break;
    }
    const goal = Math.max(0, Math.min(total, d));
    // Eased, with a speed limit: the long sideways crossings (pets -> trending) roll at a calm pace instead of jumping.
    const maxStep = isMobile() ? 7 : 9;
    const step = (goal - travelled) * 0.08;
    travelled += reduced ? goal - travelled : Math.sign(step) * Math.min(Math.abs(step), maxStep);
    const p = pointAt(travelled), size = runner.offsetWidth;
    const turn = (travelled / (size / 2)) * (180 / Math.PI);
    runner.style.transform = `translate3d(${(p.x - size / 2).toFixed(1)}px, ${(p.y - size / 2).toFixed(1)}px, 0) rotate(${turn.toFixed(1)}deg)`;
    // Hidden at the top (the video has its own ball); it appears once the visitor starts to scroll.
    const visible = scrollY > innerHeight * 0.12;
    if (visible !== shown) { runner.classList.toggle("is-ready", visible); shown = visible; }
    prints.forEach((print) => print.el.classList.toggle("is-on", print.d < travelled - 30));
  }
  requestAnimationFrame(frame);
}

function start() { layout(); requestAnimationFrame(frame); }
let resizeTimer;
addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(layout, 150); });
if (document.readyState === "complete") start(); else addEventListener("load", start);
// Images loading late can move the sections: measure again once everything has settled.
setTimeout(layout, 2500);
