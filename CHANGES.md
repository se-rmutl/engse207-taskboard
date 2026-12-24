# ประวัติการเปลี่ยนแปลง

## t05 · 24 ธ.ค. 2569

- Task Board v3 N-Tier: `web/` (React + Vite) · `api/` (Express สามชั้น ย้ายครบทุก route) · `db/` · port 5173 / 3003 / 5443
- api อนุญาต CORS ด้วย `CORS_ORIGIN` · หน้าเว็บรู้ที่อยู่ของ api จาก `VITE_API_URL`
- เปลี่ยนสถานะเป็นค่าที่ระบบไม่รู้จัก ตอบ 400 (v1 และ v2 ตอบ 500)
- `tools/check/run.sh` 20 กรณี เพิ่มกรณี CORS
- ทีมรับโค้ดเป็นโฟลเดอร์ `v3-ntier/`

## t04 · tag `v2-layered` · 17 ธ.ค. 2569

- Task Board v2 Layered + Modular Monolith: `app/server.js` เหลือแค่ประกอบระบบ · ชั้น `app/src/routes` `services` `repositories` · `errors.js` `db.js`
- กฎชื่องานอยู่ที่เดียวใน `task.service.js` · route ที่ยังไม่ย้าย (เปลี่ยนสถานะ ลบงาน สรุป) อยู่ใน `legacy.routes.js` ตามเดิม
- รวมผลที่ผู้สอนสาธิตแล้ว: ย้าย "แก้ชื่องาน" เข้า service/repository · commit ก่อนสาธิตคือ `47f275d`
- `tools/check/run.sh` ตรวจพฤติกรรม API 19 กรณี · port 3002/5442 ไม่ชนกับ v1
- ทีมรับโค้ดเป็นโฟลเดอร์ `v2-layered/` · v1 อยู่ที่ราก repo ทีมตามเดิม

## 10 ธ.ค. 2569 · README ของแต่ละ branch

- `t02` และ `t03` มี README ของครั้งนั้น: branch นี้คืออะไร เปลี่ยนอะไรจากครั้งก่อน ทำอะไรในห้อง วิธีลองบนเครื่อง
- `t03` merge `t02` เข้ามา ให้ทุก branch ต่อจากครั้งก่อน · โค้ดไม่เปลี่ยน

## 10 ธ.ค. 2569 · จัด repo เป็นหนึ่ง branch ต่อหนึ่งครั้งเรียน

- เพิ่ม branch `t02` และ `t03` ชี้ commit เดียวกับ tag `v1-monolith` และ `v1-monolith-t03` (โค้ดไม่เปลี่ยน)
- `main` เป็นหน้าแผนที่ของ repo ไม่มีโค้ดระบบ
- tag เดิมและคำสั่งในใบงาน T02–T03 ใช้ได้ตามเดิม

## t03 · tag `v1-monolith-t03` · 28 พ.ย. 2569

- จุดเริ่มของครั้งที่ 3 และจุดกู้คืนเมื่อโค้ดทีมพัง
- ต่อจาก t02 รวมผลของแล็บครั้งที่ 2 ไว้แล้ว (`app/server.js`)

## t02 · tag `v1-monolith` · 28 พ.ย. 2569

- Task Board v1 Monolith: `app` (Node.js + Express เสิร์ฟหน้าเว็บ API กฎของงาน และ SQL ในไฟล์เดียว) + `db` (PostgreSQL 16)
- ข้อมูลตัวอย่าง: สมาชิก 4 คน งาน 7 งาน · `REPORT_COST_MS` จำลองรายงานหนัก (ใช้ในครั้งที่ 3)
