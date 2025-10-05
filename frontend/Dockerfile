# Stage 1: Install dependencies
FROM node:18-alpine AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile

# Stage 2: Build the application
FROM deps AS builder
WORKDIR /app
COPY . .

# --- THIS IS THE KEY CHANGE ---
# 1. Declare the build argument that we will receive from docker-compose
ARG NEXT_PUBLIC_API_URL
# 2. Make it available as an environment variable for the 'pnpm run build' command
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
# -----------------------------

RUN pnpm run build

# Stage 3: Final production image
FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN npm install -g pnpm
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

# --- THIS IS ALSO NEEDED ---
# The runtime container also needs the variable
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
# --------------------------

EXPOSE 3000
CMD ["pnpm", "start"]