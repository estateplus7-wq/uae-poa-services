(function () {
  var S = window.SITE || {};
  var waLink = function (t) { return 'https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent(t); };

  // Conversion events for Google Analytics / Google Ads (gtag loaded only if IDs set in config)
  function track(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-track]');
    if (a) track(a.getAttribute('data-track'), { page: location.pathname });
  });

  // Mobile menu + dropdowns
  var burger = document.querySelector('.burger');
  var nav = document.querySelector('.nav');
  if (burger) burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.classList.toggle('x', open);
    burger.setAttribute('aria-expanded', open);
  });
  document.querySelectorAll('.dd-btn').forEach(function (b) {
    b.addEventListener('click', function () { b.parentElement.classList.toggle('open'); });
  });

  // Header shadow on scroll
  var hdr = document.querySelector('.hdr');
  window.addEventListener('scroll', function () { hdr && hdr.classList.toggle('scrolled', window.scrollY > 10); }, { passive: true });

  // Rotating hero words
  var rot = document.querySelector('.rot');
  if (rot && S.words && S.words.length > 1) {
    var i = 0;
    setInterval(function () {
      rot.classList.add('out');
      setTimeout(function () {
        i = (i + 1) % S.words.length;
        rot.textContent = S.words[i];
        rot.classList.remove('out');
      }, 350);
    }, 2600);
  }

  // Reveal-on-scroll
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('.card,.pcard,.steps li,.vs-col,.stats-in>div,.faq,.docbox').forEach(function (el) {
      el.classList.add('rv'); io.observe(el);
    });
  }

  // Lead forms → WhatsApp with the details pre-filled
  document.querySelectorAll('form.lead').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(f);
      var msg = 'Hello, I would like a consultation.\n' +
        'Name: ' + d.get('name') + '\n' +
        'Phone: ' + d.get('phone') + '\n' +
        'Service: ' + d.get('service');
      track('generate_lead', { service: d.get('service') });
      window.open(waLink(msg), '_blank', 'noopener');
    });
  });

  // ── Tawk.to live chat (bottom-right; WhatsApp is bottom-left), if configured ──
  if (S.tawkTo) {
    window.Tawk_API = window.Tawk_API || {};
    window.Tawk_LoadStart = new Date();
    window.Tawk_API.customStyle = {
      visibility: {
        desktop: { position: 'br', xOffset: 20, yOffset: 20 },
        mobile: { position: 'br', xOffset: 12, yOffset: 72 },
      },
    };
    window.Tawk_API.onChatStarted = function () { track('tawk_chat_started', { page: location.pathname }); };
    // Quiz page: keep the screen clear so Tawk's greeting bubble can't cover the answers (WhatsApp stays)
    // Otherwise open the chat window automatically after 4 seconds on the page (once per visit)
    var tawkT0 = Date.now();
    var tease = function (T) {
      var b = document.createElement('div');
      b.className = 'tk-tease';
      b.innerHTML = '<button type="button" class="tk-x" aria-label="Close">✕</button><b>👋 Hi! Need help with a POA?</b><span>Chat with us — we reply in minutes.</span>';
      document.body.appendChild(b);
      requestAnimationFrame(function () { b.classList.add('show'); });
      b.addEventListener('click', function (e) {
        b.remove();
        if (!e.target.classList.contains('tk-x')) T.maximize();
      });
      if (T.onChatMaximized === undefined) T.onChatMaximized = function () { b.remove(); };
    };
    window.Tawk_API.onLoad = function () {
      var T = window.Tawk_API;
      if (document.querySelector('.quiz')) { T.hideWidget(); return; }
      var done = false;
      try { done = sessionStorage.getItem('tawkAuto') === '1'; } catch (_) {}
      if (done) return;
      setTimeout(function () {
        try { sessionStorage.setItem('tawkAuto', '1'); } catch (_) {}
        if (T.isChatMaximized && T.isChatMaximized()) return;
        // Phones: Tawk opens full-screen, so show a small teaser bubble instead
        if (window.innerWidth < 768) { tease(T); return; }
        T.maximize();
      }, Math.max(0, 4000 - (Date.now() - tawkT0)));
    };
    var t = document.createElement('script');
    t.async = true; t.src = 'https://embed.tawk.to/' + S.tawkTo; t.charset = 'UTF-8';
    t.setAttribute('crossorigin', '*');
    document.body.appendChild(t);
  }

  // ── WhatsApp floating button ──
  var service = (document.querySelector('form.lead') || {}).dataset;
  service = service && service.service ? service.service : '';
  var hello = service ? 'Hello, I need help with: ' + service : 'Hello, I need help with a document service.';

  // WhatsApp: just a floating button (bottom-left) that opens WhatsApp directly — no popup
  var fab = document.createElement('a');
  fab.className = 'wa-fab';
  fab.href = waLink(hello);
  fab.target = '_blank';
  fab.rel = 'noopener';
  fab.setAttribute('data-track', 'whatsapp_click');
  fab.setAttribute('aria-label', 'Chat on WhatsApp');
  fab.innerHTML = waIcon();
  document.body.appendChild(fab);

  // Language menu — Google Translate, loaded only after a visitor picks a language
  (function () {
    var box = document.querySelector('.lang');
    if (!box) return;
    var btn = box.querySelector('.lang-btn');
    var m = document.cookie.match(/(?:^|; )googtrans=\/[^/]*\/([^;]+)/);
    var cur = m ? decodeURIComponent(m[1]) : 'en';
    var label = function (c) { return c === 'zh-CN' ? '中文' : c.toUpperCase(); };
    box.querySelector('.lang-cur').textContent = label(cur);
    var mark = box.querySelector('[data-lang="' + cur + '"]');
    if (mark) mark.classList.add('on');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      btn.setAttribute('aria-expanded', box.classList.toggle('open'));
    });
    document.addEventListener('click', function () { box.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); });
    var setCookie = function (v, days) {
      var exp = days < 0 ? '; expires=Thu, 01 Jan 1970 00:00:00 GMT' : '';
      document.cookie = 'googtrans=' + v + exp + '; path=/';
      document.cookie = 'googtrans=' + v + exp + '; path=/; domain=' + location.hostname;
    };
    box.querySelectorAll('[data-lang]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var c = a.getAttribute('data-lang');
        var src = document.documentElement.lang || 'en';
        if (c === src) setCookie('', -1); else setCookie('/' + src + '/' + c, 1);
        track('language_change', { language: c });
        location.reload();
      });
    });
    if (cur !== 'en' && cur !== document.documentElement.lang) {
      window.gtInit = function () {
        new window.google.translate.TranslateElement({ pageLanguage: document.documentElement.lang || 'en', autoDisplay: false }, 'gt_el');
      };
      var s = document.createElement('script');
      s.src = 'https://translate.google.com/translate_a/element.js?cb=gtInit';
      s.async = true;
      document.head.appendChild(s);
    }
  })();

  // POA checker quiz
  var quiz = document.querySelector('.quiz');
  if (quiz) {
    var R = JSON.parse(quiz.getAttribute('data-results'));
    var steps = quiz.querySelectorAll('.quiz-step');
    var bar = quiz.querySelector('.quiz-bar span');
    var ans = {}, labels = {}, cur = 0;
    var show = function (i) {
      cur = i;
      steps.forEach(function (st, j) { st.classList.toggle('on', j === i); });
      bar.style.width = Math.round((i / (steps.length - 1)) * 100) + '%';
    };
    var finish = function () {
      var key = ans.where === 'abroad' ? 'abroad' : (ans.purpose === 'general' ? 'general' : 'special');
      var r = R[key];
      quiz.querySelector('.qr-name').textContent = r.name;
      quiz.querySelector('.qr-why').textContent = r.why;
      quiz.querySelector('.qr-urgent').style.display = ans.when === 'today' ? '' : 'none';
      quiz.querySelector('.qr-more').href = quiz.querySelector('.qr-link[data-k="' + key + '"]').href;
      quiz.querySelector('.qr-wa').href = waLink('Hello, I used your POA check.\nNeed: ' + labels.purpose + '\nI am: ' + labels.where + '\nTiming: ' + labels.when + '\nRecommended: ' + r.name);
      track('quiz_complete', { result: key });
      show(steps.length - 1);
    };
    quiz.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.classList.contains('quiz-restart')) { ans = {}; labels = {}; show(0); return; }
      if (b.classList.contains('quiz-back')) { show(Math.max(0, cur - 1)); return; }
      var st = b.closest('.quiz-step'), k = st.getAttribute('data-key');
      ans[k] = b.getAttribute('data-v');
      labels[k] = b.textContent.replace(/^\W+/, '').trim();
      if (cur + 2 < steps.length) show(cur + 1); else finish();
    });
  }

  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function waIcon() {
    return '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.2.6 4.4 1.7 6.3L3.2 29l7.3-1.9c1.8 1 3.9 1.5 5.9 1.5h.1c7 0 12.6-5.6 12.6-12.6C29 8.6 23 3 16 3zm0 23.4c-1.9 0-3.700-.5-5.3-1.4l-.4-.2-4.3 1.1 1.2-4.2-.3-.4c-1-1.6-1.600-3.500-1.6-5.5C5.3 9.9 10.1 5.2 16 5.2c5.8 0 10.6 4.7 10.6 10.5S21.8 26.4 16 26.4zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1c-.3-.2-1.3-.5-2.5-1.6-.9-.8-1.6-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.200 3.200 1.4 3.5c.2.2 2.4 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg>';
  }
})();
