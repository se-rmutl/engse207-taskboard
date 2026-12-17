# Task Board · วิธีรันและแผนที่โค้ด (รุ่น v2 Layered)

ไฟล์นี้มากับโค้ด Task Board รุ่น v2 ใช้ตั้งแต่ครั้งที่ 4 ของ ENGSE207 · ใน repo ทีมอยู่ที่ `v2-layered/RUN.md`

## 1. ในโฟลเดอร์มีอะไร

```
docker-compose.yml        สั่งรัน 2 container: app และ db (เหมือน v1 แต่ port 3002/5442)
.env.example              ค่าตั้งต้น คัดลอกเป็น .env ถ้าต้องการแก้ (ไฟล์ .env ไม่ขึ้น Git)
app/
  server.js               ประกอบระบบอย่างเดียว: Express · หน้าเว็บ · log · health · ผูก routes
  src/
    db.js                 Pool เชื่อม PostgreSQL (ใช้ได้เฉพาะชั้น repositories)
    errors.js             ValidationError (→ 400) · NotFoundError (→ 404)
    routes/               ชั้นรับคำขอ     tasks.routes.js   members.routes.js
    services/             ชั้นกฎของงาน    task.service.js   member.service.js
    repositories/         ชั้นข้อมูล (SQL) task.repository.js member.repository.js
    legacy.routes.js      route ที่ยังไม่ย้าย คัดลอกจาก v1 ตามเดิม (แก้ชื่อ · สถานะ · ลบ · สรุป)
  public/                 หน้าเว็บ เหมือน v1 ทุกไฟล์ (index.html app.js style.css)
  Dockerfile · package.json
db/init/                  ตาราง members projects tasks + ข้อมูลสมมติ 4 คน 7 งาน (เหมือน v1)
tools/check/run.sh        ตรวจพฤติกรรม API 19 กรณี
```

## 2. รันครั้งแรก

เปิด Docker Desktop ก่อน (Windows ใช้เทอร์มินัล Ubuntu/WSL 2 · macOS ใช้ Terminal) แล้วอยู่ที่โฟลเดอร์นี้ (ใน repo ทีมคือ `v2-layered/`)

```bash
docker compose up -d --build     # ครั้งแรก 1–3 นาที
docker compose ps                # app: Up · db: Up (healthy)
bash tools/check/run.sh          # ต้องได้ PASS 19/19
```

เปิด http://localhost:3002 ต้องเห็นบอร์ดเหมือน v1 ป้ายมุมขวาบนเขียนว่า v2 Layered
ถ้า v1 (ที่รากของ repo ทีม) เปิดอยู่ด้วย ใช้ได้พร้อมกัน v1 อยู่ที่ http://localhost:3000

## 3. คำสั่งที่ใช้บ่อย

| คำสั่ง | ใช้เมื่อ |
|---|---|
| `docker compose up -d` | เปิดระบบ |
| `docker compose logs -f app` | ดู log ของแอปแบบสด (Ctrl+C เพื่อออก) |
| `docker compose down` | ปิดระบบ ข้อมูลยังอยู่ใน volume |
| `docker compose down -v` | ปิดและ **ล้างข้อมูลทั้งหมด** กลับเป็นข้อมูลตั้งต้นเมื่อ up ครั้งถัดไป |
| `docker compose up -d --build` | สร้าง image ใหม่ เมื่อแก้ `package.json` หรือ `Dockerfile` |
| `docker compose exec db psql -U taskboard -d taskboard` | เข้าไปดูข้อมูล พิมพ์ `\q` เพื่อออก |
| `bash tools/check/run.sh` | ตรวจว่าพฤติกรรมยังเหมือนเดิม |

แก้ไฟล์ใน `app/server.js` หรือ `app/src/` แล้วแอปรีสตาร์ตเอง ดูใน log ว่ามี error หรือไม่

