FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache wget mongodb-tools

FROM base AS deps
COPY package.json ./
RUN npm install --production

FROM base AS runner
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN mkdir -p uploads/screenshots uploads/bundle

EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD wget -qO- http://localhost:5000/health || exit 1

CMD ["node", "src/server.js"]
