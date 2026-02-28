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

Oi, Eu sou o [SugZiuL](https://x.com/Sugziul) e este repositório contém uma parte do cerébro de umas das principais lendas da programação brasileira ["Fábio Akita"](https://x.com/AkitaOnRails). Seja bem-vindo ao **Pergunte ao Makita**.

A proposta e simples: pegar o acervo tecnico do AkitaOnRails, indexar com RAG e transformar em um chatbot cômico chamado **Makita Oibaf**.

Não é projeto oficial do Akita e não tenta imitar a pessoa real (Apesar de se inspirar no conteúdo do mesmo). É um experimento de engenharia, contexto e produto. 

### AVISO

**_LLMs ALUCINAM_ então POR FAVOR. NÃO ACHE QUE TUDO O QUE ELA DIZER é completamente verdadeiro e fidedigno.**

## O que tem aqui

- `akita-rag`: frontend Next.js
- `akita-rag-min`: backend Fastify + pgvector
- `external`: espelho local opcional do conteúdo do blog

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

## Futuras implementações

- melhorar observabilidade do backend
- subir autenticação para rotas admin
- evoluir o Makita para fluxo de pair programming

## Licenca

MIT. Veja [LICENSE](LICENSE).
