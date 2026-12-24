// =====================================================================
// ชั้น routes · โมดูล task · รับคำขอ HTTP แล้วตอบ
// ---------------------------------------------------------------------
// หน้าที่ของ route มีแค่ 3 อย่าง: อ่านค่าจาก req → เรียก service → แปลงผลเป็น status code
// ไม่มีกฎของงาน และไม่มี SQL ในไฟล์นี้
// ไฟล์นี้ผูกที่ /api ใน server.js · router.post("/tasks") จึงตอบ POST /api/tasks
// =====================================================================

const express = require("express");
const taskService = require("../services/task.service");
const { ValidationError, NotFoundError } = require("../errors");

const router = express.Router();

// ดูงานทั้งหมด
router.get("/tasks", async (req, res) => {
  try {
    const tasks = await taskService.listTasks();
    res.json(tasks);
  } catch (err) {
    console.error("[api] GET /api/tasks failed:", err.message);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในระบบ" });
  }
});

// สร้างงานใหม่ (โค้ดเดียวกับที่อ่านในใบงานครั้งที่ 1)
router.post("/tasks", async (req, res) => {
  try {
    const task = await taskService.createTask(req.body);
    res.status(201).json(task);
  } catch (err) {
    if (err instanceof ValidationError) {
      return res.status(400).json({ error: err.message });
    }
    console.error("[api] POST /api/tasks failed:", err.message);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในระบบ" });
  }
});

// แก้ชื่องาน
router.patch("/tasks/:id", async (req, res) => {
  try {
    const task = await taskService.renameTask(req.params.id, req.body);
    res.json(task);
  } catch (err) {
    if (err instanceof ValidationError) {
      return res.status(400).json({ error: err.message });
    }
    if (err instanceof NotFoundError) {
      return res.status(404).json({ error: err.message });
    }
    console.error("[api] PATCH /api/tasks/:id failed:", err.message);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในระบบ" });
  }
});

// เปลี่ยนสถานะงาน todo → doing → done
router.patch("/tasks/:id/status", async (req, res) => {
  try {
    const task = await taskService.changeStatus(req.params.id, req.body);
    res.json(task);
  } catch (err) {
    if (err instanceof ValidationError) {
      return res.status(400).json({ error: err.message });
    }
    if (err instanceof NotFoundError) {
      return res.status(404).json({ error: err.message });
    }
    console.error("[api] PATCH /api/tasks/:id/status failed:", err.message);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในระบบ" });
  }
});

// ลบงาน
router.delete("/tasks/:id", async (req, res) => {
  try {
    await taskService.deleteTask(req.params.id);
    res.status(204).end();
  } catch (err) {
    if (err instanceof ValidationError) {
      return res.status(400).json({ error: err.message });
    }
    if (err instanceof NotFoundError) {
      return res.status(404).json({ error: err.message });
    }
    console.error("[api] DELETE /api/tasks/:id failed:", err.message);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในระบบ" });
  }
});

module.exports = router;
