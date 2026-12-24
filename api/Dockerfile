# Task Board · v3 N-Tier · tier ที่ 2: api
# image นี้มี Node.js และ dependency ของแอป ส่วนโค้ดจริงถูก mount จากเครื่องเราเข้าไป (ดู docker-compose.yml)
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]
