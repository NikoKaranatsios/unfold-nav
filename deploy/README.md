# Showcase deployment

The public demo is at [unfold-nav.romagnolo.eu](https://unfold-nav.romagnolo.eu).
It serves `index.html`, `site.html` and hashed assets built by `pnpm build:showcase`.
The npm library and this website are separate artifacts.

## Container

The Dockerfile builds the static site with Node 24 and the project's pinned pnpm
version, then serves it with the official Caddy image. Both base images are
pinned by digest. Update each tag and digest together after reviewing upstream
security releases. The pinned Caddy image bundles `golang.org/x/net` v0.60.0.

The server runs as UID 1000 on port 8080, with a read-only filesystem and a
`/health` endpoint. HTML revalidates on each visit. Hashed assets can be cached
for a year. Missing files return 404.

The CI smoke test waits for `/health`, then checks `/` and `/site.html` from
inside the container.

To try the image locally:

```bash
docker build -t unfold-nav-showcase .
docker run --rm --read-only --cap-drop ALL --security-opt no-new-privileges \
  --tmpfs /tmp:size=16m,mode=1777 -p 127.0.0.1:8080:8080 unfold-nav-showcase
```

For self-hosting, route HTTPS through your reverse proxy to the container's port
8080 and use `/health` for readiness checks. `docker compose up --build` starts
the service without publishing a host port. Keep the previously tested image
available so you can roll back by redeploying it.
