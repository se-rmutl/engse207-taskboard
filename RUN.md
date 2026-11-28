# Task Board · วิธีรันและแผนที่โค้ด (รุ่น v1 Monolith)

ไฟล์นี้มากับโค้ด Task Board ที่คัดลอกเข้า repo ทีม ใช้ตั้งแต่ครั้งที่ 2 ของ ENGSE207

## 1. ในโฟลเดอร์มีอะไร

```
docker-compose.yml   สั่งรัน 2 container: app และ db
.env.example         ค่าตั้งต้น คัดลอกเป็น .env ถ้าต้องการแก้ (ไฟล์ .env ไม่ขึ้น Git)
app/
  server.js          แอปทั้งหมดอยู่ในไฟล์นี้: เสิร์ฟหน้าเว็บ + API + กฎของงาน + SQL
  public/
    index.html       หน้าเว็บ
    app.js           โค้ดฝั่งเบราว์เซอร์: event → fetch → render
    style.css
  Dockerfile         วิธีสร้าง image ของ app
  package.json       dependency: express, pg, nodemon
db/
  init/01-schema.sql ตาราง members, projects, tasks
  init/02-seed.sql   ข้อมูลสมมติ 4 คน 7 งาน
```

## 2. รันครั้งแรก

ต้องเปิด Docker Desktop ก่อน (Windows ใช้เทอร์มินัล Ubuntu/WSL 2 · macOS ใช้ Terminal) แล้วอยู่ที่โฟลเดอร์ repo ทีม

```bash
docker compose up -d --build     # ครั้งแรกจะดาวน์โหลดและสร้าง image ใช้เวลา 2–5 นาที
docker compose ps                # ต้องเห็น app และ db สถานะ running (db มี healthy)
```

เปิดเบราว์เซอร์ที่ http://localhost:3000 ต้องเห็นบอร์ด 3 คอลัมน์และงานตัวอย่าง 7 งาน

ตรวจสุขภาพระบบ: http://localhost:3000/api/health ต้องได้ `{"app":"ok","db":"ok",...}`

## 3. คำสั่งที่ใช้บ่อย

| คำสั่ง | ใช้เมื่อ |
|---|---|
| `docker compose up -d` | เปิดระบบ (ทำงานเบื้องหลัง) |
| `docker compose ps` | ดูว่า container ไหนทำงาน และเปิดพอร์ตอะไร |
| `docker compose logs -f app` | ดู log ของแอปแบบสด กด Ctrl+C เพื่อออก (แอปยังทำงานต่อ) |
| `docker compose down` | ปิดระบบ ข้อมูลยังอยู่ใน volume |
| `docker compose down -v` | ปิดระบบและ **ล้างข้อมูลทั้งหมด** กลับเป็นข้อมูลตั้งต้นเมื่อ up ครั้งถัดไป |
| `docker compose restart app` | เริ่มแอปใหม่ (ปกติไม่ต้อง เพราะแก้ `server.js` แล้วแอปรีสตาร์ตเอง) |
| `docker compose up -d --build` | สร้าง image ใหม่ เมื่อแก้ `package.json` หรือ `Dockerfile` |
| `docker compose exec db psql -U taskboard -d taskboard` | เข้าไปดูข้อมูลในฐานข้อมูล พิมพ์ `\q` เพื่อออก |

ตัวอย่างคำสั่ง SQL ใน psql:

```sql
SELECT id, title, status, assignee_id FROM tasks ORDER BY id;
SELECT * FROM members;
```

## 4. แผนที่โค้ด: คำขอ "สร้างงาน" วิ่งผ่านตรงไหน

