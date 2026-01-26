FROM node:lts-alpine

WORKDIR /app

ENV NODE_ENV development
COPY package.json /app

RUN yarn install

COPY . /app

RUN ls -l /app
EXPOSE 6543

CMD [ "node", "index.ts" ]