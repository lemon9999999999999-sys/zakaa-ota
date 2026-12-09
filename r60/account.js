/* account.js — شاشة الدخول وإنشاء الحساب (التصميم أ)، شريط الرصيد في
   الدرج، شارة التوثيق بجانب اسم النموذج، وقسم التوثيق في الإعدادات.
   ES5 خالص: بلا أسهم ولا let/const ولا سلاسل قالبية. */
(function () {
  'use strict';

  var STAR = '50.0,0.0 60.6,10.4 75.0,6.7 79.0,21.0 93.3,25.0 89.6,39.4 ' +
    '100.0,50.0 89.6,60.6 93.3,75.0 79.0,79.0 75.0,93.3 60.6,89.6 ' +
    '50.0,100.0 39.4,89.6 25.0,93.3 21.0,79.0 6.7,75.0 10.4,60.6 ' +
    '0.0,50.0 10.4,39.4 6.7,25.0 21.0,21.0 25.0,6.7 39.4,10.4';

  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  var layer = null;
  var mode = 'register';
  var known = [];
  var busy = false;
  var checkTimer = null;
  var lastCheck = '';
  var usernameOk = false;
  var onReady = null;

  /* ------------------------------------------------------- أدوات */

  function el(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmt(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function haptic(ms) {
    try {
      if (window.Native && window.Native.haptic) window.Native.haptic(ms || 10);
    } catch (e) {}
  }

  /* شارة التوثيق: النجمة المسنّنة المختارة */
  function badgeHTML(size) {
    var px = size || 15;
    return '<span class="verif-badge" style="width:' + px + 'px;height:' +
      px + 'px" aria-label="حساب موثّق">' +
      '<svg viewBox="0 0 100 100"><polygon class="vb-star" points="' + STAR +
      '"/><path class="vb-tick" d="M31 51.5 44 64 70 38" fill="none" ' +
      'stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg></span>';
  }

  /* -------------------------------------------------- بناء الشاشة */

  function ensureLayer() {
    if (layer) return layer;
    layer = document.createElement('div');
    layer.id = 'authLayer';
    layer.innerHTML = '<div class="auth-wrap"><div class="auth-top">' +
      '<span class="auth-logo">rev</span></div>' +
      '<div class="auth-form" id="authForm"></div>' +
      '<div class="auth-foot" id="authFoot">' +
      'بمتابعتك فأنت توافق على الاستخدام العادل لـrev</div></div>';
    document.body.appendChild(layer);
    return layer;
  }

  function dateSelects(prefix) {
    var now = new Date();
    var days = '<select class="auth-select" id="' + prefix + 'Day">' +
      '<option value="">يوم</option>';
    var i;
    for (i = 1; i <= 31; i++) {
      days += '<option value="' + i + '">' + i + '</option>';
    }
    days += '</select>';
    var months = '<select class="auth-select" id="' + prefix + 'Mon">' +
      '<option value="">شهر</option>';
    for (i = 0; i < 12; i++) {
      months += '<option value="' + (i + 1) + '">' + MONTHS[i] + '</option>';
    }
    months += '</select>';
    var years = '<select class="auth-select" id="' + prefix + 'Year">' +
      '<option value="">سنة</option>';
    for (i = now.getFullYear() - 13; i >= now.getFullYear() - 90; i--) {
      years += '<option value="' + i + '">' + i + '</option>';
    }
    years += '</select>';
    return '<div class="auth-row3"><div>' + days + '</div><div>' + months +
      '</div><div>' + years + '</div></div>';
  }

  function knownHTML() {
    if (!known.length) return '';
    var html = '<div class="auth-known"><h4>وجدنا حساباً سبق أن استُعمل ' +
      'على هذا الجهاز</h4>';
    for (var i = 0; i < known.length && i < 3; i++) {
      var a = known[i];
      var initial = (a.name || a.username || '?').charAt(0);
      html += '<div class="row" data-user="' + esc(a.username) + '">' +
        '<div class="av">' + esc(initial) + '</div><div>' +
        '<div class="nm">' + esc(a.name) +
        (a.verified ? badgeHTML(13) : '') + '</div>' +
        '<div class="us">@' + esc(a.username) + '</div></div></div>';
    }
    html += '</div>';
    return html;
  }

  function render() {
    ensureLayer();
    var form = el('authForm');
    if (mode === 'login') {
      form.innerHTML = knownHTML() +
        '<div class="auth-title">تسجيل الدخول</div>' +
        '<p class="auth-sub">ادخل إلى حسابك في rev</p>' +
        '<div class="auth-err" id="authErr"></div>' +
        '<div style="height:18px"></div>' +
        '<div class="auth-field"><div class="auth-user-wrap">' +
        '<span class="auth-at">@</span>' +
        '<input class="auth-input" id="inUser" type="text" ' +
        'autocapitalize="none" autocorrect="off" spellcheck="false" ' +
        'placeholder="اسم المستخدم"></div></div>' +
        '<div class="auth-field">' +
        '<input class="auth-input" id="inPass" type="password" ' +
        'placeholder="كلمة المرور"></div>' +
        '<div class="auth-field"><span class="auth-label">تاريخ الميلاد' +
        '</span>' + dateSelects('lg') + '</div>' +
        '<button class="auth-btn" id="btnGo">تسجيل الدخول</button>' +
        '<div class="auth-swap">ليس لديك حساب؟ <b id="swapMode">' +
        'أنشئ حساباً</b></div>';
    } else {
      form.innerHTML = knownHTML() +
        '<div class="auth-title">أنشئ حسابك</div>' +
        '<p class="auth-sub">حساب واحد يكفيك لكل محادثاتك ورصيدك في rev</p>' +
        '<div class="auth-err" id="authErr"></div>' +
        '<div style="height:18px"></div>' +
        '<div class="auth-field">' +
        '<input class="auth-input" id="inName" type="text" ' +
        'placeholder="الاسم"></div>' +
        '<div class="auth-field"><div class="auth-user-wrap">' +
        '<span class="auth-at">@</span>' +
        '<input class="auth-input" id="inUser" type="text" ' +
        'autocapitalize="none" autocorrect="off" spellcheck="false" ' +
        'placeholder="اسم المستخدم"></div>' +
        '<div class="auth-hint" id="userHint">حروف إنجليزية وأرقام ' +
        'وشرطة سفلية، من 3 إلى 20 حرفاً</div></div>' +
        '<div class="auth-field">' +
        '<input class="auth-input" id="inPass" type="password" ' +
        'placeholder="كلمة المرور"><div class="auth-hint">' +
        'ستة أحرف فأكثر</div></div>' +
        '<div class="auth-field"><span class="auth-label">تاريخ الميلاد' +
        '</span>' + dateSelects('rg') + '</div>' +
        '<button class="auth-btn" id="btnGo">إنشاء الحساب</button>' +
        '<div class="auth-swap">لديك حساب؟ <b id="swapMode">سجّل الدخول</b>' +
        '</div>';
    }
    bind();
  }

  function bind() {
    var swap = el('swapMode');
    if (swap) {
      swap.addEventListener('click', function () {
        mode = mode === 'login' ? 'register' : 'login';
        haptic(8);
        render();
      });
    }
    var go = el('btnGo');
    if (go) go.addEventListener('click', submit);

    var user = el('inUser');
    if (user && mode === 'register') {
      user.addEventListener('input', function () {
        usernameOk = false;
        if (checkTimer) clearTimeout(checkTimer);
        checkTimer = setTimeout(checkUsername, 420);
      });
    }
    var rows = layer.querySelectorAll('.auth-known .row');
    for (var i = 0; i < rows.length; i++) {
      rows[i].addEventListener('click', function () {
        mode = 'login';
        var name = this.getAttribute('data-user');
        render();
        var input = el('inUser');
        if (input) { input.value = name; }
        haptic(8);
      });
    }
    var pass = el('inPass');
    if (pass) {
      pass.addEventListener('keydown', function (e) {
        if (e.keyCode === 13) submit();
      });
    }
  }

  function checkUsername() {
    var input = el('inUser');
    var hint = el('userHint');
    if (!input || !hint) return;
    var value = (input.value || '').trim();
    if (value === lastCheck) return;
    lastCheck = value;
    if (!value) {
      input.className = 'auth-input';
      hint.className = 'auth-hint';
      hint.textContent = 'حروف إنجليزية وأرقام وشرطة سفلية، من 3 إلى 20 حرفاً';
      return;
    }
    hint.className = 'auth-hint';
    hint.textContent = 'جارٍ التحقّق…';
    window.REV.checkUsername(value, function (data) {
      if ((el('inUser') || {}).value !== undefined &&
          (el('inUser').value || '').trim() !== value) return;
      if (data.ok && data.available) {
        usernameOk = true;
        input.className = 'auth-input good';
        hint.className = 'auth-hint good';
        hint.textContent = '@' + (data.username || value) + ' متاح';
      } else {
        usernameOk = false;
        input.className = 'auth-input bad';
        hint.className = 'auth-hint bad';
        hint.textContent = data.error ||
          (data.suggestion ? 'محجوز، جرّب @' + data.suggestion : 'محجوز');
      }
    });
  }

  function showError(message) {
    var box = el('authErr');
    if (!box) return;
    box.textContent = message;
    box.className = 'auth-err on';
    haptic(22);
  }

  function birth(prefix) {
    var d = el(prefix + 'Day');
    var m = el(prefix + 'Mon');
    var y = el(prefix + 'Year');
    if (!d || !m || !y || !d.value || !m.value || !y.value) return '';
    function pad(v) { return (Number(v) < 10 ? '0' : '') + Number(v); }
    return y.value + '-' + pad(m.value) + '-' + pad(d.value);
  }

  function setBusy(on, label) {
    busy = on;
    var go = el('btnGo');
    if (!go) return;
    go.disabled = on;
    go.textContent = on ? (label || 'لحظة…')
      : (mode === 'login' ? 'تسجيل الدخول' : 'إنشاء الحساب');
  }

  function submit() {
    if (busy) return;
    var box = el('authErr');
    if (box) box.className = 'auth-err';
    var username = ((el('inUser') || {}).value || '').trim();
    var password = (el('inPass') || {}).value || '';

    if (mode === 'login') {
      if (!username) { showError('اكتب اسم المستخدم'); return; }
      if (!password) { showError('اكتب كلمة المرور'); return; }
      setBusy(true, 'جارٍ الدخول…');
      window.REV.login({
        username: username,
        password: password,
        birthdate: birth('lg')
      }, function (data) {
        setBusy(false);
        if (data.ok) { succeed(data); return; }
        showError(data.error || 'تعذّر تسجيل الدخول');
      });
      return;
    }

    var name = ((el('inName') || {}).value || '').trim();
    var born = birth('rg');
    if (name.length < 2) { showError('اكتب اسمك'); return; }
    if (!username) { showError('اختر اسم مستخدم'); return; }
    if (password.length < 6) { showError('كلمة المرور ستة أحرف فأكثر'); return; }
    if (!born) { showError('اختر تاريخ ميلادك'); return; }

    setBusy(true, 'جارٍ الإنشاء…');
    window.REV.register({
      name: name,
      username: username,
      password: password,
      birthdate: born,
      locale: (navigator.language || 'ar').slice(0, 5)
    }, function (data) {
      setBusy(false);
      if (data.ok) { welcome(data); return; }
      if (data.code === 'too_many_accounts' && data.accounts) {
        showError((data.error || '') + ' (' +
          data.accounts.join('، ') + ')');
        return;
      }
      showError(data.error || 'تعذّر إنشاء الحساب');
    });
  }

  /* شاشة ترحيب تعرض المعرّف الفريد بعد الإنشاء */
  function welcome(data) {
    haptic(16);
    var user = data.user || {};
    el('authForm').innerHTML = '<div class="auth-done">' +
      '<div class="auth-title">أهلاً ' + esc(user.name) + '</div>' +
      '<p class="auth-sub">هذا معرّفك في rev، وهو خاص بك ولا يتكرّر</p>' +
      '<div class="auth-uid">' + esc(user.uid) + '</div>' +
      '<p class="auth-sub" style="margin-top:14px">رصيدك هذا الشهر ' +
      fmt(user.credits && user.credits.limit) + ' كريديت' +
      '</p><div style="height:26px"></div>' +
      '<button class="auth-btn" id="btnStart">ابدأ المحادثة</button></div>';
    var btn = el('btnStart');
    if (btn) {
      btn.addEventListener('click', function () { succeed(data); });
    }
  }

  function succeed(data) {
    haptic(12);
    hide();
    refreshAll();
    if (onReady) { try { onReady(data); } catch (e) {} }
    if (window.NOTIFY && window.REV) {
      window.REV.notifications('home', function (items) {
        window.NOTIFY.queue(items, 'home');
      });
      window.NOTIFY.poll();
    }
  }

  function show(which) {
    ensureLayer();
    mode = which || mode;
    layer.classList.add('on');
    render();
  }

  function hide() {
    if (layer) layer.classList.remove('on');
  }

  /* ------------------------------------------- شريط الرصيد في الدرج */

  function creditHTML(credits, verified) {
    var limit = credits.limit || 1;
    var left = (credits.total_remaining !== undefined)
      ? credits.total_remaining : credits.remaining;
    var pct = Math.max(0, Math.min(100, 100 * left / limit));
    var cls = 'credit-fill';
    if (pct <= 8) cls += ' out';
    else if (pct <= 22) cls += ' low';
    var days = credits.days_left || 0;
    return '<div class="credit-head"><span class="t">الرصيد' +
      (verified ? ' الموثّق' : '') + '</span>' +
      '<span class="v">' + fmt(left) + ' / ' + fmt(limit) + '</span></div>' +
      '<div class="credit-track"><div class="' + cls + '" style="width:' +
      pct.toFixed(1) + '%"></div></div>' +
      '<div class="credit-sub"><span class="r">' +
      (left <= 0 ? 'انتهى رصيد هذه الدورة'
        : 'يتجدّد بعد ' + days + ' يوماً') + '</span>' +
      (credits.bonus ? '<span>+' + fmt(credits.bonus) + ' مكافأة</span>' : '') +
      '</div>';
  }

  function renderCredit() {
    var user = window.REV && window.REV.user();
    var side = document.getElementById('sidebar');
    if (!side) return;
    var card = document.getElementById('creditCard');
    if (!user || !user.credits) {
      if (card && card.parentNode) card.parentNode.removeChild(card);
      return;
    }
    if (!card) {
      card = document.createElement('div');
      card.id = 'creditCard';
      card.className = 'credit-card';
      var list = document.getElementById('chatList');
      if (list && list.parentNode) {
        list.parentNode.insertBefore(card, list);
      } else {
        side.appendChild(card);
      }
      card.addEventListener('click', function () {
        if (window.ACCOUNT && window.ACCOUNT.openUsage) {
          window.ACCOUNT.openUsage();
        }
      });
    }
    card.innerHTML = creditHTML(user.credits, user.verified);
  }

  /* ---------------------------------------- الشارة بجانب اسم النموذج */

  function renderBadge() {
    var label = document.getElementById('modelLabel');
    if (!label) return;
    var holder = document.getElementById('modelBadge');
    var verified = window.REV && window.REV.isVerified();
    if (!verified) {
      if (holder && holder.parentNode) holder.parentNode.removeChild(holder);
      return;
    }
    if (!holder) {
      holder = document.createElement('span');
      holder.id = 'modelBadge';
      if (label.parentNode) {
        label.parentNode.insertBefore(holder, label.nextSibling);
      }
    }
    holder.innerHTML = badgeHTML(15);
  }

  function refreshAll() {
    renderCredit();
    renderBadge();
  }

  /* ------------------------------------------------------- الإقلاع */

  function boot(cb) {
    onReady = cb || null;
    ensureLayer();
    /* بلا رمز جلسة محفوظ لن يدخل أحد مهما كان ردّ الخادم، فنُظهر شاشة
       الحساب فوراً بدل انتظار الشبكة؛ وإلّا لمعت الدردشة للحظة أمام من
       لا يملك حساباً على اتصال بطيء */
    try {
      if (!localStorage.getItem('rev_token')) show(mode);
    } catch (e) {}
    window.REV.onChange(refreshAll);
    window.REV.boot(function (result) {
      if (result.needAuth) {
        known = (result.hello && result.hello.accounts) || [];
        if (result.banned) {
          show('login');
          setTimeout(function () {
            showError(result.message || 'هذا الحساب موقوف');
          }, 60);
          return;
        }
        show(known.length ? 'login' : 'register');
        if (result.message && !window.REV.online()) {
          setTimeout(function () { showError(result.message); }, 60);
        }
        return;
      }
      hide();
      refreshAll();
      if (onReady) { try { onReady(result); } catch (e) {} }
      if (window.NOTIFY) {
        if (result.notifications) {
          window.NOTIFY.queue(result.notifications, 'home');
        }
        window.NOTIFY.poll();
      }
      if (result.dailyBonus && window.NOTIFY) {
        window.NOTIFY.toast('مكافأة اليوم: +' + fmt(result.dailyBonus) +
          ' كريديت');
      }
    });
  }

  window.ACCOUNT = {
    boot: boot,
    show: show,
    hide: hide,
    badgeHTML: badgeHTML,
    renderCredit: renderCredit,
    renderBadge: renderBadge,
    refresh: refreshAll,
    fmt: fmt,
    logout: function () {
      window.REV.logout(function () {
        known = [];
        refreshAll();
        show('login');
      });
    }
  };
}());
