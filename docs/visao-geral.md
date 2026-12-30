# CarePed, de ponta a ponta

Visão geral curta do produto e do sistema. Para detalhes, veja
[arquitetura.md](arquitetura.md), [implantacao.md](implantacao.md) e
[manutencao.md](manutencao.md).

## O problema

Na pediatria do Hospital Universitário Alcides Carneiro, a coleta de dados de
enfermagem é feita em um formulário de papel de duas páginas, com mais de uma
centena de itens. Manter isso em papel custa três coisas: tempo, porque a
enfermeira remarca as mesmas caixas em toda ficha; recuperação, porque achar o
registro anterior é achar o papel; e redundância, porque a evolução de
enfermagem precisa ser redigida do zero a partir de dados que acabaram de ser
coletados item a item.

Já houve uma tentativa de resolver isso: um aplicativo Android, do mesmo grupo,
publicado em 2025. Foi bem avaliado em usabilidade e mesmo assim abandonado. O
que o derrubou não foram as telas, foi o arranjo: dado preso ao aparelho,
restrição de plataforma, e nenhum caminho para corrigir um defeito sem passar
por uma conta pessoal e por uma loja de aplicativos.

## O que o CarePed é

Uma aplicação web progressiva que transcreve o mesmo instrumento clínico, sem
alterar o seu conteúdo, e reduz o custo de preenchê-lo. Instala no celular pelo
ícone, abre no computador do posto pelo navegador, e é o mesmo código nos dois.

Quem usa é a enfermeira ou o discente de enfermagem em prática supervisionada.
**O paciente não usa o aplicativo.**

## O fluxo, do início ao fim

1. **Entrar.** Autenticação por profissional. Cada um vê apenas as suas fichas.
2. **Criar o paciente.** A ficha nasce identificada por iniciais, leito e data
   de nascimento. Nome completo e número de prontuário não são armazenados.
3. **Aplicar as respostas padrão.** A enfermeira configura uma vez o que repete
   em toda ficha e aplica tudo de uma vez num paciente novo. Só preenche campo
   vazio, nunca sobrescreve. Dado do paciente (peso, sinais vitais,
   identificação) fica deliberadamente fora desse mecanismo.
4. **Preencher, seção por seção.** São 188 campos em 24 seções, navegadas uma
   por vez, com salvamento automático. Dezessete delas terminam com um campo
   livre de observações, para o achado que não cabe nas opções.
5. **Pontuar as escalas.** Oito escalas clínicas (PEWS, Glasgow pediátrico,
   RASS, Humpty Dumpty, Morse, Braden, Fugulin e a visual analógica de dor)
   somam sozinhas e exibem a faixa de risco.
6. **Calcular.** IMC derivado do peso e da estatura, em modo leitura, nunca
   armazenado. Superfície corporal em tela própria, com seis fórmulas.
7. **Registrar o plano de cuidado.** 92 diagnósticos NANDA-I em 12 domínios,
   cada um com intervenções e aprazamento.
8. **Gerar a evolução.** O sistema monta o texto a partir do que foi marcado, na
   ordem do próprio instrumento e no formato acordado com a equipe. O
   profissional revisa e ajusta, em vez de redigir do zero, e copia para o
   prontuário oficial da instituição, que continua sendo o registro de valor
   legal.

## Como funciona por dentro

**O instrumento é dado, não código de interface.** Todo o formulário é descrito
por uma lista de seções e campos, cada campo declarando tipo, rótulo e opções.
Essa descrição única alimenta três partes do sistema: o componente que renderiza
o formulário, a tela de respostas padrão e o gerador da evolução. Acrescentar
uma pergunta é alterar um ponto só, e as três passam a reconhecê-la.

Foi o que permitiu absorver a revisão do instrumento feita pela equipe, que
levou de 118 campos em 22 seções para 188 em 24, sem nenhuma migração de
esquema no banco.

**Nenhum acesso a dados sai do navegador.** A aplicação usa *server functions*:
há código executando no servidor, mas ele não é um serviço à parte, e sim
funções declaradas junto ao código e publicadas com ele. Toda operação começa
obtendo o profissional da sessão e inclui esse identificador como condição no
comando SQL. O isolamento entre enfermeiras, portanto, não depende da interface:
uma requisição forjada contra a API não alcança a ficha de outro usuário.

**O banco guarda documento, não coluna por pergunta.** Uma tabela de pacientes e
uma de respostas padrão. As respostas de cada ficha são um único documento
JSONB. Isso troca a consulta SQL por campo clínico pela liberdade de evoluir o
instrumento sem migração, o que valia mais enquanto o instrumento ainda estava
sendo refinado com a equipe.

## Onde roda

```
Navegador (PWA instalável)
    │ HTTPS
Função serverless (Vercel) ──→ Clerk (autenticação)
    │ RPC
Server functions (sessão e isolamento)
    │ SQL
Postgres (Neon)
```

Integração contínua: cada integração no ramo principal publica uma nova versão
automaticamente. Quem tem acesso ao repositório corrige um defeito e vê a
correção em produção sem tocar em nenhum painel. Era exatamente isso que faltava
na tentativa anterior.

## O que ele ainda não faz

Edição sem conexão (o salvamento automático depende de rede), integração com o
prontuário eletrônico do hospital (a evolução é copiada, não enviada),
exportação assinada, e a classificação NOC, deliberadamente fora de escopo
porque o serviço parceiro não a preenche nem no papel.
