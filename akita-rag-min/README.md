# akita-rag-min (backend)

Este e o backend RAG que eu uso para alimentar o frontend "Pergunte ao Makita".

## O que ele faz

- ingestao de conteudo do AkitaOnRails
- chunking + embeddings
- retrieval por similaridade (pgvector)
- resposta de chat com fontes

## Subir stack completa

```bash
cd akita-rag-min
cp .env.example .env
docker compose up --build
```

Endpoints locais:

- Frontend: `http://localhost:3001`
- API: `http://localhost:3000`
- Postgres: `localhost:5432`

## Configurar provider OpenAI

No `.env`:

```env
LLM_PROVIDER=openai
OPENAI_API_KEY=YOUR_KEY_HERE
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_EMBED_MODEL=text-embedding-3-small
```

## Comandos uteis

```bash
curl -X POST http://localhost:3000/admin/ingest/run
curl -X POST http://localhost:3000/admin/scrape/full
curl -X POST http://localhost:3000/admin/reindex
curl http://localhost:3000/admin/status
```

## Testes

```bash
npm test
```

## Regra de ouro de seguranca

Nenhuma chave real deve ir para git. Se vazou, eu rotaciono imediatamente.
