FROM node:20-slim

WORKDIR /app

COPY package.json ./
COPY packages/shared ./packages/shared
COPY apps/api ./apps/api

RUN npm install --workspace=packages/shared --workspace=apps/api

ENV NODE_ENV=production

EXPOSE 3000

CMD ["node", "apps/api/src/index.js"]
