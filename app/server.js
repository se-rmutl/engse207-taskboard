// =====================================================================
// Task Board · รุ่น v1 Monolith
// ---------------------------------------------------------------------
// แอปนี้ตั้งใจเขียนแบบ "ทุกอย่างอยู่ในที่เดียว" เพื่อใช้เป็นจุดเริ่มต้นของรายวิชา
//   - เสิร์ฟหน้าเว็บ (ไฟล์ในโฟลเดอร์ public/)
//   - รับคำขอ HTTP ของ API
//   - ตรวจกฎของงาน (business rules)
//   - เขียนคำสั่ง SQL คุยกับ PostgreSQL
// ทั้งหมดรันเป็น process เดียว ติดตั้งเป็นหน่วยเดียว นี่คือ Monolith
// ในครั้งที่ 4 เราจะแยกไฟล์นี้เป็นชั้น (routes / services / repositories)
// =====================================================================

const express = require("express");
const path = require("path");
const { Pool } = require("pg");

const app = express();
const PORT = Number(process.env.PORT || 3000);

// ---------------------------------------------------------------------
// ส่วนที่ 1 · การเชื่อมต่อฐานข้อมูล
// ค่าทั้งหมดมาจาก environment ที่ docker-compose.yml ส่งเข้ามา
// ---------------------------------------------------------------------
const db = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || "taskboard",
  password: process.env.DB_PASSWORD || "taskboard_dev",
  database: process.env.DB_NAME || "taskboard",
  max: 10,
  connectionTimeoutMillis: 3000,
});

// ฐานข้อมูลหลุดระหว่างทาง ไม่ให้ทั้งแอปล้ม ให้คำขอถัดไปเชื่อมใหม่เอง
db.on("error", (err) => console.error("[db] connection error:", err.message));

// ---------------------------------------------------------------------
// ส่วนที่ 2 · ตั้งค่าแอป และเสิร์ฟหน้าเว็บ
// ---------------------------------------------------------------------
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// บันทึกทุกคำขอ API ลง log (ดูได้ด้วย docker compose logs -f app)
app.use("/api", (req, res, next) => {
  const started = Date.now();
  res.on("finish", () => {
    const ms = Date.now() - started;
    console.log(`[api] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms} ms)`);
  });
  next();
});

// ---------------------------------------------------------------------
// ส่วนที่ 3 · API ตรวจสุขภาพระบบ
// ---------------------------------------------------------------------
app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({ app: "ok", db: "ok", time: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ app: "ok", db: "down", error: err.message });
  }
});

// ---------------------------------------------------------------------
// ส่วนที่ 4 · API สมาชิก
// ---------------------------------------------------------------------
app.get("/api/members", async (req, res) => {
  try {
    const result = await db.query("SELECT id, name, role FROM members ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    console.error("[api] GET /api/members failed:", err.message);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในระบบ" });
  }
});

// ---------------------------------------------------------------------
// ส่วนที่ 5 · API งาน (tasks)
// ---------------------------------------------------------------------

// 5.1 ดูงานทั้งหมด พร้อมชื่อผู้รับผิดชอบ
app.get("/api/tasks", async (req, res) => {
  try {
    const result = await db.query(
      `SELECT t.id, t.title, t.status, t.assignee_id, m.name AS assignee_name, t.created_at
         FROM tasks t
         LEFT JOIN members m ON m.id = t.assignee_id
        ORDER BY t.id`
    );
    res.json(result.rows);
  } catch (err) {
    console.error("[api] GET /api/tasks failed:", err.message);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในระบบ" });
  }
});

