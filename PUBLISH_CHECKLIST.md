# Checklist Final de Publicação

## 1. Segurança

- [ ] Confirmar que nao existe chave real em arquivos `.env`
- [ ] Rodar varredura de secrets no workspace
- [ ] Validar que `external/akitaonrails.github.io` nao esta sendo versionado
- [ ] Revisar rotas administrativas e limitar acesso em producao

## 2. Qualidade tecnica

- [ ] Backend: `cd akita-rag-min && npm test`
- [ ] Frontend: `cd akita-rag && npm run lint`
- [ ] Frontend: `cd akita-rag && npm run build`
- [ ] Smoke test com `docker compose up --build`

## 3. Documentacao

- [ ] README raiz atualizado com proposta, stack e quickstart
- [ ] READMEs de frontend e backend coerentes entre si
- [ ] SECURITY.md com politica de divulgacao e segredos
- [ ] LICENSE MIT presente

## 4. Open-source readiness

- [ ] Criar repositorio remoto no GitHub
- [ ] Configurar descricao, topicos e homepage
- [ ] Publicar primeiras issues (roadmap / bugs / contrib)
- [ ] (Opcional) Adicionar CONTRIBUTING.md e CODE_OF_CONDUCT.md

## 5. Release inicial

- [ ] Commit inicial organizado
- [ ] Tag `v0.1.0`
- [ ] Publicar Release Notes com objetivo do projeto
