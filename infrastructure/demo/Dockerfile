FROM node:24-alpine
RUN npm install -g s3rver@3.7.1
CMD ["s3rver", "-a", "0.0.0.0", "-p", "14569", "-d", "/data", "--configure-bucket", "uniflow-demo"]
