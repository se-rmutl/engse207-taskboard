# Task Board · วิธีรัน และแผนที่ของการย้าย v1 เป็น v2

ไฟล์นี้มากับโค้ดเริ่มต้นของครั้งที่ 4 · ใน repo ทีมอยู่ที่ `v2-layered/RUN.md`
อธิบายละเอียดทุกขั้นที่ https://se-rmutl.github.io/engse207/notes/t04-steps.html

## 1. รันครั้งแรก

เปิด Docker Desktop ก่อน แล้วอยู่ที่โฟลเดอร์นี้ (ใน repo ทีมคือ `v2-layered/`)

```bash
docker compose up -d --build     # ครั้งแรก 1–3 นาที
docker compose ps                # app: Up · db: Up (healthy)
bash tools/check/run.sh          # ต้องได้ PASS 19/19
```

เปิด http://localhost:3002 ต้องเห็นบอร์ดเหมือน v1 ป้ายมุมขวาบนเขียนว่า `v1 → v2`

## 2. โครงไฟล์ตอนเริ่ม และเมื่อครบเจ็ดขั้น

```
ตอนเริ่ม                          ครบเจ็ดขั้น
app/                              app/
  server.js   ทำทุกอย่าง            server.js                 ประกอบระบบอย่างเดียว
  public/     หน้าเว็บ              public/                   หน้าเว็บ (ไม่เปลี่ยน)
                                   src/
                                     db.js                   การเชื่อมฐานข้อมูล
                                     errors.js               ValidationError · NotFoundError
                                     routes/                 รับคำขอ     members.routes.js  tasks.routes.js
                                     services/               กฎของงาน    member.service.js  task.service.js
                                     repositories/           คำสั่ง SQL   member.repository.js  task.repository.js
                                     legacy.routes.js        route ที่ยังไม่แยกชั้น พักไว้ก่อน
```

`docker-compose.yml` `db/` และ `app/public/` ไม่ต้องแก้ตลอดการย้าย

## 3. เจ็ดขั้น

| ขั้น | ทำอะไร | ไฟล์ที่เพิ่ม |
|---|---|---|
| 1 | เพิ่มโฟลเดอร์ `routes` `services` `repositories` ใน `app/src/` | – |
| 2 | ย้ายการเชื่อมฐานข้อมูล (ส่วนที่ 1 ของ `server.js`) | `src/db.js` |
| 3 | ตัด `GET /api/members` | `member.repository.js` `member.service.js` `members.routes.js` |
| 4 | ตัด `POST /api/tasks` | `task.repository.js` `task.service.js` `tasks.routes.js` `errors.js` |
| 5 | ตัด `PATCH /api/tasks/:id` | – (เพิ่มฟังก์ชันในไฟล์เดิม) |
| 6 | ตัด `GET /api/tasks` | – (เพิ่มฟังก์ชันในไฟล์เดิม) |
| 7 | พัก route ที่เหลือ | `legacy.routes.js` |

ในคาบทำขั้นที่ 1 ถึง 5 แล้วหยุดเพื่อทดลองและวัดผล ขั้นที่ 6 และ 7 เป็นงานต่อ (ดูใบงาน)

ทุกขั้นที่ตัด route ทำลำดับเดียวกัน: SQL ไป repository → กฎไป service → รับคำขอไป routes → ผูกใน `server.js` → ลบของเก่า

## 4. กติกาของชั้น

| ชั้น | รู้จัก | ห้าม |
|---|---|---|
| routes | `req` `res` status code · เรียก service | มีกฎของงาน · มี SQL · เรียก repository ตรง |
| services | กฎของงาน · เรียก repository ของตัวเอง | รู้จัก `req` `res` · ตอบ status code · มี SQL |
| repositories | SQL · `db` | มีกฎของงาน · เรียก service |

## 5. จังหวะของทุกขั้น

```bash
bash tools/check/run.sh          # ต้องเท่าค่าฐาน (19/19)
git add app
git commit -m "t04: ขั้น 3 ตัดดูสมาชิก"
```

ได้ FAIL ให้แก้ก่อน ยังไม่ไปขั้นถัดไป · ชุดตรวจเมื่อเปลี่ยนกฎชื่องาน: `TITLE_MIN=5 TITLE_MAX=80 bash tools/check/run.sh`

## 6. คำสั่งที่ใช้บ่อย

| คำสั่ง | ใช้เมื่อ |
|---|---|
| `docker compose logs -f app` | ดู log ของแอปแบบสด (Ctrl+C เพื่อออก) |
| `docker compose down` | ปิดระบบ ข้อมูลยังอยู่ |
| `docker compose down -v` | ปิดและล้างข้อมูลทั้งหมด กลับเป็นข้อมูลตั้งต้น |
| `docker compose restart app` | แก้ไฟล์แล้วแอปไม่รีสตาร์ตเอง |

## 7. ติดปัญหา

| อาการ | สาเหตุที่พบบ่อย | วิธีแก้ |
|---|---|---|
| `Cannot find module './src/...'` ใน log | ชื่อไฟล์หรือ path ใน `require` ไม่ตรง | path นับจากไฟล์ที่เขียน · จาก `server.js` คือ `./src/...` · จากไฟล์ใน `routes/` คือ `../services/...` |
| `xxx is not a function` | ลืมใส่ฟังก์ชันใน `module.exports` | เพิ่มชื่อฟังก์ชันใน `module.exports = { ... }` ท้ายไฟล์ |
| `db is not defined` | ไฟล์ใหม่ยังไม่ได้ require `db` | บรรทัดบนของ repository ต้องมี `const db = require("../db");` |
| `Identifier 'db' has already been declared` | ลืมลบ `const db = new Pool(...)` ใน `server.js` | ลบของเดิมหลังเพิ่มบรรทัด `require("./src/db")` |
| ได้ 404 แบบหน้า HTML แทน JSON | ยังไม่ได้ผูก route หรือ URL ซ้ำ `/api` | ใน `routes/` ใช้ `"/tasks"` เพราะ `server.js` ผูกไว้ที่ `/api` แล้ว |
| ได้ 500 ทั้งที่ควรเป็น 400 หรือ 404 | route ยังไม่ได้แปลง error | เช็ก `instanceof ValidationError` และ `NotFoundError` ใน `catch` |
| `port is already allocated` (3002 หรือ 5442) | มีระบบอื่นใช้พอร์ตนั้น | `docker compose down` อีกฝั่ง หรือ `cp .env.example .env` แล้วแก้ `APP_PORT` `DB_HOST_PORT` |

## 8. กู้คืน

- ขั้นล่าสุดพัง แต่ขั้นก่อนหน้า commit แล้ว: `git restore app` และลบไฟล์ใหม่ที่ยังไม่ commit
- ไปต่อไม่ได้และเวลาใกล้หมด: ที่โฟลเดอร์ราก repo ทีม รับโค้ดที่ผู้สอนแยกชั้นแล้ว แล้วจดในบันทึกแล็บว่ากู้คืน

```bash
curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/tags/v2-layered.tar.gz \
  | tar -xz -C v2-layered --strip-components=1 --exclude='*/README.md' --exclude='*/.taskboard'
```

ห้าม commit ไฟล์ `.env` และโฟลเดอร์ `node_modules` (`.gitignore` ของ repo ทีมกันไว้แล้ว)
