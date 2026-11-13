// Gera os icones do PWA a partir da marca do CarePed (o "C" do logo).
import { readFileSync, writeFileSync } from "node:fs";
import { decode, encode } from "./png.mjs";

const FUNDO = [255, 255, 255];
const logo = decode(readFileSync("src/assets/careped-logo.png"));

// Caixa da marca (o "C" com estetoscopio e coracao) dentro do logo.
const MARCA = { x: 2, y: 9, w: 208, h: 349 };

// Amostra bilinear do logo em coordenadas 0..1 da caixa da marca.
function amostra(u, v) {
  const x = MARCA.x + u * MARCA.w - 0.5;
  const y = MARCA.y + v * MARCA.h - 0.5;
  const x0 = Math.floor(x),
    y0 = Math.floor(y);
  const fx = x - x0,
    fy = y - y0;
  const out = [0, 0, 0, 0];
  for (const [dx, dy, peso] of [
    [0, 0, (1 - fx) * (1 - fy)],
    [1, 0, fx * (1 - fy)],
    [0, 1, (1 - fx) * fy],
    [1, 1, fx * fy],
  ]) {
    const px = x0 + dx,
      py = y0 + dy;
    if (px < 0 || py < 0 || px >= logo.width || py >= logo.height) continue;
    const i = (py * logo.width + px) * 4;
    for (let c = 0; c < 4; c++) out[c] += logo.data[i + c] * peso;
  }
  return out;
}

const dentroArredondado = (x, y, r) => {
  const cx = Math.min(Math.max(x, r), 1 - r);
  const cy = Math.min(Math.max(y, r), 1 - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r ** 2;
};

function gerar(tamanho, { maskable }) {
  const escala = maskable ? 0.62 : 0.8; // area segura do icone maskable
  // A marca e mais alta que larga: preserva a proporcao dentro do quadrado.
  const alturaDesenho = escala;
  const larguraDesenho = (escala * MARCA.w) / MARCA.h;
  const margemX = (1 - larguraDesenho) / 2;
  const margemY = (1 - alturaDesenho) / 2;

  const data = Buffer.alloc(tamanho * tamanho * 4);
  for (let y = 0; y < tamanho; y++) {
    for (let x = 0; x < tamanho; x++) {
      const px = (x + 0.5) / tamanho;
      const py = (y + 0.5) / tamanho;
      const i = (y * tamanho + x) * 4;

      if (!maskable && !dentroArredondado(px, py, 0.22)) continue; // canto transparente

      let [r, g, b] = FUNDO;
      const u = (px - margemX) / larguraDesenho;
      const v = (py - margemY) / alturaDesenho;
      if (u >= 0 && u < 1 && v >= 0 && v < 1) {
        const [mr, mg, mb, ma] = amostra(u, v);
        const a = ma / 255;
        if (a > 0) {
          // a amostragem ja soma as cores ponderadas pelo alfa: normaliza e compoe
          r = (mr / ma) * 255 * a + FUNDO[0] * (1 - a);
          g = (mg / ma) * 255 * a + FUNDO[1] * (1 - a);
          b = (mb / ma) * 255 * a + FUNDO[2] * (1 - a);
        }
      }
      data[i] = Math.round(r);
      data[i + 1] = Math.round(g);
      data[i + 2] = Math.round(b);
      data[i + 3] = 255;
    }
  }
  return encode({ width: tamanho, height: tamanho, data });
}

for (const [arquivo, tamanho, opts] of [
  ["public/icons/icon-192.png", 192, { maskable: false }],
  ["public/icons/icon-512.png", 512, { maskable: false }],
  ["public/icons/maskable-512.png", 512, { maskable: true }],
  ["public/icons/apple-touch-icon.png", 180, { maskable: true }],
]) {
  writeFileSync(arquivo, gerar(tamanho, opts));
  console.log("gerado", arquivo, tamanho);
}
