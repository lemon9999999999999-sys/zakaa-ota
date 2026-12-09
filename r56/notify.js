/* notify.js — محرّك عرض إشعارات المالك داخل rev.
   يتلقّى قائمة إشعارات من الخادم ويعرض المناسب للسطح الحالي،
   واحداً تلو الآخر، ثم يبلّغ الخادم بالإقرار. ES5 خالص. */
(function () {
  'use strict';

  var root = null;
  var dim = null;
  var pending = [];
  var shownIds = {};
  var surface = 'home';
  var active = null;
  var timer = null;

  function ensureRoot() {
    if (root) return root;
    root = document.createElement('div');
    root.className = 'nt-root';
    dim = document.createElement('div');
    dim.className = 'nt-dim';
    root.appendChild(dim);
    document.body.appendChild(root);
    dim.addEventListener('click', function () { close('dismissed'); });
    return root;
  }

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function lines(s) {
    return esc(s).replace(/\n/g, '<br>');
  }

  function haptic(ms) {
    try {
      if (window.Native && window.Native.haptic) window.Native.haptic(ms || 10);
    } catch (e) {}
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

  function mediaHTML(item) {
    var style = item.style || {};
    var height = style.media_height ? ';max-height:' +
      (Number(style.media_height) || 180) + 'px;object-fit:cover' : '';
    if (item.video) {
      return '<video class="nt-media" src="' + esc(item.video) +
        '" style="width:100%' + height + '" playsinline webkit-playsinline ' +
        'autoplay muted loop controls></video>';
    }
    if (item.image) {
      return '<img class="nt-media" src="' + esc(item.image) +
        '" style="width:100%' + height + '" alt="">';
    }
    return '';
  }

  function cardHTML(item) {
    var style = item.style || {};
    var kind = item.kind || 'popup';
    var badge = style.badge && window.ACCOUNT
      ? window.ACCOUNT.badgeHTML(16) : '';
    var tag = style.tag ? '<span class="nt-tag">' + esc(style.tag) +
      '</span>' : '';
    var closeBtn = style.dismissable === false ? ''
      : '<button class="nt-x" type="button">&#10005;</button>';
    var cta = item.cta_text
      ? '<button class="nt-cta' + (kind === 'sheet' || kind === 'full'
        ? ' wide' : '') + '" type="button">' + esc(item.cta_text) +
        '</button>'
      : '';
    var align = style.align === 'center' ? 'text-align:center' : '';

    if (kind === 'banner') {
      return '<div class="nt-body"><div class="nt-row">' +
        (item.image ? '<img class="nt-ic" src="' + esc(item.image) +
          '" alt="">' : (badge ? '<span class="nt-ic" style="width:auto">' +
            badge + '</span>' : '')) +
        '<div class="nt-grow">' +
        (item.title ? '<div class="nt-title">' + esc(item.title) + '</div>'
          : '') +
        (item.body ? '<div class="nt-text">' + lines(item.body) + '</div>'
          : '') +
        '</div></div></div>' + closeBtn;
    }
    if (kind === 'toast') {
      return '<div class="nt-body"><div class="nt-title">' +
        esc(item.title || item.body) + '</div></div>';
    }
    return '<div class="nt-body" style="' + align + '">' + tag +
      (kind === 'sheet' ? '<div class="nt-close-line"></div>' : '') +
      mediaHTML(item) +
      (item.title ? '<div class="nt-title">' + esc(item.title) + badge +
        '</div>' : '') +
      (item.body ? '<div class="nt-text">' + lines(item.body) + '</div>' : '') +
      cta +
      '</div>' + closeBtn;
  }

  function show(item) {
    ensureRoot();
    if (active) return;
    active = item;
    var kind = item.kind || 'popup';
    var style = item.style || {};
    var card = document.createElement('div');
    card.className = 'nt-card k-' + (kind === 'fullscreen' ? 'full' : kind) +
      ' ' + themeClass(item);
    if (style.radius) card.style.borderRadius = Number(style.radius) + 'px';
    if (style.accent) card.style.borderTop = '3px solid ' + style.accent;
    card.innerHTML = cardHTML(item);
    root.appendChild(card);
    active.node = card;

    var heavy = kind === 'popup' || kind === 'sheet' || kind === 'fullscreen';
    if (heavy && style.dim !== false) dim.classList.add('on');
    root.style.pointerEvents = heavy ? 'auto' : 'none';

    if (kind === 'popup') {
      /* توسيط رأسي دقيق بعد معرفة الارتفاع الفعلي */
      setTimeout(function () {
        card.style.marginTop = (-card.offsetHeight / 2) + 'px';
        card.classList.add('on');
      }, 20);
    } else {
      setTimeout(function () { card.classList.add('on'); }, 20);
    }
    haptic(14);

    var closer = card.querySelector('.nt-x');
    if (closer) {
      closer.addEventListener('click', function () { close('dismissed'); });
    }
    var cta = card.querySelector('.nt-cta');
    if (cta) {
      cta.addEventListener('click', function () {
        if (item.cta_url) {
          try {
            if (window.Native && window.Native.openUrl) {
              window.Native.openUrl(item.cta_url);
            } else {
              window.open(item.cta_url, '_blank');
            }
          } catch (e) {}
        }
        close('cta');
      });
    }
    if (kind === 'banner' || kind === 'toast') {
      var ms = Number(style.auto_close_ms) || (kind === 'toast' ? 3200 : 6000);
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
    if (item.id && window.REV && action !== 'seen') {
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
    next();
  }

  /* يستدعيها التطبيق عند الانتقال بين الشاشات */
  function setSurface(where) {
    if (!where || where === surface) { next(); return; }
    surface = where;
    next();
    if (window.REV && window.REV.token()) {
      window.REV.notifications(where, function (items) { queue(items); });
    }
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
    current: function () { return active; }
  };
}());
