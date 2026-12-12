// Real products and links from the live Pompo store (www.pompo.shop, Wix Stores). Prices in EUR as listed on 12 Dec 2026.
export const SHOP = "https://www.pompo.shop";
export const productUrl = (slug: string) => `${SHOP}/product.html?slug=${encodeURIComponent(slug)}`;
export const categoryUrl = (slug: string) => `${SHOP}/category.html?slug=${slug}`;

/** Wix media served at the size we need (smaller and faster than the original upload). */
export const wixImage = (id: string, size = 560) => `https://static.wixstatic.com/media/${id}/v1/fill/w_${size},h_${size},al_c,q_80,enc_auto/${id}`;

export type Product = { slug: string; name: string; pet: string; price: number; from?: boolean; was?: number; image: string };

export const PRODUCTS: Product[] = [
  { slug: "pet-toy-durable-chew-dog-puzzle-treat-ball", name: "Puzzle Treat Ball", pet: "Dogs", price: 15.02, from: true, was: 18.78, image: "eb2c27_b5087f825f3d4f36bbc8465e8b9b1cdf~mv2.png" },
  { slug: "durable-dog-chew-ball-solid-rubber-bouncing-toy", name: "Solid Rubber Bouncing Ball", pet: "Dogs", price: 15.7, from: true, was: 19.63, image: "eb2c27_0491dd17d2f44446a85a548a9258a81d~mv2.png" },
  { slug: "dog-chew-toy-with-treat-dispensing-feature", name: "Treat-Dispensing Chew Toy", pet: "Dogs", price: 20.14, from: true, was: 25.18, image: "eb2c27_2fd0fdbdc10848eb957e3fc52d9e9247~mv2.png" },
  { slug: "latex-dog-chew-toy-squeaky-rubber-football-ball", name: "Squeaky Rubber Football", pet: "Dogs", price: 16.78, from: true, was: 20.98, image: "eb2c27_2e06b9f4c5fc4ba9bd933adb8e2bbbc6~mv2.jpeg" },
  { slug: "speedy-tail-cat-toyinteractive-cat-toy-for-indoor-catscat-ball-toyinteractive", name: "Speedy Tail Cat Ball", pet: "Cats", price: 24.21, image: "eb2c27_b77cd7ab70514e828d7c7b1fab9a645d~mv2.png" },
  { slug: "linen-fish-cat-toy", name: "Linen Fish Cat Toy", pet: "Cats", price: 18.78, from: true, image: "eb2c27_95b60f2275a3491cbeba3bcd2c30c2dc~mv2.png" },
  { slug: "spiral-slow-feeder-dog-bowl", name: "Spiral Slow Feeder Bowl", pet: "Dogs", price: 21.18, was: 26.47, image: "eb2c27_054c7709d2dd440aa8d93274bbb16b6b~mv2.jpeg" },
  { slug: "wooden-hamster-toy-house-with-barrel-shaped-tunnel", name: "Wooden Barrel Hamster House", pet: "Small pets", price: 21.6, image: "eb2c27_3a1f241fbc584751a0f908c28436dd96~mv2.jpeg" },
];

export const PETS = [
  { slug: "dogs", name: "Dogs", line: "Tough balls & puzzles", color: "#ffb38a" },
  { slug: "cats", name: "Cats", line: "Chase, pounce, nap", color: "#ffd27a" },
  { slug: "birds", name: "Birds", line: "Swings & perches", color: "#9fe3c4" },
  { slug: "small-animals", name: "Small pets", line: "Hideouts & tunnels", color: "#ffb3c1" },
  { slug: "fish", name: "Fish", line: "Caves & plants", color: "#9cc4ff" },
  { slug: "reptiles", name: "Reptiles", line: "Habitats & dishes", color: "#c7b8ff" },
];

export const CHAPTERS = [
  { title: "Built to be chewed.", text: "Solid rubber balls and bite-resistant toys for dogs who play hard." },
  { title: "Brain games at treat time.", text: "Puzzle balls and slow feeders that turn snacks into a challenge." },
  { title: "A cosy corner for everyone.", text: "Tunnels, hideouts and perches for cats, birds and small paws." },
];

export const money = (value: number) => `€${value.toFixed(2)}`;
