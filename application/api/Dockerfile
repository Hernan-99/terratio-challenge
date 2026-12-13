FROM node:24-bookworm-slim

WORKDIR /application

RUN npm install -g pnpm@11.19.0

COPY . .

RUN pnpm install --frozen-lockfile

RUN pnpm --filter @terratio-challenge/api build

ENV NODE_ENV=production

WORKDIR /application/application/api

RUN mkdir -p uploads && chown -R node:node uploads

USER node
EXPOSE 3001
CMD ["sh", "-c", "./node_modules/.bin/typeorm migration:run -d dist/database/data-source.js && node dist/database/seeds/fields.seed.js && exec node dist/main.js"]
