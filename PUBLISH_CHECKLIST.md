# Checklist Final de Publicação

## 1. Segurança

- [x] Confirmar que nao existe chave real em arquivos `.env`
- [x] Rodar varredura de secrets no workspace
- [x] Validar que `external/akitaonrails.github.io` nao esta sendo versionado
- [x] Revisar rotas administrativas e limitar acesso em producao

## 2. Qualidade tecnica

- [x] Backend: `cd akita-rag-min && npm test`
- [x] Frontend: `cd akita-rag && npm run lint`
- [x] Frontend: `cd akita-rag && npm run build`
- [ ] Smoke test com `docker compose up --build`

## 3. Documentacao

- [x] README raiz atualizado com proposta, stack e quickstart
- [x] READMEs de frontend e backend coerentes entre si
- [x] SECURITY.md com politica de divulgacao e segredos
- [x] LICENSE MIT presente

## 4. Open-source readiness

- [ ] Criar repositorio remoto no GitHub
- [ ] Configurar descricao, topicos e homepage
- [ ] Publicar primeiras issues (roadmap / bugs / contrib)
- [ ] (Opcional) Adicionar CONTRIBUTING.md e CODE_OF_CONDUCT.md

## 5. Release inicial

- [x] Commit inicial organizado
- [ ] Tag `v0.1.0`
- [ ] Publicar Release Notes com objetivo do projeto
