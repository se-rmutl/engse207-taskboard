// =====================================================================
// ชั้น services · โมดูล summary · รายงานสรุปภาระงาน
// ---------------------------------------------------------------------
// REPORT_COST_MS จำลองงานคำนวณหนักที่ใช้ CPU ของ process เดียวกับทุกคำขอ
// ย้ายมาอยู่ชั้นไหนก็ยังบล็อกคำขออื่น เพราะ layer แยกโค้ด ไม่ได้แยก process
// =====================================================================

const summaryRepository = require("../repositories/summary.repository");

const REPORT_COST_MS = Number(process.env.REPORT_COST_MS || 0);

function simulateHeavyWork(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    // วนรอบเปล่า ๆ ระหว่างนี้ process ตอบคำขออื่นไม่ได้
  }
}

async function getSummary() {
  const byStatus = await summaryRepository.countByStatus();
  const workload = await summaryRepository.openTasksByMember();
  if (REPORT_COST_MS > 0) simulateHeavyWork(REPORT_COST_MS);

  const counts = { todo: 0, doing: 0, done: 0 };
  byStatus.forEach((r) => { counts[r.status] = r.count; });
  return { counts, workload };
}

module.exports = { getSummary };
