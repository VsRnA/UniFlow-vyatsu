FROM node:24-alpine
WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev
COPY . .

CMD ["sh", "-c", "npm run db:migrate && exec npm start"]
