FROM node:26-alpine AS base

# Pass a new value to force a full rebuild, e.g. for a new build date (see README)
ARG CACHE_BUST=2026-02-13-v2

FROM base AS toolchain
WORKDIR /app
# Use the Node 26 runtime supplied by the Alpine image.
ENV PNPM_CONFIG_RUNTIME=false
COPY package.json ./
RUN npm install --global --ignore-scripts "$(node -p 'require("./package.json").packageManager')"

# Install dependencies only when needed
FROM toolchain AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# Rebuild the source code only when needed. Continues from deps, because copying
# node_modules between stages takes longer than installing it.
FROM deps AS builder
COPY . .

ARG NEXT_PUBLIC_ADSENSE_ENABLED=0
ARG NEXT_PUBLIC_ADSENSE_SLOT_RESULT
ARG NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM
ENV NEXT_PUBLIC_ADSENSE_ENABLED=${NEXT_PUBLIC_ADSENSE_ENABLED}
ENV NEXT_PUBLIC_ADSENSE_SLOT_RESULT=${NEXT_PUBLIC_ADSENSE_SLOT_RESULT}
ENV NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM=${NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM}
ARG NEXT_PUBLIC_MOMS_CVR=0
ENV NEXT_PUBLIC_MOMS_CVR=${NEXT_PUBLIC_MOMS_CVR}
ARG NEXT_PUBLIC_FEJLSPOR_DSN
ARG NEXT_PUBLIC_FEJLSPOR_RELEASE
ARG NEXT_PUBLIC_FEJLSPOR_COOKIE_FREE_INGEST
# Optional: build the rate pages as of another date (YYYY-MM-DD). Defaults to the build date.
ARG SATS_DATO
# A new value rebuilds the pages with today's date (scripts/minb-aarsskifte.py).
ARG CACHE_BUST
# Keep Turbopack's compile cache between builds, but drop the data cache, so
# every build prerenders with freshly fetched rates and prices.
RUN --mount=type=cache,id=beregner-dk-next,target=/app/.next/cache,sharing=locked \
    rm -rf .next/cache/fetch-cache && pnpm run typecheck:app && pnpm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Read by src/lib/fejlspor/server-filter.ts when the server reports its first error
COPY --from=builder /app/vendor/fejlspor-filter ./vendor/fejlspor-filter

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
