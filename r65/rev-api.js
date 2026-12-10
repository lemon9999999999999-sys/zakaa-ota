/* rev-api.js — جسر تطبيق rev مع الخادم المركزي.
   حسابات، بصمة جهاز، كريديت، إشعارات، توثيق.
   مكتوب بـES5 خالص ليعمل على WebView أندرويد 10. */
(function () {
  'use strict';

  var BASE = 'https://revtts-txjhnrhh.manus.space';
  var APP_KEY = 'rev-app-2026-badr-k7m2';

  var LS_TOKEN = 'rev_token';
  var LS_USER = 'rev_user';
  var LS_QUEUE = 'rev_charge_queue';
  var LS_ANCHOR = 'rev_anchor';

  var state = {
    token: '',
    user: null,
    device: '',
    accounts: [],
    online: true,
    booted: false
  };
  var listeners = [];

  /* ------------------------------------------------------- أدوات عامة */

  function lsGet(k) {
    try { return localStorage.getItem(k) || ''; } catch (e) { return ''; }
  }
  function lsSet(k, v) {
    try { localStorage.setItem(k, v); } catch (e) {}
  }
  function lsDel(k) {
    try { localStorage.removeItem(k); } catch (e) {}
  }

  function parse(text) {
    try { return JSON.parse(text); } catch (e) { return null; }
  }

  function emit() {
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](state.user); } catch (e) {}
    }
  }

  /* نداء HTTP بـXMLHttpRequest: fetch غير مضمون في ويب‑ڤيو القديم */
  function req(method, path, body, cb, useAuth) {
    var xhr = new XMLHttpRequest();
    var done = false;
    try {
      xhr.open(method, BASE + path, true);
    } catch (e) {
      if (cb) cb({ ok: false, error: 'تعذّر الاتصال', code: 'offline' }, 0);
      return;
    }
    xhr.timeout = 30000;
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.setRequestHeader('x-rev-key', APP_KEY);
    if (useAuth !== false && state.token) {
      xhr.setRequestHeader('Authorization', 'Bearer ' + state.token);
    }
    function finish(data, status) {
      if (done) return;
      done = true;
      state.online = status !== 0;
      if (cb) cb(data, status);
    }
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      var data = parse(xhr.responseText) || {
        ok: false,
        error: xhr.status ? 'الخادم لم يستجب' : 'لا يوجد اتصال بالإنترنت',
        code: xhr.status ? 'server' : 'offline'
      };
      finish(data, xhr.status);
    };
    xhr.ontimeout = function () {
      finish({ ok: false, error: 'انتهت مهلة الاتصال', code: 'timeout' }, 0);
    };
    xhr.onerror = function () {
      finish({ ok: false, error: 'لا يوجد اتصال بالإنترنت', code: 'offline' },
             0);
    };
    try {
      xhr.send(body ? JSON.stringify(body) : null);
    } catch (e2) {
      finish({ ok: false, error: 'تعذّر إرسال الطلب', code: 'send' }, 0);
    }
  }

  /* ------------------------------------------------- بصمة الجهاز */

  function nativeCall(name, arg) {
    try {
      if (window.Native && typeof window.Native[name] === 'function') {
        return arg === undefined ? window.Native[name]()
          : window.Native[name](arg);
      }
    } catch (e) {}
    return null;
  }

  function randomId() {
    var s = '';
    var chars = 'abcdef0123456789';
    for (var i = 0; i < 32; i++) {
      s += chars.charAt(Math.floor(Math.random() * 16));
    }
    return s;
  }

  /* المرساة تبقى بعد حذف التطبيق لأن الغلاف يكتبها خارج مجلّده */
  function anchor() {
    var value = nativeCall('anchorGet');
    if (value && typeof value === 'string' && value.length > 8) {
      lsSet(LS_ANCHOR, value);
      return value;
    }
    value = lsGet(LS_ANCHOR);
    if (!value) {
      value = randomId();
      lsSet(LS_ANCHOR, value);
    }
    nativeCall('anchorSet', value);
    return value;
  }

  function deviceInfo() {
    var info = parse(nativeCall('deviceInfo') || '') || {};
    if (!info.screen) {
      info.screen = (screen.width || 0) + 'x' + (screen.height || 0);
    }
    if (!info.dpi) {
      info.dpi = Math.round((window.devicePixelRatio || 1) * 160);
    }
    if (!info.locale) {
      info.locale = (navigator.language || 'ar').slice(0, 5);
    }
    if (!info.tz) {
      try {
        info.tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      } catch (e) { info.tz = ''; }
    }
    if (!info.cores) info.cores = navigator.hardwareConcurrency || 0;
    info.anchor = anchor();
    info.boot_token = lsGet(LS_ANCHOR);
    return info;
  }

  /* --------------------------------------------------- طابور الخصم */

  function queueRead() {
    return parse(lsGet(LS_QUEUE)) || [];
  }

  function queuePush(item) {
    var q = queueRead();
    q.push(item);
    if (q.length > 80) q = q.slice(q.length - 80);
    lsSet(LS_QUEUE, JSON.stringify(q));
  }

  function queueFlush() {
    var q = queueRead();
    if (!q.length || !state.token) return;
    var item = q[0];
    req('POST', '/api/v1/credits/charge', item, function (data, status) {
      if (status === 200 || status === 402 || status === 400) {
        var rest = queueRead().slice(1);
        lsSet(LS_QUEUE, JSON.stringify(rest));
        if (data && data.ok) applyBalance(data);
        if (rest.length) setTimeout(queueFlush, 400);
      }
    });
  }

  function applyBalance(data) {
    if (!state.user || !state.user.credits) return;
    var c = state.user.credits;
    if (typeof data.remaining === 'number') {
      c.total_remaining = data.remaining;
      c.remaining = Math.max(0, data.remaining - (c.bonus || 0));
    }
    if (typeof data.cycle_used === 'number') c.used = data.cycle_used;
    if (typeof data.bonus_left === 'number') c.bonus = data.bonus_left;
    if (c.limit) {
      c.percent = Math.round(1000 * Math.max(0, c.limit - c.used)
        / c.limit) / 10;
    }
    saveUser(state.user);
    emit();
  }

  function saveUser(user) {
    state.user = user;
    lsSet(LS_USER, JSON.stringify(user || null));
  }

  /* ------------------------------------------------------ الواجهة */

  var REV = {
    base: BASE,

    /* يبدأ الجلسة: يرجع للمنادي ما إذا كانت شاشة الحساب مطلوبة */
    boot: function (cb) {
      state.token = lsGet(LS_TOKEN);
      var cached = parse(lsGet(LS_USER));
      if (cached) state.user = cached;

      if (!state.token) {
        REV.hello(function (hello) {
          state.booted = true;
          cb({ needAuth: true, hello: hello });
        });
        return;
      }
      req('GET', '/api/v1/bootstrap', null, function (data, status) {
        state.booted = true;
        if (status === 200 && data.ok) {
          saveUser(data.user);
          emit();
          queueFlush();
          cb({
            needAuth: false,
            user: data.user,
            notifications: data.notifications || [],
            dailyBonus: data.daily_bonus || 0,
            verifyRequest: data.verify_request || null
          });
          return;
        }
        if (status === 401 || status === 403) {
          /* الجلسة انتهت أو الحساب موقوف */
          lsDel(LS_TOKEN);
          state.token = '';
          REV.hello(function (hello) {
            cb({
              needAuth: true,
              hello: hello,
              banned: data && data.code === 'banned' ? data.ban : null,
              message: data && data.error
            });
          });
          return;
        }
        /* الخادم لا يستجيب: نكمل بالنسخة المخزّنة إن وُجدت */
        cb({
          needAuth: !state.user,
          offline: true,
          user: state.user,
          message: data && data.error
        });
      });
    },

    hello: function (cb) {
      req('POST', '/api/v1/device/hello', { device: deviceInfo() },
        function (data) {
          if (data && data.ok) {
            state.device = data.device_id || '';
            state.accounts = data.accounts || [];
          }
          if (cb) cb(data || {});
        }, false);
    },

    checkUsername: function (name, cb) {
      req('POST', '/api/v1/auth/check-username', { username: name },
        function (data) { cb(data || {}); }, false);
    },

    register: function (payload, cb) {
      payload.device = deviceInfo();
      req('POST', '/api/v1/auth/register', payload, function (data, status) {
        if (status === 200 && data.ok) {
          state.token = data.token;
          lsSet(LS_TOKEN, data.token);
          saveUser(data.user);
          emit();
        }
        cb(data || {}, status);
      }, false);
    },

    login: function (payload, cb) {
      payload.device = deviceInfo();
      req('POST', '/api/v1/auth/login', payload, function (data, status) {
        if (status === 200 && data.ok) {
          state.token = data.token;
          lsSet(LS_TOKEN, data.token);
          saveUser(data.user);
          emit();
        }
        cb(data || {}, status);
      }, false);
    },

    logout: function (cb) {
      req('POST', '/api/v1/auth/logout', {}, function () {
        state.token = '';
        state.user = null;
        lsDel(LS_TOKEN);
        lsDel(LS_USER);
        emit();
        if (cb) cb();
      });
    },

    refresh: function (cb) {
      if (!state.token) { if (cb) cb(null); return; }
      req('GET', '/api/v1/me', null, function (data, status) {
        if (status === 200 && data.ok) {
          saveUser(data.user);
          emit();
        }
        if (cb) cb(data && data.user);
      });
    },

    /* تقدير كلفة عملية قبل تنفيذها */
    quote: function (op, params, cb) {
      req('POST', '/api/v1/credits/quote', { op: op, params: params || {} },
        function (data) { cb(data || {}); });
    },

    /* خصم فعلي. يُخزَّن في طابور عند انقطاع الشبكة */
    charge: function (op, params, cb) {
      var payload = { op: op, params: params || {} };
      if (!state.token) { if (cb) cb({ ok: false }); return; }
      /* خصم متفائل على النسخة المحلية ليتحرّك الشريط فوراً */
      req('POST', '/api/v1/credits/charge', payload, function (data, status) {
        if (status === 200 && data.ok) {
          applyBalance(data);
        } else if (status === 0) {
          queuePush(payload);
        }
        if (cb) cb(data || {}, status);
      });
    },

    history: function (cb) {
      req('GET', '/api/v1/credits/history', null, function (data) {
        cb(data || {});
      });
    },

    logMessage: function (payload) {
      if (!state.token) return;
      req('POST', '/api/v1/messages/log', payload, function () {});
    },

    notifications: function (surface, cb) {
      var path = '/api/v1/notifications';
      if (surface) path += '?surface=' + encodeURIComponent(surface);
      req('GET', path, null, function (data) {
        cb((data && data.notifications) || []);
      });
    },

    ack: function (id, action) {
      req('POST', '/api/v1/notifications/ack',
        { id: id, action: action || 'seen' }, function () {});
    },

    verifyRequest: function (payload, cb) {
      req('POST', '/api/v1/verify/request', payload, function (data, status) {
        cb(data || {}, status);
      });
    },

    verifyStatus: function (cb) {
      req('GET', '/api/v1/verify/status', null, function (data) {
        cb(data || {});
      });
    },

    /* --------------------------------------------- قراءات سريعة */
    user: function () { return state.user; },
    token: function () { return state.token; },
    isVerified: function () {
      return !!(state.user && state.user.verified);
    },
    credits: function () {
      return (state.user && state.user.credits) || null;
    },
    accounts: function () { return state.accounts; },
    online: function () { return state.online; },
    onChange: function (fn) { listeners.push(fn); },
    deviceInfo: deviceInfo,
    flush: queueFlush
  };

  window.REV = REV;
}());
