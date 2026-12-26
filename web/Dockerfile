# Task Board · v3 N-Tier · tier ที่ 1: web
# image นี้มี Node.js กับ Vite ซึ่งทำหน้าที่ web server: เปิดพอร์ต 5173 แล้วส่งไฟล์หน้าเว็บให้เบราว์เซอร์
# ไฟล์หน้าเว็บถูก mount จากเครื่องเราเข้าไป (ดู docker-compose.yml)
# หมายเหตุ: JavaScript ของหน้าเว็บทำงานในเบราว์เซอร์ ไม่ได้ทำงานใน container นี้
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev"]
