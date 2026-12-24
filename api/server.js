// =====================================================================
// Task Board · รุ่น v3 N-Tier · tier ที่ 2: api
// ---------------------------------------------------------------------
// v3 แยกระบบเป็น 3 tier ที่รันคนละ container คุยกันผ่านเครือข่าย
//
//   web  (tier 1)  React ในเบราว์เซอร์   http://localhost:5173   โฟลเดอร์ web/
//   api  (tier 2)  ไฟล์นี้ Express       http://localhost:3003   โฟลเดอร์ api/
//   db   (tier 3)  PostgreSQL           localhost:5443          โฟลเดอร์ db/
//
// ข้างในยังแบ่ง 3 ชั้นเหมือน v2 ทุกบรรทัด (layer ไม่เปลี่ยน ที่เปลี่ยนคือ tier)
//   src/routes/        ชั้นรับคำขอ   อ่าน req → เรียก service → ตอบ status code
//   src/services/      ชั้นกฎของงาน  ตรวจกฎทั้งหมด ไม่รู้จัก HTTP
//   src/repositories/  ชั้นข้อมูล    คำสั่ง SQL ทั้งหมด
//
// สิ่งที่ต่างจาก v2: ไม่เสิร์ฟหน้าเว็บแล้ว (ย้ายไป web/) และต้องอนุญาต CORS
// เพราะหน้าเว็บมาจาก origin อื่น (port 5173) แต่เรียก api ที่ port 3003
// =====================================================================

const express = require("express");
const db = require("./src/db");
const tasksRoutes = require("./src/routes/tasks.routes");
const membersRoutes = require("./src/routes/members.routes");
const summaryRoutes = require("./src/routes/summary.routes");

const app = express();
const PORT = Number(process.env.PORT || 3000);

// origin ของหน้าเว็บที่ยอมให้เรียก api นี้ (ตั้งใน docker-compose.yml)
// origin = scheme + host + port เช่น http://localhost:5173 · port ต่างกันก็นับเป็นคนละ origin
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:5173";

// ---------------------------------------------------------------------
// ส่วนที่ 1 · ตั้งค่าแอป
// ---------------------------------------------------------------------
app.use(express.json());

// บันทึกทุกคำขอ ลง log (ดูได้ด้วย docker compose logs -f api)
// origin บอกว่าคำขอมาจากหน้าเว็บที่ไหน (curl ไม่ส่ง origin จึงขึ้น -)
app.use((req, res, next) => {
  const started = Date.now();
  res.on("finish", () => {
    const ms = Date.now() - started;
    const origin = req.headers.origin || "-";
    console.log(`[api] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms} ms) origin=${origin}`);
  });
  next();
});

// ---------------------------------------------------------------------
// ส่วนที่ 2 · CORS (Cross-Origin Resource Sharing)
// เบราว์เซอร์จะยอมให้ JavaScript ของหน้าเว็บอ่านคำตอบจาก origin อื่น
// ก็ต่อเมื่อคำตอบมี header Access-Control-Allow-Origin ตรงกับ origin ของหน้าเว็บ
// คำขอที่มี Content-Type: application/json หรือใช้ PATCH/DELETE เบราว์เซอร์จะถามก่อนด้วย OPTIONS (preflight)
// curl และ tools/check/run.sh ไม่ถูก CORS กัน เพราะ CORS เป็นกติกาของเบราว์เซอร์
// ---------------------------------------------------------------------
app.use((req, res, next) => {
  if (req.headers.origin === CORS_ORIGIN) {
    res.set("Access-Control-Allow-Origin", CORS_ORIGIN);
    res.set("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE");
    res.set("Access-Control-Allow-Headers", "Content-Type");
    res.set("Vary", "Origin");
  }
  if (req.method === "OPTIONS") return res.status(204).end();
  next();
});

// ---------------------------------------------------------------------
// ส่วนที่ 3 · หน้าแรกของ api และตรวจสุขภาพระบบ
// ---------------------------------------------------------------------
app.get("/", (req, res) => {
  res.json({ service: "Task Board api (v3 N-Tier)", web: CORS_ORIGIN, health: "/api/health" });
});

app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({ api: "ok", db: "ok", time: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ api: "ok", db: "down", error: err.message });
  }
});

// ---------------------------------------------------------------------
// ส่วนที่ 4 · ผูก routes ของแต่ละโมดูล (เหมือน v2)
// ---------------------------------------------------------------------
app.use("/api", tasksRoutes);     // /api/tasks ทั้งหมด
app.use("/api", membersRoutes);   // GET /api/members
app.use("/api", summaryRoutes);   // GET /api/summary

// ---------------------------------------------------------------------
// ส่วนที่ 5 · ตัวจัดการ error สุดท้าย
// ---------------------------------------------------------------------
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "ข้อมูลที่ส่งมาไม่ใช่ JSON ที่ถูกรูปแบบ" });
  }
  console.error(`[api] ${req.method} ${req.originalUrl} failed:`, err.message);
  res.status(500).json({ error: "เกิดข้อผิดพลาดในระบบ" });
});

// ---------------------------------------------------------------------
// ส่วนที่ 6 · เริ่มทำงาน
// ---------------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`[api] Task Board v3 api listening on port ${PORT} · CORS origin ${CORS_ORIGIN}`);
});
