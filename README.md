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

Projeto open-source de um app RAG com LLM para responder perguntas com base no acervo do blog AkitaOnRails.

## Proposta

Este projeto e uma brincadeira tecnica com um alter ego ficticio: **Makita Oibaf**.

- Inspirado no estilo editorial tecnico do universo AkitaOnRails.
- Baseado em postagens extraidas/indexadas para RAG.
- Foco em engenharia de contexto, citacao de fontes e UX de chat.
- Visao futura: evoluir para um assistente de pair programming inspirado nesse acervo.

Este projeto **nao e oficial** e **nao representa o autor real**. Use como experimento tecnico.

## Estrutura

- `akita-rag`: frontend Next.js (chat UI, admin UI e proxy interno)
- `akita-rag-min`: backend Fastify (ingestao, indexacao, retrieval e respostas)
- `external`: espelho local opcional do blog para descoberta adicional de conteudo

## Quickstart

```bash
cd akita-rag-min
cp .env.example .env
docker compose up --build
```

Servicos:

- Frontend: `http://localhost:3001`
- Backend: `http://localhost:3000`
- Postgres/pgvector: `localhost:5432`

## Segurança de chaves

- Nunca versionar `.env` com credenciais reais.
- Configure chaves apenas no backend.
- Se houver exposicao, rotacione imediatamente no provedor.
- O repo externo `external/akitaonrails.github.io` esta ignorado no git.

## Licença

Distribuido sob a licença MIT. Veja [LICENSE](LICENSE).
