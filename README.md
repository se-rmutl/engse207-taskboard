# Task Board · `t03` · ครั้งที่ 3 · v1 Monolith (ต่อจาก T02)

> branch นี้คือ **starter ของครั้งที่ 3** ตรงกับ tag `v1-monolith-t03` และเป็น **จุดกู้คืน** เมื่อโค้ดทีมพังระหว่าง T03
> ดูทุก branch และวิธีใช้ repo นี้ที่หน้าแผนที่: [branch `main`](https://github.com/se-rmutl/engse207-taskboard)

| | |
|---|---|
| ครั้งเรียน | T03 คุณลักษณะคุณภาพและการวิเคราะห์ข้อขัดข้อง |
| สถาปัตยกรรม | **Monolith** (เหมือน t02) |
| container | `app` (Node.js + Express) · `db` (PostgreSQL 16) |
| port | หน้าเว็บและ API http://localhost:3000 · ฐานข้อมูล 5433 |
| ต่อจาก | [`t02`](https://github.com/se-rmutl/engse207-taskboard/tree/t02) |
| ครั้งถัดไป | [`t04-start`](https://github.com/se-rmutl/engse207-taskboard/tree/t04-start) จุดเริ่มของครั้งที่ 4 · ผลของผู้สอนอยู่ที่ [`t04`](https://github.com/se-rmutl/engse207-taskboard/tree/t04) |

## เปลี่ยนจาก t02

| ไฟล์ | เปลี่ยนอะไร |
|---|---|
| `app/server.js` | รวมผลของแล็บ T02: กฎชื่องาน 3–120 ตัวอักษร ทั้งตอนสร้างและแก้ชื่อ |

ระบบที่เหลือเหมือน t02 ทุกไฟล์ · ใช้ตัวนี้เป็นจุดเริ่มเมื่อทีมไม่มีผล T02 ที่รันได้

## ในครั้งนี้

- **ผู้สอนสาธิต:** รายงานหนัก (`REPORT_COST_MS`) ทำให้ผู้ใช้อีกคนรอ · ไล่ปัญหาทีละชั้น อาการ → Network → log → ฐานข้อมูล/ค่าตั้ง → ไฟล์และบรรทัด
- **นักศึกษาทำ:** ส่อง Docker ของระบบที่รันอยู่ (image port network volume) · ทดลองคุณภาพ E1–E5 วัดตัวเลข · การ์ดข้อขัดข้อง · เขียน quality scenario 2 เรื่อง เริ่ม ARCH-01
- ใบงาน: https://se-rmutl.github.io/engse207/handouts/t03-worksheet.html
- เอกสาร: https://se-rmutl.github.io/engse207/notes/t03.html

## ทดลองบนเครื่อง (ไม่ต้องส่ง)

```bash
git clone https://github.com/se-rmutl/engse207-taskboard.git      # ถ้ายังไม่มี
cd engse207-taskboard
git switch t03
docker compose up -d --build
```

ทำพังได้ตามสบาย คืนสภาพด้วย `git restore .` · ปิดด้วย `docker compose down` · รายละเอียดใน [RUN.md](RUN.md)

## กู้คืนเมื่อโค้ดทีมพัง

ที่โฟลเดอร์ repo ทีม ดึง `app/` และ `db/` ของจุดเริ่มครั้งที่ 3 มาทับ แล้วจดในบันทึกแล็บว่ากู้คืน

```bash
mkdir -p /tmp/tb && curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/tags/v1-monolith-t03.tar.gz \
  | tar -xz -C /tmp/tb --strip-components=1
cp -R /tmp/tb/app /tmp/tb/db . && rm -rf /tmp/tb
docker compose up -d --build
```

---

ENGSE207 สถาปัตยกรรมซอฟต์แวร์ · ภาค 2/2569 · มทร.ล้านนา · https://se-rmutl.github.io/engse207/
