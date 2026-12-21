FROM node:24-alpine
ENV TZ=Europe/Moscow
WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev
COPY . .

EXPOSE 3001
CMD ["sh", "-c", "npm run migrate && exec npm start"]
