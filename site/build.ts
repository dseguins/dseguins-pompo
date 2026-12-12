// Builds the static Pompo World page into dist/: HTML from data.ts, a small JS bundle, the stylesheet.
// Three.js comes from a CDN through an import map, so the upload stays small.
import { build } from "esbuild";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { CHAPTERS, PETS, PRODUCTS, SHOP, categoryUrl, money, productUrl, wixImage } from "./src/data";

const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js";
const esc = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist/assets", { recursive: true });

await build({ entryPoints: ["src/main.ts"], bundle: true, splitting: false, format: "esm", minify: false, legalComments: "none", target: "es2020", outdir: "dist/assets", external: ["three"], entryNames: "[name]", chunkNames: "[name]-[hash]" });
writeFileSync("dist/assets/styles.css", readFileSync("public/styles.css", "utf8"));

const pets = PETS.map((pet, index) => `<a class="pw-pet" href="${categoryUrl(pet.slug)}" style="--pet:${pet.color};--delay:${index * 60}ms"><span class="pw-pet-blob" aria-hidden="true"></span><strong>${esc(pet.name)}</strong><span>${esc(pet.line)}</span></a>`).join("");
const cards = PRODUCTS.map((product) => `<a class="pw-card" href="${productUrl(product.slug)}"><div class="pw-card-media"><img src="${wixImage(product.image)}" alt="${esc(product.name)}" loading="lazy" width="560" height="560"></div><div class="pw-card-body"><span class="pw-tag">${esc(product.pet)}</span><h3>${esc(product.name)}</h3><p class="pw-price">${product.from ? "from " : ""}<strong>${money(product.price)}</strong>${product.was ? `<s>${money(product.was)}</s>` : ""}</p></div></a>`).join("");
const chapters = CHAPTERS.map((item) => `<li><strong>${esc(item.title)}</strong><span>${esc(item.text)}</span></li>`).join("");

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pompo World — toys for every pet</title>
<meta name="description" content="Tough toys, puzzle feeders and cosy hideouts for dogs, cats and every small friend. Free tracked delivery across Europe.">
<meta name="theme-color" content="#f8f3ea">
<meta property="og:title" content="Pompo World — a whole world of play">
<meta property="og:description" content="Toys, puzzle feeders and hideouts for every pet. Free tracked delivery across Europe.">
<meta property="og:image" content="${wixImage(PRODUCTS[0]!.image, 1200)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin><link rel="preconnect" href="https://static.wixstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,800;1,9..144,600&display=swap">
<link rel="stylesheet" href="/assets/styles.css">
<link rel="modulepreload" href="${THREE_URL}">
<script type="importmap">{"imports":{"three":"${THREE_URL}"}}</script>
<script type="module" src="/assets/main.js"></script>
<style>body{margin:0;background:#f8f3ea}</style>
</head>
<body>
<div class="pw">
<header class="pw-header">
<a class="pw-logo" href="${SHOP}">pompo<span>.</span></a>
<nav aria-label="Main"><a href="${SHOP}/shop.html">Shop</a><a href="${categoryUrl("dogs")}">Dogs</a><a href="${categoryUrl("cats")}">Cats</a><a href="${SHOP}/faq.html">Help</a></nav>
<a class="pw-basket" href="${SHOP}/cart.html">Basket</a>
</header>
<section class="pw-hero" aria-label="Pompo World">
<div class="pw-stage">
<div class="pw-sky" aria-hidden="true"></div>
<canvas class="pw-canvas" aria-hidden="true"></canvas>
<div class="pw-hero-copy">
<span class="pw-eyebrow">Pompo World</span>
<h1>A whole world<br>of <em>play.</em></h1>
<p>Tough toys, puzzle feeders and cosy hideouts for dogs, cats and every small friend. Free tracked delivery across Europe.</p>
<div class="pw-actions"><a class="pw-button" href="${SHOP}/shop.html">Shop toys</a><a class="pw-button ghost" href="#pets">Find by pet</a></div>
</div>
<ol class="pw-chapters" aria-live="polite">${chapters}</ol>
<div class="pw-hint" aria-hidden="true"></div>
<div class="pw-progress" aria-hidden="true"></div>
</div>
</section>
<section id="pets" class="pw-section">
<div class="pw-section-head"><span class="pw-eyebrow">Find by pet</span><h2>Who are we spoiling today?</h2></div>
<div class="pw-pets">${pets}</div>
</section>
<section class="pw-section">
<div class="pw-section-head"><span class="pw-eyebrow">Favourites</span><h2>Toys they won’t put down.</h2><a class="pw-link" href="${SHOP}/shop.html">See all products →</a></div>
<div class="pw-grid">${cards}</div>
</section>
<section class="pw-trust" aria-label="Why Pompo">
<div><strong>Free tracked delivery</strong><span>Across Europe</span></div>
<div><strong>14-day returns</strong><span>Changed your mind? Send it back.</span></div>
<div><strong>Secure checkout</strong><span>Visa, Mastercard, PayPal</span></div>
</section>
<section class="pw-final"><h2>Ready to play?</h2><a class="pw-button" href="${SHOP}/shop.html">Shop all toys</a></section>
<footer class="pw-footer">
<a class="pw-logo" href="${SHOP}">pompo<span>.</span></a>
<nav aria-label="Footer"><a href="${SHOP}/delivery-returns.html">Delivery &amp; returns</a><a href="${SHOP}/faq.html">FAQ</a><a href="${SHOP}/contact.html">Contact</a><a href="${SHOP}/privacy.html">Privacy</a><a href="${SHOP}/terms.html">Terms</a></nav>
</footer>
</div>
</body>
</html>
`;
writeFileSync("dist/index.html", html);
console.log("built dist/");
