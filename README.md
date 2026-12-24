# Task Board · `t05` · ครั้งที่ 5 · v3 N-Tier (Client–Server)

> branch นี้คือ **starter ของครั้งที่ 5** · ทีมรับเข้า repo ทีมเป็นโฟลเดอร์ `v3-ntier/`
> ดูทุก branch และวิธีใช้ repo นี้ที่หน้าแผนที่: [branch `main`](https://github.com/se-rmutl/engse207-taskboard)

| | |
|---|---|
| ครั้งเรียน | T05 กรอบแนวคิดและเอกสารสถาปัตยกรรมด้วย C4 |
| สถาปัตยกรรม | **Client–Server / N-Tier** สาม tier: หน้าเว็บ · API · ฐานข้อมูล · ใน API ยังแบ่งสาม layer เหมือน v2 |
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
- **นักศึกษาทำ:** เติมตารางจับคู่ service กับโฟลเดอร์ พอร์ต และโปรโตคอล · วาด C4 Context และ Container · ย้าย api ไปพอร์ต 4000 · หยุด api ขณะเปิดหน้าเว็บ · เปิดหน้าเว็บจาก 127.0.0.1 แล้วดู CORS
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

ตัวแทนทีมทำคนเดียว ที่โฟลเดอร์ราก repo ทีม แล้วคนอื่น `git pull`

```bash
mkdir -p v3-ntier
curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/heads/t05.tar.gz \
  | tar -xz -C v3-ntier --strip-components=1 --exclude='*/README.md' --exclude='*/.taskboard'
git add v3-ntier
git commit -m "t05: เพิ่มโค้ด Task Board v3 n-tier"
git push
```
