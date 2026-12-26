#!/usr/bin/env bash
# =====================================================================
# Task Board · ตรวจพฤติกรรมของ API ด้วย curl (ใช้ตั้งแต่ครั้งที่ 4 · รุ่นนี้ตรวจ api ของ v3)
# ---------------------------------------------------------------------
# กรณี 01–19 ถามว่า "แยก tier แล้ว api ยังทำงานเหมือนเดิมไหม" ต้องผ่านทุกขั้น
# กรณี 20 ถามว่า "api อนุญาตหน้าเว็บจาก container web แล้วหรือยัง" จะผ่านเมื่อทำขั้นที่ 4 เสร็จ
# ชุดนี้เรียก api ด้วย curl จึงไม่เห็นปัญหาของหน้าเว็บ ต้องเปิดหน้าเว็บดูด้วยทุกขั้น
#
# วิธีใช้ (ระบบต้องเปิดอยู่ · รันที่โฟลเดอร์ของรุ่นนี้)
#   bash tools/check/run.sh                                  ตรวจ api ของรุ่นนี้ที่ http://localhost:3003
#   BASE=http://localhost:4000 bash tools/check/run.sh       ตรวจเมื่อย้าย api ไป port อื่น
#   BASE=http://localhost:3002 bash tools/check/run.sh       ตรวจ v2 เพื่อเทียบ
#   TITLE_MIN=5 TITLE_MAX=80 bash tools/check/run.sh         ตรวจเมื่อเปลี่ยนกฎชื่องาน
#
# สร้างงานทดสอบของตัวเอง แล้วลบทิ้งตอนจบ ไม่แตะงานตัวอย่าง
# ตรวจ status code และค่าสำคัญใน body · ไม่ตรวจข้อความภาษาไทยทีละตัวอักษร
# ใช้แค่ bash + curl (macOS · WSL · Linux)
# =====================================================================

set -u

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"

# ---------------------------------------------------------------------
# ค่าตั้ง
# ---------------------------------------------------------------------
BASE="${BASE:-http://localhost:3003}"
WEB_ORIGIN="${WEB_ORIGIN:-http://localhost:5173}"
TITLE_MIN="${TITLE_MIN:-3}"
TITLE_MAX="${TITLE_MAX:-120}"
NO_SUCH_ID=999999

TMP="$(mktemp "${TMPDIR:-/tmp}/tbcheck.XXXXXX")"
CREATED=""
PASS=0
FAIL=0
CODE=""
BODY=""

# ---------------------------------------------------------------------
# ตัวช่วย
# ---------------------------------------------------------------------

# call METHOD PATH [JSON] → ตั้งค่า CODE และ BODY
call() {
  local method="$1" path="$2" data="${3-}"
  if [ -n "$data" ]; then
    CODE="$(curl -s -m 10 -o "$TMP" -w '%{http_code}' -X "$method" \
      -H 'Content-Type: application/json' --data "$data" "$BASE$path")"
  else
    CODE="$(curl -s -m 10 -o "$TMP" -w '%{http_code}' -X "$method" "$BASE$path")"
  fi
  BODY="$(cat "$TMP")"
}

# ค่าแรกของ field ตัวเลข เช่น first_num id
first_num() { printf '%s' "$BODY" | grep -o "\"$1\":[0-9]*" | head -1 | cut -d: -f2; }

# ค่าแรกของ field ข้อความ เช่น first_str status
first_str() { printf '%s' "$BODY" | grep -o "\"$1\":\"[^\"]*\"" | head -1 | cut -d'"' -f4; }

# ข้อความที่มีตัว X ยาว n ตัว
repeat_x() { local s; printf -v s '%*s' "$1" ''; printf '%s' "${s// /X}"; }

# check "ชื่อกรณี" เงื่อนไขที่เป็นจริง/เท็จ (ส่วนที่เหลือของบรรทัดเป็นคำสั่ง test)
check() {
  local name="$1"; shift
  if "$@"; then
    PASS=$((PASS + 1)); printf '  PASS  %s\n' "$name"
  else
    FAIL=$((FAIL + 1)); printf '  FAIL  %s\n        ได้ %s · %s\n' "$name" "$CODE" "$(printf '%s' "$BODY" | head -c 160)"
  fi
}

