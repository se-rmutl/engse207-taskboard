# Task Board · v3 N-Tier · tier ที่ 1: web
# image นี้มี Node.js กับ Vite สำหรับรัน React ระหว่างพัฒนา
# โค้ดจริงถูก mount จากเครื่องเราเข้าไป (ดู docker-compose.yml)
# หมายเหตุ: JavaScript ของหน้าเว็บรันใน "เบราว์เซอร์ของเรา" ไม่ได้รันใน container นี้
#          container นี้แค่ส่งไฟล์หน้าเว็บให้เบราว์เซอร์
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev"]