```
เบราว์เซอร์                                   เซิร์ฟเวอร์ (process เดียว)                PostgreSQL
public/app.js                                server.js
 ส่วน D  submit ฟอร์ม (event)
 ส่วน B  api.createTask() → fetch  ── POST /api/tasks ──►  ส่วน 5.2  ตรวจกฎ title
                                                                     INSERT INTO tasks ───► ตาราง tasks
 ส่วน C  reload() → renderBoard()  ◄── 201 + JSON ───────           res.status(201).json()
         หรือแสดง error ใต้ฟอร์ม  ◄── 400 {"error": ...}
```

ใน `server.js` แต่ละส่วนมีหัวข้อกำกับ เช่น `ส่วนที่ 5 · API งาน (tasks)` ใช้ค้นหาได้เร็ว

## 5. API ทั้งหมดของ v1

| Method | URL | ทำอะไร | ผลที่ตอบ |
|---|---|---|---|
| GET | `/api/health` | ตรวจว่าแอปและฐานข้อมูลพร้อม | 200 หรือ 503 |
| GET | `/api/members` | รายชื่อสมาชิก | 200 |
| GET | `/api/tasks` | งานทั้งหมดพร้อมชื่อผู้รับผิดชอบ | 200 |
| POST | `/api/tasks` | สร้างงาน `{ "title": "...", "assigneeId": 2 }` | 201 · 400 |
| PATCH | `/api/tasks/:id` | แก้ชื่องาน `{ "title": "..." }` | 200 · 400 · 404 |
| PATCH | `/api/tasks/:id/status` | เปลี่ยนสถานะ `{ "status": "doing" }` | 200 · 400 · 404 · 500 |
| DELETE | `/api/tasks/:id` | ลบงาน (ห้ามลบงานที่กำลังทำ) | 204 · 400 · 404 |
| GET | `/api/summary` | จำนวนงานแต่ละสถานะและงานค้างรายคน | 200 |

## 6. ติดปัญหา

| อาการ | สาเหตุที่พบบ่อย | วิธีแก้ |
|---|---|---|
| `Cannot connect to the Docker daemon` | ยังไม่เปิด Docker Desktop | เปิดแล้วรอจนขึ้น Engine running |
| `port is already allocated` (3000 หรือ 5433) | มีโปรแกรมอื่นใช้พอร์ตนั้น | `cp .env.example .env` แล้วแก้ `APP_PORT=3001` หรือ `DB_HOST_PORT=5434` แล้ว up ใหม่ |
| เปิดเว็บได้แต่ไม่มีงาน และมีข้อความโหลดไม่ได้ | db ยังไม่พร้อม หรือหยุดอยู่ | `docker compose ps` แล้วดู `docker compose logs db` |
| แก้ `server.js` แล้วไม่เห็นผล | แอปรีสตาร์ตไม่ทัน หรือโค้ดมี error | ดู `docker compose logs -f app` ถ้ามี SyntaxError ให้แก้แล้วบันทึกใหม่ |
| อยากเริ่มข้อมูลใหม่ทั้งหมด | ทดลองจนข้อมูลเลอะ | `docker compose down -v` แล้ว `docker compose up -d` |

## 7. กู้คืนเมื่อโค้ดพังจนกลับไม่ถูก

ลอง `git restore app/server.js` ก่อน ถ้ายังไม่ได้ ดึงรุ่นตั้งต้นของครั้งนั้นจาก repo กลางมาทับเฉพาะ `app/` และ `db/` (เปลี่ยนชื่อ tag ตามครั้ง เช่น `v1-monolith` สำหรับ T02 หรือ `v1-monolith-t03` สำหรับ T03) แล้วจดในบันทึกแล็บว่ากู้คืน

```bash
mkdir -p /tmp/tb && curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/tags/v1-monolith-t03.tar.gz \
  | tar -xz -C /tmp/tb --strip-components=1
cp -R /tmp/tb/app /tmp/tb/db . && rm -rf /tmp/tb
docker compose up -d --build
```

ห้าม commit ไฟล์ `.env` และโฟลเดอร์ `node_modules` (`.gitignore` ของ repo ทีมกันไว้แล้ว)
