// =====================================================================
// การเชื่อมต่อฐานข้อมูล (ย้ายมาจาก server.js ของ v1 ส่วนที่ 1)
// ---------------------------------------------------------------------
// ทั้งแอปใช้ Pool ตัวเดียวนี้ · ไฟล์ที่ require ไฟล์นี้ได้มีแค่ชั้น repositories
// (และ legacy.routes.js ที่รอย้าย กับ /api/health ใน server.js)
// ค่าทั้งหมดมาจาก environment ที่ docker-compose.yml ส่งเข้ามา
// =====================================================================

const { Pool } = require("pg");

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

module.exports = db;
