# Task Board · `t05` · ครั้งที่ 5 · v3 N-Tier

> branch นี้คือ **ผลของผู้สอนในครั้งที่ 5** ใช้รับหน้าเว็บ React ในขั้นที่ 5 ใช้เทียบหลังทำเสร็จ และใช้กู้คืน
> จุดเริ่มของแล็บคือ [`t05-start`](https://github.com/se-rmutl/engse207-taskboard/tree/t05-start) (โค้ด v2 ที่ทีมแยกเป็นสาม tier ทีละขั้นในโฟลเดอร์ `v3-ntier/`)
> ดูทุก branch และวิธีใช้ repo นี้ที่หน้าแผนที่: [branch `main`](https://github.com/se-rmutl/engse207-taskboard)

| | |
|---|---|
| ครั้งเรียน | T05 กรอบแนวคิดและเอกสารสถาปัตยกรรมด้วย C4 |
| สถาปัตยกรรม | **N-Tier** สาม tier: หน้าเว็บ · API · ฐานข้อมูล · ใน API ยังแบ่งสาม layer เหมือน v2 |
| container | `web` (React + Vite) · `api` (Node.js + Express) · `db` (PostgreSQL 16) |
| port | หน้าเว็บ http://localhost:5173 · API http://localhost:3003 · ฐานข้อมูล 5443 (ไม่ชนกับ v1 และ v2) |
| ใน repo ทีม | โฟลเดอร์ `v3-ntier/` · v1 อยู่ที่ราก และ v2 อยู่ใน `v2-layered/` ตามเดิม |
| ต่อจาก | [`t04`](https://github.com/se-rmutl/engse207-taskboard/tree/t04) |
| ครั้งถัดไป | `t06` ใช้โค้ดชุดเดียวกัน (เปิดเช้าวันเรียน T06) |

## เปลี่ยนจาก t04

| ส่วน | v2 | v3 |
|---|---|---|
| หน้าเว็บ | `app/public/` เสิร์ฟโดย Express ตัวเดียวกับ API | `web/` เขียนใหม่ด้วย React แยกเป็นอีก container |
| API | `app/src/` | `api/src/` สามชั้นเดิม · ย้ายครบทุก route แล้ว จึงไม่มี `legacy.routes.js` |
| ที่อยู่ของ API ในหน้าเว็บ | `fetch("/api/...")` origin เดียวกัน | `VITE_API_URL` + `/api/...` คนละ origin |
| CORS | ไม่ต้องมี | api อนุญาต origin ของหน้าเว็บด้วย `CORS_ORIGIN` |
| สถานะที่ระบบไม่รู้จัก | ฐานข้อมูลปฏิเสธ ตอบ 500 | service ตรวจก่อน ตอบ 400 |
| `tools/check/run.sh` | 19 กรณี | 20 กรณี เพิ่มกรณี CORS |

ชื่อไฟล์และชื่อฟังก์ชันของเส้นทาง "สร้างงาน" ตรงกับห้าไฟล์ที่อ่านในใบงานครั้งที่ 1

## ในครั้งนี้

- **ผู้สอนอธิบาย:** แผนภาพ C4 · หน้าเว็บรันในเบราว์เซอร์แล้วเรียก API เอง · origin และ CORS
- **นักศึกษาทำ:** แยก v2 เป็น v3 ทีละขั้น · ทดลองหยุด api และย้ายพอร์ต · วาด C4 Container · เลือกจำนวน tier ให้เข้ากับโจทย์
- SEC2 รับโค้ดชุดนี้เป็น `v3-ntier/` ในคาบ แล้วแยกเองในรอบสองที่โฟลเดอร์ `v3-steps/` · [ใบงานในคาบของ SEC2](https://se-rmutl.github.io/engse207/handouts/t05-sec2-worksheet.html) · [ใบงานรอบสอง](https://se-rmutl.github.io/engse207/handouts/t05-sec2-steps-worksheet.html)
- เอกสารทีละขั้น: https://se-rmutl.github.io/engse207/notes/t05-steps.html
- ใบงาน: https://se-rmutl.github.io/engse207/handouts/t05-worksheet.html

## ทดลองบนเครื่อง (ไม่ต้องส่ง)

```bash
git clone https://github.com/se-rmutl/engse207-taskboard.git      # ถ้ายังไม่มี
cd engse207-taskboard
git switch t05
docker compose up -d --build     # เปิด http://localhost:5173
bash tools/check/run.sh          # ต้องได้ PASS 20/20
```

คืนสภาพด้วย `git restore .` · ปิดด้วย `docker compose down` · แผนที่โค้ดและวิธีแก้ปัญหาอยู่ใน [RUN.md](RUN.md)

## รับโค้ดเข้า repo ทีม

ทีมที่แยกเองใช้เมื่อ **กู้คืน** เท่านั้น คือทำทีละขั้นแล้วไปต่อไม่ได้ และเวลาใกล้หมด ตัวแทนทีมทำคนเดียว ที่โฟลเดอร์ราก repo ทีม แล้วจดในบันทึกแล็บว่ากู้คืนตั้งแต่ขั้นใด

```bash
(cd v3-ntier && docker compose down)
rm -rf v3-ntier && mkdir v3-ntier
curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/heads/t05.tar.gz \
  | tar -xz -C v3-ntier --strip-components=1 --exclude='*/README.md' --exclude='*/.taskboard'
```
