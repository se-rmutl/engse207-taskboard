// =====================================================================
// web/src/api/tasks.js · เรียก api เรื่องงาน (ไฟล์ที่ 2 จาก 5 ไฟล์ที่อ่านในใบงานครั้งที่ 1)
// ---------------------------------------------------------------------
// createTask เขียนเหมือนใบงานครั้งที่ 1 ทุกบรรทัด ต่างกันที่เดียวคือ URL
// ใบงานครั้งที่ 1 เขียน fetch("/api/tasks") แบบย่อ · ของจริงใน v3 ต้องเติม API_URL นำหน้า
// เพราะ api อยู่คนละ origin กับหน้าเว็บ (ดู http.js)
// =====================================================================

import { API_URL, request } from "./http.js";

export async function createTask(data) {
  const res = await fetch(API_URL + "/api/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error);
  return body;
}

export const listTasks = () => request("GET", "/api/tasks");
export const renameTask = (id, title) => request("PATCH", `/api/tasks/${id}`, { title });
export const updateStatus = (id, status) => request("PATCH", `/api/tasks/${id}/status`, { status });
export const deleteTask = (id) => request("DELETE", `/api/tasks/${id}`);
export const getSummary = () => request("GET", "/api/summary");
