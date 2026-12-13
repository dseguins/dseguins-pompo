// Pompo — pet category page (test). The hero uses the SAME photo and clip as the home card.
// Products come live from the store catalogue (js/wix/catalog.js, copied from pompo.shop).
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

const IMG = (id) => `https://static.wixstatic.com/media/${id}/v1/fill/w_720,h_800,al_c,q_85,enc_auto/${id}`;
const VID = (id) => `https://video.wixstatic.com/video/${id}/480p/mp4/file.mp4`;
const PETS = {
  dogs: { name: "Dogs", noun: "dogs", tagline: "Tough toys and comfy beds for loyal friends.", img: "eb2c27_168ee8f1f29b4736aba3204f47f3a96d~mv2.jpg", vid: "eb2c27_092219c133ae49778b84132b45853ad5", alt: "A happy dog with a green bandana and a ball", cat: "ce2bb507-12d2-4b19-a2c8-08c4d357091c" },
  cats: { name: "Cats", noun: "cats", tagline: "Hideouts, teasers and scratchers for curious cats.", img: "eb2c27_624a1acd28b24707ab58ff604e14feae~mv2.jpg", vid: "eb2c27_2fcba7e6611146c8a9b243f0e68ce56d", alt: "A curious tabby cat with a green collar", cat: "2110176e-39ed-4ff3-a785-efc3d5b0fd24" },
  birds: { name: "Birds", noun: "birds", tagline: "Perches, swings and treats for happy chirpers.", img: "eb2c27_8466266906694057aa7eaee052d32ae3~mv2.jpg", vid: "eb2c27_8a954dd66a044450ad524acbc5b3a9c2", alt: "A parrot on a rope swing perch", cat: "853166af-b147-46a9-85f8-3fdec0143b89" },
  fish: { name: "Fish", noun: "fish", tagline: "Calm, clean tanks and everyday aquarium care.", img: "eb2c27_f29d0560d8bf40d39696f448bb19e380~mv2.jpg", vid: "eb2c27_2616f4554d074b3d99708d9aae75170e", alt: "A goldfish in a planted aquarium", cat: "6c3d69f8-d1f4-4643-b47d-d2e1f77af983" },
  "small-animals": { name: "Small animals", noun: "small animals", tagline: "Cosy nests and nibbles for little paws.", img: "eb2c27_106c08cb153b4b9ab3f187900c776779~mv2.jpg", vid: "eb2c27_73273323c48941fcab7ae712f13f82da", alt: "A hamster holding a seed among wooden hideouts", cat: "37f5806c-86ef-4f5e-9f76-edc86afddefd" },
  reptiles: { name: "Reptiles", noun: "reptiles", tagline: "Warm basking spots and natural décor.", img: "eb2c27_0039cc93f30945ac92df998f36de49ae~mv2.jpg", vid: "eb2c27_d2fb6fc682054a9e9ccfbd8b7b8789f6", alt: "A leopard gecko on a branch in a planted terrarium", cat: "722713b8-6532-41a6-b63a-93183a53bdfd" },
};
const ALIAS = { "fish-aquariums": "fish", "small-pets": "small-animals" };
const raw = new URLSearchParams(location.search).get("slug") || "dogs";
const slug = PETS[ALIAS[raw] ?? raw] ? (ALIAS[raw] ?? raw) : "dogs";
const pet = PETS[slug];

/* Fill the page */
document.title = `${pet.name} | Pompo Shop`;
document.documentElement.style.setProperty("--pet", `var(--pet-${slug})`);
document.body.dataset.slug = slug;
document.querySelectorAll('[data-pet="name"]').forEach((el) => { el.textContent = pet.name; });
document.querySelector('[data-pet="tagline"]').textContent = pet.tagline;
document.querySelector('[data-pet="lower"]').textContent = pet.noun;
document.querySelector('[data-pet="stamp"]').textContent = `POMPO PICKS · FOR ${pet.noun.toUpperCase()} · `;
const photo = document.querySelector('[data-pet="image"]');
photo.src = IMG(pet.img); photo.alt = pet.alt;

