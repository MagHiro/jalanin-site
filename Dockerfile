FROM node:24-bookworm-slim
WORKDIR /app
RUN npm install --global pnpm@12.9.1
COPY --chmod=644 package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY --chmod=u=rwX,go=rX . .
RUN PAYLOAD_SECRET=build-only-placeholder pnpm build && mkdir -p media && chown -R node:node .next media
ENV NODE_ENV=production
USER node
EXPOSE 3000
CMD ["sh", "-c", "node scripts/check-production-env.mjs && ./node_modules/.bin/payload migrate && exec ./node_modules/.bin/next start --hostname 0.0.0.0"]
