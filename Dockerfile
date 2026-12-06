# syntax=docker.io/docker/dockerfile:1

FROM node:22.23.4-alpine AS base

# Install dependencies only when needed
FROM base AS deps
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json yarn.lock .npmrc* ./
RUN yarn install --frozen-lockfile


# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next.js collects completely anonymous telemetry data about general usage.
# Learn more here: https://nextjs.org/telemetry
ENV NEXT_TELEMETRY_DISABLED=1

# NEXT_PUBLIC_CMS_API_URL is safe to pass as a build arg. CMS_API_TOKEN must be
# passed as a BuildKit secret: --secret id=cms_api_token,env=CMS_API_TOKEN
ARG NEXT_PUBLIC_CMS_API_URL=https://cms.makeitfunny.es
ENV NEXT_PUBLIC_CMS_API_URL=${NEXT_PUBLIC_CMS_API_URL}
ARG NEXT_PUBLIC_ANALYTICS_URL=""
ARG NEXT_PUBLIC_ANALYTICS_WEBSITE_ID=""
ENV NEXT_PUBLIC_ANALYTICS_URL=${NEXT_PUBLIC_ANALYTICS_URL}
ENV NEXT_PUBLIC_ANALYTICS_WEBSITE_ID=${NEXT_PUBLIC_ANALYTICS_WEBSITE_ID}

RUN --mount=type=secret,id=cms_api_token,required=true \
  export CMS_API_TOKEN="$(cat /run/secrets/cms_api_token)"; \
  yarn build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Pass at runtime (docker run -e ...), never bake them into the image:
#   CMS_API_TOKEN      pages refresh in the background with fresh CMS data
#   REVALIDATE_SECRET  lets the Strapi webhook refresh them at once

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000

# server.js is created by next build from the standalone output
# https://nextjs.org/docs/pages/api-reference/config/next-config-js/output
ENV HOSTNAME="0.0.0.0"
CMD ["node", "server.js"]
