-- ตัวนับการ login ล้มเหลวต่อ IP สำหรับ rate limit ของหน้า admin
-- เวลาเก็บเป็น unix seconds (UTC)

CREATE TABLE IF NOT EXISTS login_attempts (
    ip TEXT PRIMARY KEY,
    failures INTEGER NOT NULL DEFAULT 0,
    window_start INTEGER NOT NULL,
    locked_until INTEGER NOT NULL DEFAULT 0
);