remember() { [ -n "$1" ] && CREATED="$CREATED $1"; }

cleanup() {
  local id
  for id in $CREATED; do
    # งานที่กำลังทำลบไม่ได้ (กฎของระบบ) จึงย้ายกลับเป็น todo ก่อนลบ
    curl -s -m 10 -o /dev/null -X PATCH -H 'Content-Type: application/json' \
      --data '{"status":"todo"}' "$BASE/api/tasks/$id/status"
    curl -s -m 10 -o /dev/null -X DELETE "$BASE/api/tasks/$id"
  done
  rm -f "$TMP"
}
trap cleanup EXIT

# ---------------------------------------------------------------------
# เริ่มตรวจ
# ---------------------------------------------------------------------
printf 'Task Board · ตรวจพฤติกรรม API\n'
printf 'ระบบ %s · กฎชื่องาน %s–%s ตัวอักษร\n' "$BASE" "$TITLE_MIN" "$TITLE_MAX"

call GET /api/health
if [ "$CODE" = "000" ]; then
  printf '\nติดต่อ %s ไม่ได้ · เปิดระบบหรือยัง (docker compose ps) · port ตรงกับ docker-compose.yml ไหม (api ของ v3 คือ 3003)\n' "$BASE"
  exit 2
fi

printf '\nระบบและการอ่านข้อมูล\n'
check "01 GET /api/health → 200 (api และ db พร้อม)" [ "$CODE" = "200" ]

call GET /api/members
MEMBER_ID="$(first_num id)"
check "02 GET /api/members → 200 และมีสมาชิก" [ "$CODE" = "200" -a -n "$MEMBER_ID" ]

call GET /api/tasks
check "03 GET /api/tasks → 200 (รายการงาน)" [ "$CODE" = "200" -a "${BODY:0:1}" = "[" ]

printf '\nสร้างงาน · POST /api/tasks\n'
call POST /api/tasks "{\"title\":\"check: งานปกติ\",\"assigneeId\":${MEMBER_ID:-1}}"
WITH_ASSIGNEE="$(first_num id)"; remember "$WITH_ASSIGNEE"
check "04 สร้างงานปกติ มีผู้รับผิดชอบ → 201 สถานะ todo" [ "$CODE" = "201" -a -n "$WITH_ASSIGNEE" -a "$(first_str status)" = "todo" ]

call POST /api/tasks '{"title":"   "}'
check "05 ชื่อมีแต่ช่องว่าง → 400" [ "$CODE" = "400" ]

call POST /api/tasks "{\"title\":\"$(repeat_x $((TITLE_MIN - 1)))\"}"
remember "$(first_num id)"
check "06 ชื่อยาว $((TITLE_MIN - 1)) ตัว (สั้นกว่ากฎ) → 400" [ "$CODE" = "400" ]

call POST /api/tasks "{\"title\":\"$(repeat_x "$TITLE_MIN")\"}"
NO_ASSIGNEE="$(first_num id)"; remember "$NO_ASSIGNEE"
check "07 ชื่อยาว $TITLE_MIN ตัว (ขอบล่าง) → 201" [ "$CODE" = "201" -a -n "$NO_ASSIGNEE" ]

call POST /api/tasks "{\"title\":\"$(repeat_x "$TITLE_MAX")\"}"
remember "$(first_num id)"
check "08 ชื่อยาว $TITLE_MAX ตัว (ขอบบน) → 201" [ "$CODE" = "201" ]

call POST /api/tasks "{\"title\":\"$(repeat_x $((TITLE_MAX + 1)))\"}"
remember "$(first_num id)"
check "09 ชื่อยาว $((TITLE_MAX + 1)) ตัว (ยาวกว่ากฎ) → 400" [ "$CODE" = "400" ]

