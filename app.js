/* ==========================================================================
   KINETIX LAB — Shared Multi-Page Interaction & Motion Controller
   Product #19 (demo17) | Zero Dependencies | Offline file:// Safe
   ========================================================================== */

(function () {
  'use strict';

  var THEME_KEY = 'kl_theme_v1';
  var VALID = ['sandstone', 'sage-mist', 'obsidian-warm'];
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Cross-Page Persistent 3-Theme Switcher */
  function applyTheme(theme) {
    if (VALID.indexOf(theme) === -1) theme = 'sandstone';
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    var btns = document.querySelectorAll('[data-theme-choice]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-theme-choice') === theme ? 'true' : 'false');
    }
  }

  function initThemes() {
    var saved = 'sandstone';
    try {
      saved = localStorage.getItem(THEME_KEY) || document.documentElement.getAttribute('data-theme') || 'sandstone';
    } catch (e) {}
    applyTheme(saved);
    var btns = document.querySelectorAll('[data-theme-choice]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        applyTheme(this.getAttribute('data-theme-choice'));
      });
    }
  }

  /* 2. Mobile Drawer Navigation */
  function initDrawer() {
    var btn = document.getElementById('klMenuBtn');
    var drawer = document.getElementById('klDrawer');
    if (!btn || !drawer) return;

    function setOpen(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      drawer.classList.toggle('is-open', open);
    }

    btn.addEventListener('click', function () {
      setOpen(btn.getAttribute('aria-expanded') !== 'true');
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        btn.focus();
      }
    });
  }

  /* 3. Cross-Page View Transitions (HTTP/S) + Soft Iris Veil Fallback */
  function initTransitions() {
    if (!reduced && window.location && window.location.protocol !== 'file:') {
      var st = document.createElement('style');
      st.textContent = '@view-transition { navigation: auto; }';
      document.head.appendChild(st);
    }
    var veil = document.getElementById('klVeil');
    if (!veil || reduced) return;

    window.addEventListener('pageshow', function () {
      veil.classList.remove('is-active');
    });

    var links = document.querySelectorAll('a[data-kl-nav]');
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener('click', function (ev) {
        var href = this.getAttribute('href');
        if (!href || href.charAt(0) === '#' || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
        ev.preventDefault();
        veil.classList.add('is-active');
        window.setTimeout(function () { window.location.href = href; }, 220);
      });
    }
  }

  /* 4. Hero Parallax, Photo Curtain & Scroll-Driven Kinetic Cadence Wave */
  function initScrollMotion() {
    var heroBox = document.getElementById('studioHeroBox');
    if (heroBox && !reduced) {
      var tick = false;
      window.addEventListener('scroll', function () {
        if (tick) return;
        tick = true;
        window.requestAnimationFrame(function () {
          var dy = Math.min(18, window.scrollY * 0.04);
          heroBox.style.transform = 'translateY(' + dy.toFixed(1) + 'px)';
          tick = false;
        });
      }, { passive: true });
    }

    var photos = document.querySelectorAll('.photo-reveal-card');
    if (photos.length && 'IntersectionObserver' in window) {
      var po = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            po.unobserve(e.target);
          }
        });
      }, { threshold: 0.18 });
      for (var i = 0; i < photos.length; i++) po.observe(photos[i]);
    } else {
      for (var j = 0; j < photos.length; j++) photos[j].classList.add('is-visible');
    }

    var cards = document.querySelectorAll('[data-cadence-card]');
    var wavePath = document.getElementById('pulseWaveLine');
    var waveLabel = document.getElementById('pulseWavePct');
    if (!cards.length) return;

    function updateCadence() {
      var vh = window.innerHeight || 800;
      var activeCount = 0;
      for (var i = 0; i < cards.length; i++) {
        if (cards[i].getBoundingClientRect().top < vh * 0.86) {
          cards[i].classList.add('is-active');
          activeCount++;
        }
      }
      var pct = Math.max(33, Math.round((activeCount / cards.length) * 100));
      if (wavePath) {
        wavePath.style.strokeDashoffset = String(Math.round(320 - (pct / 100) * 320));
      }
      if (waveLabel) {
        waveLabel.textContent = pct + '% cycle synced';
      }
    }

    updateCadence();
    window.addEventListener('scroll', updateCadence, { passive: true });
  }

  /* 5. Discipline Tab Filter (programs.html) */
  function initProgramTabs() {
    var tabs = document.querySelectorAll('[data-prog-tab]');
    var items = document.querySelectorAll('[data-prog-cat]');
    var countEl = document.getElementById('progCountOut');
    if (!tabs.length || !items.length) return;

    function setCat(cat) {
      var vis = 0;
      for (var i = 0; i < tabs.length; i++) {
        tabs[i].setAttribute('aria-selected', tabs[i].getAttribute('data-prog-tab') === cat ? 'true' : 'false');
      }
      for (var j = 0; j < items.length; j++) {
        var match = cat === 'all' || items[j].getAttribute('data-prog-cat') === cat;
        items[j].hidden = !match;
        if (match) vis++;
      }
      if (countEl) countEl.textContent = 'Showing ' + vis + ' studio ' + (vis === 1 ? 'program' : 'programs');
    }

    for (var k = 0; k < tabs.length; k++) {
      tabs[k].addEventListener('click', function () {
        setCat(this.getAttribute('data-prog-tab'));
      });
    }
    setCat('all');
  }

  /* 6. Weekly Training & Recovery Plan Builder (membership.html) */
  function initPlanBuilder() {
    var root = document.getElementById('planBuilder');
    if (!root) return;

    var state = { goal: 'strength', sessions: 4, sauna: true };

    var GOALS = {
      'strength':  { str: 55, card: 20, rec: 25, label: 'Longevity Strength' },
      'endurance': { str: 25, card: 50, rec: 25, label: 'Endurance Engine' },
      'mobility':  { str: 30, card: 20, rec: 50, label: 'Mobility & Posture' },
      'recovery':  { str: 20, card: 20, rec: 60, label: 'Contrast Recovery' }
    };

    var sessSlider = document.getElementById('sessionsSlider');
    var sessOut = document.getElementById('sessionsVal');
    var priceOut = document.getElementById('memberPriceOut');
    var summaryOut = document.getElementById('memberSummaryOut');
    var bStr = document.getElementById('barStrength');
    var bCar = document.getElementById('barCardio');
    var bRec = document.getElementById('barRecovery');
    var tStr = document.getElementById('pctStrength');
    var tCar = document.getElementById('pctCardio');
    var tRec = document.getElementById('pctRecovery');

    function recalc() {
      var g = GOALS[state.goal] || GOALS['strength'];
      var monthly = 135 + (state.sessions - 2) * 28 + (state.sauna ? 45 : 0);
      if (sessOut) sessOut.textContent = state.sessions + ' sessions / week';
      if (priceOut) priceOut.textContent = '$' + monthly + ' / mo';
      if (summaryOut) {
        summaryOut.textContent = g.label + ' · ' + state.sessions + ' coached sessions/wk' + (state.sauna ? ' + Unlimited Cedar Sauna & Cold Plunge' : ' · Studio Floor Access');
      }

      var totalW = 300;
      var wS = Math.round((g.str / 100) * totalW);
      var wC = Math.round((g.card / 100) * totalW);
      var wR = totalW - wS - wC;
      if (bStr) { bStr.setAttribute('x', '0'); bStr.setAttribute('width', String(wS)); }
      if (bCar) { bCar.setAttribute('x', String(wS)); bCar.setAttribute('width', String(wC)); }
      if (bRec) { bRec.setAttribute('x', String(wS + wC)); bRec.setAttribute('width', String(wR)); }
      if (tStr) tStr.textContent = g.str + '%';
      if (tCar) tCar.textContent = g.card + '%';
      if (tRec) tRec.textContent = g.rec + '%';
    }

    var goalBtns = root.querySelectorAll('[data-plan-goal]');
    for (var i = 0; i < goalBtns.length; i++) {
      goalBtns[i].addEventListener('click', function () {
        state.goal = this.getAttribute('data-plan-goal');
        for (var j = 0; j < goalBtns.length; j++) {
          goalBtns[j].setAttribute('aria-pressed', goalBtns[j] === this ? 'true' : 'false');
        }
        recalc();
      });
    }

    var saunaBtns = root.querySelectorAll('[data-plan-sauna]');
    for (var m = 0; m < saunaBtns.length; m++) {
      saunaBtns[m].addEventListener('click', function () {
        state.sauna = this.getAttribute('data-plan-sauna') === 'yes';
        for (var n = 0; n < saunaBtns.length; n++) {
          saunaBtns[n].setAttribute('aria-pressed', saunaBtns[n] === this ? 'true' : 'false');
        }
        recalc();
      });
    }

    if (sessSlider) {
      sessSlider.addEventListener('input', function () {
        state.sessions = parseInt(this.value, 10) || 4;
        recalc();
      });
    }

    recalc();
  }

  /* 7. Book a Studio Trial Form (membership.html) */
  function initTrialForm() {
    var form = document.getElementById('trialForm');
    var status = document.getElementById('trialStatus');
    if (!form || !status) return;

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = (document.getElementById('memberName') || {}).value || '';
      var email = (document.getElementById('memberEmail') || {}).value || '';
      var studio = (document.getElementById('memberStudio') || {}).value || 'Stockholm Östermalm';
      if (!name.trim() || !email.trim() || email.indexOf('@') === -1) {
        status.hidden = false;
        status.textContent = 'Please provide your name and a valid email address to reserve your studio trial pass.';
        return;
      }
      var passId = 'KL-' + String(Math.floor(3100 + Math.random() * 6800));
      status.hidden = false;
      status.textContent = 'Trial pass ' + passId + ' reserved for ' + name.trim() + ' at ' + studio + '. Check your inbox for your onboarding movement screen times.';
      form.reset();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemes();
    initDrawer();
    initTransitions();
    initScrollMotion();
    initProgramTabs();
    initPlanBuilder();
    initTrialForm();
  });
})();
