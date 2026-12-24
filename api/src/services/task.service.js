// =====================================================================
// ชั้น services · โมดูล task · กฎของงานทั้งหมดอยู่ที่นี่
// ---------------------------------------------------------------------
// ไฟล์นี้ไม่รู้จัก HTTP (ไม่มี req res status code) และไม่มี SQL
// ผิดกฎให้โยน ValidationError · ไม่พบให้โยน NotFoundError · route เป็นคนแปลงเป็น 400/404
// ข้อมูลไปมาผ่าน taskRepository เท่านั้น
// =====================================================================

const taskRepository = require("../repositories/task.repository");
const { ValidationError, NotFoundError } = require("../errors");

// ---------------------------------------------------------------------
// กฎชื่องาน · ที่เดียวในระบบ
// ใน v1 กฎนี้เขียนซ้ำ 2 ที่ใน server.js (ตอนสร้าง และตอนแก้ชื่อ)
// ---------------------------------------------------------------------
const TITLE_MIN = 3;
const TITLE_MAX = 120;

function checkTitle(rawTitle) {
  const title = (rawTitle || "").trim();
  if (title === "") {
    throw new ValidationError("กรุณาใส่ชื่องาน");
  }
  if (title.length < TITLE_MIN || title.length > TITLE_MAX) {
    throw new ValidationError(`ชื่องานต้องยาว ${TITLE_MIN}–${TITLE_MAX} ตัวอักษร`);
  }
  return title;
}

// ---------------------------------------------------------------------
// งานที่ย้ายจาก v1 แล้ว
// ---------------------------------------------------------------------

async function listTasks() {
  return taskRepository.findAll();
}

async function createTask(input) {
  const title = checkTitle(input.title);
  const assigneeId = input.assigneeId ? Number(input.assigneeId) : null;
  return taskRepository.insert({ title, status: "todo", assigneeId });
}

async function renameTask(id, input) {
  const title = checkTitle(input.title);          // กฎเดียวกับตอนสร้าง เรียกฟังก์ชันเดิม ไม่เขียนซ้ำ
  const task = await taskRepository.updateTitle(id, title);
  if (!task) {
    throw new NotFoundError("ไม่พบงานนี้");
  }
  return task;
}

const STATUSES = ["todo", "doing", "done"];

async function changeStatus(id, input) {
  const status = input.status;
  // กฎ (เพิ่มใน v3): รับเฉพาะสถานะที่ระบบรู้จัก · v1 และ v2 ปล่อยให้ฐานข้อมูลปฏิเสธ จึงตอบ 500
  if (!STATUSES.includes(status)) {
    throw new ValidationError("สถานะไม่ถูกต้อง");
  }
  const current = await taskRepository.findById(id);
  if (!current) {
    throw new NotFoundError("ไม่พบงานนี้");
  }
  // กฎ: งานที่ยังไม่มีผู้รับผิดชอบ เริ่มทำ (doing) ไม่ได้
  if (status === "doing" && current.assignee_id === null) {
    throw new ValidationError("ต้องมีผู้รับผิดชอบก่อนเริ่มทำงาน");
  }
  return taskRepository.updateStatus(id, status);
}

async function deleteTask(id) {
  const current = await taskRepository.findById(id);
  if (!current) {
    throw new NotFoundError("ไม่พบงานนี้");
  }
  // กฎ: งานที่กำลังทำ (doing) ลบไม่ได้
  if (current.status === "doing") {
    throw new ValidationError("งานที่กำลังทำลบไม่ได้ ให้เปลี่ยนสถานะก่อน");
  }
  await taskRepository.remove(id);
}

module.exports = { listTasks, createTask, renameTask, changeStatus, deleteTask };
