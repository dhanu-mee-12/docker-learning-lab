# syntax=docker/dockerfile:1

# Build stage: install exactly what package-lock.json declares.
FROM node:22-alpine AS build
WORKDIR /app

COPY app/package*.json ./
RUN npm ci --omit=dev

COPY app/src ./src
COPY app/public ./public

# Runtime stage: copy only production dependencies and application files.
FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package*.json ./
COPY --from=build /app/src ./src
COPY --from=build /app/public ./public

USER node
EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "src/server.js"]
