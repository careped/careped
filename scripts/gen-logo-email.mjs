// Gera uma versao reduzida do logo, com fundo branco, para uso em e-mail.
// Clientes de e-mail lidam mal com transparencia, por isso o fundo solido.
import { readFileSync, writeFileSync } from "node:fs";
import { decode, encode } from "./png.mjs";

const LARGURA = 480;
const logo = decode(readFileSync("src/assets/careped-logo.png"));
const altura = Math.round((LARGURA * logo.height) / logo.width);

// Media das amostras da origem que caem em cada pixel de destino (box filter).
const escalaX = logo.width / LARGURA;
const escalaY = logo.height / altura;
const data = Buffer.alloc(LARGURA * altura * 4);

for (let y = 0; y < altura; y++) {
  for (let x = 0; x < LARGURA; x++) {
    let r = 0,
      g = 0,
      b = 0,
      a = 0,
      n = 0;
    const x0 = Math.floor(x * escalaX),
      x1 = Math.max(x0 + 1, Math.floor((x + 1) * escalaX));
    const y0 = Math.floor(y * escalaY),
      y1 = Math.max(y0 + 1, Math.floor((y + 1) * escalaY));
    for (let sy = y0; sy < y1 && sy < logo.height; sy++) {
      for (let sx = x0; sx < x1 && sx < logo.width; sx++) {
        const i = (sy * logo.width + sx) * 4;
        const alfa = logo.data[i + 3] / 255;
        r += logo.data[i] * alfa;
        g += logo.data[i + 1] * alfa;
        b += logo.data[i + 2] * alfa;
        a += alfa;
        n++;
      }
    }
    const i = (y * LARGURA + x) * 4;
    const cobertura = n ? a / n : 0;
    // compoe sobre branco
    data[i] = Math.round((a ? r / a : 255) * cobertura + 255 * (1 - cobertura));
    data[i + 1] = Math.round((a ? g / a : 255) * cobertura + 255 * (1 - cobertura));
    data[i + 2] = Math.round((a ? b / a : 255) * cobertura + 255 * (1 - cobertura));
    data[i + 3] = 255;
  }
}

writeFileSync("public/logo-email.png", encode({ width: LARGURA, height: altura, data }));
console.log(`gerado public/logo-email.png (${LARGURA}x${altura})`);