## 4. แผนที่โค้ด: คำขอ "สร้างงาน" วิ่งผ่านตรงไหน

```
เบราว์เซอร์           ชั้นรับคำขอ                 ชั้นกฎของงาน              ชั้นข้อมูล                      PostgreSQL
public/app.js        routes/tasks.routes.js     services/task.service.js  repositories/task.repository.js
api.createTask() ──► router.post("/tasks")  ──► createTask(input)    ──► insert(task)              ──► INSERT INTO tasks
  POST /api/tasks      taskService.createTask     checkTitle(): ว่าง/ยาว     SQL อย่างเดียว
                       แปลง error เป็น status      → ValidationError
แสดงงานใหม่      ◄── 201 + JSON             ◄── งานที่สร้าง          ◄── result.rows[0]
error ใต้ฟอร์ม   ◄── 400 {"error": ...}     ◄── throw ValidationError
                 ◄── 500 "เกิดข้อผิดพลาดในระบบ" (error อื่น เช่น db หยุด)
```

กติกาของชั้น

| ชั้น | รู้จัก | ห้าม |
|---|---|---|
| routes | `req` `res` status code · เรียก service | มีกฎของงาน · มี SQL · เรียก repository ตรง |
| services | กฎของงาน · เรียก repository ของโมดูลตัวเอง · เรียก service ของโมดูลอื่น | รู้จัก `req` `res` · ตอบ status code · มี SQL |
| repositories | SQL · `db` | มีกฎของงาน · เรียก service |

โมดูลแยกด้วยชื่อไฟล์ (`task.*` `member.*`) · ถ้า task ต้องใช้ข้อมูลสมาชิก ให้เรียก `member.service` ไม่ใช่ `member.repository`

## 5. API ทั้งหมด และอยู่ที่ไหนตอนนี้

| Method | URL | ทำอะไร | ผลที่ตอบ | อยู่ที่ |
|---|---|---|---|---|
| GET | `/api/health` | ตรวจว่าแอปและฐานข้อมูลพร้อม | 200 · 503 | `server.js` |
| GET | `/api/members` | รายชื่อสมาชิก | 200 | `members.routes.js` |
| GET | `/api/tasks` | งานทั้งหมดพร้อมชื่อผู้รับผิดชอบ | 200 | `tasks.routes.js` |
| POST | `/api/tasks` | สร้างงาน `{ "title": "...", "assigneeId": 2 }` | 201 · 400 | `tasks.routes.js` |
| PATCH | `/api/tasks/:id` | แก้ชื่องาน `{ "title": "..." }` | 200 · 400 · 404 | `tasks.routes.js` (ผู้สอนย้ายในห้อง) |
| PATCH | `/api/tasks/:id/status` | เปลี่ยนสถานะ `{ "status": "doing" }` | 200 · 400 · 404 · 500 | `legacy.routes.js` (รอย้าย) |
| DELETE | `/api/tasks/:id` | ลบงาน (ห้ามลบงานที่กำลังทำ) | 204 · 400 · 404 | `legacy.routes.js` (รอย้าย) |
| GET | `/api/summary` | จำนวนงานแต่ละสถานะและงานค้างรายคน | 200 | `legacy.routes.js` (รอย้าย) |

## 6. ย้าย route ออกจาก legacy.routes.js

ทำทีละ route และรันตรวจทุกครั้ง

1. รัน `bash tools/check/run.sh` ก่อนเริ่ม จดผล (ต้องได้ 19/19)
2. SQL ของ route นั้น → ฟังก์ชันใหม่ใน `repositories/task.repository.js` คืนข้อมูล ไม่ตอบ HTTP
3. กฎของงาน → ฟังก์ชันใหม่ใน `services/task.service.js` ผิดกฎโยน `ValidationError` ไม่พบโยน `NotFoundError`
4. รับคำขอ → route ใหม่ใน `routes/tasks.routes.js` แปลง error เป็น 400 / 404 / 500 แบบเดียวกับ `router.post("/tasks")`
5. ลบ route นั้นออกจาก `legacy.routes.js`
6. รัน `bash tools/check/run.sh` อีกครั้ง ต้องได้ผลเท่าเดิม แล้วจึง commit

