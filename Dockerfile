# Demo por defecto. Para calificar entregas reales, pasa la clave como secreto de build:
#   GEMINI_API_KEY=... docker build --secret id=GEMINI_API_KEY -t code-reviewer .
# Vite incrusta la clave en el JavaScript: esa imagen es solo para tu equipo, no la publiques.
FROM node:24-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yam[l] ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN --mount=type=secret,id=GEMINI_API_KEY,env=GEMINI_API_KEY pnpm build

FROM nginxinc/nginx-unprivileged:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
