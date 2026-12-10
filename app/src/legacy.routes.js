// =====================================================================
// ส่วนที่ยังไม่ย้าย · รอย้ายในครั้งที่ 4
// ---------------------------------------------------------------------
// โค้ดในไฟล์นี้คัดลอกมาจาก server.js ของ v1 (ส่วนที่ 5.3–6) ตามเดิมทุกบรรทัด
// เปลี่ยนแค่ app.xxx( เป็น router.xxx( · URL ยังเต็ม /api/... เพราะผูกที่รากใน server.js
// แต่ละ route ยังผสม 3 ชั้นไว้ในที่เดียว: รับคำขอ + กฎของงาน + SQL
//
// วิธีย้ายทีละ route (ทำครบหนึ่ง route แล้วรัน tools/check/run.sh ก่อนไป route ถัดไป)
//   1. SQL       → ฟังก์ชันใหม่ใน repositories/task.repository.js
//   2. กฎของงาน  → ฟังก์ชันใหม่ใน services/task.service.js (ผิดกฎโยน ValidationError ไม่พบโยน NotFoundError)
//   3. รับคำขอ   → route ใหม่ใน routes/tasks.routes.js (แปลง error เป็น 400/404/500)
//   4. ลบ route นั้นออกจากไฟล์นี้
// ย้ายครบแล้วลบไฟล์นี้ และลบบรรทัด app.use(legacyRoutes) ใน server.js
// =====================================================================

const express = require("express");
const db = require("./db");

const router = express.Router();

// 5.3 แก้ชื่องาน
router.patch("/api/tasks/:id", async (req, res) => {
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
router.patch("/api/tasks/:id/status", async (req, res) => {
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
router.delete("/api/tasks/:id", async (req, res) => {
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

router.get("/api/summary", async (req, res) => {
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

module.exports = router;
