# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package and lock files, install deps
COPY package.json package-lock.json* ./
RUN npm ci

# Copy source files
COPY . .

# Build app
RUN npm run build

# Run stage
FROM node:18-alpine AS runner

WORKDIR /app

# Copy build output + deps
COPY --from=builder /app/.output ./ .
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000
ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

# Nuxt 3 production start
CMD ["node", ".output/server/index.mjs"]
