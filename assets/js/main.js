(function () {
  'use strict';

  var cfg = window.SITE_CONFIG || {};

  /* ---------- Шапка: фон при скролле ---------- */
  var header = document.getElementById('header');
  var onScroll = function () {
    if (window.scrollY > 20) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Мобильная анимация: плашка в hero уезжает в сторону при скролле ---------- */
  var fc2 = document.querySelector('.hero .fc-2');
  var heroTick = false;
  function heroScrollFx() {
    heroTick = false;
    if (!fc2) return;
    var isMobile = window.innerWidth <= 920 || (window.matchMedia && window.matchMedia('(max-width: 920px)').matches);
    if (!isMobile) {
      fc2.style.transform = '';
      fc2.style.opacity = '';
      return;
    }
    var y = window.pageYOffset || document.documentElement.scrollTop || window.scrollY || 0;
    var p = Math.max(0, Math.min(1, (y - 110) / 330));
    var e = p * p * (3 - 2 * p);
    fc2.style.transform = 'translate3d(' + (e * 280).toFixed(1) + 'px,' + (e * -42).toFixed(1) + 'px,0) rotate(' + (e * 14).toFixed(2) + 'deg) scale(' + (1 - e * 0.14).toFixed(3) + ')';
    fc2.style.opacity = (1 - e * 0.99).toFixed(3);
  }
  function onHeroScroll() {
    if (!fc2) return;
    if (window.requestAnimationFrame) {
      if (!heroTick) { heroTick = true; window.requestAnimationFrame(heroScrollFx); }
    } else {
      heroScrollFx();
    }
  }
  if (fc2) {
    window.addEventListener('scroll', onHeroScroll, { passive: true });
    window.addEventListener('resize', onHeroScroll);
    window.addEventListener('touchmove', onHeroScroll, { passive: true });
    document.addEventListener('scroll', onHeroScroll, { passive: true });
    heroScrollFx();
  }

  /* ---------- Мобильное меню ---------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      nav.classList.toggle('open');
      burger.classList.toggle('open');
      burger.setAttribute('aria-expanded', nav.classList.contains('open') ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Появление блоков при скролле ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- FAQ ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function (o) {
        o.classList.remove('open');
        var b = o.querySelector('.faq-q');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- Контакты из конфига ---------- */
  function setLink(selector, url, text) {
    document.querySelectorAll(selector).forEach(function (el) {
      if (url) {
        el.href = url;
        el.style.display = '';
        if (text) el.querySelector('span') && (el.querySelector('span').textContent = text);
      } else {
        el.style.display = 'none';
      }
    });
  }
  setLink('[data-contact="phone"]', cfg.phone ? 'tel:' + String(cfg.phone).replace(/[^\d+]/g, '') : '', cfg.phone || '');
  setLink('[data-contact="email"]', cfg.email ? 'mailto:' + cfg.email : '', cfg.email || '');
  setLink('[data-contact="max"]', cfg.max || '');

  // Если MAX не указан — скрываем карточку «Удобнее написать напрямую?»
  if (!cfg.max) {
    document.querySelectorAll('.side-card').forEach(function (el) { el.style.display = 'none'; });
  }

  /* ---------- Лайтбокс для портфолио ---------- */
  var works = Array.prototype.slice.call(document.querySelectorAll('.work'));
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-cap');
  var current = 0;

  function openLb(i) {
    if (!lb || !works.length) return;
    current = (i + works.length) % works.length;
    var w = works[current];
    var img = w.querySelector('img');
    lbImg.src = img.getAttribute('data-full') || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = w.getAttribute('data-title') || img.alt;
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLb() {
    if (!lb) return;
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  works.forEach(function (w, i) {
    w.addEventListener('click', function () { openLb(i); });
  });
  if (lb) {
    lb.querySelector('.lightbox-close').addEventListener('click', closeLb);
    lb.querySelector('.lightbox-prev').addEventListener('click', function (e) { e.stopPropagation(); openLb(current - 1); });
    lb.querySelector('.lightbox-next').addEventListener('click', function (e) { e.stopPropagation(); openLb(current + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') openLb(current - 1);
      if (e.key === 'ArrowRight') openLb(current + 1);
    });
  }

  /* ---------- Портфолио: «Показать ещё» ---------- */
  var moreBtn = document.getElementById('works-more');
  var hiddenWorks = document.querySelectorAll('.work.is-hidden');
  if (moreBtn) {
    if (!hiddenWorks.length) {
      moreBtn.parentNode.style.display = 'none';
    } else {
      moreBtn.addEventListener('click', function () {
        hiddenWorks.forEach(function (w) { w.classList.remove('is-hidden'); });
        var grid = document.getElementById('works-grid');
        if (grid) grid.classList.add('is-expanded');
        moreBtn.parentNode.style.display = 'none';
      });
    }
  }

  /* ---------- Форма заявки ---------- */
  var form = document.getElementById('lead-form');
  var msgBox = document.getElementById('form-msg');
  if (!form) return;

  function showMsg(type, text) {
    if (!msgBox) return;
    msgBox.className = 'form-msg ' + type;
    msgBox.textContent = text;
    msgBox.style.display = 'block';
  }

  function buildText(data) {
    return 'Заявка с сайта\n' +
      'Имя: ' + (data.name || '—') + '\n' +
      'Контакт: ' + (data.contact || '—') + '\n' +
      'Услуга: ' + (data.service || '—') + '\n' +
      'Задача: ' + (data.message || '—');
  }

  function mailtoHref(data, text) {
    return 'mailto:' + (cfg.email || '') + '?subject=' + encodeURIComponent(data._subject) + '&body=' + encodeURIComponent(text);
  }

  // Запасной вариант: текст заявки уже скопирован в буфер, показываем сообщение
  // с адресом почты и кнопкой «Открыть письмо с заявкой».
  function showMailFallback(kind, lead, data, text) {
    if (!msgBox) return;
    msgBox.className = 'form-msg ' + kind;
    msgBox.innerHTML = '';
    var p1 = document.createElement('div');
    p1.textContent = lead;
    msgBox.appendChild(p1);
    if (cfg.email) {
      var p2 = document.createElement('div');
      p2.style.marginTop = '8px';
      var a = document.createElement('a');
      a.href = mailtoHref(data, text);
      a.textContent = 'Открыть письмо с заявкой →';
      a.style.fontWeight = '700';
      a.style.textDecoration = 'underline';
      p2.appendChild(a);
      msgBox.appendChild(p2);
    }
    msgBox.style.display = 'block';
  }

  /* Проверка контакта: принимаем только телефон или e-mail */
  function isValidEmail(v) {
    return v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  }
  function isValidPhone(v) {
    if (!/^\+?[\d\s\-().]+$/.test(v)) return false;
    var digits = v.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) return false;
    // отсекаем явные «заглушки» вроде 0000000000 или 1111111111
    var seen = {}, distinct = 0;
    for (var i = 0; i < digits.length; i++) {
      if (!seen[digits.charAt(i)]) { seen[digits.charAt(i)] = true; distinct++; }
    }
    return distinct >= 3;
  }
  function isValidContact(v) {
    var s = (v || '').trim();
    if (!s) return false;
    if (isValidEmail(s)) return true;
    return isValidPhone(s);
  }
  function markInvalid(input, invalid) {
    if (!input) return;
    if (invalid) {
      input.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
    }
  }
  var nameInput = document.getElementById('f-name');
  var contactInput = document.getElementById('f-contact');
  [nameInput, contactInput].forEach(function (inp) {
    if (inp) inp.addEventListener('input', function () { markInvalid(inp, false); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    var data = {
      name: (fd.get('name') || '').toString().trim(),
      contact: (fd.get('contact') || '').toString().trim(),
      service: (fd.get('service') || '').toString().trim(),
      message: (fd.get('message') || '').toString().trim(),
      _subject: 'Новая заявка с сайта — ' + ((fd.get('name') || '').toString().trim() || 'без имени')
    };
    if (!data.name) {
      markInvalid(nameInput, true);
      markInvalid(contactInput, false);
      showMsg('err', 'Пожалуйста, укажите имя — как к вам обращаться.');
      if (nameInput) nameInput.focus();
      return;
    }
    if (!data.contact) {
      markInvalid(contactInput, true);
      showMsg('err', 'Укажите телефон или e-mail для связи — без них я не смогу ответить.');
      if (contactInput) contactInput.focus();
      return;
    }
    if (!isValidContact(data.contact)) {
      markInvalid(contactInput, true);
      showMsg('err', 'Проверьте контакт: нужен телефон (например, +7 900 000-00-00) или e-mail (например, name@mail.ru).');
      if (contactInput) contactInput.focus();
      return;
    }
    markInvalid(contactInput, false);
    var text = buildText(data);
    var btn = form.querySelector('button[type="submit"]');
    var oldLabel = btn ? btn.textContent : '';
    var w3key = (cfg.web3formsKey || '').replace(/\s+/g, '');
    var endpoint = (cfg.formEndpoint || '').trim();
    var chat = cfg.max || '';

    function unlock() {
      if (btn) { btn.disabled = false; btn.textContent = oldLabel; }
    }

    // Нет подключённого сервиса отправки: открываем почтовое приложение с готовым письмом или чат.
    // Буфер обмена не используем, чтобы браузер не спрашивал разрешение на доступ к нему.
    function manualFallback() {
      unlock();
      if (chat) {
        showMsg('ok', 'Открываю чат — напишите пару слов о задаче, отвечу в ближайшее время.');
        window.open(chat, '_blank', 'noopener');
        return;
      }
      if (cfg.email) {
        showMailFallback('ok', 'Открываю почтовое приложение с готовым письмом на ' + cfg.email + ' — останется нажать «Отправить». Если письмо не открылось, напишите на ' + cfg.email + ' или нажмите:', data, text);
        window.location.href = mailtoHref(data, text);
      } else {
        showMsg('ok', 'Заявка принята. Напишите, пожалуйста, пару слов о задаче — контакты указаны на странице.');
      }
    }

    if (btn) { btn.disabled = true; btn.textContent = 'Отправляю…'; }

    var url, payload;
    if (w3key) {
      // Web3Forms (https://web3forms.com) — ключ приходит на почту
      url = 'https://api.web3forms.com/submit';
      payload = {
        access_key: w3key,
        subject: data._subject,
        from_name: 'Сайт «Сайты под ключ»',
        name: data.name,
        contact: data.contact,
        service: data.service,
        message: data.message
      };
    } else if (endpoint) {
      // Formspree / FormSubmit / Getform и другие сервисы, принимающие JSON
      url = endpoint;
      payload = data;
    } else {
      manualFallback();
      return;
    }

    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || j.success === false || j.success === 'false' || j.ok === false) throw new Error('send failed');
      });
    }).then(function () {
      form.reset();
      showMsg('ok', 'Спасибо! Заявка отправлена. Перехожу на страницу благодарности…');
      window.location.href = 'thanks.html';
    }).catch(function () {
      // Сервис недоступен — заявка не теряется: предлагаем отправить её письмом с готовым текстом
      unlock();
      if (cfg.email) {
        showMailFallback('err', 'Сервис отправки заявок сейчас недоступен, поэтому автоматически заявка не ушла. Напишите на ' + cfg.email + ' или нажмите, чтобы открыть письмо с готовой заявкой:', data, text);
      } else {
        showMsg('err', 'Не удалось отправить заявку. Попробуйте ещё раз или напишите мне на e-mail — контакты указаны на странице.');
      }
    });
  });
})();
