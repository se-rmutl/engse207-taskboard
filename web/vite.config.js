// ค่าตั้งของ Vite ในขั้นที่ 2–4 ของครั้งที่ 5 · Vite ทำหน้าที่ web server ส่งไฟล์ในโฟลเดอร์ web
// ขั้นที่ 5 จะรับไฟล์นี้ฉบับที่แปลง React ได้มาแทน
import { defineConfig } from "vite";

export default defineConfig({
  appType: "mpa",        // ขอที่อยู่ที่ไม่มีไฟล์ ให้ตอบ 404 (ค่าปกติของ Vite จะส่ง index.html กลับไปแทน)
  server: {
    port: 5173,
    strictPort: true,
    watch: { usePolling: true, interval: 300 },   // แก้ไฟล์บนเครื่องเราแล้ว container เห็นทันที
  },
});
