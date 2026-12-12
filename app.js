(function () {
  // Sticky header style on scroll
  const header = document.getElementById('siteHeader');
  const onScrollHeader = () => {
    if (!header) return;
    if (window.scrollY > 10) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  // Reveal on scroll
  const revealEls = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach((el) => observer.observe(el));

  // Simple parallax for hero card
  const parallaxEl = document.querySelector('[data-parallax-speed]');
  if (parallaxEl) {
    const speed = parseFloat(parallaxEl.getAttribute('data-parallax-speed') || '0.08');
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY || window.pageYOffset || 0;
        const offset = Math.min(y * speed, 24);
        parallaxEl.style.transform = `translateY(${offset}px)`;
        ticking = false;
      });
    }, { passive: true });
  }

  // Form validation and submission to Google Sheet (Apps Script web app)
  // URL развёрнутого веб-приложения Apps Script (приёмка заявок в Google Таблицу)
  const FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbz6FDwpUr1O-z6hmItGYAtJupXlMPh1kxPqXh41hIC7mk09OfktuicS38TUTLbY5TkNFw/exec';

  const form = document.getElementById('leadForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const phone = document.getElementById('phone');
      const machine = document.getElementById('machine');
      const phoneError = document.getElementById('phoneError');
      const machineError = document.getElementById('machineError');

      let valid = true;

      // phone: required, basic check
      const phoneVal = (phone && phone.value ? phone.value : '').trim();
      if (!phoneVal || phoneVal.replace(/\D/g, '').length < 10) {
        if (phoneError) phoneError.classList.add('show');
        if (phone) phone.setAttribute('aria-invalid', 'true');
        valid = false;
      } else {
        if (phoneError) phoneError.classList.remove('show');
        if (phone) phone.removeAttribute('aria-invalid');
      }

      // machine: required
      if (!machine || !machine.value) {
        if (machineError) machineError.classList.add('show');
        if (machine) machine.setAttribute('aria-invalid', 'true');
        valid = false;
      } else {
        if (machineError) machineError.classList.remove('show');
        if (machine) machine.removeAttribute('aria-invalid');
      }

      if (!valid) return;

      const btn = form.querySelector('button[type="submit"]');

      if (FORM_ENDPOINT.indexOf('ВАШ_ID') !== -1) {
        alert('Не настроен адрес отправки: замените FORM_ENDPOINT в app.js на URL веб-приложения Apps Script.');
        return;
      }

      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Отправляем...';
      }

      try {
        // no-cors: Apps Script не отдаёт CORS-заголовки, ответ будет «непрозрачным»,
        // но сами данные до скрипта дойдут. Успех считаем по отсутствию ошибки сети.
        const payload = new FormData(form);
        // В Таблице номер, начинающийся с «+», воспринимается как формула (ошибка).
        // Отправляем только цифры: «+7 (999) 123-45-67» → «79991234567».
        payload.set('phone', phoneVal.replace(/\D/g, ''));

        await fetch(FORM_ENDPOINT, {
          method: 'POST',
          body: payload,
          mode: 'no-cors'
        });
        if (btn) btn.textContent = 'Заявка отправлена ✓';
      } catch (err) {
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'Вызвать технику на объект';
        }
        alert('Не удалось отправить заявку. Попробуйте ещё раз или позвоните по номеру, указанному на сайте.');
      }
    });
  }
})();