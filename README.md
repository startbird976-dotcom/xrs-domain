# XRS Network v1 — Web Resolver

This is a private naming-network starter using Cloudflare Workers + KV.
**Important:** `.xrs` is not a public ICANN TLD. This web portal looks up names in the XRS registry and redirects to registered HTTPS destinations. It does not make `.xrs` resolve in ordinary public DNS.

## Deploy
1. Create a Cloudflare account: https://dash.cloudflare.com/sign-up
2. Create a Worker named `xrs-registry`.
3. Create a KV namespace named `XRS_DOMAINS` and bind it to the Worker with that exact binding name.
4. Add a Worker secret named `XRS_ADMIN_KEY`. Never put this secret in GitHub.
5. Deploy `worker/src/index.js` as Worker code and copy its `workers.dev` URL.
6. Put that URL in `web/app.js` where `XRS_API` is defined.
7. Publish the contents of `web/` as a static site (GitHub Pages can serve it from repository root; copy the three files in `web/` to root for the simplest setup).
8. Open `admin/index.html` on a trusted device, enter the Worker URL and admin secret, then register domains.

## API
- `GET /api/health`
- `GET /api/domains`
- `GET /api/resolve?name=zeros.xrs`
- `POST /api/domains` (Bearer admin key; JSON `{ "name":"zeros.xrs", "target":"https://example.com" }`)
- `DELETE /api/domains/zeros.xrs` (Bearer admin key)

The starter uses a shared admin secret and is for initial testing only. Before production, add proper authentication, rate limiting, audit logs, abuse reporting, and stronger authorization. Only HTTPS destinations are accepted.
