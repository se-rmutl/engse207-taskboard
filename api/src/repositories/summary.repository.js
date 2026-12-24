// =====================================================================
// ชั้น repositories · โมดูล summary · คำสั่ง SQL สำหรับรายงาน (มาจาก v1 ส่วนที่ 6)
// ---------------------------------------------------------------------
// รายงานอ่านหลายตาราง (tasks members) แต่อ่านอย่างเดียว ไม่แก้ข้อมูลของโมดูลอื่น
// =====================================================================

const db = require("../db");

async function countByStatus() {
  const result = await db.query("SELECT status, COUNT(*)::int AS count FROM tasks GROUP BY status");
  return result.rows;
}

async function openTasksByMember() {
  const sql = `SELECT m.name, COUNT(t.id)::int AS open_tasks
                 FROM members m
                 LEFT JOIN tasks t ON t.assignee_id = m.id AND t.status <> 'done'
                GROUP BY m.id, m.name
                ORDER BY m.id`;
  const result = await db.query(sql);
  return result.rows;
}

module.exports = { countByStatus, openTasksByMember };