ย้ายครบแล้วลบไฟล์ `legacy.routes.js` และบรรทัด `app.use(legacyRoutes)` ใน `server.js`

## 7. tools/check/run.sh

ตรวจพฤติกรรมของ API ผ่าน HTTP 19 กรณี (ระบบ 3 · สร้าง 6 · แก้ชื่อ 3 · สถานะ 3 · ลบ 3 · สรุป 1) สร้างงานทดสอบเองแล้วลบทิ้งตอนจบ ไม่แตะงานตัวอย่าง

```bash
bash tools/check/run.sh                                  # ระบบในโฟลเดอร์นี้ (port จาก .env หรือ .env.example)
BASE=http://localhost:3000 bash tools/check/run.sh       # ระบบที่ port อื่น เช่น v1
TITLE_MIN=5 TITLE_MAX=80 bash tools/check/run.sh         # เมื่อหัวหน้าทีมขอเปลี่ยนกฎชื่องาน (QS-1)
```

ได้ `FAIL` ให้ดูบรรทัดนั้นว่าได้ status อะไร แล้วไล่ต่อใน `docker compose logs -f app`

## 8. ติดปัญหา

| อาการ | สาเหตุที่พบบ่อย | วิธีแก้ |
|---|---|---|
| `port is already allocated` (3002 หรือ 5442) | มีโปรแกรมอื่นหรือ sandbox รุ่นเดียวกันใช้พอร์ตนั้น | `docker compose down` อีกฝั่ง หรือ `cp .env.example .env` แล้วแก้ `APP_PORT` `DB_HOST_PORT` |
| `Cannot find module './src/...'` ใน log | ชื่อไฟล์หรือ path ใน `require` ไม่ตรง | เทียบชื่อไฟล์กับข้อ 1 · path ใน `require` นับจากไฟล์ที่เขียน |
| `taskService.xxx is not a function` | ลืมใส่ฟังก์ชันใน `module.exports` | เพิ่มชื่อฟังก์ชันใน `module.exports = { ... }` ท้ายไฟล์ |
| ได้ 404 แบบหน้า HTML แทน JSON | route ยังไม่ถูกผูก หรือ URL ใน router ซ้ำ `/api` | `tasks.routes.js` ใช้ `"/tasks..."` (ผูกที่ `/api` แล้ว) · `legacy.routes.js` ใช้ URL เต็ม |
| ได้ 500 ทั้งที่ควรเป็น 400/404 | route ไม่ได้แปลง error หรือ service โยน `Error` ธรรมดา | ใช้ `ValidationError` / `NotFoundError` และเช็ก `instanceof` ใน route |
| แก้ไฟล์แล้วไม่เห็นผล | โค้ดมี error แอปจึงไม่ขึ้น | ดู `docker compose logs -f app` |

## 9. กู้คืนเมื่อโค้ดพังจนกลับไม่ถูก

ลอง `git restore <ไฟล์>` หรือ `git restore v2-layered` ก่อน ถ้ายังไม่ได้ ที่โฟลเดอร์ราก repo ทีม

```bash
curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/tags/v2-layered.tar.gz \
  | tar -xz -C v2-layered --strip-components=1 --exclude='*/README.md' --exclude='*/.taskboard'
```

คำสั่งนี้เขียนทับไฟล์ของ starter ใน `v2-layered/` (ไฟล์ที่ทีมสร้างเพิ่มยังอยู่) แล้วจดในบันทึกแล็บว่ากู้คืน

ห้าม commit ไฟล์ `.env` และโฟลเดอร์ `node_modules` (`.gitignore` ของ repo ทีมกันไว้แล้ว)
