# Task Board · `t02` · ครั้งที่ 2 · v1 Monolith

> branch นี้คือ **starter ของครั้งที่ 2** ตรงกับ tag `v1-monolith`
> ดูทุก branch และวิธีใช้ repo นี้ที่หน้าแผนที่: [branch `main`](https://github.com/se-rmutl/engse207-taskboard)

| | |
|---|---|
| ครั้งเรียน | T02 ความรับผิดชอบขององค์ประกอบและเส้นทางข้อมูล |
| สถาปัตยกรรม | **Monolith** · Express ตัวเดียวเสิร์ฟหน้าเว็บ รับ API ตรวจกฎของงาน และเขียน SQL อยู่ในไฟล์เดียว |
| container | `app` (Node.js + Express) · `db` (PostgreSQL 16) |
| port | หน้าเว็บและ API http://localhost:3000 · ฐานข้อมูล 5433 |
| ต่อจาก | — (รุ่นแรก) |
| ครั้งถัดไป | [`t03`](https://github.com/se-rmutl/engse207-taskboard/tree/t03) |

## ในครั้งนี้

- **ผู้สอนสาธิต:** ตามคำขอ "สร้างงาน" จากหน้าจอถึงฐานข้อมูล ด้วย Network panel คู่กับ `docker compose logs -f app`
- **นักศึกษาทำ:** ทายก่อนรันแล้วดูของจริง · รับคำขอกฎใหม่จากลูกค้า หาให้ครบทุกที่ที่ต้องแก้ แล้วทดสอบ · อ่าน `git diff` เป็นคู่
- ใบงาน: https://se-rmutl.github.io/engse207/handouts/t02-worksheet.html
- เอกสาร: https://se-rmutl.github.io/engse207/notes/t02.html

## ในโฟลเดอร์มีอะไร

```
docker-compose.yml   2 container: app และ db
.env.example         ค่าตั้งต้น คัดลอกเป็น .env ถ้าต้องการแก้
app/server.js        แอปทั้งหมดอยู่ในไฟล์นี้: หน้าเว็บ + API + กฎของงาน + SQL
app/public/          index.html · app.js (event → fetch → render) · style.css
db/init/             01-schema.sql (members projects tasks) · 02-seed.sql (สมาชิก 4 คน งาน 7 งาน)
RUN.md               วิธีรัน คำสั่งที่ใช้บ่อย แผนที่โค้ด และการกู้คืน
```

## ทดลองบนเครื่อง (ไม่ต้องส่ง)

```bash
git clone https://github.com/se-rmutl/engse207-taskboard.git
cd engse207-taskboard
git switch t02
docker compose up -d --build     # ครั้งแรก 2–5 นาที
```

เปิด http://localhost:3000 ต้องเห็นบอร์ด 3 คอลัมน์และงานตัวอย่าง 7 งาน · รายละเอียดใน [RUN.md](RUN.md)

## นำเข้า repo ทีม (P02 · ทำครั้งเดียว)

ที่โฟลเดอร์ repo ทีม (Windows ใช้ Ubuntu/WSL 2 · macOS ใช้ Terminal)

```bash
curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/tags/v1-monolith.tar.gz \
  | tar -xz --strip-components=1 --exclude='*/README.md' --exclude='*/.gitignore'
git status        # ต้องเห็น app/ db/ docker-compose.yml .env.example RUN.md .gitattributes เป็นไฟล์ใหม่
```

คำสั่งนี้ไม่แตะ `README.md` `.gitignore` `docs/` `individual/` และ `templates/` ของทีม · ห้ามคัดลอกทั้ง repo

---

ENGSE207 สถาปัตยกรรมซอฟต์แวร์ · ภาค 2/2569 · มทร.ล้านนา · https://se-rmutl.github.io/engse207/
