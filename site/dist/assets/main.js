var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// src/clay-world.ts
var clay_world_exports = {};
__export(clay_world_exports, {
  ClayWorld: () => ClayWorld
});
import * as THREE from "three";
function clayBump(size = 256) {
  const canvas2 = document.createElement("canvas");
  canvas2.width = canvas2.height = size;
  const ctx = canvas2.getContext("2d");
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);
  let seed = 7;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i += 1) {
    const x = rand() * size, y = rand() * size, r = 1 + rand() * 6;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const tone = rand() > 0.5 ? 170 : 90;
    g.addColorStop(0, `rgba(${tone},${tone},${tone},0.35)`);
    g.addColorStop(1, "rgba(128,128,128,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineWidth = 1;
  for (let i = 0; i < 40; i += 1) {
    const x = rand() * size, y = rand() * size;
    ctx.strokeStyle = "rgba(150,150,150,0.25)";
    for (let k = 0; k < 5; k += 1) {
      ctx.beginPath();
      ctx.arc(x, y, 4 + k * 2.2, rand() * 3, rand() * 3 + 2);
      ctx.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas2);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}
var COLORS, ClayWorld;
var init_clay_world = __esm({
  "src/clay-world.ts"() {
    COLORS = {
      sky: 16642530,
      island: 10478532,
      islandDark: 8179626,
      dirt: 15976859,
      dog: 15906413,
      dogDark: 14256709,
      cream: 16773596,
      ink: 2826800,
      ball: 16742973,
      bone: 16774890,
      ring: 9419007,
      fish: 16763210,
      pink: 16752560,
      tree: 7128989,
      trunk: 13209438
    };
    ClayWorld = class {
      constructor(canvas2, options = {}) {
        __publicField(this, "renderer");
        __publicField(this, "scene", new THREE.Scene());
        __publicField(this, "camera", new THREE.PerspectiveCamera(32, 1, 0.1, 100));
        __publicField(this, "bump", clayBump());
        __publicField(this, "materials", /* @__PURE__ */ new Map());
        __publicField(this, "dog", new THREE.Group());
        __publicField(this, "tail", new THREE.Group());
        __publicField(this, "earL", new THREE.Mesh());
        __publicField(this, "earR", new THREE.Mesh());
        __publicField(this, "toys", []);
        __publicField(this, "ball", new THREE.Group());
        __publicField(this, "clouds", []);
        __publicField(this, "input", { pointerX: 0, pointerY: 0, scroll: 0 });
        __publicField(this, "smooth", { pointerX: 0, pointerY: 0, scroll: 0 });
        __publicField(this, "frame", 0);
        __publicField(this, "clock", new THREE.Clock());
        __publicField(this, "running", false);
        __publicField(this, "reduced");
        __publicField(this, "aim", new THREE.Vector3(0, 0.4, 0));
        __publicField(this, "canvas");
        this.canvas = canvas2;
        this.reduced = Boolean(options.reducedMotion);
        this.renderer = new THREE.WebGLRenderer({ canvas: canvas2, antialias: true, alpha: true, powerPreference: "low-power" });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.05;
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.build();
        this.resize();
      }
      mat(color, rough = 0.85) {
        const key = color * 10 + Math.round(rough * 9);
        let material = this.materials.get(key);
        if (!material) {
          material = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, bumpMap: this.bump, bumpScale: 0.6 });
          this.materials.set(key, material);
        }
        return material;
      }
      blob(geometry, color, rough) {
        const mesh = new THREE.Mesh(geometry, this.mat(color, rough));
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        return mesh;
      }
      build() {
        const { scene } = this;
        scene.fog = new THREE.Fog(COLORS.sky, 14, 30);
        scene.add(new THREE.HemisphereLight(16774374, 12118226, 1.25));
        const key = new THREE.DirectionalLight(16773341, 2.1);
        key.position.set(4, 7, 5);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.camera.left = -6;
        key.shadow.camera.right = 6;
        key.shadow.camera.top = 6;
        key.shadow.camera.bottom = -6;
        key.shadow.radius = 6;
        key.shadow.bias = -8e-4;
        scene.add(key);
        const rim = new THREE.DirectionalLight(12572927, 0.8);
        rim.position.set(-5, 3, -4);
        scene.add(rim);
        const island = new THREE.Group();
        const grass = this.blob(new THREE.SphereGeometry(3.1, 64, 32), COLORS.island);
        grass.scale.set(1, 0.28, 1);
        const soil = this.blob(new THREE.ConeGeometry(2.9, 2.4, 48, 1), COLORS.dirt);
        soil.rotation.x = Math.PI;
        soil.position.y = -1.25;
        island.add(grass, soil);
        const tree = (x, z, s) => {
          const t = new THREE.Group();
          const trunk = this.blob(new THREE.CylinderGeometry(0.09, 0.12, 0.5, 12), COLORS.trunk);
          trunk.position.y = 0.25;
          const top = this.blob(new THREE.SphereGeometry(0.42, 24, 16), COLORS.tree);
          top.position.y = 0.75;
          top.scale.set(1, 1.15, 1);
          t.add(trunk, top);
          t.position.set(x, 0.62, z);
          t.scale.setScalar(s);
          island.add(t);
        };
        tree(-2.1, -0.9, 1.1);
        tree(-1.6, -1.6, 0.8);
        tree(2.2, -1.2, 0.9);
        for (const [x, z, c] of [[1.4, 1.5, COLORS.pink], [-1.2, 1.7, COLORS.cream], [2.3, 0.6, COLORS.fish]]) {
          const pebble = this.blob(new THREE.SphereGeometry(0.16, 16, 12), c);
          pebble.position.set(x, 0.78, z);
          pebble.scale.y = 0.6;
          island.add(pebble);
        }
        island.position.y = -1.1;
        scene.add(island);
        const dog = this.dog;
        const body = this.blob(new THREE.SphereGeometry(0.62, 40, 28), COLORS.dog);
        body.scale.set(1.35, 0.95, 0.95);
        const chest = this.blob(new THREE.SphereGeometry(0.42, 32, 20), COLORS.cream);
        chest.position.set(0.55, -0.08, 0);
        chest.scale.set(0.8, 1, 1.05);
        const head = this.blob(new THREE.SphereGeometry(0.52, 40, 28), COLORS.dog);
        head.position.set(0.95, 0.55, 0);
        const snout = this.blob(new THREE.SphereGeometry(0.26, 28, 20), COLORS.cream);
        snout.position.set(1.36, 0.43, 0);
        snout.scale.set(1.1, 0.85, 1.05);
        const nose = this.blob(new THREE.SphereGeometry(0.085, 16, 12), COLORS.ink, 0.35);
        nose.position.set(1.6, 0.5, 0);
        const tongue = this.blob(new THREE.SphereGeometry(0.08, 16, 12), COLORS.pink, 0.5);
        tongue.position.set(1.5, 0.27, 0);
        tongue.scale.set(0.8, 1.3, 1.1);
        const eye = (z) => {
          const e = this.blob(new THREE.SphereGeometry(0.075, 16, 12), COLORS.ink, 0.25);
          e.position.set(1.33, 0.72, z);
          const shine = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), new THREE.MeshBasicMaterial({ color: 16777215 }));
          shine.position.set(0.04, 0.03, 0.02);
          e.add(shine);
          return e;
        };
        const ear = (z) => {
          const e = this.blob(new THREE.SphereGeometry(0.26, 24, 16), COLORS.dogDark);
          e.scale.set(0.6, 1.1, 0.32);
          e.position.set(0.78, 0.6, z);
          e.rotation.x = z > 0 ? -0.35 : 0.35;
          return e;
        };
        this.earL = ear(0.5);
        this.earR = ear(-0.5);
        const leg = (x, z) => {
          const l = this.blob(new THREE.CapsuleGeometry(0.14, 0.32, 6, 16), COLORS.dog);
          l.position.set(x, -0.55, z);
          return l;
        };
        const paws = [leg(0.45, 0.28), leg(0.45, -0.28), leg(-0.5, 0.28), leg(-0.5, -0.28)];
        const tailMesh = this.blob(new THREE.CapsuleGeometry(0.09, 0.45, 6, 12), COLORS.dogDark);
        tailMesh.position.y = 0.28;
        this.tail.add(tailMesh);
        this.tail.position.set(-0.8, 0.15, 0);
        this.tail.rotation.z = 0.7;
        const spot = this.blob(new THREE.SphereGeometry(0.22, 20, 14), COLORS.dogDark);
        spot.position.set(-0.25, 0.42, 0.33);
        spot.scale.set(1.3, 0.6, 0.5);
        dog.add(body, chest, head, snout, nose, tongue, eye(0.2), eye(-0.2), this.earL, this.earR, ...paws, this.tail, spot);
        dog.position.set(-0.4, 0.2, 0.4);
        dog.rotation.y = -0.45;
        dog.scale.setScalar(0.95);
        scene.add(dog);
        const ballMesh = this.blob(new THREE.SphereGeometry(0.32, 40, 28), COLORS.ball, 0.55);
        const stripe = this.blob(new THREE.TorusGeometry(0.32, 0.045, 12, 48), COLORS.cream, 0.5);
        stripe.rotation.y = Math.PI / 2;
        this.ball.add(ballMesh, stripe);
        scene.add(this.ball);
        const bone = new THREE.Group();
        const shaft = this.blob(new THREE.CapsuleGeometry(0.1, 0.55, 6, 16), COLORS.bone);
        shaft.rotation.z = Math.PI / 2;
        for (const x of [-0.36, 0.36]) for (const y of [-0.1, 0.1]) {
          const k = this.blob(new THREE.SphereGeometry(0.13, 16, 12), COLORS.bone);
          k.position.set(x, y, 0);
          bone.add(k);
        }
        bone.add(shaft);
        const ring = this.blob(new THREE.TorusGeometry(0.28, 0.11, 20, 48), COLORS.ring, 0.6);
        const fish = new THREE.Group();
        const fishBody = this.blob(new THREE.SphereGeometry(0.25, 24, 16), COLORS.fish);
        fishBody.scale.set(1.5, 0.9, 0.6);
        const fin = this.blob(new THREE.ConeGeometry(0.2, 0.28, 16), COLORS.ball);
        fin.rotation.z = -Math.PI / 2;
        fin.position.x = -0.42;
        fin.scale.z = 0.35;
        const fishEye = this.blob(new THREE.SphereGeometry(0.045, 10, 8), COLORS.ink, 0.3);
        fishEye.position.set(0.22, 0.06, 0.12);
        fish.add(fishBody, fin, fishEye);
        const yarn = this.blob(new THREE.SphereGeometry(0.24, 28, 20), COLORS.pink, 0.95);
        const yarnLine = this.blob(new THREE.TorusGeometry(0.24, 0.025, 8, 40), 16744343, 0.9);
        yarnLine.rotation.x = 1.1;
        yarn.add(yarnLine);
        const orbit = [
          { mesh: bone, radius: 3.6, speed: 0.22, phase: 0.3, height: 1.6 },
          { mesh: ring, radius: 3.9, speed: 0.18, phase: 2.2, height: 2.3 },
          { mesh: fish, radius: 3.4, speed: 0.26, phase: 4.1, height: 1.2 },
          { mesh: yarn, radius: 4.1, speed: 0.2, phase: 5.3, height: 2 }
        ];
        for (const item of orbit) {
          scene.add(item.mesh);
          this.toys.push(item);
        }
        for (const [x, y, z, s] of [[-5.5, 2.6, -7, 1.2], [5.5, 3, -8, 1.5], [1.2, 3.6, -10, 1.1]]) {
          const cloud = new THREE.Group();
          for (const [cx, cy, r] of [[0, 0, 0.6], [0.6, 0.1, 0.5], [-0.6, 0.05, 0.45], [0.2, 0.35, 0.45]]) {
            const puff = this.blob(new THREE.SphereGeometry(r, 24, 16), 16777215, 0.95);
            puff.position.set(cx, cy, 0);
            puff.castShadow = false;
            cloud.add(puff);
          }
          cloud.position.set(x, y, z);
          cloud.scale.setScalar(s);
          this.clouds.push(cloud);
          scene.add(cloud);
        }
      }
      setInput(input) {
        Object.assign(this.input, input);
      }
      resize() {
        const { clientWidth: w, clientHeight: h } = this.canvas;
        if (!w || !h) return;
        this.renderer.setSize(w, h, false);
        this.camera.aspect = w / h;
        const aspect = w / h;
        this.camera.fov = aspect < 0.8 ? 50 : 32;
        this.aim.set(aspect > 1.2 ? -2.6 : 0, aspect < 0.8 ? -1.7 : 0.4, 0);
        this.camera.updateProjectionMatrix();
      }
      update(t) {
        const s = this.smooth, i = this.input;
        const k = this.reduced ? 1 : 0.06;
        s.pointerX += (i.pointerX - s.pointerX) * k;
        s.pointerY += (i.pointerY - s.pointerY) * k;
        s.scroll += (i.scroll - s.scroll) * (this.reduced ? 1 : 0.1);
        const motion = this.reduced ? 0 : 1;
        const orbit = s.scroll * 1.1 + s.pointerX * 0.35;
        const distance = 11.5 - s.scroll * 2.2;
        const right = new THREE.Vector3(Math.cos(orbit), 0, -Math.sin(orbit));
        const target = right.multiplyScalar(this.aim.x * (1 - s.scroll * 0.7)).add(new THREE.Vector3(0, this.aim.y + s.scroll * 0.3, 0));
        this.camera.position.set(Math.sin(orbit) * distance + target.x, 2.6 + s.pointerY * 0.9 + s.scroll * 1.2 + target.y - 0.4, Math.cos(orbit) * distance + target.z);
        this.camera.lookAt(target);
        const hop = Math.abs(Math.sin(t * 3.2)) * (0.12 + s.scroll * 0.5) * motion;
        this.dog.position.y = 0.2 + hop;
        this.dog.rotation.y = -0.45 + s.pointerX * 0.5;
        this.dog.rotation.z = Math.sin(t * 3.2) * 0.04 * motion;
        this.tail.rotation.x = Math.sin(t * 12) * 0.55 * motion;
        this.earL.rotation.z = -0.25 + Math.sin(t * 6.4) * 0.16 * motion;
        this.earR.rotation.z = -0.25 + Math.sin(t * 6.4 + 0.5) * 0.16 * motion;
        const bounce = Math.abs(Math.sin(t * 2.4 + 0.6)) * 1.1 * motion;
        this.ball.position.set(1.5 + Math.sin(t * 0.8) * 0.3 * motion, -0.05 + bounce, 1.2);
        this.ball.rotation.z = -t * 2 * motion;
        this.ball.scale.set(1 + (bounce < 0.08 ? 0.12 : 0), 1 - (bounce < 0.08 ? 0.12 : 0), 1);
        for (const toy of this.toys) {
          const a = toy.phase + t * toy.speed * motion + s.scroll * 0.8;
          toy.mesh.position.set(Math.cos(a) * toy.radius, toy.height + Math.sin(t * 1.3 + toy.phase) * 0.25 * motion, Math.sin(a) * toy.radius * 0.6);
          toy.mesh.rotation.set(t * 0.6 * motion + toy.phase, t * 0.8 * motion, 0);
        }
        this.clouds.forEach((cloud, index) => {
          cloud.position.x += Math.sin(t * 0.1 + index) * 2e-3 * motion;
        });
      }
      renderOnce(t = 1.2) {
        this.update(t);
        this.renderer.render(this.scene, this.camera);
      }
      start() {
        if (this.running) return;
        this.running = true;
        const loop = () => {
          if (!this.running) return;
          this.update(this.clock.getElapsedTime());
          this.renderer.render(this.scene, this.camera);
          this.frame = requestAnimationFrame(loop);
        };
        loop();
      }
      stop() {
        this.running = false;
        cancelAnimationFrame(this.frame);
      }
      dispose() {
        this.stop();
        this.scene.traverse((object) => {
          if (object instanceof THREE.Mesh) object.geometry.dispose();
        });
        this.materials.forEach((material) => material.dispose());
        this.bump.dispose();
        this.renderer.dispose();
      }
    };
  }
});

