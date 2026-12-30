import { createMiddleware } from "@tanstack/react-start";

/**
 * Serve o caminho /__clerk, que a instância de produção do Clerk espera.
 *
 * A instância de produção precisa de um subdomínio próprio (clerk.<dominio>) e,
 * como o DNS de vercel.app não é nosso, ela opera em modo proxy: o navegador
 * pede tudo a /__clerk/* e cabe à aplicação encaminhar à API do Clerk, com a
 * chave secreta no cabeçalho. Sem isto, nem o script do Clerk carrega.
 *
 * Some junto com o modo proxy, quando houver domínio próprio.
 */
const ACIMA = "https://frontend-api.clerk.dev";
const PREFIXO = "/__clerk";

export const clerkProxy = createMiddleware({ type: "request" }).server(
  async ({ request, pathname, next }) => {
    if (pathname !== PREFIXO && !pathname.startsWith(`${PREFIXO}/`)) return next();

    const chave = process.env.CLERK_SECRET_KEY;
    if (!chave) return new Response("CLERK_SECRET_KEY ausente", { status: 500 });

    const origem = new URL(request.url);
    const destino = new URL(ACIMA + pathname.slice(PREFIXO.length) + origem.search);

    const cabecalhos = new Headers(request.headers);
    cabecalhos.delete("host");
    cabecalhos.set("Clerk-Proxy-Url", `${origem.origin}${PREFIXO}`);
    cabecalhos.set("Clerk-Secret-Key", chave);
    // ponytail: a Vercel preenche x-real-ip com o IP real do cliente. Atras de
    // outra CDN, usar o cabeçalho que ela propria define.
    const ip =
      request.headers.get("x-real-ip") ??
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (ip) cabecalhos.set("X-Forwarded-For", ip);

    const acima = await fetch(destino, {
      method: request.method,
      headers: cabecalhos,
      body:
        request.method === "GET" || request.method === "HEAD"
          ? undefined
          : await request.arrayBuffer(),
      redirect: "manual",
    });

    // ponytail: le o corpo inteiro em vez de repassar o stream, que se perde
    // neste runtime. As respostas do Clerk sao pequenas; o maior e o proprio
    // clerk-js, com ~330 KB.
    // O fetch ja descomprimiu o corpo, entao repassar o content-encoding do
    // Clerk faz o cliente tentar descomprimir texto puro e descartar tudo. O
    // mesmo vale para os tamanhos, que mudam com a descompressao.
    const resposta = new Headers(acima.headers);
    for (const h of ["content-encoding", "content-length", "transfer-encoding"]) {
      resposta.delete(h);
    }

    return new Response(await acima.arrayBuffer(), {
      status: acima.status,
      headers: resposta,
    });
  },
);
