# CarePed

Instrumento digital de **coleta de dados de enfermagem em pediatria**. Digitaliza
a ficha em papel, permite configurar respostas padrão reutilizáveis entre
pacientes, calcula escalas clínicas e gera automaticamente o texto da evolução
de enfermagem.

Funciona como aplicação web progressiva (PWA): instalável no celular, utilizável
no computador, sem passar por loja de aplicativos.

Trabalho de Conclusão de Curso, Ciência da Computação, UFCG.

## O que o sistema faz

- **Ficha completa**: 118 campos em 22 seções, navegados etapa a etapa, com
  salvamento automático.
- **Respostas padrão**: o enfermeiro configura uma vez o que repete em toda
  ficha, e aplica de uma vez aos campos vazios de um novo paciente. Dados do
  paciente (identificação, sinais vitais, antropometria) ficam de fora de
  propósito.
- **Oito escalas clínicas** pontuadas, com faixa de risco: PEWS, Glasgow
  pediátrica, RASS, Humpty Dumpty, Morse, Braden, Fugulin e EVA.
- **Calculadoras**: IMC, calculado automaticamente de peso e estatura, e
  superfície corporal, com seis fórmulas.
- **Plano de cuidado**: 92 diagnósticos NANDA-I em 12 domínios, com
  intervenções e aprazamento.
- **Evolução automática**, montada a partir da ficha na ordem definida pelo
  serviço de enfermagem.

## Documentação

| Documento | Para quê |
| --- | --- |
| [docs/arquitetura.md](docs/arquitetura.md) | como o sistema é organizado e por quê |
| [docs/implantacao.md](docs/implantacao.md) | subir do zero, variáveis de ambiente, problemas comuns |
| [docs/manutencao.md](docs/manutencao.md) | como fazer as alterações mais prováveis |

Para usar o aplicativo, veja o [guia de instalação e uso](docs/guia-de-uso.pdf).

## Tecnologias

| Camada | Escolha |
| --- | --- |
| Aplicação | TanStack Start (React 19 + TanStack Router) sobre Vite |
| Interface | Tailwind CSS v4 e shadcn/ui |
| Autenticação | Clerk, em português |
| Banco | Postgres na Neon, driver HTTP |
| Implantação | Vercel, preset `vercel` do Nitro |
| PWA | manifesto e service worker próprios |

Todo o acesso ao banco acontece em server functions que exigem sessão do Clerk
e filtram por usuário em cada consulta. O navegador nunca fala com o Postgres.

## Começando

```bash
bun install
```

```bash
cp .env.example .env
```

Preencha o `.env` conforme [docs/implantacao.md](docs/implantacao.md), crie as
tabelas e suba o servidor:

```bash
bun run db:push
```

```bash
bun run dev
```

## Comandos

```bash
bun run dev        # servidor de desenvolvimento (localhost:8080)
bun run build      # compila para produção
bun run preview    # compila e executa em modo produção (localhost:3000)
bun run db:push    # aplica db/schema.sql no banco
bun run typecheck  # verificação de tipos
bun run lint       # análise estática
bun test           # testes das funções puras
bun run format     # formata o código
```

## Limite conhecido

Edição sem conexão ainda não é suportada: o aplicativo é instalável e guarda os
recursos estáticos, mas o salvamento automático depende de rede. Fila local com
sincronização é o próximo passo.
