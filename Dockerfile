# syntax=docker/dockerfile:1

FROM node:24-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# -----------------------------------------------------------------------------
# 1. Dependências (cache otimizado com BuildKit)
# -----------------------------------------------------------------------------
FROM base AS deps
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci

# -----------------------------------------------------------------------------
# 2. Desenvolvimento (hot reload com Next.js + Turbopack)
# -----------------------------------------------------------------------------
FROM base AS dev
ENV NODE_ENV=development
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node . .

RUN mkdir -p /app/.next && chown node:node /app /app/.next

USER node
EXPOSE 3000

CMD ["npx", "next", "dev", "-H", "0.0.0.0", "-p", "3000"]

# -----------------------------------------------------------------------------
# 3. Build de produção (Next.js standalone)
# -----------------------------------------------------------------------------
FROM deps AS builder
ENV NODE_ENV=production
COPY . .
RUN npm run contract:emit && npm run build

# -----------------------------------------------------------------------------
# 4. Runtime de produção mínimo (usuário não-root)
# -----------------------------------------------------------------------------
FROM base AS runner
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

RUN groupadd --system --gid 1001 nodejs \
 && useradd --system --uid 1001 --gid nodejs nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]
