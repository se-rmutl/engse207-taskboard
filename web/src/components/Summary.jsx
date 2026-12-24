// web/src/components/Summary.jsx · แถบสรุปจำนวนงานและงานค้างรายคน (GET /api/summary)
export default function Summary({ summary, error }) {
  if (error) return <section className="summary">โหลดสรุปไม่ได้: {error}</section>;
  if (!summary) return <section className="summary">กำลังโหลดสรุป…</section>;
  return (
    <section className="summary" aria-live="polite">
      <span>ต้องทำ <b>{summary.counts.todo}</b></span>
      <span>กำลังทำ <b>{summary.counts.doing}</b></span>
      <span>เสร็จแล้ว <b>{summary.counts.done}</b></span>
      <span>งานค้างรายคน: {summary.workload.map((w, i) => (
        <span key={w.name}>{i > 0 && " · "}{w.name} <b>{w.open_tasks}</b></span>
      ))}</span>
    </section>
  );
}
