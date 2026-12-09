# หน้าแรกแบบเน้นตัวคน Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** เปลี่ยนหน้าแรกจากรูปแบบ CV เป็น personal web: hero เล่าตัวคน → วิธีทำงาน → เรื่องจากหน้างาน → สิ่งที่ดูแลอยู่ → ประวัติ → ติดต่อ

**Architecture:** ข้อมูลทั้งหมดอยู่ใน `personalContent` (th/en) และ `render-personal.js` สร้าง HTML ทีละ section จากข้อมูลนั้น งานนี้เปลี่ยนรูปข้อมูล (เพิ่ม `how`, `care` ใช้แทน `works` และ `about.focus`) แล้วเปลี่ยนฟังก์ชัน render ให้ตรงกับข้อมูล

**Tech Stack:** Cloudflare Worker (ES modules), `node --test`, CSS ธรรมดา

**Spec:** `docs/superpowers/specs/2026-12-08-personal-page-person-first-design.md`

## Global Constraints

- ข้อความทุกชิ้นใช้ข้อเท็จจริงจาก spec เท่านั้น และต้องผ่าน humanizer (ไม่มี em dash ในประโยค, ไม่มี "ไม่ใช่ X แต่ Y", ไม่มีคำโฆษณา)
- ประโยคเปิดของ hero ใช้คำของเจ้าของตรงตัว: "ทำงานเป็น IT ดูแล server เครื่องคอม และเครื่องพิมพ์"
- ห้ามมีคำว่า "Specialist" และ "เปิดรับงานฟรีแลนซ์" ในหน้า
- คง `site_title` และ `footer_role` = "IT Infrastructure & Support"

## Review Focus

1. `notes` ว่าง → section `#notes` และลิงก์ `#notes` ในเมนูต้องหายทั้งคู่ (มีเทสต์ใน Task 1)
2. ไม่มี LINE → ช่องทางในส่วนติดต่อยังมีอีเมล (เทสต์เดิม "channels without a link")
3. `?lang=en` ต้องมีครบทุก section เหมือนภาษาไทย (เทสต์ section order รันทั้งสองภาษา)
4. จอมือถือไม่มีปุ่มลอยแล้ว ระยะล่างของ hero ต้องไม่เหลือช่องว่าง 96px ที่เคยกันไว้ให้ปุ่ม
5. มี D1 → ลิงก์บล็อกยังแสดง (เทสต์เดิม)

---

### Task 1: โครงหน้าใหม่ (ข้อมูล + render + เทสต์)

**Files:**
- Modify: `src/personal-content.js` (ทั้งไฟล์ ทั้ง th และ en)
- Modify: `src/render-personal.js` (renderHeader, renderHero, renderAbout, renderWorks, renderNotes, renderFooter, renderPersonal)
- Test: `test/personal.test.js`

**Interfaces (รูปข้อมูลต่อภาษา):**
- `hero: { name, name_th, intro, why, location, photo_alt }` (ลบ `role`, `bio`, `status`)
- `how: Array<{ title, text }>` จำนวน 3
- `notes: Array<{ title, summary, url }>` มีเรื่อง Windows 11 หนึ่งรายการ
- `care: Array<{ title, text }>` จำนวน 4 (ใช้แทน `works`)
- `about: { experience }` (ลบ `focus`)
- `ui` ใหม่: `nav_how`, `how_eyebrow`, `how_title`, `notes_*`, `care_eyebrow`, `care_title`, `care_intro`, `contact_link`, `contact_invite` (ลบ `chat`, `view_works`, `works_*`, `label_*`, `focus_title`)
- Section ids ตามลำดับ: `top` (hero), `how`, `notes`, `care`, `about`, `contact`

- [ ] **Step 1: เขียนเทสต์ที่ fail**
  - `home is the personal page with its sections in order`: รันกับ `/` และ `/?lang=en` ลำดับ marker = `p-header`, `p-hero`, `id="how"`, `id="notes"`, `id="care"`, `id="about"`, `id="contact"`
  - `hero tells who he is, without badge, role, chips or chat button`: มี `ทำงานเป็น IT ดูแล server เครื่องคอม และเครื่องพิมพ์`, มี `class="p-btn" href="#contact"`, ไม่มี `p-status|p-role|p-chips|เปิดรับงานฟรีแลนซ์|p-chat-fab`
  - `the Windows 11 story is on the page in both languages`: ทั้งสองภาษามี `25H2`
  - `what I look after lists four systems`: ใน section `id="care"` มี `<h3>` 4 ตัว
  - `notes section and its menu link stay hidden while there are no notes`: ตั้ง `personalContent.th.notes = []` ชั่วคราวแล้ว render ด้วย `renderPersonal('th')` ต้องไม่มี `id="notes"` และ `href="#notes"` แล้วคืนค่าเดิม
  - แก้เทสต์เดิม: hero photo (ตัดเรื่องปุ่มแชท), ตัดเทสต์ chat fallback และ chat-fab, เทสต์ภาษาอังกฤษใช้ `/How I work/`, ลบเทสต์ status/chips และ bento works
- [ ] **Step 2: รัน** `node --test test/personal.test.js` ผลที่คาด: เทสต์ใหม่ fail
- [ ] **Step 3: เขียนข้อมูลใหม่ใน `personal-content.js`** ตามข้อความใน spec (ผ่าน humanizer)
- [ ] **Step 4: แก้ render**
  - `renderHero`: ชื่อ, ชื่อไทย, `p-bio` = intro, `p-muted` = why, location, ปุ่ม `p-btn` ไป `#contact`
  - เพิ่ม `renderHow`: tile 3 ใบใน `.p-trio`
  - `renderNotes`: ไม่มี intro, ใบแรกใช้ `span-4`
  - `renderCare` แทน `renderWorks`: tile `span-2` 4 ใบ
  - `renderAbout` เหลือ experience tile เดียว `span-4`
  - footer: เพิ่ม `<p class="p-intro">` contact_invite และลบ fab
  - ลบ `chatChannel` และ `chatAttrs`
- [ ] **Step 5: รัน** `npm test` ผลที่คาด: ผ่านทั้งหมด
- [ ] **Step 6: Commit**

### Task 2: CSS

**Files:** Modify: `assets/css/personal.css`

- [ ] **Step 1:** เพิ่ม `.span-4 { grid-column: 1 / -1; }` และ `.p-trio` (grid 3 คอลัมน์, gap 16px, 1 คอลัมน์ที่ ≤640px)
- [ ] **Step 2:** ลบ style ที่ไม่ใช้แล้ว: `.p-status`, `.p-dot`, `.p-role`, `.p-chips`, `.p-focus*`, `.p-work*`, `.p-tags*`, `.p-chat-fab*`, `.p-btn-primary` (ถ้าไม่มีที่ใช้แล้ว) และลด padding ล่างของ hero บนมือถือจาก 96px เป็น 40px
- [ ] **Step 3: ตรวจด้วยตา** `npx wrangler dev` เปิดหน้า `/` ที่ความกว้าง 1280px และ 390px ทั้งโหมดสว่างและมืด
- [ ] **Step 4: Commit**
