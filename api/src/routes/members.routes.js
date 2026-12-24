// =====================================================================
// ชั้น routes · โมดูล member
// =====================================================================

const express = require("express");
const memberService = require("../services/member.service");

const router = express.Router();

// รายชื่อสมาชิก (ใช้เติมช่องเลือกผู้รับผิดชอบบนหน้าเว็บ)
router.get("/members", async (req, res) => {
  try {
    const members = await memberService.listMembers();
    res.json(members);
  } catch (err) {
    console.error("[api] GET /api/members failed:", err.message);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในระบบ" });
  }
});

module.exports = router;
