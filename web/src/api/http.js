// =====================================================================
// web/src/api/http.js · ตัวช่วยเรียก api (tier 2) จากเบราว์เซอร์
// ---------------------------------------------------------------------
// API_URL คือที่อยู่ของ api มาจาก VITE_API_URL ใน docker-compose.yml (เช่น http://localhost:3003)
// v2 ใช้ fetch("/api/...") เพราะหน้าเว็บกับ API มาจาก origin เดียวกัน
// v3 หน้าเว็บมาจาก :5173 แต่ api อยู่ที่ :3003 จึงต้องใส่ที่อยู่เต็ม และ api ต้องอนุญาต CORS
// =====================================================================

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3003";

export async function request(method, path, data) {
  const res = await fetch(API_URL + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined,
  });
  if (res.status === 204) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `HTTP ${res.status}`);
  return body;
}
