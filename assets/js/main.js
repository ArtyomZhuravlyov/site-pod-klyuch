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
  var mobileMq = window.matchMedia('(max-width: 920px)');
  var reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var heroTick = false;
  function heroScrollFx() {
    heroTick = false;
    if (!fc2) return;
    if (!mobileMq.matches || reduceMq.matches) {
      fc2.style.transform = '';
      fc2.style.opacity = '';
      return;
    }
    var y = window.scrollY || window.pageYOffset || 0;
    var dist = Math.min((window.innerHeight || 700) * 0.9, 520);
    var p = Math.max(0, Math.min(1, y / dist));
    var e = p * p * (3 - 2 * p);
    fc2.style.transform = 'translate3d(' + (e * 180).toFixed(1) + 'px,' + (e * 26).toFixed(1) + 'px,0) rotate(' + (e * 9).toFixed(2) + 'deg) scale(' + (1 - e * 0.1).toFixed(3) + ')';
    fc2.style.opacity = (1 - e * 0.95).toFixed(3);
  }
  function onHeroScroll() {
    if (!heroTick) { heroTick = true; window.requestAnimationFrame(heroScrollFx); }
  }
  if (fc2) {
    window.addEventListener('scroll', onHeroScroll, { passive: true });
    window.addEventListener('resize', onHeroScroll);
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
  setLink('[data-contact="whatsapp"]', cfg.whatsapp || '');

  // Если мессенджеры не указаны — скрываем карточку «Удобнее написать напрямую?»
  if (!cfg.max && !cfg.whatsapp) {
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
    if (!data.name || !data.contact) {
      showMsg('err', 'Пожалуйста, укажите имя и контакт для связи (телефон, MAX или e-mail).');
      return;
    }
    var text = buildText(data);
    var btn = form.querySelector('button[type="submit"]');
    var oldLabel = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Отправляю…'; }

    if (cfg.formEndpoint) {
      fetch(cfg.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok || j.success === false || j.success === 'false') throw new Error('send failed');
        });
      }).then(function () {
        form.reset();
        showMsg('ok', 'Спасибо! Заявка отправлена. Перехожу на страницу благодарности…');
        window.location.href = 'thanks.html';
      }).catch(function () {
        showMsg('err', 'Не удалось отправить заявку. Напишите мне в MAX, WhatsApp или на e-mail — контакты рядом.');
        // чтобы текст заявки не потерялся — копируем его в буфер обмена
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).catch(function () {});
        }
      }).finally(function () {
        if (btn) { btn.disabled = false; btn.textContent = oldLabel; }
      });
      return;
    }

    // Без подключённой формы: копируем заявку в буфер и открываем мессенджер (если он указан)
    var chat = cfg.max || cfg.whatsapp || '';
    var done = function (copied) {
      if (btn) { btn.disabled = false; btn.textContent = oldLabel; }
      if (copied && chat) {
        showMsg('ok', 'Текст заявки скопирован в буфер обмена. Открываю чат — вставьте сообщение (Ctrl+V) и отправьте.');
      } else if (copied) {
        showMsg('ok', 'Текст заявки скопирован в буфер обмена. Отправьте его мне в MAX, WhatsApp или на e-mail — контакты указаны на странице.');
      } else if (chat) {
        showMsg('ok', 'Открываю чат. Напишите, пожалуйста, пару слов о задаче — отвечу в ближайшее время.');
      } else {
        showMsg('ok', 'Заявка принята. Напишите, пожалуйста, пару слов о задаче в MAX, WhatsApp или на e-mail — контакты указаны на странице.');
      }
      if (chat) window.open(chat, '_blank', 'noopener');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }).catch(function () { done(false); });
    } else {
      done(false);
    }
  });
})();
