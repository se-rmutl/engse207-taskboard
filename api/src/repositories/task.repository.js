// =====================================================================
// ชั้น repositories · โมดูล task · คำสั่ง SQL ของตาราง tasks
// ---------------------------------------------------------------------
// ไฟล์นี้รู้จัก SQL และ PostgreSQL แต่ไม่รู้กฎของงาน และไม่รู้จัก HTTP
// คืนข้อมูลเป็น object ธรรมดา ไม่มีสิ่งใดในนี้ตอบ status code
// =====================================================================

const db = require("../db");

// ดูงานทั้งหมด พร้อมชื่อผู้รับผิดชอบ (มาจาก v1 ส่วนที่ 5.1)
async function findAll() {
  const sql = `SELECT t.id, t.title, t.status, t.assignee_id, m.name AS assignee_name, t.created_at
                 FROM tasks t
                 LEFT JOIN members m ON m.id = t.assignee_id
                ORDER BY t.id`;
  const result = await db.query(sql);
  return result.rows;
}

// เพิ่มงานใหม่หนึ่งแถว (มาจาก v1 ส่วนที่ 5.2)
async function insert(task) {
  const sql = `INSERT INTO tasks (title, status, assignee_id)
               VALUES ($1, $2, $3)
               RETURNING id, title, status, assignee_id, created_at`;
  const result = await db.query(sql, [task.title, task.status, task.assigneeId]);
  return result.rows[0];
}

// แก้ชื่องาน คืนงานที่แก้แล้ว หรือ null ถ้าไม่มีงานนี้ (มาจาก v1 ส่วนที่ 5.3)
async function updateTitle(id, title) {
  const sql = `UPDATE tasks SET title = $1, updated_at = now()
                WHERE id = $2
                RETURNING id, title, status, assignee_id`;
  const result = await db.query(sql, [title, id]);
  return result.rows[0] || null;
}

// งานหนึ่งงาน หรือ null ถ้าไม่มี (ใช้ตรวจกฎก่อนเปลี่ยนสถานะและก่อนลบ)
async function findById(id) {
  const result = await db.query("SELECT id, title, status, assignee_id FROM tasks WHERE id = $1", [id]);
  return result.rows[0] || null;
}

// เปลี่ยนสถานะ (มาจาก v1 ส่วนที่ 5.4)
async function updateStatus(id, status) {
  const sql = `UPDATE tasks SET status = $1, updated_at = now()
                WHERE id = $2
                RETURNING id, title, status, assignee_id`;
  const result = await db.query(sql, [status, id]);
  return result.rows[0];
}

// ลบงาน (มาจาก v1 ส่วนที่ 5.5)
async function remove(id) {
  await db.query("DELETE FROM tasks WHERE id = $1", [id]);
}

module.exports = { findAll, findById, insert, updateTitle, updateStatus, remove };
