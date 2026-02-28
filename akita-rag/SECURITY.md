# Security Notes (by SugZiuL)

Este arquivo resume como eu trato seguranca neste projeto.

## Como reportar

Se encontrar vulnerabilidade, me avise em canal privado antes de divulgar publicamente.

## Segredos

- nunca commitar `.env` com credencial real
- usar `.env.example` so como modelo
- manter chaves apenas no runtime do backend
- rotacionar imediatamente se houver exposicao

## Baseline de producao

- usar HTTPS no frontend e backend
- proteger rotas admin por rede e autenticacao
- revisar dependencias periodicamente (`npm audit`)
