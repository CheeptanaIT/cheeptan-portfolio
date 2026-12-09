/*
 * ส่งฟอร์มติดต่อโดยไม่ออกจากหน้า: POST ไป /contact-handler.php แล้วแสดงข้อความที่ server ตอบกลับ
 * - ระหว่างส่งปิดปุ่มไว้กันกดซ้ำ
 * - ส่งสำเร็จแล้วล้างฟอร์ม; ไม่สำเร็จเก็บข้อความที่พิมพ์ไว้ให้ลองใหม่
 */
(function () {
    var form = document.querySelector('.p-form');
    if (!form || !window.fetch) return;

    var button = form.querySelector('button[type="submit"]');
    var status = form.querySelector('.p-form-status');
    var label = button.textContent;

    function show(text, ok) {
        status.textContent = text;
        status.classList.toggle('is-ok', ok);
        status.classList.toggle('is-error', !ok);
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        button.disabled = true;
        button.textContent = form.dataset.sending;
        status.textContent = '';

        fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
            .then(function (res) {
                return res.json();
            })
            .then(function (body) {
                show(body.message || form.dataset.failed, !!body.success);
                if (body.success) form.reset();
            })
            .catch(function () {
                show(form.dataset.failed, false);
            })
            .then(function () {
                button.disabled = false;
                button.textContent = label;
            });
    });
})();
