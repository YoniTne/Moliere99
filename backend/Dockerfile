FROM node:lts-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

ENV DATABASE_URL="postgresql://johndoe:randompassword@localhost:5432/mydb?schema=public"

RUN npx prisma generate
RUN npm run build

EXPOSE 6543
CMD ["node", "dist/src/server.js"]