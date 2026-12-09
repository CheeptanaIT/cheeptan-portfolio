/*
 * ปุ่มติดต่อลอยด้านล่าง (แสดงเฉพาะมือถือตาม CSS)
 * - ซ่อนไว้ตอนที่ปุ่มใน hero ยังมองเห็นอยู่ เพื่อไม่ให้ทับกันและไม่ซ้ำกัน
 * - ซ่อนอีกครั้งเมื่อเลื่อนถึงส่วนติดต่อ (มีช่องทางให้กดอยู่แล้ว และไม่ทับบรรทัดลิขสิทธิ์)
 * - ถ้าเบราว์เซอร์ไม่มี IntersectionObserver จะแสดงปุ่มตลอดตามแบบเดิม
 */
(function () {
    var fab = document.querySelector('.p-chat-fab');
    if (!fab) return;

    var heroActions = document.querySelector('.p-hero .p-actions');
    var contact = document.getElementById('contact');

    if (!('IntersectionObserver' in window) || !heroActions || !contact) {
        fab.classList.add('is-visible');
        return;
    }

    var inView = { hero: true, contact: false };

    function update() {
        fab.classList.toggle('is-visible', !inView.hero && !inView.contact);
    }

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            inView[entry.target === heroActions ? 'hero' : 'contact'] = entry.isIntersecting;
        });
        update();
    });

    observer.observe(heroActions);
    observer.observe(contact);
})();
