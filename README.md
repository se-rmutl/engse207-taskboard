# ENGSE207 Task Board · repo กลางของรายวิชา

ระบบจัดการงานของทีมผู้ให้บริการซอฟต์แวร์ขนาดเล็ก ใช้ระบบเดียวตลอดภาคเรียน 2/2569 ของรายวิชา ENGSE207 สถาปัตยกรรมซอฟต์แวร์
ระบบจะ **โตจากเล็กไปใหญ่** ทีละสถาปัตยกรรม เพื่อให้เห็นว่าแต่ละแบบแก้ปัญหาอะไร และสร้างปัญหาใหม่อะไร

repo นี้เก็บ **starter ของแต่ละครั้งเรียน** และสิ่งที่ผู้สอนสาธิตในห้อง **หนึ่ง branch ต่อหนึ่งครั้ง** (ครั้งที่ 4 และ 5 มีสอง คือจุดเริ่มกับผลของผู้สอน)
หน้านี้ (`main`) เป็นแผนที่ ไม่มีโค้ดระบบ · เลือก branch ของครั้งที่ต้องการจากเมนู branch ด้านบน หรือจากตารางด้านล่าง
เมื่อเปลี่ยน branch แล้ว README ของ branch นั้นบอกว่าครั้งนั้นเปลี่ยนอะไรจากครั้งก่อน ทำอะไรในห้อง และวิธีลองบนเครื่อง

เว็บรายวิชา: https://se-rmutl.github.io/engse207/

## branch ของแต่ละครั้ง

