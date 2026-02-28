# akita-rag-min (backend)

API RAG em Fastify + Postgres/pgvector para alimentar o frontend "Pergunte ao Makita".

## Objetivo

Projeto open-source de estudo e prototipacao:

- chatbot comico (personagem "Makita Oibaf");
- respostas baseadas em dados do blog AkitaOnRails;
- foco tecnico em ingestao, indexacao vetorial e recuperacao com fontes.

Nao representa o autor real e nao deve ser usado como autoridade unica para decisoes criticas.

## Subir backend + db + frontend

```bash
cd akita-rag-min
cp .env.example .env
docker compose up --build
```

URLs:

- Frontend Next.js: `http://localhost:3001`
- Backend API: `http://localhost:3000`
- Postgres: `localhost:5432`

## Backend only

```bash
docker compose up --build db app
```

## Ambiente (OpenAI)

No `.env`:

```env
LLM_PROVIDER=openai
OPENAI_API_KEY=YOUR_KEY_HERE
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_EMBED_MODEL=text-embedding-3-small
EMBEDDING_DIM=768
```

Apos trocar provider/modelo de embeddings:

```bash
curl -X POST http://localhost:3000/admin/reindex
```

## Ingest / scrape

```bash
curl -X POST http://localhost:3000/admin/ingest/run
curl -X POST http://localhost:3000/admin/scrape/full
curl -X POST http://localhost:3000/admin/reindex
curl http://localhost:3000/admin/status
```

## Repo do blog (melhor cobertura)

```bash
cd ..
git clone https://github.com/akitaonrails/akitaonrails.github.io.git external/akitaonrails.github.io
```

No `.env` (fora do Docker):

```env
ENABLE_REPO_DISCOVERY=true
BLOG_REPO_PATH=../external/akitaonrails.github.io
BLOG_REPO_AUTO_SYNC=false
REPO_SYNC_ON_INCREMENTAL=true
REPO_SYNC_MAX_ITEMS_PER_RUN=200
```

## Testes

```bash
npm test
```

## Seguranca

- Nunca publique `.env` com chaves reais.
- Use apenas `.env.example` como template.
- Rotacione a chave imediatamente em caso de exposicao.
- Restrinja rotas administrativas em producao (`/admin/*`).
- `.env` e `.env.*` estao bloqueados em `.gitignore` e `.dockerignore`.
