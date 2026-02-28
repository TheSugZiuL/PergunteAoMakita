# Checklist de Publicacao (SugZiuL)

Este arquivo e meu guia de fechamento antes de abrir release.

## Seguranca

- [x] revisar `.env` para garantir que nao ficou chave real
- [x] rodar busca de secrets no workspace
- [x] confirmar que `external/akitaonrails.github.io` esta ignorado
- [x] endurecer configuracoes de proxy e headers

## Qualidade tecnica

- [x] backend testando (`cd akita-rag-min && npm test`)
- [x] frontend lint ok (`cd akita-rag && npm run lint`)
- [x] frontend build ok (`cd akita-rag && npm run build`)
- [ ] smoke final com `docker compose up --build`

## Documentacao

- [x] README raiz com proposta real do projeto
- [x] README frontend com foco em deploy e seguranca
- [x] README backend com execucao e operacao
- [x] licenca MIT publicada

## Publicacao GitHub

- [ ] criar repo remoto
- [ ] configurar descricao e topicos
- [ ] abrir primeiras issues (roadmap / bugs)
- [ ] publicar release `v0.1.0`
