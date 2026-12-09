# โทนอุ่นและโครงแบบภาพอ้างอิง Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** เปลี่ยนสีเป็น Espresso/Latte, hero แบบภาพอ้างอิง และเพิ่มลูกเล่น 3 อย่าง

**Architecture:** ข้อมูล hero เพิ่มใน `personalContent`, `render-personal.js` สร้าง markup ใหม่, `motion.js` ทำ typed + reveal

**Tech Stack:** Cloudflare Worker, `node --test`, CSS, vanilla JS

**Spec:** `docs/superpowers/specs/2026-12-09-warm-theme-layout-design.md`

## Global Constraints

- สีตาม spec ตรงตัว; ลูกเล่นปิดเมื่อ reduced motion; ไม่มี JS แล้วเนื้อหาต้องครบ
- `.p-hero .p-actions` ต้องยังอยู่ (`fab.js` ใช้)

## Review Focus

1. ไม่มี JS → "IT · Support" และการ์ดทุกใบต้องมองเห็น (reveal ซ่อนเฉพาะตอน JS ใส่ class เอง)
2. Screen reader อ่าน "IT · Support" ครบหนึ่งครั้ง ไม่อ่านทีละตัว (ข้อความจริงอยู่ใน sr-only, ส่วนที่พิมพ์เป็น aria-hidden)
3. ไอคอนลิงก์ต้องมี aria-label
4. หัวข้อใหญ่มี `<mark>` คั่น ข้อความยังต้องต่อกันเป็นประโยคเดียว

---

### Task 1: ข้อมูลและ markup (เทสต์ก่อน)

**Files:** `src/personal-content.js`, `src/render-personal.js`, `test/personal.test.js`

- [ ] เทสต์: hero (ตัด tag แล้ว) มีประโยคเปิด; มี `<mark>server</mark>`; มี `class="p-stats"` 3 รายการ; ไอคอน 3 ลิงก์มี `aria-label`; มี `data-typed="IT · Support"` และ `class="sr-only"`; `<script src="/js/motion.js" defer>`; ไทม์ไลน์มี `class="p-year"` 2 ตัว; การ์ดวิธีคิดมี `class="p-num"` 3 ตัว
- [ ] รันให้ fail → เขียน → `npm test` ผ่าน

### Task 2: CSS + motion.js

**Files:** `assets/css/personal.css`, `assets/js/motion.js`, favicon ใน `render-personal.js`

- [ ] สี, hero grid, stats, ไอคอน, หัวข้อ section, timeline, `.sr-only`, `.p-reveal` / `.is-in`, เคอร์เซอร์กะพริบ, reduced motion
- [ ] `motion.js`: typed (70ms ต่อตัว) + IntersectionObserver reveal
- [ ] ตรวจด้วย headless Chrome ที่ 1280 และ 500px ทั้งสองธีม → commit → push → deploy
