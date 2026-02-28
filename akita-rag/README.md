# Pergunte ao Makita (frontend)

Este e o frontend que eu montei em Next.js para conversar com o backend RAG do projeto.

## Intencao

A interface foi pensada para apresentar a ideia de forma publica:

- chatbot do personagem **Makita Oibaf**;
- tom comico com base tecnica;
- citacao de fontes do acervo indexado;
- convite discreto de apoio ao projeto nas primeiras interacoes.

## Stack

- Next.js 14 + TypeScript
- TailwindCSS
- Framer Motion
- componentes no estilo shadcn/ui

## Ambiente

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_API_BASE_URL=/api
INTERNAL_API_BASE_URL=http://localhost:3000
```

## Rodando

```bash
npm install
npm run dev
```

## Validacao

```bash
npm run lint
npm run build
```

## Deploy

Ja deixei pronto para hospedagem Node/container:

- `output: "standalone"`
- rota proxy interna `/api/[...path]`
- headers basicos de seguranca

## Observacao

Chave de API nao entra no frontend. Tudo sensivel fica no backend.