/* Header shrink, same as the home */
const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true }); onScroll();

/* The arch: max 4° tilt and the animal's clip while the mouse is over it (like the home card) */
const arch = document.querySelector("[data-tilt]");
const clip = arch.querySelector("video");
if (finePointer && !reduced) {
  arch.addEventListener("pointermove", (e) => {
    const r = arch.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    arch.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
    arch.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
  });
  arch.addEventListener("pointerenter", () => {
    if (!clip.src) clip.src = VID(pet.vid);
    clip.currentTime = 0;
    clip.play().then(() => arch.classList.add("is-playing")).catch(() => {});
  });
  arch.addEventListener("pointerleave", () => {
    arch.classList.remove("is-playing"); clip.pause();
    arch.style.setProperty("--rx", "0deg"); arch.style.setProperty("--ry", "0deg");
  });
}

/* Other pets */
document.querySelector("[data-others]").innerHTML = Object.entries(PETS).filter(([s]) => s !== slug).map(([s, p]) => `
  <a class="mini-pet" href="/pet.html?slug=${s}" style="--pet: var(--pet-${s})">
    <img src="https://static.wixstatic.com/media/${p.img}/v1/fill/w_360,h_400,al_c,q_80,enc_auto/${p.img}" alt="${p.alt}" loading="lazy" width="360" height="400">
    <span>${p.name}</span>
  </a>`).join("");

/* Products, live from the store */
const grid = document.querySelector("[data-products]");
const status = document.querySelector("[data-status]");
const count = document.querySelector("[data-count]");
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const tile = (p, i) => `
  <a class="product tilt" style="--i:${i}" href="https://www.pompo.shop/product.html?slug=${encodeURIComponent(p.slug)}">
    <div class="product-media">${p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="${esc(p.name)}" loading="lazy" width="800" height="800">` : ""}
      <span class="quick">View product</span>${p.compareAtPrice ? '<span class="badge">Sale</span>' : p.ribbon ? `<span class="badge">${esc(p.ribbon)}</span>` : ""}</div>
    <h3>${esc(p.name)}</h3>
    <p class="price">${p.fromPrice ? "From " : ""}<strong>${esc(p.price)}</strong>${p.compareAtPrice ? ` <s>${esc(p.compareAtPrice)}</s>` : ""}</p>
  </a>`;
const skeleton = () => { grid.innerHTML = Array.from({ length: 8 }, () => '<div class="product skeleton"><div class="product-media"></div><i></i><i></i></div>').join(""); };

let catalog;
async function load(sort = "featured") {
  skeleton();
  try {
    catalog ??= await import("/js/wix/catalog.js");
    const { products, total } = await catalog.searchCatalog({ categoryId: pet.cat, sort, limit: 48 });
    const n = total ?? products.length;
    status.textContent = n ? `${n} product${n === 1 ? "" : "s"} picked for ${pet.noun}` : "New products are on their way.";
    count.textContent = n ? `See ${n} products` : "See the products";
    grid.innerHTML = products.map(tile).join("");
    reveal();
  } catch (e) {
    console.error(e);
    status.textContent = "We couldn't load the products just now.";
    grid.innerHTML = `<p class="load-error">Please try again, or <a href="https://www.pompo.shop/category.html?slug=${slug}">open the ${pet.name.toLowerCase()} shop</a>.</p>`;
  }
}
document.querySelector("[data-sort]").addEventListener("change", (e) => load(e.target.value));
load();

/* Tiles rise in one after another as they come into view */
function reveal() {
  const tiles = grid.querySelectorAll(".product");
  if (reduced || !("IntersectionObserver" in window)) return tiles.forEach((t) => t.classList.add("in"));
  const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.15 });
  tiles.forEach((t) => io.observe(t));
}
