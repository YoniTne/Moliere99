FROM node:lts-alpine

WORKDIR /usr/src/app

COPY package.json package-lock.json ./

RUN npm si

COPY . .

CMD ["sh", "-c", "npm run db:deploy && npm run dev"]