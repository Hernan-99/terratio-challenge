FROM node:24-alpine

WORKDIR /application

RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

COPY application/api/package.json application/api/package.json
COPY application/pwa/package.json application/pwa/package.json

RUN pnpm install --frozen-lockfile --filter @terratio-challenge/pwa...

COPY application/pwa application/pwa

ARG NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
ARG NEXT_PUBLIC_MAPTILER_KEY

ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_PUBLIC_MAPTILER_KEY=${NEXT_PUBLIC_MAPTILER_KEY}
ENV NEXT_TELEMETRY_DISABLED=1

RUN pnpm --filter @terratio-challenge/pwa build

ENV NODE_ENV=production

EXPOSE 3000

CMD ["pnpm", "--filter", "@terratio-challenge/pwa", "start", "--hostname", "0.0.0.0"]
