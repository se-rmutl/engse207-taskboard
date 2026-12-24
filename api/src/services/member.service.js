// =====================================================================
// ชั้น services · โมดูล member
// ---------------------------------------------------------------------
// ตอนนี้ยังไม่มีกฎของสมาชิก ฟังก์ชันจึงส่งต่อให้ repository เฉย ๆ
// ยังต้องมีชั้นนี้ เพราะเป็น "ประตูเดียว" ที่โมดูลอื่นใช้คุยกับโมดูล member
// =====================================================================

const memberRepository = require("../repositories/member.repository");

async function listMembers() {
  return memberRepository.findAll();
}

module.exports = { listMembers };