// 5.2 สร้างงานใหม่
app.post("/api/tasks", async (req, res) => {
  try {
    // กฎ: ชื่องานยาว 3–120 ตัวอักษร หลังตัดช่องว่าง (เพิ่มใน T02)
    const title = (req.body.title || "").trim();
    if (title.length < 3 || title.length > 120) {
      return res.status(400).json({ error: "ชื่องานต้องยาว 3–120 ตัวอักษร" });
    }
    const assigneeId = req.body.assigneeId ? Number(req.body.assigneeId) : null;

    const result = await db.query(
      `INSERT INTO tasks (title, status, assignee_id)
       VALUES ($1, 'todo', $2)
       RETURNING id, title, status, assignee_id, created_at`,
      [title, assigneeId]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("[api] POST /api/tasks failed:", err.message);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในระบบ" });
  }
});

// 5.3 แก้ชื่องาน
app.patch("/api/tasks/:id", async (req, res) => {
  try {
    // กฎ: ชื่องานยาว 3–120 ตัวอักษร (กฎเดียวกับตอนสร้าง แต่เขียนซ้ำไว้อีกที่)
    const title = (req.body.title || "").trim();
    if (title.length < 3 || title.length > 120) {
      return res.status(400).json({ error: "ชื่องานต้องยาว 3–120 ตัวอักษร" });
    }

    const result = await db.query(
      `UPDATE tasks SET title = $1, updated_at = now()
        WHERE id = $2
        RETURNING id, title, status, assignee_id`,
      [title, req.params.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "ไม่พบงานนี้" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error("[api] PATCH /api/tasks/:id failed:", err.message);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในระบบ" });
  }
});

// 5.4 เปลี่ยนสถานะงาน todo → doing → done
app.patch("/api/tasks/:id/status", async (req, res) => {
  try {
    const status = req.body.status;
    // ยังไม่ได้ตรวจว่า status เป็นค่าที่ระบบรู้จักหรือไม่
    // ฐานข้อมูลจะปฏิเสธเองด้วย CHECK constraint (ลองส่ง "flying" ดูว่าได้ status อะไร)

    const current = await db.query("SELECT status, assignee_id FROM tasks WHERE id = $1", [req.params.id]);
    if (current.rowCount === 0) {
      return res.status(404).json({ error: "ไม่พบงานนี้" });
    }
    // กฎ: งานที่ยังไม่มีผู้รับผิดชอบ เริ่มทำ (doing) ไม่ได้
    if (status === "doing" && current.rows[0].assignee_id === null) {
      return res.status(400).json({ error: "ต้องมีผู้รับผิดชอบก่อนเริ่มทำงาน" });
    }

    const result = await db.query(
      `UPDATE tasks SET status = $1, updated_at = now()
        WHERE id = $2
        RETURNING id, title, status, assignee_id`,
      [status, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error("[api] PATCH /api/tasks/:id/status failed:", err.message);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในระบบ" });
  }
});

// 5.5 ลบงาน
app.delete("/api/tasks/:id", async (req, res) => {
  try {
    const current = await db.query("SELECT status FROM tasks WHERE id = $1", [req.params.id]);
    if (current.rowCount === 0) {
      return res.status(404).json({ error: "ไม่พบงานนี้" });
    }
    // กฎ: งานที่กำลังทำ (doing) ลบไม่ได้
    if (current.rows[0].status === "doing") {
      return res.status(400).json({ error: "งานที่กำลังทำลบไม่ได้ ให้เปลี่ยนสถานะก่อน" });
    }
    await db.query("DELETE FROM tasks WHERE id = $1", [req.params.id]);
    res.status(204).end();
  } catch (err) {
    console.error("[api] DELETE /api/tasks/:id failed:", err.message);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในระบบ" });
  }
});

// ---------------------------------------------------------------------
// ส่วนที่ 6 · รายงานสรุปภาระงาน
// REPORT_COST_MS จำลองงานคำนวณหนักที่ใช้ CPU ของ process เดียวกับทุกคำขอ
// (ค่าเริ่มต้น 0 · ใช้ในครั้งที่ 3 เพื่อดูว่างานหนักงานเดียวกระทบผู้ใช้คนอื่นอย่างไร)
// ---------------------------------------------------------------------
const REPORT_COST_MS = Number(process.env.REPORT_COST_MS || 0);

function simulateHeavyWork(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    // วนรอบเปล่า ๆ ระหว่างนี้ process ตอบคำขออื่นไม่ได้
  }
}

app.get("/api/summary", async (req, res) => {
  try {
    const byStatus = await db.query(
      "SELECT status, COUNT(*)::int AS count FROM tasks GROUP BY status"
    );
    const byMember = await db.query(
      `SELECT m.name, COUNT(t.id)::int AS open_tasks
         FROM members m
         LEFT JOIN tasks t ON t.assignee_id = m.id AND t.status <> 'done'
        GROUP BY m.id, m.name
        ORDER BY m.id`
    );
    if (REPORT_COST_MS > 0) simulateHeavyWork(REPORT_COST_MS);

    const counts = { todo: 0, doing: 0, done: 0 };
    byStatus.rows.forEach((r) => { counts[r.status] = r.count; });
    res.json({ counts, workload: byMember.rows });
  } catch (err) {
    console.error("[api] GET /api/summary failed:", err.message);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในระบบ" });
  }
});

// ---------------------------------------------------------------------
// ส่วนที่ 7 · เริ่มทำงาน
// ---------------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`[app] Task Board v1 monolith listening on http://localhost:${PORT}`);
});
