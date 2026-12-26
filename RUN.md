# Task Board · วิธีรันและแผนที่โค้ด (รุ่น v3 N-Tier)

ใช้ตั้งแต่ครั้งที่ 5 ของ ENGSE207 · ใน repo ทีมอยู่ที่ `v3-ntier/RUN.md` · ทุกคำสั่งในไฟล์นี้สั่งในโฟลเดอร์ที่มี `docker-compose.yml` ของ v3

## 1. ในโฟลเดอร์มีอะไร

```
docker-compose.yml          สั่งรัน 3 container: web api db
web/                        หน้าเว็บ (React + Vite)
  index.html                หน้าเปล่าที่มี <div id="root">
  src/main.jsx · App.jsx    จุดเริ่ม และหน้าหลักที่ถือ state
  src/components/           TaskForm Board TaskItem Summary
  src/api/                  เรียก API: http.js (ที่อยู่ของ API) tasks.js members.js
api/                        API (Express) สามชั้นเหมือน v2
  server.js                 ประกอบระบบ: log · CORS · health · ผูก routes
  src/routes/               รับคำขอ ตอบ status code
  src/services/             กฎของงาน
  src/repositories/         SQL
db/init/                    ตารางและข้อมูลตัวอย่าง (เหมือน v1 และ v2)
tools/check/run.sh          ตรวจพฤติกรรม API 20 กรณี
```

## 2. รันครั้งแรก

เปิด Docker Desktop ก่อน แล้วอยู่ที่โฟลเดอร์นี้

```bash
docker compose up -d --build     # ครั้งแรก 2–5 นาที (ดาวน์โหลดและติดตั้ง React)
docker compose ps                # web: Up · api: Up · db: Up (healthy)
bash tools/check/run.sh          # ต้องได้ PASS 20/20
```

เปิด http://localhost:5173 ป้ายมุมขวาบนต้องเป็น v3 N-Tier

## 3. คำสั่งที่ใช้บ่อย

| คำสั่ง | ใช้เมื่อ |
|---|---|
| `docker compose logs -f api` | ดู log ของ API แบบสด (Ctrl+C เพื่อออก) |
| `docker compose stop api` · `docker compose start api` | หยุดและเปิดเฉพาะ API |
| `docker compose up -d` | ใช้ค่าใหม่หลังแก้ `docker-compose.yml` (สร้าง container ที่ค่าเปลี่ยนใหม่ให้เอง) |
| `docker compose up -d --build` | หลังแก้ `package.json` หรือ `Dockerfile` |
| `docker compose down` | ปิดระบบ ข้อมูลยังอยู่ |
| `docker compose down -v` | ปิดและ **ล้างข้อมูลทั้งหมด** กลับเป็นข้อมูลตัวอย่าง |

แก้ไฟล์ใน `web/src/` หน้าเว็บเปลี่ยนเอง · แก้ไฟล์ใน `api/` API รีสตาร์ตเอง

## 4. คำขอ "สร้างงาน" วิ่งผ่านตรงไหน

```
เบราว์เซอร์ (โค้ดจาก web/)          api container                                          db container
TaskForm.jsx   api/tasks.js        tasks.routes.js      task.service.js   task.repository.js
handleSubmit → createTask() ─────► router.post ───────► createTask ─────► insert ─────────► INSERT INTO tasks
               POST /api/tasks      แปลง error เป็น 400   ตรวจกฎชื่องาน      SQL
               HTTP + JSON                                                 SQL ผ่าน TCP 5432
```

JavaScript ของหน้าเว็บรันใน **เบราว์เซอร์** container `web` ทำหน้าที่ส่งไฟล์หน้าเว็บให้เท่านั้น
ที่อยู่ของ API ในหน้าเว็บจึงต้องเป็นที่อยู่ที่เบราว์เซอร์เห็น คือ `http://localhost:3003` ไม่ใช่ `http://api:3000`

## 5. ค่าที่ผูกกันข้าม container

| ค่าใน `docker-compose.yml` | บอกอะไร | ใครใช้ |
|---|---|---|
| `web.environment.VITE_API_URL` | API อยู่ที่ไหน จากมุมของเบราว์เซอร์ | หน้าเว็บ |
| `api.environment.CORS_ORIGIN` | ยอมให้หน้าเว็บจาก origin ใดเรียก | API |
| `api.environment.DB_HOST` `DB_PORT` | ฐานข้อมูลอยู่ที่ไหน จากมุมของ container api | API |

## 6. ติดปัญหา

| อาการ | ดูที่ไหน | สาเหตุและวิธีแก้ |
|---|---|---|
| หน้าเว็บขึ้น `Failed to fetch` | Console และ Network ของเบราว์เซอร์ | ข้อความเดียวกันเกิดได้หลายสาเหตุ อ่านสองแถวถัดไป |
| Console ขึ้น `ERR_CONNECTION_REFUSED` | `docker compose ps` | API ไม่ได้รัน หรือ `VITE_API_URL` ชี้ผิด port |
| Console ขึ้น `blocked by CORS policy` | `docker-compose.yml` | `CORS_ORIGIN` ไม่ตรงกับที่อยู่ในแถบ URL ของหน้าเว็บ · `localhost` กับ `127.0.0.1` นับเป็นคนละ origin |
| แก้ `docker-compose.yml` แล้วไม่เปลี่ยน | – | สั่ง `docker compose up -d` แล้ว reload หน้าเว็บ |
| `port is already allocated` | `docker ps` | มีโปรแกรมอื่นหรือ sandbox รุ่นเดียวกันใช้ port 5173 3003 หรือ 5443 ปิดอีกฝั่งก่อน |
| หน้าเว็บว่าง หรือ `web` ไม่ขึ้น | `docker compose logs web` | มักเป็น error ในไฟล์ที่เพิ่งแก้ |
| API ไม่ขึ้น | `docker compose logs api` | ดูชื่อไฟล์และบรรทัดใน error แรก |

## 7. กู้คืนเมื่อโค้ดพังจนกลับไม่ถูก

ลอง `git restore v3-ntier` ที่ราก repo ทีมก่อน ถ้ายังไม่ได้ สั่งคำสั่งด้านล่างที่ราก repo ทีม แล้วจดในบันทึกแล็บว่ากู้คืน

```bash
(cd v3-ntier && docker compose down)
rm -rf v3-ntier && mkdir v3-ntier
curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/heads/t05.tar.gz \
  | tar -xz -C v3-ntier --strip-components=1 --exclude='*/README.md' --exclude='*/.taskboard'
```

ห้าม commit ไฟล์ `.env` และโฟลเดอร์ `node_modules`
