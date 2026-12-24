// =====================================================================
// web/src/components/TaskForm.jsx · ฟอร์มสร้างงาน (ไฟล์ที่ 1 จาก 5 ไฟล์ที่อ่านในใบงานครั้งที่ 1)
// ---------------------------------------------------------------------
// handleSubmit เหมือนใบงานครั้งที่ 1 · ของจริงเพิ่มช่องเลือกผู้รับผิดชอบ (members)
// เส้นทาง: กดสร้างงาน → handleSubmit → createTask (api/tasks.js) → POST /api/tasks ที่ api
// =====================================================================

import { useState } from "react";
import { createTask } from "../api/tasks.js";

export default function TaskForm({ members, onCreated }) {
  const [title, setTitle] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    try {
      const task = await createTask({ title, assigneeId: assigneeId || null });
      onCreated(task);              // เพิ่มงานใหม่เข้ารายการ
      setTitle("");
    } catch (err) {
      setError(err.message);        // แสดงข้อความใต้ฟอร์ม
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} autoComplete="off">
      <label htmlFor="title">งานใหม่</label>
      <input id="title" value={title} placeholder="เช่น ทำหน้าชำระเงิน"
        onChange={(e) => setTitle(e.target.value)} />
      <label htmlFor="assignee">ผู้รับผิดชอบ</label>
      <select id="assignee" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
        <option value="">ยังไม่ระบุ</option>
        {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
      </select>
      <button type="submit">สร้างงาน</button>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
