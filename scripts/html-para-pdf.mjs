// Gera PDF a partir de um HTML local usando o Chrome DevTools Protocol.
// O flag --print-to-pdf da linha de comando trunca em 8 paginas nesta maquina;
// o protocolo nao tem esse limite.
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

const [entrada, saida] = process.argv.slice(2);
const PORTA = 9333;
const url = "file://" + resolve(entrada);

async function pegar(caminho, metodo = "GET") {
  const r = await fetch(`http://127.0.0.1:${PORTA}${caminho}`, { method: metodo });
  return r.json();
}

// Espera o Chrome subir.
for (let i = 0; i < 40; i++) {
  try { await pegar("/json/version"); break; } catch { await new Promise((r) => setTimeout(r, 250)); }
}

const alvo = await pegar("/json/new?about:blank", "PUT");
const ws = new WebSocket(alvo.webSocketDebuggerUrl);
let id = 0;
const pendentes = new Map();

const chamar = (method, params = {}) =>
  new Promise((ok, falha) => {
    const n = ++id;
    pendentes.set(n, { ok, falha });
    ws.send(JSON.stringify({ id: n, method, params }));
  });

let carregou;
const aoCarregar = new Promise((r) => (carregou = r));

ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pendentes.has(msg.id)) {
    const { ok, falha } = pendentes.get(msg.id);
    pendentes.delete(msg.id);
    msg.error ? falha(new Error(msg.error.message)) : ok(msg.result);
  }
  if (msg.method === "Page.loadEventFired") carregou();
});

await new Promise((r) => ws.addEventListener("open", r));
await chamar("Page.enable");
await chamar("Page.navigate", { url });
await aoCarregar;
await new Promise((r) => setTimeout(r, 2500)); // deixa as imagens assentarem

const { data } = await chamar("Page.printToPDF", {
  printBackground: true,
  preferCSSPageSize: true,
  displayHeaderFooter: false,
});

writeFileSync(saida, Buffer.from(data, "base64"));
console.log("gerado", saida);
ws.close();
process.exit(0);
