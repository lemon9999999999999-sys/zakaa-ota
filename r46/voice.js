/* ============================================================================
   voice.js — وحدة واجهة المحادثة الصوتية / voice conversation overlay module
   واجهة عامة واحدة: window.ZVOICE / single public surface: window.ZVOICE
   ES5 فقط — لا سهميّة ولا let/const ولا قوالب نصّية ولا أصناف
   ES5 only — no arrows, no let/const, no template literals, no classes
   لا تعتمد على app.js ولا على ZTTS؛ تستدعي ردود النداء فقط
   No dependency on app.js or ZTTS; it only invokes the given callbacks
   ========================================================================== */

(function (global) {
  'use strict';

  /* ------------------------- النصوص / strings (ar + en) ------------------ */

  var STR = {
    ar: {
      idle: 'اضغط للتحدّث',
      listening: 'أستمع…',
      thinking: 'أفكّر…',
      speaking: 'أتحدث…',
      error: 'حدث خطأ',
      close: 'إنهاء المحادثة الصوتية',
      minimize: 'تصغير',
      mute: 'كتم الميكروفون',
      unmute: 'تشغيل الميكروفون',
      captionsOn: 'إظهار النص',
      captionsOff: 'إخفاء النص',
      orb: 'الكرة الصوتية',
      title: 'المحادثة الصوتية'
    },
    en: {
      idle: 'Tap to speak',
      listening: 'Listening…',
      thinking: 'Thinking…',
      speaking: 'Speaking…',
      error: 'Something went wrong',
      close: 'End voice chat',
      minimize: 'Minimize',
      mute: 'Mute microphone',
      unmute: 'Unmute microphone',
      captionsOn: 'Show captions',
      captionsOff: 'Hide captions',
      orb: 'Voice orb',
      title: 'Voice conversation'
    }
  };

  var STATES = ['idle', 'listening', 'thinking', 'speaking', 'error'];

  /* --------------------------- الحالة / internal state ------------------- */

  var lang = 'ar';                 /* اللغة الحالية / current language */
  var state = 'idle';              /* الحالة الحالية / current state */
  var opened = false;              /* هل الطبقة ظاهرة / is the overlay shown */
  var built = false;               /* هل بُني DOM / has the DOM been built */
  var isMuted = false;             /* كتم الميكروفون / mic muted */
  var capsOn = true;               /* عرض النص المرافق / captions visible */
  var errorMsg = '';               /* رسالة الخطأ الحالية / current error text */

  var rawLevel = 0;                /* آخر مستوى وارد (رخيص) / last raw level */
  var smoothLevel = 0;             /* مستوى مُنعَّم / smoothed level */
  var rafId = 0;                   /* معرّف حلقة الرسم / rAF handle */
  var lastApplied = -1;            /* آخر قيمة كُتبت للنمط / last written style */

  var hideTimer = 0;               /* مؤقّت إخفاء بعد التلاشي / hide timer */

  var cb = {                       /* ردود النداء / host callbacks */
    onOpen: null,
    onClose: null,
    onMute: null,
    onTapOrb: null,
    onCaptions: null,
    onSttLang: null
  };

  var sttLang = 'auto';            /* لغة التحدّث: تلقائي يتعرّف على الاثنتين */

  /* عناصر DOM / DOM references */
  var root = null;
  var elSheet = null;
  var elStatus = null;
  var elError = null;
  var elCaps = null;
  var elBtnMute = null;
  var elBtnCaps = null;
  var elBtnClose = null;
  var elChevron = null;
  var elLang = null;               /* مبدّل لغة التحدّث / speech language pill */
  var elCapUser = null;            /* آخر سطر للمستخدم / current user line */
  var elCapAi = null;              /* آخر سطر للمساعد / current assistant line */
  var elStage = null;              /* حاوية النصوص / the text column */
  var elFog = null;                /* لوح الضباب السفلي / bottom fog canvas */
  var elBlob = null;               /* حاوية الشكل / the blob box */
  var elHit = null;                /* مساحة لمس الشكل / the blob tap target */

  var visual = null;               /* المُصيِّر / the renderer instance */
  var isDark = false;              /* الوضع الداكن / dark theme on */
  var resizeTimer = 0;             /* مؤقّت إعادة القياس / resize debounce */

  /* طاقة الحركة الأساسية لكل حالة / baseline motion energy per state */
  var ENERGY = {
    idle: 0.10,
    listening: 0.22,
    thinking: 0.55,
    speaking: 0.30,
    error: 0.08
  };

  /* ----------------------------- أدوات / helpers ------------------------- */

  /* نص مترجم / translated string */
  function T(key) {
    var table = STR[lang] ? STR[lang] : STR.ar;
    return table[key] !== undefined ? table[key] : key;
  }

  /* إنشاء عنصر / create an element */
  function el(tag, cls) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    return n;
  }

  /* إنشاء عنصر SVG / create an SVG node */
  function svgEl(tag) {
    return document.createElementNS('http://www.w3.org/2000/svg', tag);
  }

  /* بناء أيقونة من أوامر مسارات / build an icon from path commands */
  function icon(paths, cls) {
    var svg = svgEl('svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', cls || 'zv-ic');
    svg.setAttribute('aria-hidden', 'true');
    var i;
    for (i = 0; i < paths.length; i++) {
      var p = svgEl('path');
      p.setAttribute('d', paths[i]);
      svg.appendChild(p);
    }
    return svg;
  }

  /* حصر القيمة بين حدّين / clamp a number */
  function clamp(v, lo, hi) {
    if (!(v > lo)) { return lo; }      /* يلتقط NaN أيضًا / also catches NaN */
    if (v > hi) { return hi; }
    return v;
  }

  /* إضافة/إزالة صنف / toggle a class safely for old WebViews */
  function setClass(node, cls, on) {
    if (!node) { return; }
    var cur = ' ' + node.className + ' ';
    var has = cur.indexOf(' ' + cls + ' ') >= 0;
    if (on && !has) {
      node.className = node.className ? node.className + ' ' + cls : cls;
    } else if (!on && has) {
      node.className = cur.split(' ' + cls + ' ').join(' ').replace(/^\s+|\s+$/g, '');
    }
  }

  /* منع سلوك اللمس الافتراضي ثم التنفيذ / tap handler without ghost clicks */
  function onTap(node, fn) {
    node.addEventListener('click', function (e) {
      if (e && e.preventDefault) { e.preventDefault(); }
      fn();
    }, false);
  }

  /* استدعاء آمن لردّ نداء / call a host callback defensively */
  function fire(name, arg) {
    var fn = cb[name];
    if (typeof fn !== 'function') { return; }
    try { fn(arg); } catch (err) { /* تجاهل أخطاء المضيف / ignore host errors */ }
  }

  /* ======================================================================
     المُصيِّر: الشكل المنقّط والضباب السفلي
     the renderer: the halftone blob and the bottom fog

     الشكل والضباب مستخرجان من تصميم المالك نفسه كخريطتَي قتامة مضغوطتين،
     ثم يُحرَّكان بتشويه موجي قابل للفصل تتحكّم شدّته باضطرابات الصوت الحقيقية.
     النقاط هاف-تون عنقودي: لوح نقاط ثابت بدقّة الجهاز فوق لوح التدرّج
     بشفافية ‎50٪‎، ثم ‎contrast‎ على الحاوية ⇒ العتبة تتمّ على بطاقة الرسوميات.
     Both maps were measured from the owner's own artwork, then animated by a
     separable wave warp whose strength follows the real audio turbulence.
     ====================================================================== */

  /* ------------------------------------------------------- خرائط التصميم */
  var BLOB_B64 = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAgICBAQCAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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';
  var FOG_B64 = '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';
  var BN = 96;              /* خريطة الشكل 96×96  */
  var FW = 40, FH = 48;     /* خريطة الضباب 40×48 */

  /* نسب مقيسة من التصميم الأصلي 1080×1920 */
  /* ضلع المربّع ÷ عرض الشاشة. يحمل هامشاً (PAD) حول الشكل حتى لا يُقصّ
     حين يتمدّد مع الصوت، فالخريطة تُرسم في الوسط بحجمها الأصلي. */
  var PAD = 1.38;
  var BOX_RATIO = 0.5556 * PAD;
  var FOG_RATIO = 1.1852;   /* ارتفاع الضباب ÷ عرض الشاشة   */
  var DOT_CSS = 1.29;       /* خطوة نقطة الهاف-تون بوحدات CSS */

  var BLOB = null, FOG = null;

  function unmap(b64) {
    var bin = global.atob(b64), n = bin.length, out = new Float32Array(n), i;
    for (i = 0; i < n; i++) { out[i] = bin.charCodeAt(i) / 255; }
    return out;
  }

/* ============================================================ الشاشة
 * مصفوفة هاف-تون عنقودية: خليّة من cell×cell، وأربع خلايا في البلاطة
 * تنمو نقاطها بالتناوب ⇒ عدد مستويات رمادية = 4×cell² بالخطوة نفسها.
 * تُرسم على لوح بدقّة الجهاز تماماً (1:1) حتى لا يُنعّمها المتصفّح
 * فيضيق مداها وتنهار التدرّجات إلى أسود وأبيض فقط.                    */
  function buildMatrix(cell) {
    var S = cell * 2;                    /* بلاطة من 2×2 خلايا */
    var x, y, dx, dy, mid = (cell - 1) / 2;

    /* 1) ترتيب بكسلات الخليّة الواحدة حسب بعدها عن مركزها (نموّ النقطة) */
    var cellPts = [];
    for (y = 0; y < cell; y++) {
      for (x = 0; x < cell; x++) {
        dx = x - mid; dy = y - mid;
        /* كسر التعادل بميل طفيف ⇒ نقطة مستديرة بلا تفضيل اتّجاه */
        cellPts.push({ x: x, y: y, k: dx * dx + dy * dy + (dy * 0.0007) + (dx * 0.0003) });
      }
    }
    cellPts.sort(function (a, b) { return a.k - b.k; });
    var rank = [];
    for (x = 0; x < cellPts.length; x++) {
      rank[cellPts[x].y * cell + cellPts[x].x] = x;
    }

    /* 2) الخلايا الأربع في البلاطة تكبر بالتناوب ⇒ 4×cell² مستوى رمادي */
    var order = [0, 2, 3, 1];
    var items = [];
    var cx, cy, sub;
    for (y = 0; y < S; y++) {
      for (x = 0; x < S; x++) {
        cx = x % cell; cy = y % cell;
        sub = order[((y / cell) | 0) * 2 + ((x / cell) | 0)];
        items.push({ i: y * S + x, k: rank[cy * cell + cx] * 4 + sub });
      }
    }
    items.sort(function (a, b) { return a.k - b.k; });

    /* 3) قيم البلاطة: المركز أدنى قيمة (أسود) والأركان أعلى (أبيض) */
    var total = items.length;
    var tile = new Uint8Array(total);
    for (x = 0; x < total; x++) {
      tile[items[x].i] = Math.round((x + 0.5) / total * 255);
    }
    return { tile: tile, size: S };
  }

  /* تعبئة لوح كامل ببلاطة المصفوفة بدقّة 1:1 */
  function paintMatrix(ctx, w, h, m) {
    var img = ctx.createImageData(w, h);
    var d = img.data, S = m.size, tile = m.tile;
    var x, y, p = 0, rowOff, v;
    for (y = 0; y < h; y++) {
      rowOff = (y % S) * S;
      for (x = 0; x < w; x++) {
        v = tile[rowOff + (x % S)];
        d[p] = v; d[p + 1] = v; d[p + 2] = v; d[p + 3] = 255;
        p += 4;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  /* ============================================================ ZVisual */
  function ZVisual(opts) {
    opts = opts || {};
    this.toneCv = opts.tone || null;       /* لوح تدرّج الشكل   */
    this.dotsCv = opts.dots || null;       /* لوح نقاط الهاف-تون */
    this.fogCv = opts.fog || null;         /* لوح الضباب        */
    this.boxEl = opts.box || null;         /* حاوية الشكل        */
    this.cyRatio = opts.cy || 0.2125;      /* مركز الشكل ÷ ارتفاع الشاشة */

    this.tctx = this.toneCv ? this.toneCv.getContext('2d') : null;
    this.fctx = this.fogCv ? this.fogCv.getContext('2d') : null;
    /* ألغيت طبقة التنقيط: كانت تُظهر شبكة مربّعات حول الشكل على الشاشات
       منخفضة الكثافة. صار الشكل يُرسم بتدرّج ناعم على قناة شفافية،
       والمتوسّط البصري نفسه بلا أيّ نسيج أو مربّع ظاهر.
       halftone layer dropped: it showed a visible grid on low-dpi screens.
       the blob is now drawn as a smooth alpha ramp with the same mean tone */
    this.dotsCv = null;
    this.dctx = null;

    if (!BLOB) { BLOB = unmap(BLOB_B64); }
    if (!FOG) { FOG = unmap(FOG_B64); }

    this.dark = false;
    this.level = 0;          /* مستوى منعَّم 0..1 */
    this.target = 0;
    this.burst = 0;          /* نبضة الاضطراب اللحظي */
    this.energy = 0.12;      /* طاقة أساسية حسب الحالة */
    this.active = false;
    this.t = Math.random() * 40;
    this.last = 0;
    this.quality = 1;
    this.slow = 0;
    this.tn = 0;
    this.fw = 0; this.fh = 0;
    this.timg = null; this.fimg = null;
    this.sa = null; this.sb = null; this.sc = null; this.sd = null;
    this.fsx = null; this.fsy = null;
    this.cell = 0;
    this.devBox = 0;
    this._raf = 0;
    this._tick = 0;
    this._lastDark = null;
  }

  /* --------------------------------------------------- ضبط المقاسات */
  ZVisual.prototype.resize = function (w, h) {
    var q = this.quality;
    var dpr = global.devicePixelRatio || 1;

    /* --- الشكل --- */
    /* الضلع يُحاذى شبكة بكسلات الجهاز حتى ترسَم النقاط 1:1 بلا تنعيم */
    var devBox = Math.round(Math.min(w * BOX_RATIO, h * 0.345 * PAD) * dpr);
    var box = devBox / dpr;
    this.boxCss = box;
    this.devBox = devBox;
    if (this.boxEl) {
      this.boxEl.style.width = box + 'px';
      this.boxEl.style.height = box + 'px';
    }
    this.place(w, h * this.cyRatio);

    /* لوح النقاط: ثابت، يُرسم مرّة واحدة بدقّة الجهاز */
    var cell = Math.round(DOT_CSS * dpr);
    if (cell < 3) { cell = 3; }
    if (cell > 6) { cell = 6; }
    if (this.dotsCv && (cell !== this.cell || this.dotsCv.width !== devBox)) {
      this.cell = cell;
      this.dotsCv.width = devBox;
      this.dotsCv.height = devBox;
      paintMatrix(this.dctx, devBox, devBox, buildMatrix(cell));
    }

    /* لوح التدرّج: دقّة متوسطة والمتصفّح يكبّرها بتنعيم */
    /* دقّة أعلى بعد إلغاء التنقيط: التكبير صار أقلّ فحوافّ الشكل أوضح */
    var tn = Math.round(box / 0.95 / PAD * q);
    if (tn < 48) { tn = 48; }
    if (tn > 288) { tn = 288; }
    if (tn !== this.tn && this.toneCv) {
      this.tn = tn;
      this.toneCv.width = tn;
      this.toneCv.height = tn;
      this.timg = this.tctx.createImageData(tn, tn);
      var d = this.timg.data, i;
      for (i = 3; i < d.length; i += 4) { d[i] = 255; }
      /* نافذة تلاشٍ عند حافّة اللوح: تضمن وصول الكثافة إلى الصفر قبل
         الحافّة مهما اشتدّ التشويه، فلا يظهر قصّ ولا إطار شفّاف */
      this.win = new Float32Array(tn);
      var wc = (tn - 1) * 0.5;
      for (i = 0; i < tn; i++) {
        var r = Math.abs(i - wc) / wc;
        var f = (r - 0.74) / 0.26;
        if (f < 0) { f = 0; } else if (f > 1) { f = 1; }
        this.win[i] = 1 - (f * f * (3 - 2 * f));
      }
      this.sa = new Float32Array(tn);
      this.sb = new Float32Array(tn);
      this.sc = new Float32Array(tn);
      this.sd = new Float32Array(tn);
    }

    /* --- الضباب --- */
    var fogH = Math.round(w * FOG_RATIO);
    if (fogH > h * 0.74) { fogH = Math.round(h * 0.74); }
    this.fogCss = fogH;
    var fw = Math.round(104 * q);
    var fh = Math.round(fw * fogH / w);
    if (fh < 24) { fh = 24; }
    if ((fw !== this.fw || fh !== this.fh) && this.fogCv) {
      this.fw = fw; this.fh = fh;
      this.fogCv.width = fw;
      this.fogCv.height = fh;
      this.fimg = this.fctx.createImageData(fw, fh);
      this.fsx = new Float32Array(fw);
      this.fsy = new Float32Array(fh);
    }
    if (this.fogCv) { this.fogCv.style.height = fogH + 'px'; }
  };

  /* وضع مربّع الشكل: المنتصف أفقياً ومركزه العمودي عند cy
   * الموضع يُحاذى بكسل الجهاز: أيّ إزاحة كسرية تجعل المتصفّح يعيد أخذ
   * عيّنات لوح النقاط فيضيق مداه وينقلب التدرّج إلى تباين حادّ */
  ZVisual.prototype.place = function (w, cy) {
    if (!this.boxEl) { return; }
    var dpr = global.devicePixelRatio || 1;
    var box = this.boxCss || 0;
    this.boxEl.style.left = (Math.round((w * 0.5 - box * 0.5) * dpr) / dpr) + 'px';
    this.boxEl.style.top = (Math.round((cy - box * 0.5) * dpr) / dpr) + 'px';
  };

  /* ------------------------------------------------- مدخلات الحركة */
  ZVisual.prototype.setLevel = function (v) {
    v = v < 0 ? 0 : (v > 1 ? 1 : v);
    var jump = v - this.target;
    if (jump > 0.085) {
      this.burst += jump * 1.8;
      if (this.burst > 1.25) { this.burst = 1.25; }
    }
    this.target = v;
  };

  /* طاقة الحالة: سكون / إنصات / تفكير / تحدّث */
  ZVisual.prototype.setEnergy = function (e) { this.energy = e; };

  ZVisual.prototype.setDark = function (on) { this.dark = !!on; };

  /* ----------------------------------------------- رسم تدرّج الشكل */
  ZVisual.prototype.drawTone = function () {
    var n = this.tn;
    if (!n || !this.timg) { return; }
    var data = this.timg.data;
    var map = BLOB;
    var t = this.t;
    var L = this.level;
    var B = this.burst;
    var E = this.energy;
    var sa = this.sa, sb = this.sb, sc = this.sc, sd = this.sd;
    var i, x, y;

    /* شدّة التشويه بوحدات الخريطة (الخريطة 48 وحدة للقطر) */
    var amp = 0.48 + E * 2.00 + L * 8.2 + B * 6.2;
    if (amp > 13) { amp = 13; }        /* سقف يمنع سحب الخريطة خارج اللوح */
    var k = BN / n;

    for (i = 0; i < n; i++) {
      var u = i * k;
      sa[i] = Math.sin(u * 0.172 + t * 1.09) * 0.58 + Math.sin(u * 0.083 - t * 0.67) * 0.42;
      sb[i] = Math.sin(u * 0.148 - t * 0.88) * 0.56 + Math.sin(u * 0.061 + t * 0.55) * 0.44;
      sc[i] = Math.cos(u * 0.119 + t * 0.77) * 0.54 + Math.cos(u * 0.205 - t * 1.23) * 0.46;
      sd[i] = Math.cos(u * 0.131 - t * 0.63) * 0.57 + Math.cos(u * 0.189 + t * 0.99) * 0.43;
    }

    /* ÷PAD: الخريطة تشغل الجزء الأوسط من اللوح ويبقى ما حولها هامشاً */
    var breathe = (1 - (Math.sin(t * 0.83) * 0.014 + L * 0.075 + B * 0.055)) * PAD;
    var gain = 1 + L * 0.10 + B * 0.09;
    var c = (n - 1) * 0.5;
    var mc = (BN - 1) * 0.5;
    var w1 = BN - 1.002;
    /* لون الحبر: أسود على الخلفية البيضاء وأبيض على السوداء.
       في الداكن نرفع الكثافة فتصير الذروات بيضاء ناصعة لا رمادية. */
    var ink = this.dark ? 255 : 0;
    var lift = this.dark ? 1.42 : 1.0;
    var win = this.win;

    var p = 0;
    for (y = 0; y < n; y++) {
      var byBase = (y - c) * breathe * k + mc;
      var sbv = sb[y], sdv = sd[y], wy = win[y];
      for (x = 0; x < n; x++) {
        var fx = (x - c) * breathe * k + mc + amp * (sbv + sc[x]) * 0.5;
        var fy = byBase + amp * (sa[x] + sdv) * 0.5;

        /* عيّنة ثنائية الخطّية بتنعيم smoothstep ⇒ بلا تكسّرات */
        if (fx < 0) { fx = 0; } else if (fx > w1) { fx = w1; }
        if (fy < 0) { fy = 0; } else if (fy > w1) { fy = w1; }
        var ix = fx | 0, iy = fy | 0;
        var tx = fx - ix, ty = fy - iy;
        tx = tx * tx * (3 - 2 * tx);
        ty = ty * ty * (3 - 2 * ty);
        var o = iy * BN + ix;
        var m0 = map[o], m1 = map[o + 1], m2 = map[o + BN], m3 = map[o + BN + 1];
        var r0 = m0 + (m1 - m0) * tx;
        var r1 = m2 + (m3 - m2) * tx;
        var v = (r0 + (r1 - r0) * ty) * gain * lift * wy * win[x];
        if (v > 1) { v = 1; }

        /* الكثافة تذهب إلى قناة الشفافية ⇒ لا مربّع ولا نسيج خارج الشكل */
        data[p] = ink; data[p + 1] = ink; data[p + 2] = ink;
        data[p + 3] = (v * 255) | 0;
        p += 4;
      }
    }
    this.tctx.putImageData(this.timg, 0, 0);
  };

  /* ------------------------------------------------------ رسم الضباب */
  ZVisual.prototype.drawFog = function () {
    var w = this.fw, h = this.fh;
    if (!w || !this.fimg) { return; }
    var data = this.fimg.data;
    var map = FOG;
    var t = this.t;
    var L = this.level, B = this.burst, E = this.energy;
    var fx = this.fsx, fy = this.fsy;
    var i, x, y;

    var amp = 0.45 + E * 1.4 + L * 4.6 + B * 3.6;
    var kx = FW / w, ky = FH / h;
    for (i = 0; i < w; i++) {
      var u = i * kx;
      fx[i] = Math.sin(u * 0.21 + t * 0.47) * 0.62 + Math.sin(u * 0.37 - t * 0.29) * 0.38;
    }
    for (i = 0; i < h; i++) {
      var v2 = i * ky;
      fy[i] = Math.cos(v2 * 0.18 - t * 0.41) * 0.60 + Math.cos(v2 * 0.31 + t * 0.25) * 0.40;
    }

    var gain = 1 + L * 0.15 + B * 0.12;
    var cv = this.dark ? 255 : 8;
    var ww = FW - 1.002, hh = FH - 1.002;
    var p = 0;
    for (y = 0; y < h; y++) {
      var myBase = y * ky;
      var fyv = fy[y];
      for (x = 0; x < w; x++) {
        var mx = x * kx + amp * fyv;
        var my = myBase + amp * fx[x];
        if (mx < 0) { mx = 0; } else if (mx > ww) { mx = ww; }
        if (my < 0) { my = 0; } else if (my > hh) { my = hh; }
        var ix = mx | 0, iy = my | 0;
        var tx = mx - ix, ty = my - iy;
        tx = tx * tx * (3 - 2 * tx);
        ty = ty * ty * (3 - 2 * ty);
        var o = iy * FW + ix;
        var m0 = map[o], m1 = map[o + 1], m2 = map[o + FW], m3 = map[o + FW + 1];
        var r0 = m0 + (m1 - m0) * tx;
        var r1 = m2 + (m3 - m2) * tx;
        var a = (r0 + (r1 - r0) * ty) * gain;
        if (a > 1) { a = 1; }
        data[p] = cv; data[p + 1] = cv; data[p + 2] = cv;
        data[p + 3] = (a * 255) | 0;
        p += 4;
      }
    }
    this.fctx.putImageData(this.fimg, 0, 0);
  };

  /* ------------------------------------------------------------ الحلقة */
  ZVisual.prototype.start = function () {
    if (this.active) { return; }
    this.active = true;
    this.last = 0;
    var self = this;
    function step(ts) {
      if (!self.active) { return; }
      self._raf = global.requestAnimationFrame(step);
      if (!self.last) { self.last = ts; }
      var dt = (ts - self.last) / 1000;
      if (dt < 0.028) { return; }           /* سقف ~33 إطاراً/ثانية */
      self.last = ts;
      if (dt > 0.1) { dt = 0.1; }
      /* الزمن يتسارع مع ارتفاع الصوت ⇒ اضطراب أشدّ عند الكلمة القويّة */
      self.t += dt * (0.75 + self.energy * 0.8 + self.level * 2.1 + self.burst * 1.6);

      var d = self.target - self.level;
      self.level += d * (d > 0 ? 0.45 : 0.11);
      self.burst *= 0.87;
      if (self.burst < 0.001) { self.burst = 0; }

      var p0 = global.performance && global.performance.now ? global.performance.now() : 0;
      self.drawTone();
      self._tick++;
      if (self.quality > 0.72 || (self._tick & 1) === 0) { self.drawFog(); }
      if (p0) {
        var ms = global.performance.now() - p0;
        if (ms > 20) { self.slow++; } else if (self.slow > 0) { self.slow--; }
        if (self.slow > 12 && self.quality > 0.62) {
          /* جهاز بطيء: تخفيض الدقّة الداخلية مرّة أو مرّتين */
          self.quality = self.quality > 0.8 ? 0.76 : 0.6;
          self.slow = 0;
          if (self.onQuality) { self.onQuality(); }
        }
      }
    }
    this._raf = global.requestAnimationFrame(step);
  };

  ZVisual.prototype.stop = function () {
    this.active = false;
    if (this._raf) { global.cancelAnimationFrame(this._raf); this._raf = 0; }
  };


  /* ------------------------- بناء DOM / build the DOM -------------------- */

  function build() {
    if (built) { return; }

    root = el('div');
    root.id = 'zvoice';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', T('title'));
    root.className = 'zv-state-idle zv-frozen';

    elSheet = el('div', 'zv-sheet');

    /* ---- الشريط العلوي / top bar ---- */
    var top = el('div', 'zv-top');
    elChevron = el('button', 'zv-chevron');
    elChevron.type = 'button';
    elChevron.setAttribute('aria-label', T('minimize'));
    elChevron.appendChild(icon(['M6 9.5 L12 15.5 L18 9.5']));
    top.appendChild(elChevron);

    /* مبدّل لغة التحدّث: مستقل عن لغة الواجهة
       speech language pill: independent from the UI language */
    elLang = el('button', 'zv-lang');
    elLang.type = 'button';
    top.appendChild(elLang);

    elSheet.appendChild(top);

    /* ---- المسرح: النصوص فقط، أمّا الشكل فمطلق فوق الجذر
           stage: text only; the blob is absolutely placed over the root ---- */
    var stage = el('div', 'zv-stage');
    elStage = stage;

    elStatus = el('div', 'zv-status');
    elStatus.setAttribute('aria-live', 'polite');
    stage.appendChild(elStatus);

    /* صف فرعي واحد يحمل النقاط وسطر الخطأ / one sub row for dots + error */
    var sub = el('div', 'zv-sub');

    var dots = el('div', 'zv-dots');
    dots.appendChild(el('span', 'zv-dot zv-dot-1'));
    dots.appendChild(el('span', 'zv-dot zv-dot-2'));
    dots.appendChild(el('span', 'zv-dot zv-dot-3'));
    sub.appendChild(dots);

    elError = el('div', 'zv-error');
    sub.appendChild(elError);
    stage.appendChild(sub);

    elCaps = el('div', 'zv-caps');
    elCaps.setAttribute('aria-live', 'polite');
    stage.appendChild(elCaps);

    elSheet.appendChild(stage);

    /* ---- شريط الأزرار / controls row ---- */
    var bar = el('div', 'zv-bar');

    elBtnMute = el('button', 'zv-btn zv-btn-mute');
    elBtnMute.type = 'button';
    var micIcon = icon([
      'M12 3.6 a3 3 0 0 1 3 3 v5 a3 3 0 0 1 -6 0 v-5 a3 3 0 0 1 3 -3 z',
      'M19 11.2 a7 7 0 0 1 -14 0',
      'M12 18.2 v2.6'
    ]);
    var slash = svgEl('path');
    slash.setAttribute('d', 'M4.4 4.4 L19.6 19.6');
    slash.setAttribute('class', 'zv-slash');
    micIcon.appendChild(slash);
    elBtnMute.appendChild(micIcon);
    bar.appendChild(elBtnMute);

    elBtnCaps = el('button', 'zv-btn zv-btn-caps');
    elBtnCaps.type = 'button';
    var ccBox = el('span', 'zv-cc-box');
    ccBox.appendChild(document.createTextNode('CC'));
    ccBox.appendChild(el('i', 'zv-cc-slash'));
    elBtnCaps.appendChild(ccBox);
    bar.appendChild(elBtnCaps);

    elBtnClose = el('button', 'zv-btn zv-btn-close');
    elBtnClose.type = 'button';
    elBtnClose.appendChild(icon(['M6.2 6.2 L17.8 17.8', 'M17.8 6.2 L6.2 17.8']));
    bar.appendChild(elBtnClose);

    elSheet.appendChild(bar);

    /* ---- الضباب السفلي والشكل المنقّط / bottom fog and halftone blob ---- */
    elFog = el('canvas', 'zv-fog');
    elFog.setAttribute('aria-hidden', 'true');

    elBlob = el('div', 'zv-blob');
    elBlob.setAttribute('aria-hidden', 'true');
    var toneCv = el('canvas', 'zv-blob-tone');
    var dotsCv = el('canvas', 'zv-blob-dots');
    elBlob.appendChild(toneCv);
    elBlob.appendChild(dotsCv);

    /* مساحة لمس شفّافة بمقاس الشكل / a transparent tap target over the blob */
    elHit = el('div', 'zv-hit');
    elHit.setAttribute('role', 'button');
    elHit.setAttribute('aria-label', T('orb'));

    root.appendChild(elFog);
    root.appendChild(elBlob);
    root.appendChild(elHit);
    root.appendChild(elSheet);

    visual = new ZVisual({
      tone: toneCv, dots: dotsCv, fog: elFog, box: elBlob, cy: 0.2125
    });
    visual.onQuality = layout;
    visual.setDark(isDark);
    setClass(root, 'zv-dark', isDark);

    /* ---- الأحداث / events ---- */
    onTap(elChevron, requestClose);
    onTap(elBtnClose, requestClose);
    onTap(elBtnMute, toggleMute);
    onTap(elBtnCaps, toggleCaptions);
    onTap(elHit, function () { fire('onTapOrb'); });
    onTap(elLang, function () {
      /* دورة ثلاثية: تلقائي ⇐ عربية ⇐ إنجليزية / three-way cycle */
      sttLang = (sttLang === 'auto') ? 'ar' : (sttLang === 'ar' ? 'en' : 'auto');
      applySttLang();
      fire('onSttLang', sttLang);
    });

    /* منع تمرير الصفحة خلف الطبقة / block page scroll behind the overlay */
    root.addEventListener('touchmove', function (e) {
      var n = e.target;
      while (n && n !== root) {
        if (n === elCaps) { return; }
        n = n.parentNode;
      }
      if (e.cancelable) { e.preventDefault(); }
    }, false);

    document.body.appendChild(root);
    built = true;

    global.addEventListener('resize', onResize, false);
    global.addEventListener('orientationchange', onResize, false);
    layout();

    applyLang();
    applyState();
    applyCaptionsFlag();
    applyMuteFlag();
    applySttLang();
  }

  /* نص مبدّل لغة التحدّث / label of the speech-language pill */
  function applySttLang() {
    if (!built || !elLang) { return; }
    elLang.textContent = (sttLang === 'en') ? 'English'
      : (sttLang === 'ar' ? 'العربية' : (lang === 'en' ? 'Auto' : 'تلقائي'));
    elLang.setAttribute('aria-label',
      lang === 'en' ? 'Speech language' : 'لغة التحدّث');
  }

  /* ---------------------- تطبيق اللغة / apply language ------------------- */

  function applyLang() {
    if (!built) { return; }
    root.setAttribute('lang', lang);
    /* الاتجاه يتبع اللغة حتى لو بقي المضيف على اتجاه آخر
       the direction follows the language even if the host stays the other way */
    root.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');
    root.setAttribute('aria-label', T('title'));
    elChevron.setAttribute('aria-label', T('minimize'));
    elBtnClose.setAttribute('aria-label', T('close'));
    elHit.setAttribute('aria-label', T('orb'));
    elBtnMute.setAttribute('aria-label', isMuted ? T('unmute') : T('mute'));
    elBtnCaps.setAttribute('aria-label', capsOn ? T('captionsOff') : T('captionsOn'));
    applyStatusText();
    if (errorMsg) { elError.textContent = errorMsg; }
  }

  /* ---------------------- تطبيق الحالة / apply the state ----------------- */

  function applyStatusText() {
    if (!built) { return; }
    elStatus.textContent = T(state);
  }

  function applyState() {
    if (!built) { return; }
    var i;
    for (i = 0; i < STATES.length; i++) {
      setClass(root, 'zv-state-' + STATES[i], STATES[i] === state);
    }
    if (visual) { visual.setEnergy(ENERGY[state] || 0.12); }
    applyStatusText();

    if (state !== 'error' && errorMsg) {
      errorMsg = '';
      elError.textContent = '';
      setClass(elError, 'zv-on', false);
    }

    /* المستوى ذو معنى أثناء الإنصات والنطق فقط
       the level only means something while listening or speaking */
    if (state !== 'listening' && state !== 'speaking') {
      rawLevel = 0;
      if (visual) { visual.setLevel(0); }
    }
  }

  /* --------------- القياس والتخطيط / measuring and placement -------------- */

  /* موضع الشكل منقول حرفيًا عن التصميم: المنتصف أفقيًا و‎0.2125‎ من الارتفاع
     the blob placement is taken literally from the artwork: centred
     horizontally and at 0.2125 of the screen height */
  function layout() {
    if (!built || !visual) { return; }
    var w = root.clientWidth || global.innerWidth || 360;
    var h = root.clientHeight || global.innerHeight || 640;
    if (w < 1 || h < 1) { return; }

    visual.resize(w, h);
    var box = visual.boxCss;

    /* على الشاشات القصيرة يُنزَل الشكل قليلًا حتى لا يلامس الشريط العلوي
       on short screens the blob drops a little so it never touches the bar */
    var cy = h * 0.2125;
    var minCy = 58 + box * 0.5;
    if (cy < minCy) { cy = minCy; }
    visual.place(w, cy);

    if (elHit) {
      elHit.style.width = box + 'px';
      elHit.style.height = box + 'px';
      elHit.style.left = (w * 0.5 - box * 0.5) + 'px';
      elHit.style.top = (cy - box * 0.5) + 'px';
    }

    /* النصوص تبدأ أسفل الحدّ المرئي للشكل / text starts below the visible blob */
    if (elStage) {
      var pad = cy + box * 0.47 + 24 - 58;
      if (pad < 0) { pad = 0; }
      elStage.style.paddingTop = Math.round(pad) + 'px';
    }
  }

  function onResize() {
    if (resizeTimer) { global.clearTimeout(resizeTimer); }
    resizeTimer = global.setTimeout(function () {
      resizeTimer = 0;
      layout();
    }, 120);
  }

  /* ------------------- حلقة الرسم / the single rAF loop ------------------ */

  function startLoop() {
    if (!visual) { return; }
    layout();
    visual.start();
  }

  function stopLoop() {
    rawLevel = 0;
    smoothLevel = 0;
    lastApplied = -1;
    if (visual) {
      visual.setLevel(0);
      visual.stop();
    }
  }

  /* ------------------------ الأزرار / control handlers ------------------- */

  function applyMuteFlag() {
    if (!built) { return; }
    setClass(elBtnMute, 'zv-active', isMuted);
    elBtnMute.setAttribute('aria-pressed', isMuted ? 'true' : 'false');
    elBtnMute.setAttribute('aria-label', isMuted ? T('unmute') : T('mute'));
  }

  function toggleMute() {
    isMuted = !isMuted;
    applyMuteFlag();
    fire('onMute', isMuted);
  }

  function applyCaptionsFlag() {
    if (!built) { return; }
    setClass(elCaps, 'zv-off', !capsOn);
    setClass(elBtnCaps, 'zv-dim', !capsOn);
    elBtnCaps.setAttribute('aria-pressed', capsOn ? 'true' : 'false');
    elBtnCaps.setAttribute('aria-label', capsOn ? T('captionsOff') : T('captionsOn'));
  }

  function toggleCaptions() {
    capsOn = !capsOn;
    applyCaptionsFlag();
    fire('onCaptions', capsOn);
  }

  function requestClose() {
    fire('onClose');
    doClose();
  }

  /* مفتاح Escape يغلق الطبقة / Escape closes the overlay */
  function onKeyDown(e) {
    if (!opened) { return; }
    var k = e.keyCode || e.which;
    if (k === 27) {
      if (e.preventDefault) { e.preventDefault(); }
      requestClose();
    }
  }

  /* ------------------------- النص المرافق / captions --------------------- */

  function makeCapLine(text, who) {
    var cls = who === 'user' ? 'zv-cap zv-cap-user' : 'zv-cap zv-cap-ai';
    var line = el('p', cls);
    line.textContent = text;
    return line;
  }

  /* التمرير لآخر سطر / keep the newest line in view */
  function scrollCaps() {
    if (!elCaps) { return; }
    elCaps.scrollTop = elCaps.scrollHeight;
  }

  /* قصّ الأسطر القديمة لإبقاء الكتلة خفيفة / trim old lines, stay light */
  function trimCaps() {
    var max = 14;
    while (elCaps.childNodes.length > max) {
      var first = elCaps.firstChild;
      if (first === elCapUser) { elCapUser = null; }
      if (first === elCapAi) { elCapAi = null; }
      elCaps.removeChild(first);
    }
  }

  /* --------------------- الفتح والإغلاق / open and close ----------------- */

  function doOpen() {
    build();
    if (opened) { return; }
    opened = true;

    if (hideTimer) { global.clearTimeout(hideTimer); hideTimer = 0; }
    setClass(root, 'zv-frozen', false);
    root.style.visibility = 'visible';

    /* إعادة تدفّق قبل الانتقال / force reflow so the transition runs */
    /* jshint -W030 */
    var reflow = root.offsetHeight;
    if (reflow < 0) { reflow = 0; }

    setClass(root, 'zv-visible', true);
    document.addEventListener('keydown', onKeyDown, false);
    startLoop();
    fire('onOpen');
  }

  function doClose() {
    if (!built) { return; }
    if (!opened) { return; }
    opened = false;

    setClass(root, 'zv-visible', false);
    document.removeEventListener('keydown', onKeyDown, false);
    stopLoop();

    /* تجميد كل الحركات بعد انتهاء التلاشي / freeze animations after the fade */
    if (hideTimer) { global.clearTimeout(hideTimer); }
    hideTimer = global.setTimeout(function () {
      hideTimer = 0;
      if (opened) { return; }
      setClass(root, 'zv-frozen', true);
      root.style.visibility = 'hidden';
    }, 240);
  }

  /* ---------------------------- الواجهة / public API --------------------- */

  var ZVOICE = {

    /* التهيئة: اللغة وردود النداء / init: language + callbacks */
    init: function (opts) {
      var o = opts || {};
      if (o.lang === 'en' || o.lang === 'ar') { lang = o.lang; }
      cb.onOpen = typeof o.onOpen === 'function' ? o.onOpen : null;
      cb.onClose = typeof o.onClose === 'function' ? o.onClose : null;
      cb.onMute = typeof o.onMute === 'function' ? o.onMute : null;
      cb.onTapOrb = typeof o.onTapOrb === 'function' ? o.onTapOrb : null;
      cb.onCaptions = typeof o.onCaptions === 'function' ? o.onCaptions : null;
      cb.onSttLang = typeof o.onSttLang === 'function' ? o.onSttLang : null;
      if (o.sttLang === 'en' || o.sttLang === 'ar' || o.sttLang === 'auto') {
        sttLang = o.sttLang;
      }
      if (built) { applyLang(); }
      if (built) { applySttLang(); }
      return ZVOICE;
    },

    /* فتح الطبقة وبناؤها عند أول استدعاء / open, building DOM lazily */
    open: function () { doOpen(); },

    /* إغلاق الطبقة / close the overlay */
    close: function () { doClose(); },

    /* هل الطبقة مفتوحة / is the overlay open */
    isOpen: function () { return opened; },

    /* تبديل اللغة في أي وقت / switch language at any time */
    setLang: function (l) {
      if (l !== 'ar' && l !== 'en') { return; }
      lang = l;
      applyLang();
    },

    /* ضبط الحالة / set the state */
    setState: function (s) {
      var i, ok = false;
      for (i = 0; i < STATES.length; i++) {
        if (STATES[i] === s) { ok = true; break; }
      }
      if (!ok) { return; }
      if (s === state) { return; }
      state = s;
      lastApplied = -1;
      applyState();
    },

    /* الحالة الحالية / current state */
    getState: function () { return state; },

    /* مستوى الصوت 0..1 — يغذّي اضطراب الشكل والضباب مباشرة
       audio level 0..1 — it drives the blob and fog turbulence directly */
    setLevel: function (v) {
      rawLevel = clamp(typeof v === 'number' ? v : parseFloat(v), 0, 1);
      if (visual && (state === 'listening' || state === 'speaking')) {
        visual.setLevel(rawLevel);
      }
    },

    /* الوضع الداكن: الخلفية تصير سوداء والشكل والضباب يصيران أبيض
       dark theme: black canvas, and both blob and fog flip to white */
    setDark: function (on) {
      isDark = !!on;
      if (visual) { visual.setDark(isDark); }
      if (built) {
        setClass(root, 'zv-dark', isDark);
        if (visual && visual.tn) { visual.drawTone(); visual.drawFog(); }
      }
    },

    /* إعادة القياس يدويًا عند تغيّر المقاس من المضيف / manual re-measure */
    relayout: function () { layout(); },

    /* استبدال سطر المتحدّث الحالي / replace the current line of that speaker */
    setCaption: function (text, who) {
      build();
      var w = who === 'user' ? 'user' : 'ai';
      var txt = text === null || text === undefined ? '' : String(text);
      var cur = w === 'user' ? elCapUser : elCapAi;

      if (!txt) {
        if (cur && cur.parentNode) { cur.parentNode.removeChild(cur); }
        if (w === 'user') { elCapUser = null; } else { elCapAi = null; }
        return;
      }
      if (cur && cur.parentNode) {
        cur.textContent = txt;
      } else {
        cur = makeCapLine(txt, w);
        elCaps.appendChild(cur);
        if (w === 'user') { elCapUser = cur; } else { elCapAi = cur; }
      }
      trimCaps();
      scrollCaps();
    },

    /* إضافة سطر جديد / append a new line */
    pushCaption: function (text, who) {
      build();
      var w = who === 'user' ? 'user' : 'ai';
      var txt = text === null || text === undefined ? '' : String(text);
      if (!txt) { return; }
      var line = makeCapLine(txt, w);
      elCaps.appendChild(line);
      if (w === 'user') { elCapUser = line; } else { elCapAi = line; }
      trimCaps();
      scrollCaps();
    },

    /* مسح كل الأسطر / clear every caption line */
    clearCaptions: function () {
      if (!built) { return; }
      while (elCaps.firstChild) { elCaps.removeChild(elCaps.firstChild); }
      elCapUser = null;
      elCapAi = null;
    },

    /* سطر خطأ رمادي قصير تحت الحالة / short grey error line under the status */
    setError: function (msg) {
      build();
      errorMsg = msg === null || msg === undefined ? '' : String(msg);
      elError.textContent = errorMsg;
      setClass(elError, 'zv-on', !!errorMsg);
      if (errorMsg && state !== 'error') {
        state = 'error';
        lastApplied = -1;
        var keep = errorMsg;
        applyState();
        errorMsg = keep;
        elError.textContent = keep;
        setClass(elError, 'zv-on', true);
      }
    },

    /* هل الميكروفون مكتوم / is the mic muted */
    muted: function () { return isMuted; }
  };

  global.ZVOICE = ZVOICE;

}(window));
