# Task Board · `t04` · ครั้งที่ 4 · v2 Layered (Modular Monolith)

> branch นี้คือ **starter ของครั้งที่ 4** รวมผลที่ผู้สอนสาธิตแล้ว (ย้าย "แก้ชื่องาน") · tag `v2-layered` ชี้ commit เดียวกับ branch นี้ และไม่ย้ายหลังแจก
> ดูทุก branch และวิธีใช้ repo นี้ที่หน้าแผนที่: [branch `main`](https://github.com/se-rmutl/engse207-taskboard)

| | |
|---|---|
| ครั้งเรียน | T04 Layered และ Modular Monolith |
| สถาปัตยกรรม | **Layered + Modular Monolith** แยกชั้นในโค้ด แต่ยังเป็น process เดียว ติดตั้งเป็นหน่วยเดียว |
| container | `app` (Node.js + Express · ชั้น routes / services / repositories ใน `app/src/`) · `db` (PostgreSQL 16) |
| port | หน้าเว็บและ API http://localhost:3002 · ฐานข้อมูล 5442 (ไม่ชนกับ v1 ที่ 3000/5433 เปิดพร้อมกันได้) |
| ใน repo ทีม | โฟลเดอร์ `v2-layered/` · โค้ด v1 อยู่ที่รากของ repo ทีมตามเดิม |
| ต่อจาก | [`t03`](https://github.com/se-rmutl/engse207-taskboard/tree/t03) |
| ครั้งถัดไป | `t05` Client–Server / N-Tier (เปิดเช้าวันเรียน T05) |

## เปลี่ยนจาก t03

พฤติกรรมของระบบเหมือน t03 ทุกอย่าง (ตรวจด้วย `tools/check/run.sh` ได้ผลเท่ากัน) ที่เปลี่ยนคือ **โค้ดอยู่ที่ไหน**

| ไฟล์ | เปลี่ยนอะไร |
|---|---|
| `app/server.js` | เหลือแค่ประกอบระบบ: ตั้งค่า Express · เสิร์ฟหน้าเว็บ · log · `/api/health` · ผูก routes · ตัวจัดการ error สุดท้าย |
| `app/src/routes/` | ใหม่ · ชั้นรับคำขอ `tasks.routes.js` `members.routes.js` อ่าน req เรียก service แล้วตอบ status code |
| `app/src/services/` | ใหม่ · ชั้นกฎของงาน `task.service.js` `member.service.js` · **กฎชื่องานอยู่ที่เดียว** (`checkTitle`) |
| `app/src/repositories/` | ใหม่ · ชั้นข้อมูล `task.repository.js` `member.repository.js` · SQL ทั้งหมด |
| `app/src/db.js` · `app/src/errors.js` | ใหม่ · Pool ที่ใช้ร่วมกัน · `ValidationError` (→ 400) และ `NotFoundError` (→ 404) |
| `app/src/legacy.routes.js` | ใหม่ · route ที่ **ยังไม่ย้าย** คัดลอกจาก `server.js` ของ v1 ตามเดิมทุกบรรทัด: เปลี่ยนสถานะ · ลบงาน · สรุป |
| `tools/check/run.sh` | ใหม่ · ตรวจพฤติกรรม API 19 กรณีด้วย curl ได้ PASS/FAIL |
| `docker-compose.yml` · `.env.example` | port เริ่มต้น 3002 และ 5442 |
| `app/package.json` | nodemon รีสตาร์ตเมื่อแก้ไฟล์ใน `src/` ด้วย |
| `app/public/index.html` | ป้ายรุ่นเป็น v2 Layered (หน้าเว็บอื่นเหมือนเดิม) |
| `.taskboard` | บอกชื่อโฟลเดอร์ของรุ่นนี้ใน repo ทีม (`v2-layered/`) |

flow ที่ย้ายแล้ว: ดูงาน · สร้างงาน · แก้ชื่องาน (ผลสาธิต) · รายชื่อสมาชิก · ดูทีละชั้นที่ https://github.com/se-rmutl/engse207-taskboard/compare/t03...t04

## ในครั้งนี้

- **ผู้สอนสาธิต:** เดิน flow "สร้างงาน" ทีละชั้น route → service → repository · ย้าย "แก้ชื่องาน" ออกจาก `legacy.routes.js` สด (ผลอยู่ใน commit `demo:` ของ branch นี้แล้ว)
- **นักศึกษาทำ:** ย้าย "เปลี่ยนสถานะ" และ "ลบงาน" เข้า service/repository · `tools/check/run.sh` ต้องผ่านเท่าเดิมทั้งก่อนและหลังย้าย · หัวหน้าทีมขอเปลี่ยนกฎชื่องานเป็น 5–80 นับว่าแก้กี่จุด เทียบกับ T02 (QS-1) · (เสริม) ย้าย "สรุป" แล้ววัดรายงานหนักซ้ำ
- ใบงาน: https://se-rmutl.github.io/engse207/handouts/t04-worksheet.html
- เอกสาร: https://se-rmutl.github.io/engse207/notes/t04.html

## ทดลองบนเครื่อง (ไม่ต้องส่ง)

```bash
git clone https://github.com/se-rmutl/engse207-taskboard.git      # ถ้ายังไม่มี
cd engse207-taskboard
git switch t04
docker compose up -d --build     # เปิด http://localhost:3002
bash tools/check/run.sh          # ต้องได้ PASS 19/19
```

ทำพังได้ตามสบาย คืนสภาพด้วย `git restore .` · ปิดด้วย `docker compose down` · แผนที่โค้ดและวิธีย้ายอยู่ใน [RUN.md](RUN.md)

## รับโค้ดเข้า repo ทีม และกู้คืน

ตัวแทนทีมทำคนเดียว ที่โฟลเดอร์ราก repo ทีม (โค้ด v1 อยู่ที่รากตามเดิม ไม่ต้องย้าย) แล้วคนอื่น `git pull` · คำสั่งเต็มและวิธีตรวจผลอยู่ในใบงาน T04

```bash
mkdir -p v2-layered
curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/tags/v2-layered.tar.gz \
  | tar -xz -C v2-layered --strip-components=1 --exclude='*/README.md' --exclude='*/.taskboard'
git add v2-layered && git commit -m "t04: เพิ่มโค้ด Task Board v2 layered" && git push
```

กู้คืนเมื่อโค้ดพังจนกลับไม่ถูก: ลอง `git restore v2-layered` ก่อน ถ้ายังไม่ได้ ให้รันบรรทัด `curl … | tar …` ข้างบนซ้ำ ไฟล์ของ starter จะถูกเขียนทับ (ไฟล์ที่ทีมสร้างเพิ่มยังอยู่) แล้วจดในบันทึกแล็บว่ากู้คืนจาก `v2-layered`

---

ENGSE207 สถาปัตยกรรมซอฟต์แวร์ · ภาค 2/2569 · มทร.ล้านนา · https://se-rmutl.github.io/engse207/
