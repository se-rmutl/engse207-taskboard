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

ทีมที่มี `v2-layered/` ซึ่งใช้งานได้ ให้เริ่มจากโค้ดของทีมเอง แล้วรับเฉพาะเครื่องมือของครั้งนี้

```bash
cp -R v2-layered v3-ntier && rm -f v3-ntier/.env
curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/heads/t05-start.tar.gz \
  | tar -xz -C v3-ntier --strip-components=1 \
    engse207-taskboard-t05-start/tools engse207-taskboard-t05-start/web \
    engse207-taskboard-t05-start/RUN.md engse207-taskboard-t05-start/.env.example
```

ทีมที่ `v2-layered/` ยังไม่เสร็จ รับทั้งชุด

```bash
mkdir -p v3-ntier
curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/heads/t05-start.tar.gz \
  | tar -xz -C v3-ntier --strip-components=1 --exclude='*/README.md' --exclude='*/.taskboard'
```

---

ENGSE207 สถาปัตยกรรมซอฟต์แวร์ · ภาค 2/2569 · มทร.ล้านนา · https://se-rmutl.github.io/engse207/
