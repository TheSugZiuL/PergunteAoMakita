# Security Policy

## Reporting

If you find a vulnerability, open a private report to the maintainer before public disclosure.

## Secrets

- Never commit `.env` files with real credentials.
- Use `.env.example` as template only.
- Keep provider API keys only in backend/server runtime variables.
- Rotate keys immediately if a credential is ever exposed.

## Deployment baseline

- Run frontend and backend behind HTTPS.
- Restrict admin routes (`/admin`) in production by network and auth controls.
- Keep dependencies updated and run `npm audit` regularly.
