# Build from the Nx workspace root. Keep the dev image lean: copy only this
# microservice plus the workspace files Nx/pnpm need, no `pnpm fetch` store and
# no prebuild (`nx serve` generates Prisma + builds at startup). The mounted src
# keeps hot reload working like the other services.
FROM node:24-alpine
RUN apk add --no-cache openssl libc6-compat
RUN corepack enable && corepack prepare pnpm@12.21.0 --activate
WORKDIR /usr/src/app
ENV NODE_ENV=development HUSKY=0 NX_ISOLATE_PLUGINS=false NX_DAEMON=true
# Do NOT copy the root tsconfig.json: it references every project in the
# workspace and Nx sync fails when the other packages are not present.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml nx.json tsconfig.base.json \
  webpack.app.config.js webpack.lib.config.js eslint.config.mjs jest.config.ts jest.preset.js ./
COPY libs ./libs
COPY apps/tenants-ms ./apps/tenants-ms
# Dev image runs as root: Nx can write caches without a recursive chown of
# the whole workspace (several GB), which made builds very slow.
EXPOSE 5000
