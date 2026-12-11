/* ===========================================================================
   notify.js — محرّك إشعارات rev داخل التطبيق.
   يعرض ما يرسله المالك من لوحة التحكّم بنفس الشكل الذي عاينه هناك:
   النوع والموضع والعرض والارتفاع والزوايا والخط وحجمه ووزنه وألوانه
   والوسائط والوسم وشارة التوثيق، مع وصول فوري بلا انتظار إعادة التشغيل.
   ES5 فقط (WebView أندرويد 10).
   =========================================================================== */
(function () {
  'use strict';

  var root = null;
  var dim = null;
  var active = null;
  var pending = [];
  var shownIds = {};
  var surface = 'home';
  var timer = null;
  var poll = null;
  var lastFetch = 0;
  var lastActive = Date.now();
  var BASE = '';

  /* عائلات الخطوط المتاحة للمالك عند تأليف الإشعار */
  var FONTS = {
    sf: "'SF Arabic', -apple-system, system-ui, 'Segoe UI', sans-serif",
    pixel: "'Rev Pixel', 'SF Arabic', monospace",
    mono: "'SF Mono', ui-monospace, Menlo, Consolas, monospace",
    serif: "Georgia, 'Times New Roman', 'Amiri', serif",
    system: "system-ui, -apple-system, sans-serif"
  };

  function ensureRoot() {
    if (root) return root;
    root = document.createElement('div');
    root.className = 'nt-root';
    dim = document.createElement('div');
    dim.className = 'nt-dim';
    dim.addEventListener('click', function () {
      var s = active ? styleOf(active) : {};
      if (s.dismissable !== false) close('dismissed');
    });
    root.appendChild(dim);
    document.body.appendChild(root);
    return root;
  }

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function lines(s) {
    return esc(s).replace(/\n/g, '<br>');
  }

  function haptic(ms) {
    try {
      if (window.Bridge && Bridge.vibrate) Bridge.vibrate(ms || 10);
    } catch (e) {}
  }

  function num(v, d) {
    var n = Number(v);
    return (v === null || v === undefined || v === '' || isNaN(n)) ? d : n;
  }

  /** يحوّل رابط وسيط نسبياً إلى مطلق على خادم rev. */
  function mediaURL(u) {
    var s = String(u || '').trim();
    if (!s) return '';
    if (s.indexOf('http://') === 0 || s.indexOf('https://') === 0 ||
        s.indexOf('data:') === 0) return s;
    if (!BASE && window.REV && REV.base) BASE = REV.base;
    if (s.charAt(0) !== '/') s = '/' + s;
    return (BASE || '') + s;
  }

  /** يوحّد أسماء الحقول القادمة من اللوحة ويضع القيم الافتراضية. */
  function styleOf(item) {
    var s = (item && item.style) || {};
    return {
      right_pct: s.right_pct,
      top_pct: s.top_pct,
      width: s.width,
      min_h_pct: s.min_h_pct,
      radius: num(s.radius, 0),
      align: s.align || 'right',
      accent: s.accent || '',
      bg: s.bg || '',
      text_color: s.text_color || s.fg || '',
      font: s.font || 'sf',
      title_size: num(s.title_size, 0),
      body_size: num(s.body_size, 0),
      title_weight: num(s.title_weight, 0),
      body_weight: num(s.body_weight, 0),
      media_height: num(s.media_height, num(s.image_h, 0)),
      blur: num(s.blur, 0),
      shadow: s.shadow === false ? false : true,
      tag: s.tag || '',
      badge: !!s.badge,
      dim: s.dim === false ? false : true,
      dismissable: (s.dismissable === false || s.dismiss === 'none')
        ? false : true,
      auto_close_ms: num(s.auto_close_ms, 0)
    };
  }

  function themeClass(item) {
    var theme = item.theme || 'light';
    if (theme === 'auto') {
      theme = document.documentElement.getAttribute('data-theme') === 'dark'
        ? 'dark' : 'light';
    }
    if (theme === 'glass') return 't-glass';
    if (theme === 'dark') return 't-dark';
    return 't-light';
  }

  function mediaHTML(item, s) {
    var h = s.media_height ? (';height:' + s.media_height +
      'px;object-fit:cover') : '';
    var img = mediaURL(item.image);
    var vid = mediaURL(item.video);
    if (vid) {
      return '<video class="nt-media" src="' + esc(vid) +
        '" style="width:100%' + h + '" playsinline webkit-playsinline ' +
        'autoplay muted loop></video>';
    }
    if (img) {
      return '<img class="nt-media" src="' + esc(img) +
        '" style="width:100%' + h + '" alt="">';
    }
    return '';
  }

  function badgeHTML(size) {
    if (window.ACCOUNT && ACCOUNT.badgeHTML) return ACCOUNT.badgeHTML(size);
    return '';
  }

  /** لون نصّ زر الإجراء حسب سطوع لونه حتى يبقى مقروءاً دائماً. */
  function ctaFg(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) {
      h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) +
        h.charAt(2) + h.charAt(2);
    }
    if (h.length < 6) return '#fff';
    var r = parseInt(h.substring(0, 2), 16) || 0;
    var g = parseInt(h.substring(2, 4), 16) || 0;
    var b = parseInt(h.substring(4, 6), 16) || 0;
    return (r * 0.299 + g * 0.587 + b * 0.114) < 150 ? '#ffffff' : '#0d0d0d';
  }

  function textStyles(s) {
    var fam = FONTS[s.font] || FONTS.sf;
    var t = 'font-family:' + fam + ';';
    if (s.text_color) t += 'color:' + s.text_color + ';';
    return {
      title: t + (s.title_size ? 'font-size:' + s.title_size + 'px;' : '') +
        (s.title_weight ? 'font-weight:' + s.title_weight + ';' : ''),
      body: t + (s.body_size ? 'font-size:' + s.body_size + 'px;' : '') +
        (s.body_weight ? 'font-weight:' + s.body_weight + ';' : '')
    };
  }

  function cardHTML(item, s) {
    var kind = item.kind || 'popup';
    var ts = textStyles(s);
    var badge = s.badge ? badgeHTML(kind === 'toast' ? 14 : 17) : '';
    var tag = s.tag ? '<span class="nt-tag">' + esc(s.tag) + '</span>' : '';
    var closeBtn = s.dismissable
      ? '<button class="nt-x" type="button">&#10005;</button>' : '';
    var cta = item.cta_text
      ? '<button class="nt-cta' + (kind === 'sheet' || kind === 'fullscreen'
        ? ' wide' : '') + '" type="button"' +
        (s.accent ? ' style="background:' + esc(s.accent) + ';color:' +
          ctaFg(s.accent) + '"' : '') + '>' +
        esc(item.cta_text) + '</button>'
      : '';
    var align = 'text-align:' + (s.align === 'center' ? 'center'
      : (s.align === 'left' ? 'left' : 'right'));

    if (kind === 'banner') {
      var icon = mediaURL(item.image)
        ? '<img class="nt-ic" src="' + esc(mediaURL(item.image)) + '" alt="">'
        : (badge ? '<span class="nt-ic nt-ic-badge">' + badge + '</span>' : '');
      return '<div class="nt-body"><div class="nt-row">' + icon +
        '<div class="nt-grow">' +
        (item.title ? '<div class="nt-title" style="' + ts.title + '">' +
          esc(item.title) + '</div>' : '') +
        (item.body ? '<div class="nt-text" style="' + ts.body + '">' +
          lines(item.body) + '</div>' : '') +
        '</div></div></div>' + closeBtn;
    }

    if (kind === 'toast') {
      return '<div class="nt-body"><div class="nt-title" style="' +
        ts.title + '">' + (badge ? badge + ' ' : '') +
        esc(item.title || item.body) + '</div></div>';
    }

    return '<div class="nt-body" style="' + align + '">' +
      (kind === 'sheet' ? '<div class="nt-close-line"></div>' : '') +
      tag + mediaHTML(item, s) +
      (item.title ? '<div class="nt-title" style="' + ts.title + '">' +
        esc(item.title) + badge + '</div>' : '') +
      (item.body ? '<div class="nt-text" style="' + ts.body + '">' +
        lines(item.body) + '</div>' : '') +
      cta + '</div>' + closeBtn;
  }

  /** يطبّق هندسة البطاقة كما ضبطها المالك بالسحب في المعاينة. */
  function applyGeometry(card, kind, s) {
    if (kind === 'fullscreen') return;
    if (s.width) {
      if (kind === 'sheet' && s.width >= 99) {
        card.style.width = 'auto';
      } else {
        card.style.width = s.width + '%';
        card.style.left = 'auto';
      }
    }
    if (s.right_pct !== undefined && s.right_pct !== null &&
        s.right_pct !== '') {
      card.style.right = num(s.right_pct, 4) + '%';
      card.style.left = 'auto';
    }
    if (kind !== 'sheet' && s.top_pct !== undefined &&
        s.top_pct !== null && s.top_pct !== '') {
      card.style.top = num(s.top_pct, 20) + '%';
      card.style.bottom = 'auto';
      card.style.marginTop = '0';
    }
    if (s.min_h_pct) card.style.minHeight = num(s.min_h_pct, 0) + '%';
    if (s.radius) {
      card.style.borderRadius = kind === 'sheet'
        ? (s.radius + 'px ' + s.radius + 'px 0 0') : (s.radius + 'px');
    }
    if (s.bg) card.style.background = s.bg;
    if (!s.shadow) card.style.boxShadow = 'none';
    if (s.blur) {
      card.style.webkitBackdropFilter = 'blur(' + s.blur + 'px) saturate(180%)';
      card.style.backdropFilter = 'blur(' + s.blur + 'px) saturate(180%)';
    }
  }

  function show(item) {
    ensureRoot();
    if (active) return;
    active = item;
    var kind = item.kind || 'popup';
    var s = styleOf(item);
    var card = document.createElement('div');
    card.className = 'nt-card k-' + (kind === 'fullscreen' ? 'full' : kind) +
      ' ' + themeClass(item);
    card.innerHTML = cardHTML(item, s);
    applyGeometry(card, kind, s);
    root.appendChild(card);
    active.node = card;

    var heavy = kind === 'popup' || kind === 'sheet' || kind === 'fullscreen';
    if (heavy && s.dim) dim.classList.add('on');
    root.style.pointerEvents = heavy ? 'auto' : 'none';
    haptic(kind === 'toast' ? 6 : 12);

    if (kind === 'popup') {
      card.style.opacity = '0';
      setTimeout(function () {
        card.style.opacity = '';
        card.classList.add('on');
      }, 20);
    } else {
      setTimeout(function () { card.classList.add('on'); }, 20);
    }

    var closer = card.querySelector('.nt-x');
    if (closer) {
      closer.addEventListener('click', function (e) {
        e.stopPropagation();
        close('dismissed');
      });
    }
    var cta = card.querySelector('.nt-cta');
    if (cta) {
      cta.addEventListener('click', function () {
        if (item.cta_url) {
          try {
            if (window.Bridge && Bridge.openUrl) Bridge.openUrl(item.cta_url);
            else window.open(item.cta_url, '_blank');
          } catch (e) {}
        }
        close('clicked');
      });
    }
    if (kind === 'banner' || kind === 'toast') {
      var ms = s.auto_close_ms || (kind === 'toast' ? 3200 : 6000);
      timer = setTimeout(function () { close('seen'); }, ms);
      card.addEventListener('click', function (e) {
        if (e.target && e.target.className === 'nt-x') return;
        close('seen');
      });
    }
    if (item.id && window.REV) window.REV.ack(item.id, 'seen');
  }

  function close(action) {
    if (!active) return;
    var item = active;
    active = null;
    if (timer) { clearTimeout(timer); timer = null; }
    var card = item.node;
    if (card) {
      card.classList.remove('on');
      setTimeout(function () {
        if (card.parentNode) card.parentNode.removeChild(card);
      }, 420);
    }
    if (dim) dim.classList.remove('on');
    if (root) root.style.pointerEvents = 'none';
    if (item.id && window.REV && action !== 'seen' && action !== 'deferred') {
      window.REV.ack(item.id, action);
    }
    setTimeout(next, 420);
  }

  function matches(item) {
    var want = item.surface || 'any';
    return want === 'any' || want === surface;
  }

  function next() {
    if (active) return;
    for (var i = 0; i < pending.length; i++) {
      if (matches(pending[i])) {
        var item = pending.splice(i, 1)[0];
        show(item);
        return;
      }
    }
  }

  function queue(items, where) {
    if (where) surface = where;
    if (!items || !items.length) { next(); return; }
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (!item) continue;
      /* الحماية من التكرار تخصّ إشعارات الخادم فقط؛ الإشعارات
         المحلية تأتي بلا معرّف ويجوز تكرارها بلا حدّ */
      if (item.id) {
        if (shownIds[item.id]) continue;
        shownIds[item.id] = 1;
      }
      pending.push(item);
    }
    pending.sort(function (a, b) {
      return (b.priority || 0) - (a.priority || 0);
    });
    if (!preempt()) next();
  }

  /** استباق: إشعار المالك العاجل يزيح إشعاراً أقل أهمية معروضاً الآن،
      ويعود المُزاح إلى الطابور ليظهر بعده بدل أن يضيع. */
  function preempt() {
    if (!active || !pending.length) return false;
    var top = null, ti = -1;
    for (var i = 0; i < pending.length; i++) {
      if (!matches(pending[i])) continue;
      if (!top || (pending[i].priority || 0) > (top.priority || 0)) {
        top = pending[i]; ti = i;
      }
    }
    if (!top) return false;
    var cur = active.priority || 0;
    /* التوست المحلي لا يُزاح، ولا نزيح إلا بفارق أولوية واضح */
    if (active.kind === 'toast') return false;
    if ((top.priority || 0) - cur < 2) return false;
    pending.splice(ti, 1);
    var old = active;
    close('deferred');
    /* نعيد القديم إلى الطابور بعد الجديد حتى لا يفقده المستخدم */
    if (old && old.id) {
      old.node = null;
      pending.push(old);
      pending.sort(function (a, b) {
        return (b.priority || 0) - (a.priority || 0);
      });
      /* الجديد أولاً مهما كان الترتيب */
      pending.unshift(top);
    } else {
      pending.unshift(top);
    }
    return true;
  }

  /** يسحب الجديد من الخادم. force يتجاوز مهلة التهدئة. */
  function fetchNow(force) {
    if (!window.REV || !REV.token || !REV.token()) return;
    var now = Date.now();
    if (!force && now - lastFetch < 3000) return;
    lastFetch = now;
    REV.notifications(surface, function (items) { queue(items); });
  }

  /* يستدعيها التطبيق عند الانتقال بين الشاشات */
  function setSurface(where) {
    if (where && where !== surface) surface = where;
    next();
    fetchNow(true);
  }

  /** استطلاع تكيّفي: سريع (٦ ثوانٍ) ما دام المستخدم نشطاً أو التطبيق
      فُتح للتوّ، ويتباطأ إلى ٢٠ ثانية عند الخمول، ويتوقف تماماً في
      الخلفية. مع الجلب الفوري عند العودة يصل إشعار المالك خلال ثوانٍ. */
  function startPolling() {
    if (poll) return;

    function wake() { lastActive = Date.now(); }

    function tick() {
      poll = null;
      if (!document.hidden) fetchNow(false);
      var fast = Date.now() - lastActive < 90000;
      poll = setTimeout(tick, document.hidden ? 30000 : (fast ? 6000 : 20000));
    }

    poll = setTimeout(tick, 1200);

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) { wake(); fetchNow(true); }
    });
    window.addEventListener('focus', function () { wake(); fetchNow(true); });
    /* أي لمسة من المستخدم تعيد الاستطلاع إلى وضعه السريع */
    document.addEventListener('touchstart', wake, true);
    document.addEventListener('mousedown', wake, true);
    document.addEventListener('keydown', wake, true);
    /* خطاف يناديه جسر أندرويد في onResume */
    window.onRevResume = function () { wake(); fetchNow(true); };
  }

  /* توست داخلي لا يأتي من الخادم */
  function toast(text, theme) {
    queue([{
      id: 0,
      kind: 'toast',
      surface: 'any',
      theme: theme || 'dark',
      title: text,
      body: '',
      style: { auto_close_ms: 2600 }
    }]);
  }

  window.NOTIFY = {
    queue: queue,
    surface: setSurface,
    toast: toast,
    close: close,
    poll: startPolling,
    refresh: function () { fetchNow(true); },
    current: function () { return active; }
  };
}());
