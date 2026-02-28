# Pergunte ao Makita (frontend)

Frontend Next.js (App Router) do projeto `akita-rag`, com chat RAG e identidade do personagem "Makita Oibaf".

## Objetivo do projeto

Este projeto e uma brincadeira tecnica e educacional: um chatbot comico inspirado no universo do AkitaOnRails.

- O personagem "Makita Oibaf" e um alter ego ficticio.
- As respostas usam contexto indexado do acervo do blog AkitaOnRails.
- Nao e representacao oficial do Fabio Akita.
- A ideia futura e evoluir para um assistente de pair programming baseado nesse acervo.

## Stack

- Next.js 14 + TypeScript
- TailwindCSS
- Framer Motion
- Componentes em estilo shadcn/ui

## Configuracao de ambiente

1. Copie o exemplo:

```bash
cp .env.example .env.local
```

2. Ajuste variaveis:

```env
NEXT_PUBLIC_API_BASE_URL=/api
INTERNAL_API_BASE_URL=http://localhost:3000
```

## Desenvolvimento local

```bash
npm install
npm run dev
```

## Testes e validacao

```bash
npm run lint
npm run build
```

## Hospedagem

O app esta preparado para deploy em ambiente containerizado e plataformas Node:

- `next.config.mjs` com `output: "standalone"`
- Proxy interno via rota `/api/[...path]`
- Headers basicos de seguranca (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`)

### Docker

Use com o backend em `akita-rag-min` (via `docker compose`).

## Seguranca

- Nunca coloque chaves de API no frontend.
- Configure credenciais apenas no backend (`akita-rag-min`) por variaveis de ambiente.
- Arquivos `.env` estao ignorados por `.gitignore`.

## Rotas

- `/` chat
- `/admin` status + acoes
- `/about` sobre o projeto
