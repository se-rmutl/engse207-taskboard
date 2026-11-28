# ENGSE207 Task Board · ระบบกลางของรายวิชา

ระบบจัดการงานของทีมผู้ให้บริการซอฟต์แวร์ขนาดเล็ก ใช้เป็นระบบเดียวตลอดภาคเรียน 2/2569 ของรายวิชา ENGSE207 สถาปัตยกรรมซอฟต์แวร์
ระบบจะ **โตจากเล็กไปใหญ่** ทีละรุ่น เพื่อให้เห็นว่าสถาปัตยกรรมแต่ละแบบแก้ปัญหาอะไร และสร้างปัญหาใหม่อะไร

เว็บรายวิชา: https://se-rmutl.github.io/engse207/

## เส้นทางของระบบ

| รุ่น (tag) | ครั้งที่ | สถาปัตยกรรม | container | ปัญหาที่จะเห็นเอง |
|---|---|---|---|---|
| `v1-monolith` | T02–T03 | Monolith: Express ตัวเดียวทำทุกอย่าง | app + db | กฎซ้ำหลายที่ · งานหนักงานเดียวทำให้ทุกคนช้า · ส่วนเดียวพังทั้งแอปล่ม |
| `v2-layered` | T04 | Layered + Modular Monolith | app + db | กฎอยู่ที่เดียวแล้ว แต่ยังเป็น process เดียว |
| `v3-ntier` | T05–T07 | Client–Server / N-Tier (React + API + DB) | web + api + db | ชิ้นส่วนมากขึ้น ต้องจัดการการสื่อสารระหว่าง tier |
| `v4-cloud` | T08 | N-Tier บน Cloud | เหมือน v3 | config, URL, ค่าใช้จ่าย |
| `v5-split` | T10 | แยกบริการแรกออกจากระบบ | + 1 บริการ | partial failure, timeout |
| `v6-event` | T11 | Event-Driven | + broker | ข้อมูลตรงกันช้าลง ไล่ปัญหายากขึ้น |

รุ่นถัดไปจะเพิ่มเมื่อถึงครั้งที่ใช้ ตอนนี้มี `v1-monolith` (เริ่ม T02) และ `v1-monolith-t03` (เริ่ม T03 รวมผลแก้กฎชื่องานของ T02 แล้ว)

## นำโค้ดเข้า repo ทีม (ทำครั้งเดียว)

เปิดเทอร์มินัลที่โฟลเดอร์ repo ทีม (Windows ใช้ Ubuntu/WSL 2 · macOS ใช้ Terminal) แล้วรัน

```bash
curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/tags/v1-monolith.tar.gz \
  | tar -xz --strip-components=1 --exclude='*/README.md' --exclude='*/.gitignore'
git status        # ต้องเห็น app/ db/ docker-compose.yml .env.example RUN.md .gitattributes เป็นไฟล์ใหม่
```

คำสั่งนี้ไม่แตะ `README.md`, `.gitignore`, `docs/`, `individual/` และ `templates/` ของทีม
จากนั้นทำตาม [RUN.md](RUN.md) แล้ว commit ขึ้น `main` ของทีม

## กู้คืนเมื่อโค้ดพัง

ถ้าโค้ดในทีมเสียจนรันไม่ได้ ให้ดึงรุ่นตั้งต้นของครั้งนั้นมาทับเฉพาะโฟลเดอร์ `app/` และ `db/` แล้วบันทึกในบันทึกแล็บว่ากู้คืนจากรุ่นไหน เช่น กู้เป็นจุดเริ่มของครั้งที่ 3

```bash
mkdir -p /tmp/tb && curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/tags/v1-monolith-t03.tar.gz \
  | tar -xz -C /tmp/tb --strip-components=1
cp -R /tmp/tb/app /tmp/tb/db . && rm -rf /tmp/tb
docker compose up -d --build
```

## สำหรับผู้สอน

- ทดสอบรุ่นใหม่ทุกครั้ง: clean clone → `docker compose up -d --build` → seed → กรณีปกติ/ผิดพลาด → restart แล้วข้อมูลยังอยู่
- ก่อนคาบที่ใช้ iMac ห้องแล็บ ดึง image ไว้ล่วงหน้า: `docker pull node:24-alpine` และ `docker pull postgres:16-alpine`
- ห้าม commit ค่าลับจริง ค่าใน `.env.example` เป็นค่าสำหรับเครื่องพัฒนาเท่านั้น
