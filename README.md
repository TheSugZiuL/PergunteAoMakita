# Pergunte ao Makita

![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)
![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?logo=typescript)
![Fastify](https://img.shields.io/badge/Fastify-4-black?logo=fastify)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql)
![pgvector](https://img.shields.io/badge/pgvector-enabled-4b5cc4)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)

<p align="center">
  <img src="akita-rag/public/AkitaT1000.png" alt="AkitaT1000" width="220" />
</p>

Eu sou o SugZiuL e este repositorio e meu laboratorio publico do projeto **Pergunte ao Makita**.

A proposta e simples: pegar o acervo tecnico do AkitaOnRails, indexar com RAG e transformar em um chatbot comico chamado **Makita Oibaf**.

Nao e projeto oficial e nao tenta imitar a pessoa real. E um experimento de engenharia, contexto e produto.

## O que tem aqui

- `akita-rag`: frontend Next.js
- `akita-rag-min`: backend Fastify + pgvector
- `external`: espelho local opcional do conteudo do blog

## Rodar local com Docker

```bash
cd akita-rag-min
cp .env.example .env
docker compose up --build
```

Subindo:

- Frontend: `http://localhost:3001`
- Backend: `http://localhost:3000`
- Postgres: `localhost:5432`

## Notas importantes

- Nao versiono chave de API.
- O repo externo `external/akitaonrails.github.io` fica fora do git deste projeto.
- Se alguma chave vazar, a regra e rotacionar na hora.

## Roadmap curto

- melhorar observabilidade do backend
- subir autenticacao para rotas admin
- evoluir o Makita para fluxo de pair programming

## Licenca

MIT. Veja [LICENSE](LICENSE).
