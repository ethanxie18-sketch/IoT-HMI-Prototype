FROM node:20-alpine AS deps
WORKDIR /app
COPY packages/shared ./packages/shared
COPY apps/backend/package*.json ./apps/backend/
RUN npm install --prefix ./apps/backend

FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/apps/backend/node_modules ./apps/backend/node_modules
COPY packages/shared ./packages/shared
COPY apps/backend ./apps/backend
RUN npm run build --prefix ./apps/backend

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY packages/shared ./packages/shared
COPY apps/backend/package*.json ./apps/backend/
RUN npm install --omit=dev --prefix ./apps/backend
COPY --from=build /app/apps/backend/dist ./apps/backend/dist
EXPOSE 3000
CMD ["node", "apps/backend/dist/main.js"]
