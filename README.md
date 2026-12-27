# Task Board · `t05-start` · จุดเริ่มของครั้งที่ 5 · จาก v2 เป็น v3 ทีละขั้น

> branch นี้คือ **โค้ด v2 สามชั้นที่ยังรันเป็น 2 tier** พร้อมชุดตรวจของ v3 ทีมเปลี่ยนเป็น 3 tier ทีละขั้นในแล็บครั้งที่ 5
> ผลของผู้สอนอยู่ที่ [`t05`](https://github.com/se-rmutl/engse207-taskboard/tree/t05) ใช้เทียบหลังทำเสร็จ หรือกู้คืนเมื่อไปต่อไม่ได้
> ดูทุก branch ที่หน้าแผนที่: [branch `main`](https://github.com/se-rmutl/engse207-taskboard)

| | |
|---|---|
| ครั้งเรียน | T05 จาก v2 Layered ไปเป็น v3 N-Tier |
| โค้ด | เหมือน [`t04`](https://github.com/se-rmutl/engse207-taskboard/tree/t04) ทุกไฟล์ใน `app/` และ `db/` |
| ใน repo ทีม | โฟลเดอร์ `v3-ntier/` · v1 ที่รากและ `v2-layered/` ไม่แตะ |

## ต่างจาก t04 ตรงไหน

| ไฟล์ | เปลี่ยนอะไร |
|---|---|
| `tools/check/run.sh` | ตรวจ api ที่พอร์ต 3003 และเพิ่มกรณีที่ 20 เรื่อง CORS |
| `RUN.md` | แผนที่ห้าขั้น อาการที่พบบ่อย และวิธีกู้คืน |
| `web/` | Vite ที่ตั้งค่าไว้แล้ว ใช้เป็น web server ตั้งแต่ขั้นที่ 2 ยังไม่มีหน้าเว็บ |
| `.env.example` | ตัดพอร์ตออก เพราะพอร์ตของ v3 เขียนใน `docker-compose.yml` ตรง ๆ |

## ในครั้งนี้

- เอกสารทีละขั้น: https://se-rmutl.github.io/engse207/notes/t05-steps.html
- ใบงาน: https://se-rmutl.github.io/engse207/handouts/t05-worksheet.html

## รับโค้ดเข้า repo ทีม

ตัวแทนทีมทำคนเดียว ที่โฟลเดอร์ราก repo ทีม แล้วคนอื่น `git pull`

ทุกทีมเริ่มจากโค้ดชุดนี้เหมือนกัน ผลของแต่ละขั้นจึงตรงกับเอกสาร ไม่ใช้ `v2-layered/` ของทีม · ถ้ามี `v3-ntier/` อยู่แล้ว ห้ามสั่งซ้ำ

```bash
mkdir -p v3-ntier
curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/heads/t05-start.tar.gz \
  | tar -xz -C v3-ntier --strip-components=1 --exclude='*/README.md' --exclude='*/.taskboard'
git add v3-ntier && git commit -m "t05: เริ่มจากโค้ด v2" && git push
```

SEC2 มี `v3-ntier/` จากในคาบแล้ว งานรอบสอง (L05b) ใช้โค้ดชุดนี้ในโฟลเดอร์ `v3-steps/` ตามคำสั่งใน[ใบงาน T05 รอบสอง](https://se-rmutl.github.io/engse207/handouts/t05-sec2-steps-worksheet.html)

## ทดลองบนเครื่อง (ไม่ต้องส่ง)

ตอนเริ่มยังเป็น v2 จึงเปิดที่พอร์ต 3002 และ 5442 เหมือน `v2-layered/` ปิดระบบนั้นก่อน

```bash
git clone https://github.com/se-rmutl/engse207-taskboard.git      # ถ้ายังไม่มี
cd engse207-taskboard
git switch t05-start
docker compose up -d --build                          # เปิด http://localhost:3002
BASE=http://localhost:3002 bash tools/check/run.sh    # ต้องได้ PASS 19/20 (กรณีที่ 20 เรื่อง CORS ยังไม่ผ่าน)
```

---

ENGSE207 สถาปัตยกรรมซอฟต์แวร์ · ภาค 2/2569 · มทร.ล้านนา · https://se-rmutl.github.io/engse207/