// src/data.ts
var CHAPTERS = [
  { title: "Built to be chewed.", text: "Solid rubber balls and bite-resistant toys for dogs who play hard." },
  { title: "Brain games at treat time.", text: "Puzzle balls and slow feeders that turn snacks into a challenge." },
  { title: "A cosy corner for everyone.", text: "Tunnels, hideouts and perches for cats, birds and small paws." }
];

// src/main.ts
var hero = document.querySelector(".pw-hero");
var canvas = document.querySelector(".pw-canvas");
var copy = document.querySelector(".pw-hero-copy");
var chapters = [...document.querySelectorAll(".pw-chapters li")];
var bar = document.querySelector(".pw-progress");
var hint = document.querySelector(".pw-hint");
var sky = document.querySelector(".pw-sky");
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var touch = window.matchMedia("(pointer: coarse)").matches;
var world = null;
var clamp = (value) => Math.max(-1, Math.min(1, value));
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
function tilt(event) {
  if (event.gamma === null || event.beta === null) return;
  world?.setInput({ pointerX: clamp(event.gamma / 30), pointerY: clamp((event.beta - 45) / 40) });
}
Promise.resolve().then(() => (init_clay_world(), clay_world_exports)).then(({ ClayWorld: ClayWorld2 }) => {
  try {
    world = new ClayWorld2(canvas, { reducedMotion: reduced });
    if (reduced) world.renderOnce();
    else world.start();
    canvas.classList.add("is-ready");
    onScroll();
    new IntersectionObserver(([entry]) => {
      if (!world || reduced) return;
      if (entry?.isIntersecting) world.start();
      else world.stop();
    }).observe(hero);
  } catch {
    sky.classList.add("is-fallback");
  }
}).catch(() => sky.classList.add("is-fallback"));
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", () => world?.resize());
window.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch") return;
  world?.setInput({ pointerX: event.clientX / window.innerWidth * 2 - 1, pointerY: -(event.clientY / window.innerHeight * 2 - 1) });
}, { passive: true });
var orientation = window.DeviceOrientationEvent;
if (touch && orientation?.requestPermission) {
  hint.innerHTML = '<button type="button">Tap to tilt the world</button>';
  hint.querySelector("button").addEventListener("click", async () => {
    try {
      if (await orientation.requestPermission() === "granted") window.addEventListener("deviceorientation", tilt);
    } catch {
    }
    hint.innerHTML = "<span>Scroll \xB7 tilt</span>";
  });
} else {
  window.addEventListener("deviceorientation", tilt);
  hint.innerHTML = `<span>${touch ? "Scroll \xB7 tilt" : "Move your mouse \xB7 scroll"}</span>`;
}
document.querySelectorAll(".pw-card").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const box = card.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5, y = (event.clientY - box.top) / box.height - 0.5;
    card.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
    card.style.setProperty("--ry", `${(x * 12).toFixed(2)}deg`);
    card.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(0)}%`);
    card.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(0)}%`);
  });
  card.addEventListener("pointerleave", () => {
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  });
});
onScroll();
