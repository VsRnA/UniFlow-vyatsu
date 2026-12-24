FROM node:24-alpine
RUN apk add --no-cache ca-certificates && update-ca-certificates
ENV NODE_USE_SYSTEM_CA=1
WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev
COPY . .

CMD ["sh", "-c", "npm run db:migrate && exec npm start"]
