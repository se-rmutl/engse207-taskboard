# Task Board · `t04-start` · จุดเริ่มของครั้งที่ 4 · จาก v1 เป็น v2 ทีละขั้น

> branch นี้คือ **โค้ด v1 ที่ยังไม่แยกชั้น** พร้อมชุดตรวจ ทีมตัดเป็น v2 Layered ด้วยตัวเองในแล็บครั้งที่ 4
> ผลของผู้สอนอยู่ที่ [`t04`](https://github.com/se-rmutl/engse207-taskboard/tree/t04) ใช้เทียบหลังทำเสร็จ หรือกู้คืนเมื่อไปต่อไม่ได้
> ดูทุก branch ที่หน้าแผนที่: [branch `main`](https://github.com/se-rmutl/engse207-taskboard)

| | |
|---|---|
| ครั้งเรียน | T04 Layered และ Modular Monolith |
| โค้ด | `app/server.js` ไฟล์เดียว เหมือน [`t03`](https://github.com/se-rmutl/engse207-taskboard/tree/t03) ทุกบรรทัด |
| container | `app` (Node.js + Express) · `db` (PostgreSQL 16) |
| port | http://localhost:3002 · ฐานข้อมูล 5442 (ไม่ชนกับ v1 ที่ 3000/5433) |
| ใน repo ทีม | โฟลเดอร์ `v2-layered/` · โค้ด v1 อยู่ที่รากของ repo ทีมตามเดิม |

## ต่างจาก t03 ตรงไหน

โค้ดของระบบไม่ต่าง ที่เพิ่มคือสิ่งที่ช่วยให้ย้ายได้สะดวก

| ไฟล์ | เปลี่ยนอะไร |
|---|---|
| `tools/check/run.sh` | ใหม่ · ตรวจพฤติกรรม API 19 กรณี รันก่อนและหลังทุกขั้น |
| `docker-compose.yml` · `.env.example` | port เป็น 3002 และ 5442 เปิดคู่กับ v1 ได้ |
| `app/package.json` | แอปรีสตาร์ตเมื่อแก้หรือเพิ่มไฟล์ใน `app/src/` ด้วย |
| `app/public/index.html` | ป้ายมุมขวาบนเป็น `v1 → v2` ให้แยกออกจากหน้า v1 |

## ในครั้งนี้

- เอกสารทีละขั้น: https://se-rmutl.github.io/engse207/notes/t04-steps.html
- ใบงาน: https://se-rmutl.github.io/engse207/handouts/t04-worksheet.html

## รับโค้ดเข้า repo ทีม

ตัวแทนทีมทำคนเดียว ที่โฟลเดอร์ราก repo ทีม แล้วคนอื่น `git pull` · ถ้ามี `v2-layered/` อยู่แล้ว ห้ามสั่งซ้ำ เพราะจะเขียน `server.js` กลับเป็น v1

```bash
mkdir -p v2-layered
curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/heads/t04-start.tar.gz \
  | tar -xz -C v2-layered --strip-components=1 --exclude='*/README.md' --exclude='*/.taskboard'
git add v2-layered && git commit -m "t04: เริ่มจากโค้ด v1" && git push
```

SEC2 มี `v2-layered/` จากในคาบแล้ว งานรอบสอง (L04b) ใช้โค้ดชุดนี้ในโฟลเดอร์ `v2-steps/` ตามคำสั่งใน[ใบงาน T04 รอบสอง](https://se-rmutl.github.io/engse207/handouts/t04-sec2-worksheet.html)

## ทดลองบนเครื่อง (ไม่ต้องส่ง)

```bash
git clone https://github.com/se-rmutl/engse207-taskboard.git      # ถ้ายังไม่มี
cd engse207-taskboard
git switch t04-start
docker compose up -d --build     # เปิด http://localhost:3002
bash tools/check/run.sh          # ต้องได้ PASS 19/19
```

---

ENGSE207 สถาปัตยกรรมซอฟต์แวร์ · ภาค 2/2569 · มทร.ล้านนา · https://se-rmutl.github.io/engse207/
