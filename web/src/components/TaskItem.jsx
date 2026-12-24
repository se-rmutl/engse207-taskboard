// web/src/components/TaskItem.jsx · งานหนึ่งใบ พร้อมปุ่มย้ายสถานะ แก้ชื่อ และลบ
// (ไฟล์นี้อยู่ในแบบฝึก P1–P7 ของเอกสารครั้งที่ 1 · ของจริงมีปุ่มมากกว่า และแสดง error ที่แถบเหนือกระดาน)
const NEXT = { todo: "doing", doing: "done" };
const PREV = { doing: "todo", done: "doing" };
const LABEL = { todo: "ต้องทำ", doing: "กำลังทำ", done: "เสร็จแล้ว" };

export default function TaskItem({ task, onAction }) {
  const prev = PREV[task.status];
  const next = NEXT[task.status];
  return (
    <li className="task">
      <p className="title">{task.title}</p>
      <p className="meta">#{task.id} · {task.assignee_name || "ยังไม่มีผู้รับผิดชอบ"}</p>
      <div className="actions">
        {prev && <button onClick={() => onAction("move", task, prev)}>◀ {LABEL[prev]}</button>}
        {next && <button onClick={() => onAction("move", task, next)}>{LABEL[next]} ▶</button>}
        <button onClick={() => onAction("rename", task)}>แก้ชื่อ</button>
        <button onClick={() => onAction("delete", task)}>ลบ</button>
      </div>
    </li>
  );
}
