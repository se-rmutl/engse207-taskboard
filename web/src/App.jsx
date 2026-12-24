// =====================================================================
// web/src/App.jsx · หน้าหลักของ Task Board (tier 1)
// ---------------------------------------------------------------------
// state ของหน้าจออยู่ที่นี่: tasks members summary และข้อความผิดพลาด
// ทุกครั้งที่ข้อมูลเปลี่ยน เรียก api ใหม่ (reload) แล้ว React วาดหน้าจอให้เอง
// หน้าเว็บไม่รู้จักฐานข้อมูล รู้จักแค่ api ผ่าน HTTP + JSON
// =====================================================================

import { useEffect, useState } from "react";
import TaskForm from "./components/TaskForm.jsx";
import Board from "./components/Board.jsx";
import Summary from "./components/Summary.jsx";
import { listTasks, renameTask, updateStatus, deleteTask, getSummary } from "./api/tasks.js";
import { listMembers } from "./api/members.js";
import { API_URL } from "./api/http.js";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [summary, setSummary] = useState(null);
  const [summaryError, setSummaryError] = useState("");
  const [boardError, setBoardError] = useState("");

  async function reload() {
    try {
      setTasks(await listTasks());
      setBoardError("");
    } catch (err) {
      // v3 แสดงข้อความจากเบราว์เซอร์ตรง ๆ (เช่น Failed to fetch) ยังไม่แปลให้ผู้ใช้เข้าใจ
      setBoardError("โหลดรายการงานไม่ได้: " + err.message);
    }
    try {
      setSummary(await getSummary());
      setSummaryError("");
    } catch (err) {
      setSummaryError(err.message);
    }
  }

  useEffect(() => {
    listMembers().then(setMembers).catch((err) => setBoardError("โหลดรายชื่อสมาชิกไม่ได้: " + err.message));
    reload();
  }, []);

  async function handleAction(act, task, to) {
    try {
      if (act === "move") await updateStatus(task.id, to);
      if (act === "rename") {
        const title = prompt("ชื่องานใหม่", task.title);
        if (title === null) return;
        await renameTask(task.id, title);
      }
      if (act === "delete") {
        if (!confirm("ลบงานนี้?")) return;
        await deleteTask(task.id);
      }
      await reload();
    } catch (err) {
      setBoardError(err.message);
    }
  }

  return (
    <>
      <header className="top">
        <div>
          <h1>Task Board</h1>
          <p className="sub">โครงงาน: เว็บสั่งกาแฟล่วงหน้า · ลูกค้า: ร้านกาแฟดอยคำ</p>
        </div>
        <span className="ver" title={"api: " + API_URL}>v3 N-Tier</span>
      </header>
      <main>
        <Summary summary={summary} error={summaryError} />
        <TaskForm members={members} onCreated={() => reload()} />
        {boardError && <p className="error banner" role="alert">{boardError}</p>}
        <Board tasks={tasks} onAction={handleAction} />
      </main>
    </>
  );
}
