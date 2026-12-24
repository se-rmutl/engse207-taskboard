// =====================================================================
// ชั้น routes · โมดูล summary
// =====================================================================

const express = require("express");
const summaryService = require("../services/summary.service");

const router = express.Router();

// จำนวนงานแต่ละสถานะ และงานค้างรายคน
router.get("/summary", async (req, res) => {
  try {
    const summary = await summaryService.getSummary();
    res.json(summary);
  } catch (err) {
    console.error("[api] GET /api/summary failed:", err.message);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในระบบ" });
  }
});

module.exports = router;
