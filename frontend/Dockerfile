FROM node:lts-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install --legacy-peer-deps
COPY . .
# Astro fige les URL dans le build : docker build --build-arg PUBLIC_API_URL=http://IP:6543 ...
ARG PUBLIC_API_URL
ARG PUBLIC_WS_URL
ARG API_URL
RUN npm run build

FROM node:lts-alpine AS runtime
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules

ENV HOST=0.0.0.0
ENV PORT=4321
EXPOSE 4321
CMD ["node", "./dist/server/entry.mjs"]