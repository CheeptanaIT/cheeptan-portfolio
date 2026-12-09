/*
 * ลูกเล่นของหน้าแรก (โหลดแบบ defer)
 * 1. ตัวหนังสือพิมพ์เองใต้ชื่อ: [data-typed] เป็น aria-hidden ข้อความเต็มอยู่ใน .sr-only แล้ว
 * 2. การ์ดค่อยๆ โผล่ตอนเลื่อน: ใส่ class p-reveal ด้วย JS เท่านั้น ถ้าไม่มี JS ทุกอย่างแสดงปกติ
 * ทั้งสองอย่างไม่ทำงานเมื่อเครื่องตั้งค่าลดการเคลื่อนไหวไว้
 */
(function () {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    var typed = document.querySelector('[data-typed]');
    if (typed) {
        var text = typed.getAttribute('data-typed');
        var i = 0;
        typed.textContent = '';
        (function step() {
            typed.textContent = text.slice(0, ++i);
            if (i < text.length) setTimeout(step, 70);
        })();
    }

    if (!('IntersectionObserver' in window)) return;
    var targets = document.querySelectorAll(
        '.p-section .p-tile, .p-section > .p-wrap > h2, .p-section .p-intro, .p-story p, .p-stats, .p-sub, .p-timeline li, .p-footer .p-channels li'
    );
    var observer = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-in');
                observer.unobserve(entry.target);
            });
        },
        { rootMargin: '0px 0px -8% 0px' }
    );
    Array.prototype.forEach.call(targets, function (el) {
        el.classList.add('p-reveal');
        observer.observe(el);
    });
})();
