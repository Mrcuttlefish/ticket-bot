# syntax=docker/dockerfile:1

# Base images are pinned by digest, so every build uses the same, known images, and their names are fully
# qualified for Podman, which doesn't guess a registry for short names. When updating them (e.g. for a Node.js
# security release), change the tag and the digest together.
FROM docker.io/oven/bun:1@sha256:3aa040e5445efa09d75bb428a64ba50db13e2b3ac9b6b0c7f145615f62b2ee18 AS builder

WORKDIR /build

# no `COPY --link`: Podman before 5.x (e.g. Ubuntu 24.04's 4.9) can't build it, and it only helps the cache
COPY scripts scripts
RUN chmod +x ./scripts/start.sh

COPY package.json bun.lock ./

RUN CI=true bun install --production --frozen-lockfile

COPY . .

# Node.js 22.23.5 on Alpine 3.24. Alpine 3.20 reached its end of life on 1 April 2026 and its node:22 image
# stopped at Node.js 22.16.0, which misses seven Node.js security releases.
FROM docker.io/library/node:22-alpine3.24@sha256:1314fb30ec37592d5845e5a160d522c0e680972aa534549940b8d73bde88481a AS runner
LABEL org.opencontainers.image.source=https://github.com/discord-tickets/bot \
	org.opencontainers.image.description="The most popular open-source ticket bot for Discord." \
	org.opencontainers.image.licenses="GPL-3.0-or-later"

# no curl: the healthcheck uses node, so the image doesn't need another network tool

RUN adduser --disabled-password --home /home/container container
RUN mkdir /app \
	&& chown container:container /app \
	&& chmod -R 777 /app

RUN mkdir -p /home/container/user /home/container/logs \
    && chown -R container:container /home/container

# `tickets <command>` runs a console command (e.g. `tickets commands publish`) in the running bot, without attaching
# to it: `docker compose exec bot tickets commands publish`, or `podman compose exec bot ...`
RUN printf '#!/bin/sh\nexec node /app/scripts/console.js "$@"\n' > /usr/local/bin/tickets \
	&& chmod 755 /usr/local/bin/tickets

USER container
# PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING: Prisma's checksum host sometimes returns 403,
# which stopped containers from starting (upstream #640)
ENV USER=container \
	HOME=/home/container \
	NODE_ENV=production \
	HTTP_HOST=0.0.0.0 \
	DOCKER=true \
	PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING=1

WORKDIR /home/container

COPY --from=builder --chown=container:container --chmod=777 /build /app

ENTRYPOINT [ "/app/scripts/start.sh" ]
# Podman only keeps a HEALTHCHECK from Docker-format images: build with `podman build --format docker`, or use
# the healthcheck in docker-compose.yml
HEALTHCHECK --interval=15s --timeout=5s --start-period=60s \
	CMD node -e "fetch('http://localhost:'+process.env.HTTP_PORT+'/status').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
