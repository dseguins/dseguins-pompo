# Pompo World

Página de entrada interativa da Pompo (pompo.shop), com uma cena 3D estilo massinha feita em Three.js.

- `site/src/clay-world.ts`: a cena 3D (cachorro, ilha, brinquedos). Segue o mouse, a rolagem e a inclinação do celular.
- `site/src/data.ts`: produtos e links reais da loja no Wix.
- `site/src/main.ts`: interações da página.
- `site/public/styles.css`: visual.
- `site/build.ts`: gera `site/dist/` (cerca de 32 KB; o Three.js vem da CDN jsDelivr).

Para gerar: `cd site && npm install && npm run build`.
Publicada como teste no site Wix "Pompo Shop"; os botões levam para o produto e o checkout em www.pompo.shop.
