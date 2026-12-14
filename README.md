# Akaar CMS

Shopify-style multi-store platform for Akaar storefronts: one app serves the admin panel and every client store. See [CLAUDE.md](CLAUDE.md) for architecture and conventions.

## Setup

```bash
pnpm install
cp .env.example .env   # set DATABASE_URL, ENCRYPTION_KEY, ROOT_DOMAIN
pnpm db:emit
pnpm prisma db update
pnpm dev
```

- Admin panel: http://localhost:3000/admin
- A store: http://&lt;store-slug&gt;.localhost:3000

## Production

Run behind a reverse proxy that terminates TLS for every store domain. With Caddy:

```
{
  on_demand_tls {
    ask http://localhost:3000/api/domains/check
  }
}

https:// {
  tls {
    on_demand
  }
  reverse_proxy localhost:3000
}
```

Point `ROOT_DOMAIN` and `*.ROOT_DOMAIN` (wildcard) DNS at the server. Store owners point their own domains at `STORE_CNAME_TARGET` (subdomains) or `STORE_IP` (root domains).
