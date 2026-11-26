/* =========================================================
   CLUB ARES — Script Único em JS Puro (80/20, Zero Libs)
   ========================================================= */
(function () {
  'use strict';

  // 1. Header: alterna "CLUB ARES" <-> monograma "CA" ao sair da Hero
  var navFixed = document.querySelector('.nav_fixed');
  var heroEl = document.getElementById('hero');
  if (navFixed && heroEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      navFixed.classList.toggle('is--scrolled', !entries[0].isIntersecting);
    }, { threshold: 0.15 }).observe(heroEl);
  }

  // 2. Menu Mobile Fullscreen
  var mobileNav = document.querySelector('[data-navigation-status]');
  function toggleMenu(open) {
    if (!mobileNav) return;
    mobileNav.setAttribute('data-navigation-status', open ? 'active' : 'not-active');
    document.body.style.overflow = open ? 'hidden' : '';
    document.querySelectorAll('[data-navigation-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    });
  }

  document.querySelectorAll('[data-navigation-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var isOpen = mobileNav && mobileNav.getAttribute('data-navigation-status') === 'active';
      toggleMenu(!isOpen);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileNav && mobileNav.getAttribute('data-navigation-status') === 'active') {
      toggleMenu(false);
    }
  });

  // Fecha menu mobile ao clicar em qualquer link interno e protege href="#"
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href');
      if (href === '#') {
        e.preventDefault();
        return;
      }
      if (mobileNav && mobileNav.getAttribute('data-navigation-status') === 'active') {
        toggleMenu(false);
      }
    });
  });

  // 3. Revelação suave no scroll (1 único IntersectionObserver)
  var revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length && 'IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is--visible');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is--visible'); });
  }

  // 4. Carrossel de Depoimentos (autoplay 6s + setas + clique)
  document.querySelectorAll('[data-quote-slider]').forEach(function (slider) {
    var items = slider.querySelectorAll('[data-quote-item]');
    var progress = slider.querySelector('[data-quote-progress]');
    var counter = slider.querySelector('[data-quote-counter]');
    var prevBtn = slider.querySelector('[data-quote-prev]');
    var nextBtn = slider.querySelector('[data-quote-next]');
    if (!items.length) return;

    var current = 0;
    var timer = null;

    function show(index) {
      current = (index + items.length) % items.length;
      items.forEach(function (item, i) {
        item.classList.toggle('is--active', i === current);
      });
      if (counter) {
        counter.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0');
      }
      if (progress) {
        progress.classList.remove('is--running');
        void progress.offsetWidth; // reinicia animação CSS da barra
        progress.classList.add('is--running');
      }
      clearTimeout(timer);
      timer = setTimeout(function () { show(current + 1); }, 6000);
    }

    if (prevBtn) prevBtn.addEventListener('click', function (e) { e.stopPropagation(); show(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function (e) { e.stopPropagation(); show(current + 1); });

    var list = slider.querySelector('.qoute-slider_list');
    if (list) list.addEventListener('click', function () { show(current + 1); });

    show(0);
  });

  // 5. Acordeão FAQ
  document.querySelectorAll('[data-accordion-css-init]').forEach(function (accordion) {
    var items = accordion.querySelectorAll('.accordion-css__item');
    items.forEach(function (item) {
      var toggle = item.querySelector('[data-accordion-toggle]');
      if (!toggle) return;

      // Acessibilidade: o gatilho (div) se comporta como botão e responde ao teclado
      toggle.setAttribute('role', 'button');
      toggle.setAttribute('tabindex', '0');
      toggle.setAttribute('aria-expanded', 'false');

      function flip() {
        var wasOpen = item.getAttribute('data-accordion-status') === 'active';
        items.forEach(function (other) {
          other.setAttribute('data-accordion-status', 'not-active');
          var t = other.querySelector('[data-accordion-toggle]');
          if (t) t.setAttribute('aria-expanded', 'false');
        });
        item.setAttribute('data-accordion-status', wasOpen ? 'not-active' : 'active');
        toggle.setAttribute('aria-expanded', wasOpen ? 'false' : 'true');
      }

      toggle.addEventListener('click', flip);
      toggle.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          flip();
        }
      });
    });
  });

  // 6. Contador Regressivo "Próxima sessão na pista" (ciclo de 45 min)
  var countdowns = document.querySelectorAll('[data-countdown-status]');
  if (countdowns.length) {
    var cycleSeconds = 45 * 60;
    function updateCountdowns() {
      var remaining = cycleSeconds - (Math.floor(Date.now() / 1000) % cycleSeconds);
      var mins = Math.floor(remaining / 60);
      var secs = remaining % 60;
      var minTxt = mins + (mins === 1 ? ' minuto' : ' minutos');
      var secTxt = secs + (secs === 1 ? ' segundo' : ' segundos');

      countdowns.forEach(function (el) {
        var m = el.querySelector('[data-countdown-update="minutes"]');
        var s = el.querySelector('[data-countdown-update="seconds"]');
        if (m) m.textContent = minTxt;
        if (s) s.textContent = secTxt;
      });
    }
    updateCountdowns();
    setInterval(updateCountdowns, 1000);
  }

  // 7. Formulário de Pré-Agendamento de Aulas
  var form = document.querySelector('[data-booking-form]');
  if (form) {
    var feedback = document.querySelector('[data-booking-feedback]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = (form.querySelector('[name="aluno-nome"]').value || '').trim();
      var modulo = form.querySelector('[name="aluno-modulo"]').value;
      var turno = form.querySelector('[name="aluno-turno"]').value;
      if (!nome) {
        form.querySelector('[name="aluno-nome"]').focus();
        return;
      }
      if (feedback) {
        feedback.textContent = 'Pré-agendamento registrado para ' + nome + '. Aula: ' + modulo + '. Período: ' + turno + '. Nossa recepção confirmará o horário disponível.';
        feedback.classList.add('is--visible');
      }
      form.reset();
    });
  }

  // 8. Cursor Mira Leve (apenas desktop com ponteiro fino)
  var cursor = document.querySelector('.cursor');
  if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var mx = 0, my = 0, rafId = 0;
    document.addEventListener('mousemove', function (e) {
      mx = e.clientX - 11;
      my = e.clientY - 11;
      cursor.classList.add('is--visible');
      if (!rafId) {
        rafId = requestAnimationFrame(function () {
          cursor.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
          rafId = 0;
        });
      }
    }, { passive: true });
    document.addEventListener('mouseleave', function () {
      cursor.classList.remove('is--visible');
    });
  }
})();
