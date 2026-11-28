// =====================================================================
// Task Board · ส่วนหน้าจอ (รันในเบราว์เซอร์)
// เส้นทางหนึ่งรอบ: ผู้ใช้กดปุ่ม (event) → อ่านค่าจากฟอร์ม → fetch ไปที่ API
//                 → ได้ JSON กลับ → เก็บใน state → วาดหน้าจอใหม่ (render)
// =====================================================================

// ---------------------------------------------------------------------
// ส่วนที่ A · state ของหน้าจอ (ข้อมูลที่หน้าจอถืออยู่ตอนนี้)
// ---------------------------------------------------------------------
let tasks = [];
let members = [];

const NEXT = { todo: "doing", doing: "done" };
const PREV = { doing: "todo", done: "doing" };
const LABEL = { todo: "ต้องทำ", doing: "กำลังทำ", done: "เสร็จแล้ว" };

// ---------------------------------------------------------------------
// ส่วนที่ B · เรียก API (คุยกับเซิร์ฟเวอร์ผ่าน HTTP + JSON)
// ---------------------------------------------------------------------
async function request(method, url, data) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined,
  });
  if (res.status === 204) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `HTTP ${res.status}`);
  return body;
}

const api = {
  listTasks: () => request("GET", "/api/tasks"),
  listMembers: () => request("GET", "/api/members"),
  summary: () => request("GET", "/api/summary"),
  createTask: (data) => request("POST", "/api/tasks", data),
  renameTask: (id, title) => request("PATCH", `/api/tasks/${id}`, { title }),
  moveTask: (id, status) => request("PATCH", `/api/tasks/${id}/status`, { status }),
  deleteTask: (id) => request("DELETE", `/api/tasks/${id}`),
};

// ---------------------------------------------------------------------
// ส่วนที่ C · วาดหน้าจอจาก state
// ---------------------------------------------------------------------
const $ = (id) => document.getElementById(id);

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function renderMembers() {
  $("assignee").innerHTML = '<option value="">ยังไม่ระบุ</option>' +
    members.map((m) => `<option value="${m.id}">${escapeHtml(m.name)}</option>`).join("");
}

function renderBoard() {
  ["todo", "doing", "done"].forEach((status) => {
    $("list-" + status).innerHTML = tasks
      .filter((t) => t.status === status)
      .map((t) => `
        <li class="task" data-id="${t.id}">
          <p class="title">${escapeHtml(t.title)}</p>
          <p class="meta">#${t.id} · ${t.assignee_name ? escapeHtml(t.assignee_name) : "ยังไม่มีผู้รับผิดชอบ"}</p>
          <div class="actions">
            ${PREV[status] ? `<button data-act="move" data-to="${PREV[status]}">◀ ${LABEL[PREV[status]]}</button>` : ""}
            ${NEXT[status] ? `<button data-act="move" data-to="${NEXT[status]}">${LABEL[NEXT[status]]} ▶</button>` : ""}
            <button data-act="rename">แก้ชื่อ</button>
            <button data-act="delete">ลบ</button>
          </div>
        </li>`)
      .join("");
  });
}

async function renderSummary() {
  try {
    const s = await api.summary();
    const load = s.workload.map((w) => `${escapeHtml(w.name)} <b>${w.open_tasks}</b>`).join(" · ");
    $("summary").innerHTML =
      `<span>ต้องทำ <b>${s.counts.todo}</b></span><span>กำลังทำ <b>${s.counts.doing}</b></span>` +
      `<span>เสร็จแล้ว <b>${s.counts.done}</b></span><span>งานค้างรายคน: ${load}</span>`;
  } catch (err) {
    $("summary").textContent = "โหลดสรุปไม่ได้: " + err.message;
  }
}

function showBoardError(message) {
  $("board-error").textContent = message || "";
}

async function reload() {
  try {
    tasks = await api.listTasks();
    renderBoard();
    showBoardError("");
  } catch (err) {
    showBoardError("โหลดรายการงานไม่ได้: " + err.message);
  }
  renderSummary();
}

// ---------------------------------------------------------------------
// ส่วนที่ D · รับ event จากผู้ใช้
// ---------------------------------------------------------------------
$("task-form").addEventListener("submit", async (event) => {
  event.preventDefault();              // ไม่ให้เบราว์เซอร์โหลดหน้าใหม่
  $("form-error").textContent = "";
  try {
    await api.createTask({ title: $("title").value, assigneeId: $("assignee").value || null });
    $("title").value = "";
    await reload();
  } catch (err) {
    $("form-error").textContent = err.message;   // แสดงข้อความใต้ฟอร์ม
  }
});

document.querySelector(".board").addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const id = button.closest(".task").dataset.id;
  try {
    if (button.dataset.act === "move") await api.moveTask(id, button.dataset.to);
    if (button.dataset.act === "rename") {
      const current = tasks.find((t) => String(t.id) === id);
      const title = prompt("ชื่องานใหม่", current ? current.title : "");
      if (title === null) return;
      await api.renameTask(id, title);
    }
    if (button.dataset.act === "delete") {
      if (!confirm("ลบงานนี้?")) return;
      await api.deleteTask(id);
    }
    await reload();
  } catch (err) {
    showBoardError(err.message);
  }
});

// ---------------------------------------------------------------------
// ส่วนที่ E · เริ่มต้น
// ---------------------------------------------------------------------
(async function start() {
  try {
    members = await api.listMembers();
    renderMembers();
  } catch (err) {
    showBoardError("โหลดรายชื่อสมาชิกไม่ได้: " + err.message);
  }
  await reload();
})();
