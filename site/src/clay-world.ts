// Pompo World: a small clay ("plasticine") 3D scene drawn with Three.js.
// Everything is built from simple shapes and a procedural clay texture, so there are no heavy image or video files.
import * as THREE from "three";

export type ClayInput = { pointerX: number; pointerY: number; scroll: number };

const COLORS = {
  sky: 0xfdf1e2,
  island: 0x9fe3c4,
  islandDark: 0x7ccfaa,
  dirt: 0xf3c99b,
  dog: 0xf2b66d,
  dogDark: 0xd98a45,
  cream: 0xfff1dc,
  ink: 0x2b2230,
  ball: 0xff7a3d,
  bone: 0xfff6ea,
  ring: 0x8fb8ff,
  fish: 0xffc94a,
  pink: 0xff9fb0,
  tree: 0x6cc79d,
  trunk: 0xc98f5e,
};

/** A soft noisy bump texture that reads as hand-pressed clay (fingerprints and tiny dents). */
function clayBump(size = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 900; i += 1) {
    const x = rand() * size, y = rand() * size, r = 1 + rand() * 6;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const tone = rand() > 0.5 ? 170 : 90;
    g.addColorStop(0, `rgba(${tone},${tone},${tone},0.35)`);
    g.addColorStop(1, "rgba(128,128,128,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // a few faint "fingerprint" arcs
  ctx.lineWidth = 1;
  for (let i = 0; i < 40; i += 1) {
    const x = rand() * size, y = rand() * size;
    ctx.strokeStyle = "rgba(150,150,150,0.25)";
    for (let k = 0; k < 5; k += 1) { ctx.beginPath(); ctx.arc(x, y, 4 + k * 2.2, rand() * 3, rand() * 3 + 2); ctx.stroke(); }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

export class ClayWorld {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  private bump = clayBump();
  private materials = new Map<number, THREE.MeshStandardMaterial>();
  private dog = new THREE.Group();
  private tail = new THREE.Group();
  private earL = new THREE.Mesh();
  private earR = new THREE.Mesh();
  private toys: { mesh: THREE.Object3D; radius: number; speed: number; phase: number; height: number }[] = [];
  private ball = new THREE.Group();
  private clouds: THREE.Group[] = [];
  private input: ClayInput = { pointerX: 0, pointerY: 0, scroll: 0 };
  private smooth: ClayInput = { pointerX: 0, pointerY: 0, scroll: 0 };
  private frame = 0;
  private clock = new THREE.Clock();
  private running = false;
  private reduced: boolean;
  private aim = new THREE.Vector3(0, 0.4, 0);

  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement, options: { reducedMotion?: boolean } = {}) {
    this.canvas = canvas;
    this.reduced = Boolean(options.reducedMotion);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.build();
    this.resize();
  }

  private mat(color: number, rough = 0.85) {
    const key = color * 10 + Math.round(rough * 9);
    let material = this.materials.get(key);
    if (!material) {
      material = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, bumpMap: this.bump, bumpScale: 0.6 });
      this.materials.set(key, material);
    }
    return material;
  }

  private blob(geometry: THREE.BufferGeometry, color: number, rough?: number) {
    const mesh = new THREE.Mesh(geometry, this.mat(color, rough));
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }

  private build() {
    const { scene } = this;
    scene.fog = new THREE.Fog(COLORS.sky, 14, 30);

    // Light: warm key light with soft shadows, a cool fill and a sky/ground bounce.
    scene.add(new THREE.HemisphereLight(0xfff4e6, 0xb8e8d2, 1.25));
    const key = new THREE.DirectionalLight(0xfff0dd, 2.1);
    key.position.set(4, 7, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -6; key.shadow.camera.right = 6; key.shadow.camera.top = 6; key.shadow.camera.bottom = -6;
    key.shadow.radius = 6; key.shadow.bias = -0.0008;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xbfd8ff, 0.8);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    // Floating island: a squashed sphere of grass on a cone of soil.
    const island = new THREE.Group();
    const grass = this.blob(new THREE.SphereGeometry(3.1, 64, 32), COLORS.island);
    grass.scale.set(1, 0.28, 1);
    const soil = this.blob(new THREE.ConeGeometry(2.9, 2.4, 48, 1), COLORS.dirt);
    soil.rotation.x = Math.PI; soil.position.y = -1.25;
    island.add(grass, soil);
    // little clay trees and pebbles
    const tree = (x: number, z: number, s: number) => {
      const t = new THREE.Group();
      const trunk = this.blob(new THREE.CylinderGeometry(0.09, 0.12, 0.5, 12), COLORS.trunk); trunk.position.y = 0.25;
      const top = this.blob(new THREE.SphereGeometry(0.42, 24, 16), COLORS.tree); top.position.y = 0.75; top.scale.set(1, 1.15, 1);
      t.add(trunk, top); t.position.set(x, 0.62, z); t.scale.setScalar(s);
      island.add(t);
    };
    tree(-2.1, -0.9, 1.1); tree(-1.6, -1.6, 0.8); tree(2.2, -1.2, 0.9);
    for (const [x, z, c] of [[1.4, 1.5, COLORS.pink], [-1.2, 1.7, COLORS.cream], [2.3, 0.6, COLORS.fish]] as const) {
      const pebble = this.blob(new THREE.SphereGeometry(0.16, 16, 12), c); pebble.position.set(x, 0.78, z); pebble.scale.y = 0.6; island.add(pebble);
    }
    island.position.y = -1.1;
    scene.add(island);

    // The puppy, built from clay blobs.
    const dog = this.dog;
    const body = this.blob(new THREE.SphereGeometry(0.62, 40, 28), COLORS.dog); body.scale.set(1.35, 0.95, 0.95);
    const chest = this.blob(new THREE.SphereGeometry(0.42, 32, 20), COLORS.cream); chest.position.set(0.55, -0.08, 0); chest.scale.set(0.8, 1, 1.05);
    const head = this.blob(new THREE.SphereGeometry(0.52, 40, 28), COLORS.dog); head.position.set(0.95, 0.55, 0);
    const snout = this.blob(new THREE.SphereGeometry(0.26, 28, 20), COLORS.cream); snout.position.set(1.36, 0.43, 0); snout.scale.set(1.1, 0.85, 1.05);
    const nose = this.blob(new THREE.SphereGeometry(0.085, 16, 12), COLORS.ink, 0.35); nose.position.set(1.6, 0.5, 0);
    const tongue = this.blob(new THREE.SphereGeometry(0.08, 16, 12), COLORS.pink, 0.5); tongue.position.set(1.5, 0.27, 0); tongue.scale.set(0.8, 1.3, 1.1);
    const eye = (z: number) => {
      const e = this.blob(new THREE.SphereGeometry(0.075, 16, 12), COLORS.ink, 0.25); e.position.set(1.33, 0.72, z);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); shine.position.set(0.04, 0.03, 0.02);
      e.add(shine); return e;
    };
    const ear = (z: number) => {
      const e = this.blob(new THREE.SphereGeometry(0.26, 24, 16), COLORS.dogDark); e.scale.set(0.6, 1.1, 0.32);
      e.position.set(0.78, 0.6, z); e.rotation.x = z > 0 ? -0.35 : 0.35; return e;
    };
    this.earL = ear(0.5); this.earR = ear(-0.5);
    const leg = (x: number, z: number) => { const l = this.blob(new THREE.CapsuleGeometry(0.14, 0.32, 6, 16), COLORS.dog); l.position.set(x, -0.55, z); return l; };
    const paws = [leg(0.45, 0.28), leg(0.45, -0.28), leg(-0.5, 0.28), leg(-0.5, -0.28)];
    const tailMesh = this.blob(new THREE.CapsuleGeometry(0.09, 0.45, 6, 12), COLORS.dogDark); tailMesh.position.y = 0.28;
    this.tail.add(tailMesh); this.tail.position.set(-0.8, 0.15, 0); this.tail.rotation.z = 0.7;
    const spot = this.blob(new THREE.SphereGeometry(0.22, 20, 14), COLORS.dogDark); spot.position.set(-0.25, 0.42, 0.33); spot.scale.set(1.3, 0.6, 0.5);
    dog.add(body, chest, head, snout, nose, tongue, eye(0.2), eye(-0.2), this.earL, this.earR, ...paws, this.tail, spot);
    dog.position.set(-0.4, 0.2, 0.4);
    dog.rotation.y = -0.45;
    dog.scale.setScalar(0.95);
    scene.add(dog);

    // The ball the puppy chases.
    const ballMesh = this.blob(new THREE.SphereGeometry(0.32, 40, 28), COLORS.ball, 0.55);
    const stripe = this.blob(new THREE.TorusGeometry(0.32, 0.045, 12, 48), COLORS.cream, 0.5); stripe.rotation.y = Math.PI / 2;
    this.ball.add(ballMesh, stripe);
    scene.add(this.ball);

    // Toys orbiting the island.
    const bone = new THREE.Group();
    const shaft = this.blob(new THREE.CapsuleGeometry(0.1, 0.55, 6, 16), COLORS.bone); shaft.rotation.z = Math.PI / 2;
    for (const x of [-0.36, 0.36]) for (const y of [-0.1, 0.1]) { const k = this.blob(new THREE.SphereGeometry(0.13, 16, 12), COLORS.bone); k.position.set(x, y, 0); bone.add(k); }
    bone.add(shaft);
    const ring = this.blob(new THREE.TorusGeometry(0.28, 0.11, 20, 48), COLORS.ring, 0.6);
    const fish = new THREE.Group();
    const fishBody = this.blob(new THREE.SphereGeometry(0.25, 24, 16), COLORS.fish); fishBody.scale.set(1.5, 0.9, 0.6);
    const fin = this.blob(new THREE.ConeGeometry(0.2, 0.28, 16), COLORS.ball); fin.rotation.z = -Math.PI / 2; fin.position.x = -0.42; fin.scale.z = 0.35;
    const fishEye = this.blob(new THREE.SphereGeometry(0.045, 10, 8), COLORS.ink, 0.3); fishEye.position.set(0.22, 0.06, 0.12);
    fish.add(fishBody, fin, fishEye);
    const yarn = this.blob(new THREE.SphereGeometry(0.24, 28, 20), COLORS.pink, 0.95);
    const yarnLine = this.blob(new THREE.TorusGeometry(0.24, 0.025, 8, 40), 0xff7f97, 0.9); yarnLine.rotation.x = 1.1; yarn.add(yarnLine);
    const orbit = [
      { mesh: bone, radius: 3.6, speed: 0.22, phase: 0.3, height: 1.6 },
      { mesh: ring, radius: 3.9, speed: 0.18, phase: 2.2, height: 2.3 },
      { mesh: fish, radius: 3.4, speed: 0.26, phase: 4.1, height: 1.2 },
      { mesh: yarn, radius: 4.1, speed: 0.2, phase: 5.3, height: 2.0 },
    ];
    for (const item of orbit) { scene.add(item.mesh); this.toys.push(item); }

    // Puffy clouds.
    for (const [x, y, z, s] of [[-5.5, 2.6, -7, 1.2], [5.5, 3.0, -8, 1.5], [1.2, 3.6, -10, 1.1]] as const) {
      const cloud = new THREE.Group();
      for (const [cx, cy, r] of [[0, 0, 0.6], [0.6, 0.1, 0.5], [-0.6, 0.05, 0.45], [0.2, 0.35, 0.45]] as const) {
        const puff = this.blob(new THREE.SphereGeometry(r, 24, 16), 0xffffff, 0.95); puff.position.set(cx, cy, 0); puff.castShadow = false; cloud.add(puff);
      }
      cloud.position.set(x, y, z); cloud.scale.setScalar(s);
      this.clouds.push(cloud); scene.add(cloud);
    }
  }

  setInput(input: Partial<ClayInput>) { Object.assign(this.input, input); }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Narrow screens: pull back so the whole island fits.
    const aspect = w / h;
    this.camera.fov = aspect < 0.8 ? 50 : 32;
    // Wide screens: the island sits right of the headline. Tall phones: it sits in the upper half, above the text.
    this.aim.set(aspect > 1.2 ? -2.6 : 0, aspect < 0.8 ? -1.7 : 0.4, 0);
    this.camera.updateProjectionMatrix();
  }

  private update(t: number) {
    const s = this.smooth, i = this.input;
    const k = this.reduced ? 1 : 0.06;
    s.pointerX += (i.pointerX - s.pointerX) * k;
    s.pointerY += (i.pointerY - s.pointerY) * k;
    s.scroll += (i.scroll - s.scroll) * (this.reduced ? 1 : 0.1);
    const motion = this.reduced ? 0 : 1;

    // Camera: parallax from the pointer, and a slow dolly/orbit with the scroll.
    const orbit = s.scroll * 1.1 + s.pointerX * 0.35;
    const distance = 11.5 - s.scroll * 2.2;
    const right = new THREE.Vector3(Math.cos(orbit), 0, -Math.sin(orbit));
    const target = right.multiplyScalar(this.aim.x * (1 - s.scroll * 0.7)).add(new THREE.Vector3(0, this.aim.y + s.scroll * 0.3, 0));
    this.camera.position.set(Math.sin(orbit) * distance + target.x, 2.6 + s.pointerY * 0.9 + s.scroll * 1.2 + target.y - 0.4, Math.cos(orbit) * distance + target.z);
    this.camera.lookAt(target);

    // Puppy: idle bounce, tail wag, ears flop; it jumps higher as you scroll and turns towards the pointer.
    const hop = Math.abs(Math.sin(t * 3.2)) * (0.12 + s.scroll * 0.5) * motion;
    this.dog.position.y = 0.2 + hop;
    this.dog.rotation.y = -0.45 + s.pointerX * 0.5;
    this.dog.rotation.z = Math.sin(t * 3.2) * 0.04 * motion;
    this.tail.rotation.x = Math.sin(t * 12) * 0.55 * motion;
    this.earL.rotation.z = -0.25 + Math.sin(t * 6.4) * 0.16 * motion;
    this.earR.rotation.z = -0.25 + Math.sin(t * 6.4 + 0.5) * 0.16 * motion;

    // Ball bounces ahead of the puppy.
    const bounce = Math.abs(Math.sin(t * 2.4 + 0.6)) * 1.1 * motion;
    this.ball.position.set(1.5 + Math.sin(t * 0.8) * 0.3 * motion, -0.05 + bounce, 1.2);
    this.ball.rotation.z = -t * 2 * motion;
    this.ball.scale.set(1 + (bounce < 0.08 ? 0.12 : 0), 1 - (bounce < 0.08 ? 0.12 : 0), 1);

    // Toys orbit; clouds drift.
    for (const toy of this.toys) {
      const a = toy.phase + t * toy.speed * motion + s.scroll * 0.8;
      toy.mesh.position.set(Math.cos(a) * toy.radius, toy.height + Math.sin(t * 1.3 + toy.phase) * 0.25 * motion, Math.sin(a) * toy.radius * 0.6);
      toy.mesh.rotation.set(t * 0.6 * motion + toy.phase, t * 0.8 * motion, 0);
    }
    this.clouds.forEach((cloud, index) => { cloud.position.x += Math.sin(t * 0.1 + index) * 0.002 * motion; });
  }

  renderOnce(t = 1.2) { this.update(t); this.renderer.render(this.scene, this.camera); }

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

  stop() { this.running = false; cancelAnimationFrame(this.frame); }

  dispose() {
    this.stop();
    this.scene.traverse((object) => { if (object instanceof THREE.Mesh) object.geometry.dispose(); });
    this.materials.forEach((material) => material.dispose());
    this.bump.dispose();
    this.renderer.dispose();
  }
}
