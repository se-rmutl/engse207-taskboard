-- Task Board · โครงสร้างฐานข้อมูล
-- ไฟล์ในโฟลเดอร์ db/init รันครั้งเดียวตอนสร้าง volume ใหม่
-- (docker compose down -v แล้ว up อีกครั้ง จะล้างข้อมูลและรันไฟล์นี้ใหม่)

CREATE TABLE members (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  role        TEXT NOT NULL CHECK (role IN ('lead', 'member')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE projects (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  client      TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE tasks (
  id           SERIAL PRIMARY KEY,
  project_id   INTEGER NOT NULL DEFAULT 1 REFERENCES projects(id),
  title        TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'doing', 'done')),
  assignee_id  INTEGER REFERENCES members(id),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