| ครั้ง | branch | สถาปัตยกรรม | container | เปิดใช้ |
|---|---|---|---|---|
| T02 | [`t02`](https://github.com/se-rmutl/engse207-taskboard/tree/t02) | Monolith: Express ตัวเดียวทำทุกอย่าง | app + db | ✅ |
| T03 | [`t03`](https://github.com/se-rmutl/engse207-taskboard/tree/t03) | Monolith ต่อจาก T02 (รวมผลแก้กฎชื่องาน) | app + db | ✅ |
| T04 จุดเริ่ม | [`t04-start`](https://github.com/se-rmutl/engse207-taskboard/tree/t04-start) | โค้ด v1 พร้อมชุดตรวจ ทีมตัดเป็นสามชั้นทีละขั้นในแล็บ | app + db | ✅ |
| T04 ผลของผู้สอน | [`t04`](https://github.com/se-rmutl/engse207-taskboard/tree/t04) | Layered + Modular Monolith: แยกชั้น routes · services · repositories ในโปรแกรมเดียว | app + db | ✅ |
| T05 จุดเริ่ม | [`t05-start`](https://github.com/se-rmutl/engse207-taskboard/tree/t05-start) | โค้ด v2 พร้อมชุดตรวจของ v3 ทีมแยกเป็นสาม tier ทีละขั้นในแล็บ | app + db | ✅ |
| T05 ผลของผู้สอน | [`t05`](https://github.com/se-rmutl/engse207-taskboard/tree/t05) | N-Tier: หน้าเว็บ React · API สามชั้น · ฐานข้อมูล แยกเป็นสาม tier | web + api + db | ✅ |
| T06 | `t06` | N-Tier ชุดเดียวกับ T05 | web + api + db | เช้าวันเรียน T06 |
| T07 | `t07` | N-Tier ต่อจาก T06 | web + api + db | เช้าวันเรียน T07 |
| T08 | `t08` | N-Tier บน Cloud (Railway) | web + api + db | เช้าวันเรียน T08 |
| T09 | `t09` | ทางเลือกข้อมูล PostgreSQL / MongoDB | + mongo | เช้าวันเรียน T09 |
| T10 | `t10` | แยกบริการแรก | + activity | เช้าวันเรียน T10 |
| T11 | `t11` | Event-Driven | + broker | เช้าวันเรียน T11 |

branch ของแต่ละครั้งต่อจากครั้งก่อนเสมอ เทียบได้ว่าเปลี่ยนอะไรที่หน้า compare เช่น
https://github.com/se-rmutl/engse207-taskboard/compare/t02...t03

## ทดลองเองบนเครื่อง (ไม่ต้องส่ง)

repo นี้เป็น public ไม่ต้อง sign in ใช้บน iMac ห้องแล็บได้ทันที ต้องเปิด Docker Desktop ก่อน

```bash
git clone https://github.com/se-rmutl/engse207-taskboard.git
cd engse207-taskboard
git switch t03                   # เลือกครั้งที่ต้องการ
docker compose up -d --build     # วิธีรันและแผนที่โค้ดอยู่ใน RUN.md ของ branch นั้น
```

แก้ ทดลอง หรือทำพังได้ตามสบาย ไม่ต้อง commit หรือ push
เปลี่ยนไปครั้งอื่น: `docker compose down` → `git restore .` (ทิ้งสิ่งที่แก้) → `git switch t04`
ถ้ารัน repo ทีมรุ่นเดียวกันอยู่ด้วย port จะชนกัน ให้ `docker compose down` อีกฝั่งก่อน

## โค้ดของทีม

งานกลุ่มและงานเดี่ยวอยู่ใน repo ทีม (private) ที่สร้างจาก [engse207-team-template](https://github.com/se-rmutl/engse207-team-template)
นำโค้ดจาก repo นี้เข้า repo ทีมตามคำสั่งในใบงานของครั้งนั้น ห้ามคัดลอกทั้ง repo เพราะจะทับ README และไฟล์ของทีม

- T02 (P02 · ทำแล้ว): คัดลอก Task Board v1 เข้าราก repo ทีม

  ```bash
  curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/tags/v1-monolith.tar.gz \
    | tar -xz --strip-components=1 --exclude='*/README.md' --exclude='*/.gitignore'
  ```

- กู้คืนเมื่อโค้ดพังใน T03: ดึงจุดเริ่มของครั้งที่ 3 มาทับเฉพาะ `app/` และ `db/` แล้วจดในบันทึกแล็บว่ากู้คืน

  ```bash
  mkdir -p /tmp/tb && curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/tags/v1-monolith-t03.tar.gz \
    | tar -xz -C /tmp/tb --strip-components=1
  cp -R /tmp/tb/app /tmp/tb/db . && rm -rf /tmp/tb
  docker compose up -d --build
  ```

- T04: ตัวแทนทีมสร้างโฟลเดอร์ `v2-layered/` ที่ราก repo ทีม (โค้ด v1 อยู่ที่รากตามเดิม) แล้วคนอื่น `git pull` · โค้ดที่ได้ยังเป็น v1 ทีมตัดเป็นสามชั้นในโฟลเดอร์นี้ตาม[เอกสารทีละขั้น](https://se-rmutl.github.io/engse207/notes/t04-steps.html) · ถ้าใน repo ทีมมี `v2-layered/` อยู่แล้ว ไม่ต้องสั่ง

  ```bash
  mkdir -p v2-layered
  curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/heads/t04-start.tar.gz \
    | tar -xz -C v2-layered --strip-components=1 --exclude='*/README.md' --exclude='*/.taskboard'
  git add v2-layered && git commit -m "t04: เริ่มจากโค้ด v1" && git push
  ```

  กู้คืนเมื่อโค้ดใน `v2-layered/` พัง: ลอง `git restore v2-layered` ก่อน ถ้ายังไปต่อไม่ได้ ใช้คำสั่งในหัวข้อ “กู้คืน” ของ `v2-layered/RUN.md` เพื่อรับโค้ดที่ผู้สอนแยกชั้นแล้ว (tag `v2-layered`) แล้วจดในบันทึกแล็บ
  อย่าสั่งบรรทัด `curl … | tar …` ข้างบนซ้ำหลังเริ่มตัดแล้ว เพราะจะเขียน `server.js` กลับเป็น v1

- T05: ตัวแทนทีมสร้างโฟลเดอร์ `v3-ntier/` ที่ราก repo ทีม (v1 และ v2 อยู่ตามเดิม) แล้วคนอื่น `git pull` · **ทุกทีมเริ่มจากโค้ด v2 ชุดเดียวกันที่ผู้สอนเตรียมไว้** ผลของแต่ละขั้นจึงตรงกับ[เอกสารทีละขั้น](https://se-rmutl.github.io/engse207/notes/t05-steps.html) ไม่ใช้ `v2-layered/` ของทีม · ถ้าใน repo ทีมมี `v3-ntier/` อยู่แล้ว ไม่ต้องสั่ง

  ```bash
  mkdir -p v3-ntier
  curl -fsSL https://github.com/se-rmutl/engse207-taskboard/archive/refs/heads/t05-start.tar.gz \
    | tar -xz -C v3-ntier --strip-components=1 --exclude='*/README.md' --exclude='*/.taskboard'
  git add v3-ntier && git commit -m "t05: เริ่มจากโค้ด v2" && git push
  ```

  ไปต่อไม่ได้และเวลาใกล้หมด: รับ v3 ที่ผู้สอนทำเสร็จแล้วจาก branch `t05` ตามหัวข้อ “กู้คืน” ของ `v3-ntier/RUN.md` แล้วจดในบันทึกแล็บ

### SEC2 ในครั้งที่ 4 และ 5

SEC2 รับโค้ดที่ผู้สอนแยกเสร็จแล้วในคาบ (tag `v2-layered` เป็น `v2-layered/` และ branch `t05` เป็น `v3-ntier/`) แล้วตัดเองในรอบสองนอกคาบ โดยใช้โฟลเดอร์ใหม่ อย่าสั่งสองคำสั่งข้างบนซ้ำ เพราะจะทับงานเดิมของทีม

| งาน | รับโค้ดจาก | โฟลเดอร์ใน repo ทีม | คำสั่งอยู่ในใบงาน |
|---|---|---|---|
| L04b | `t04-start` | `v2-steps/` | [T04 รอบสอง](https://se-rmutl.github.io/engse207/handouts/t04-sec2-worksheet.html) |
| L05b | `t05-start` | `v3-steps/` | [T05 รอบสอง](https://se-rmutl.github.io/engse207/handouts/t05-sec2-steps-worksheet.html) |

## tag

tag คือภาพนิ่งของ branch ณ วันแจก ใช้อ้างอิงในใบงานและระบบตรวจงาน ไม่ย้ายหลังเผยแพร่
branch เดินหน้าต่อได้ (เช่น ปรับ README หรือแก้บั๊ก) แต่โค้ดใน tag คงเดิม

| tag | ตรงกับ |
|---|---|
| `v1-monolith` | `t02` วันแจก |
| `v1-monolith-t03` | `t03` วันแจก |
| `v2-layered` | `t04` วันแจก · ผลที่ผู้สอนแยกชั้นแล้ว ใช้เทียบและกู้คืน |

ประวัติการเปลี่ยนแต่ละครั้งอยู่ใน [CHANGES.md](CHANGES.md)

## สำหรับผู้สอน

- ทดสอบ branch ใหม่ทุกครั้ง: clean clone → `docker compose up -d --build` → seed → กรณีปกติ/ผิดพลาด → restart แล้วข้อมูลยังอยู่
- ก่อนคาบที่ใช้ iMac ห้องแล็บ ดึง image ไว้ล่วงหน้า: `docker pull node:24-alpine` และ `docker pull postgres:16-alpine`
- push branch ของครั้งถัดไปเช้าวันเรียน · แก้บั๊กหลังแจกที่ branch ที่พบ แล้ว merge ต่อไปยัง branch ถัดไป
- ห้าม commit ค่าลับจริง ค่าใน `.env.example` เป็นค่าสำหรับเครื่องพัฒนาเท่านั้น
