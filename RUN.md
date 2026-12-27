# Task Board · วิธีรัน และแผนที่ของการเปลี่ยน v2 เป็น v3

ไฟล์นี้มากับโค้ดเริ่มต้นของครั้งที่ 5 · ใน repo ทีมอยู่ที่ `v3-ntier/RUN.md`
อธิบายละเอียดทุกขั้นพร้อมภาพที่ https://se-rmutl.github.io/engse207/notes/t05-steps.html

## 1. โครงก่อนและหลัง

```
ตอนเริ่ม (v2 · 2 tier)             ครบสี่ขั้น (v3 · 3 tier)
docker-compose.yml  app · db       docker-compose.yml  web · api · db
app/                               web/       Vite + หน้าเว็บ (ไฟล์เดิมจาก app/public)
  server.js                        api/       โค้ดเดิมจาก app
  public/   หน้าเว็บ                  server.js
  src/      สามชั้น                   src/      สามชั้น ไม่ต้องแก้
db/                                db/        ไม่ต้องแก้
web/        มีแต่ Vite ยังไม่ใช้
```

`web/` ที่ได้มาตอนเริ่มมีสี่ไฟล์ที่ Vite ต้องใช้ คือ `Dockerfile` `package.json` `package-lock.json` `vite.config.js` (และ `.dockerignore`) ยังไม่มีหน้าเว็บ
Vite ทำหน้าที่ web server ตั้งแต่ขั้นที่ 2 · `package.json` ติดตั้ง React ไว้ล่วงหน้าสำหรับขั้นที่ 5

## 2. ห้าขั้น

| ขั้น | ทำอะไร | แก้ไฟล์ใด | หน้าเว็บ | ชุดตรวจ |
|---|---|---|---|---|
| 1 | เปลี่ยน `app` เป็น `api` | ชื่อโฟลเดอร์ · `docker-compose.yml` | ใช้ได้ที่ 3003 | 19/20 |
| 2 | แยกหน้าเว็บเป็น `web` | ย้ายไฟล์ใน `public` · `docker-compose.yml` · `api/server.js` | ขึ้น แต่ไม่มีข้อมูล | 19/20 |
| 3 | ชี้หน้าเว็บไปที่ api | `web/app.js` | ยังไม่มีข้อมูล ข้อความเปลี่ยน | 19/20 |
| 4 | ให้ api อนุญาตหน้าเว็บ | `api/server.js` · `docker-compose.yml` | กลับมาใช้ได้ที่ 5173 | 20/20 |
| 5 | เปลี่ยนหน้าเว็บเป็น React | โฟลเดอร์ `web` · `docker-compose.yml` | ใช้ได้ | 20/20 |

กรณีที่ 20 ของชุดตรวจถามเรื่อง CORS จึง FAIL จนกว่าจะทำขั้นที่ 4 เสร็จ · กรณี 01–19 ต้องผ่านทุกขั้น

## 3. พอร์ต

ตอนเริ่ม (ก่อนขั้นที่ 1) ยังเป็น v2 จึงใช้พอร์ต 3002 และ 5442 เหมือน `v2-layered/` ให้ปิดระบบนั้นก่อน แล้ววัดค่าฐานด้วย `BASE=http://localhost:3002 bash tools/check/run.sh` ต้องได้ 19/20 · ตั้งแต่ขั้นที่ 1 api และ db ใช้พอร์ตในตาราง ส่วน web เริ่มใช้ในขั้นที่ 2

| ชิ้น | เครื่องเรา | ใน container |
|---|---|---|
| web | 5173 | 5173 |
| api | 3003 | 3000 |
| db | 5443 | 5432 |

ไม่ชนกับ v1 (3000/5433) และ v2 (3002/5442) เปิดพร้อมกันเพื่อเทียบได้

## 4. คำสั่งที่ใช้ทุกขั้น

```bash
docker compose up -d --build --remove-orphans    # หลังแก้ docker-compose.yml หรือเปลี่ยนชื่อโฟลเดอร์
docker compose ps
docker compose logs -f api
bash tools/check/run.sh
```

## 5. ติดปัญหา

| อาการ | สาเหตุที่พบบ่อย | วิธีแก้ |
|---|---|---|
| ในหน้าเว็บมีข้อความ `HTTP 404` | หน้าเว็บยังขอข้อมูลจาก `web` | ปกติในขั้นที่ 2 · ถ้าทำขั้นที่ 3 แล้วยังเป็น ดูว่าบันทึก `web/app.js` แล้ว และบรรทัด `fetch` เป็น `fetch(API_URL + url, {` |
| `Failed to fetch` และ Console มีคำว่า `CORS policy` | api ไม่ได้อนุญาต origin ของหน้านี้ | ปกติในขั้นที่ 3 · ถ้าทำขั้นที่ 4 แล้วยังเป็น ดูว่าเปิดด้วย `localhost:5173` ไม่ใช่ `127.0.0.1` |
| `Failed to fetch` และ Console มีคำว่า `ERR_CONNECTION_REFUSED` | api ไม่ได้รัน หรือพอร์ตใน `web/app.js` ผิด | `docker compose ps -a` แล้วดู `docker compose logs api` |
| ทั้งหน้า 5173 เปิดไม่ได้ ขึ้น 404 | โฟลเดอร์ `web` ไม่มี `index.html` | ไฟล์ต้องอยู่ที่ `web/index.html` ไม่ใช่ `web/public/index.html` |
| `mv` ขึ้น `web/: No such file or directory` | ไม่มีโฟลเดอร์ `web` หรือไม่ได้อยู่ใน `v3-ntier/` | `pwd` ดูว่าอยู่ใน `v3-ntier/` · ถ้าเผลอลบ สั่ง `git restore web` |
| `Cannot find module` ใน log ของ api | ย้ายโฟลเดอร์แล้วยังไม่ได้ build ใหม่ | `docker compose up -d --build` |
| `port is already allocated` | มีระบบอื่นใช้พอร์ตนั้น | `docker ps` ดูว่าใครใช้ แล้ว `docker compose down` ในโฟลเดอร์นั้น |

## 6. กู้คืน

- ขั้นล่าสุดพัง: `git status` ดูว่าเปลี่ยนอะไร แล้ว `git restore .` และลบไฟล์ใหม่ที่ยังไม่ commit
- ไปต่อไม่ได้และเวลาใกล้หมด: ที่โฟลเดอร์ราก repo ทีม รับ v3 ที่ผู้สอนทำเสร็จแล้ว แล้วจดในบันทึกแล็บว่ากู้คืนตั้งแต่ขั้นใด

```bash
(cd v3-ntier && docker compose down)
rm -rf v3-ntier && mkdir v3-ntier
curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/heads/t05.tar.gz \
  | tar -xz -C v3-ntier --strip-components=1 --exclude='*/README.md' --exclude='*/.taskboard'
```

ห้าม commit ไฟล์ `.env` และโฟลเดอร์ `node_modules` (`.gitignore` ของ repo ทีมกันไว้แล้ว)
