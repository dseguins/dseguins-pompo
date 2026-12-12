// Pompo World: page behaviour. The 3D scene loads after the text is on screen; everything else is plain HTML and CSS.
import { CHAPTERS } from "./data";

type World = import("./clay-world").ClayWorld;

const hero = document.querySelector<HTMLElement>(".pw-hero")!;
const canvas = document.querySelector<HTMLCanvasElement>(".pw-canvas")!;
const copy = document.querySelector<HTMLElement>(".pw-hero-copy")!;
const chapters = [...document.querySelectorAll<HTMLElement>(".pw-chapters li")];
const bar = document.querySelector<HTMLElement>(".pw-progress")!;
const hint = document.querySelector<HTMLElement>(".pw-hint")!;
const sky = document.querySelector<HTMLElement>(".pw-sky")!;
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch = window.matchMedia("(pointer: coarse)").matches;
let world: World | null = null;

const clamp = (value: number) => Math.max(-1, Math.min(1, value));

function onScroll() {
  const rect = hero.getBoundingClientRect();
  const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - window.innerHeight)));
  world?.setInput({ scroll: progress });
  if (reduced) world?.renderOnce();
  bar.style.transform = `scaleX(${progress})`;
  const show = progress > 0.12;
  copy.classList.toggle("is-away", show);
  const active = Math.min(CHAPTERS.length - 1, Math.floor(progress * CHAPTERS.length * 0.999));
  chapters.forEach((item, index) => item.classList.toggle("is-on", show && index === active));
}

function tilt(event: DeviceOrientationEvent) {
  if (event.gamma === null || event.beta === null) return;
  world?.setInput({ pointerX: clamp(event.gamma / 30), pointerY: clamp((event.beta - 45) / 40) });
}

import("./clay-world").then(({ ClayWorld }) => {
  try {
    world = new ClayWorld(canvas, { reducedMotion: reduced });
    if (reduced) world.renderOnce(); else world.start();
    canvas.classList.add("is-ready");
    onScroll();
    // Pause the 3D when the hero is off screen, to save battery.
    new IntersectionObserver(([entry]) => {
      if (!world || reduced) return;
      if (entry?.isIntersecting) world.start(); else world.stop();
    }).observe(hero);
  } catch { sky.classList.add("is-fallback"); }
}).catch(() => sky.classList.add("is-fallback"));

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", () => world?.resize());
window.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch") return;
  world?.setInput({ pointerX: (event.clientX / window.innerWidth) * 2 - 1, pointerY: -((event.clientY / window.innerHeight) * 2 - 1) });
}, { passive: true });

// Phones: tilt moves the world. iPhone asks permission once, after a tap.
const orientation = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined;
if (touch && orientation?.requestPermission) {
  hint.innerHTML = '<button type="button">Tap to tilt the world</button>';
  hint.querySelector("button")!.addEventListener("click", async () => {
    try { if ((await orientation.requestPermission!()) === "granted") window.addEventListener("deviceorientation", tilt); } catch { /* scrolling still moves the scene */ }
    hint.innerHTML = "<span>Scroll · tilt</span>";
  });
} else {
  window.addEventListener("deviceorientation", tilt);
  hint.innerHTML = `<span>${touch ? "Scroll · tilt" : "Move your mouse · scroll"}</span>`;
}

// Product cards lean towards the pointer, with a soft light where it points.
document.querySelectorAll<HTMLElement>(".pw-card").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const box = card.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5, y = (event.clientY - box.top) / box.height - 0.5;
    card.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
    card.style.setProperty("--ry", `${(x * 12).toFixed(2)}deg`);
    card.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(0)}%`);
    card.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(0)}%`);
  });
  card.addEventListener("pointerleave", () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
});

onScroll();
