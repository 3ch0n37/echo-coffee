# Shared base: pin the exact Bun + Alpine version for reproducible builds.
FROM oven/bun:1.3.14-alpine AS base

# --- deps: install dependencies from the lockfile only (cached layer) ---
FROM base AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# --- builder: build the Next.js app in standalone mode ---
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Don't phone home during the build.
ENV NEXT_TELEMETRY_DISABLED=1
RUN bun run build

# --- runner: minimal production image ---
FROM base AS runner
LABEL org.opencontainers.image.source=https://github.com/3ch0n37/echo-coffee
LABEL org.opencontainers.image.description="A simple coffee tracker application"

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Run as the unprivileged user that ships with the Bun image.
USER bun

# Standalone output already contains the minimal node_modules and server.js.
COPY --from=builder --chown=bun:bun /app/.next/standalone ./
# Static assets and public files are not bundled into standalone; copy them in.
COPY --from=builder --chown=bun:bun /app/.next/static ./.next/static
COPY --from=builder --chown=bun:bun /app/public ./public

EXPOSE 3000

CMD ["bun", "server.js"]
