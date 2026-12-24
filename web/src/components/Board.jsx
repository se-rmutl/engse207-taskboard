// web/src/components/Board.jsx · กระดานสามคอลัมน์ ต้องทำ / กำลังทำ / เสร็จแล้ว
import TaskItem from "./TaskItem.jsx";

const COLUMNS = [["todo", "ต้องทำ"], ["doing", "กำลังทำ"], ["done", "เสร็จแล้ว"]];

export default function Board({ tasks, onAction }) {
  return (
    <section className="board">
      {COLUMNS.map(([status, label]) => (
        <div className="col" data-status={status} key={status}>
          <h2>{label}</h2>
          <ul>
            {tasks.filter((t) => t.status === status).map((t) => (
              <TaskItem key={t.id} task={t} onAction={onAction} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
