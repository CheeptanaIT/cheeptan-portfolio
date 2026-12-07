import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const MIGRATIONS_DIR = new URL('../migrations/', import.meta.url);

/** ห่อ node:sqlite ให้มี API แบบ D1 (prepare().bind().all()/first()/run()) */
export function makeD1(db) {
    return {
        prepare(sql) {
            const stmt = db.prepare(sql);
            return {
                bind(...params) {
                    return {
                        all: async () => ({ results: stmt.all(...params) }),
                        first: async () => stmt.get(...params) ?? null,
                        run: async () => {
                            const r = stmt.run(...params);
                            return { success: true, meta: { last_row_id: Number(r.lastInsertRowid), changes: r.changes } };
                        },
                    };
                },
            };
        },
    };
}

/** เปิด in-memory SQLite แล้วรัน migrations ทั้งหมดตามลำดับชื่อไฟล์ */
export function openMigratedDb() {
    const db = new DatabaseSync(':memory:');
    const files = readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith('.sql')).sort();
    for (const file of files) {
        db.exec(readFileSync(new URL(file, MIGRATIONS_DIR), 'utf8'));
    }
    return db;
}
