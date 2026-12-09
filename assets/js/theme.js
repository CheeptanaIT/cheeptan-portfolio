/*
 * สลับโหมดสว่าง/มืดของ personal page
 * - โหลดใน <head> แบบ sync เพื่อกำหนด data-theme ก่อนหน้าจะแสดงผล (ไม่มีการกระพริบ)
 * - ถ้าเคยเลือกไว้ใช้ค่านั้น ถ้าไม่เคยใช้ตามการตั้งค่าของเครื่อง
 */
(function () {
    var KEY = 'site-theme';
    var root = document.documentElement;

    function systemTheme() {
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    var saved = null;
    try {
        saved = localStorage.getItem(KEY);
    } catch (e) {
        saved = null;
    }
    root.setAttribute('data-theme', saved === 'light' || saved === 'dark' ? saved : systemTheme());

    document.addEventListener('DOMContentLoaded', function () {
        var button = document.getElementById('theme-toggle');
        if (!button) return;
        // aria-pressed="true" หมายถึงโหมดมืดเปิดอยู่ (ให้ screen reader บอกสถานะได้)
        function syncPressed() {
            button.setAttribute('aria-pressed', root.getAttribute('data-theme') === 'dark' ? 'true' : 'false');
        }
        syncPressed();
        button.addEventListener('click', function () {
            var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            syncPressed();
            try {
                localStorage.setItem(KEY, next);
            } catch (e) {
                // ไม่บันทึกก็ยังสลับได้ตามปกติ
            }
        });
    });
})();