printf '\nแก้ชื่องาน · PATCH /api/tasks/:id\n'
call PATCH "/api/tasks/${NO_ASSIGNEE:-0}" '{"title":"check: แก้ชื่อแล้ว"}'
check "10 แก้ชื่อ → 200 ได้ชื่อใหม่" [ "$CODE" = "200" -a "$(first_str title)" = "check: แก้ชื่อแล้ว" ]

call PATCH "/api/tasks/${NO_ASSIGNEE:-0}" "{\"title\":\"$(repeat_x $((TITLE_MIN - 1)))\"}"
check "11 แก้ชื่อให้สั้นกว่ากฎ → 400" [ "$CODE" = "400" ]

call PATCH "/api/tasks/$NO_SUCH_ID" '{"title":"check: ไม่มีงานนี้"}'
check "12 แก้ชื่องานที่ไม่มี → 404" [ "$CODE" = "404" ]

printf '\nเปลี่ยนสถานะ · PATCH /api/tasks/:id/status\n'
call PATCH "/api/tasks/${NO_ASSIGNEE:-0}/status" '{"status":"doing"}'
check "13 เริ่มทำงานที่ไม่มีผู้รับผิดชอบ → 400" [ "$CODE" = "400" ]

call PATCH "/api/tasks/${WITH_ASSIGNEE:-0}/status" '{"status":"doing"}'
check "14 เริ่มทำงานที่มีผู้รับผิดชอบ → 200 สถานะ doing" [ "$CODE" = "200" -a "$(first_str status)" = "doing" ]

call PATCH "/api/tasks/$NO_SUCH_ID/status" '{"status":"done"}'
check "15 เปลี่ยนสถานะงานที่ไม่มี → 404" [ "$CODE" = "404" ]

printf '\nลบงาน · DELETE /api/tasks/:id\n'
call DELETE "/api/tasks/${WITH_ASSIGNEE:-0}"
check "16 ลบงานที่กำลังทำ → 400" [ "$CODE" = "400" ]

call DELETE "/api/tasks/${NO_ASSIGNEE:-0}"
check "17 ลบงานที่ยังไม่เริ่ม → 204" [ "$CODE" = "204" ]

call DELETE "/api/tasks/$NO_SUCH_ID"
check "18 ลบงานที่ไม่มี → 404" [ "$CODE" = "404" ]

printf '\nสรุปภาระงาน · GET /api/summary\n'
call GET /api/summary
check "19 GET /api/summary → 200 มีจำนวนงานแต่ละสถานะ" [ "$CODE" = "200" -a -n "$(printf '%s' "$BODY" | grep -o '"counts":{"todo":[0-9]*')" ]

printf '\nCORS · หน้าเว็บจาก %s เรียก api ได้ไหม (เบราว์เซอร์ถามก่อนด้วย OPTIONS)\n' "$WEB_ORIGIN"
ACAO="$(curl -s -m 10 -o /dev/null -D - -X OPTIONS -H "Origin: $WEB_ORIGIN" \
  -H 'Access-Control-Request-Method: POST' "$BASE/api/tasks" | tr -d '\r' \
  | sed -n 's/^[Aa]ccess-[Cc]ontrol-[Aa]llow-[Oo]rigin: *//p')"
CODE="OPTIONS"; BODY="Access-Control-Allow-Origin: ${ACAO:-(ไม่มี header นี้)}"
check "20 OPTIONS จาก $WEB_ORIGIN → มี Access-Control-Allow-Origin ตรงกัน" [ "$ACAO" = "$WEB_ORIGIN" ]

TOTAL=$((PASS + FAIL))
printf '\nผล: PASS %d/%d' "$PASS" "$TOTAL"
if [ "$FAIL" -eq 0 ]; then printf ' · ผ่านทุกกรณี\n'; exit 0; fi
printf ' · FAIL %d กรณี (ดูบรรทัด FAIL ด้านบน แล้วไล่ใน docker compose logs -f api)\n' "$FAIL"
exit 1
