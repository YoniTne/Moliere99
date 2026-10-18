FROM node:lts-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

RUN --mount=type=secret,id=DATABASE_URL \
    --mount=type=secret,id=POSTGRES_USER \
    --mount=type=secret,id=POSTGRES_PASSWORD \
    --mount=type=secret,id=POSTGRES_DB \
    --mount=type=secret,id=BETTER_AUTH_SECRET \
    export DATABASE_URL=$(cat /run/secrets/DATABASE_URL) && \
    npm run build

EXPOSE 6543
EXPOSE 6544
# Lance les 3 processus (API secrète, API publique, serveur de jeu), voir "start" dans package.json
CMD ["npm", "start"]