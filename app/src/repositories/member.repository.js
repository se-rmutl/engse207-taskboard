// =====================================================================
// ชั้น repositories · โมดูล member · คำสั่ง SQL ของตาราง members
// ---------------------------------------------------------------------
// กติกาโมดูล: โมดูลอื่นห้าม require ไฟล์นี้ตรง ๆ
// ถ้า task ต้องใช้ข้อมูลสมาชิก ให้เรียกผ่าน member.service
// =====================================================================

const db = require("../db");

// รายชื่อสมาชิกทั้งหมด (มาจาก v1 ส่วนที่ 4)
async function findAll() {
  const result = await db.query("SELECT id, name, role FROM members ORDER BY id");
  return result.rows;
}

module.exports = { findAll };
