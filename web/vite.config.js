// Vite: เครื่องมือรัน React ระหว่างพัฒนา (dev server ที่ port 5173) และ build เป็นไฟล์ static
// ค่าที่ขึ้นต้นด้วย VITE_ ใน environment (เช่น VITE_API_URL จาก docker-compose.yml)
// จะอ่านได้ในโค้ดเป็น import.meta.env.VITE_API_URL · อ่านตอนเริ่ม dev server เท่านั้น
// แก้ค่าแล้วต้องสั่ง docker compose up -d web ใหม่ ไม่ใช่แค่ reload หน้าเว็บ
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // แก้ไฟล์ในเครื่องเรา (mount เข้า container) แล้วหน้าเว็บเปลี่ยนทันที
    watch: { usePolling: true, interval: 300 },
  },
});
