FROM node:24-alpine
ENV TZ=Europe/Moscow
WORKDIR /app

COPY UniFlow-backend/package*.json ./
RUN npm install --omit=dev
COPY UniFlow-backend/ ./
COPY service-integration/schemas/ /service-integration/schemas/

EXPOSE 3001
CMD ["sh", "-c", "npm run migrate && exec npm start"]
