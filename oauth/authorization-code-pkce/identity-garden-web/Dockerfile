FROM node:24-alpine AS build
WORKDIR /workspace
RUN corepack enable
COPY identity-garden-web/package.json identity-garden-web/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY identity-garden-web/ .
RUN pnpm build

FROM nginx:1.29-alpine
COPY identity-garden-web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/dist /usr/share/nginx/html
EXPOSE 80
