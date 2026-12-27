FROM node:24-alpine
WORKDIR /app
COPY UniFlow-backend/package*.json ./
RUN npm install --omit=dev
WORKDIR /university
COPY service-university/package*.json ./
RUN npm install --omit=dev
COPY service-university/ ./
COPY service-academic/services/scheduleEntryKey.js ./services/scheduleEntryKey.js
COPY service-academic/services/studentCatalog.js ./services/studentCatalog.js
COPY service-academic/services/taskCatalog.js ./services/taskCatalog.js
COPY service-academic/services/gradeCatalog.js ./services/gradeCatalog.js
COPY service-academic/services/databaseLab.js ./services/databaseLab.js
WORKDIR /app
COPY UniFlow-backend/ ./
COPY service-integration/schemas/ /service-integration/schemas/
COPY infrastructure/demo/*.mjs /fixtures/
COPY UniFlow-frontend/public/favt-lab-3.txt /fixtures/
CMD ["node", "/fixtures/bootstrap.mjs"]
