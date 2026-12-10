/* ============================================================================
   notebook.js — الدفاتر (Notebooks)
   ============================================================================
   دفتر = مجموعة مصادر مستقلّة + محادثة مقيّدة بها + استوديو ينتج منها.

   المبدأ المأخوذ عن NotebookLM: الإجابة لا تأتي من معرفة النموذج العامة بل
   من المصادر التي أضافها المستخدم وحدها، مع استشهاد مرقّم لكل معلومة يفتح
   المقطع الأصلي. وما لا تذكره المصادر يُقال صراحةً بدل اختلاقه.

   كل شيء هنا يعمل داخل الواجهة: الاتصال بالنموذج عبر جسر app.js نفسه
   (Bridge.send بمعرّف يبدأ بـ nb:)، وجلب صفحات الويب عبر وكيل /__net،
   والصوت عبر ZTTS. لذلك تصل الميزة كاملة بتحديث هوائي بلا إعادة تثبيت.

   قيود WebView أندرويد 10: ES5 فقط.
   ========================================================================== */

(function (window, document) {
  'use strict';

  var A = null;                      /* واجهة app.js المصدَّرة (ZAPP) */
  var KEY = 'rev_nb_v1';             /* فهرس الدفاتر */
  var TKEY = 'rev_nbt_';             /* نص كل مصدر على حدة */

  var MAX_SRC_CHARS = 400000;        /* سقف نصّ المصدر الواحد */
  var CTX_CHAT = 46000;              /* ميزانية سياق المحادثة */
  var CTX_STUDIO = 60000;            /* ميزانية سياق الاستوديو */
  var CHUNK = 900;

  var db = null;                     /* { books: [...] } */
  var cur = null;                    /* الدفتر المفتوح */
  var tab = 'src';                   /* src | chat | studio */
  var elPage = null, elView = null;  /* صفحتا القائمة والدفتر */
  var elOut = null;                  /* صفحة عرض ناتج الاستوديو */
  var outKey = '';                   /* الناتج المفتوح حالياً */
  var busy = {};                     /* مهام التوليد الجارية */

  /* ------------------------------------------------------------- النصوص */

  var L = {
    ar: {
      books: 'الدفاتر', newBook: 'دفتر جديد', noBooks: 'لا دفاتر بعد',
      noBooksSub: 'الدفتر يجمع مصادرك، ثم يجيبك منها وحدها مع الإشارة إلى موضع كل معلومة.',
      srcWord: 'مصدر', srcsWord: 'مصادر', untitled: 'دفتر بلا اسم',
      tabSrc: 'المصادر', tabChat: 'المحادثة', tabStudio: 'الاستوديو',
      addSrc: 'إضافة مصدر', noSrc: 'لا مصادر في هذا الدفتر',
      noSrcSub: 'أضف ملفاً أو رابطاً أو نصّاً ليبدأ الدفتر بالعمل.',
      srcFile: 'ملف من الجهاز', srcUrl: 'رابط موقع', srcYt: 'فيديو يوتيوب',
      srcText: 'نصّ ملصوق', srcFind: 'اكتشاف مصادر من الويب',
      srcFileSub: 'PDF أو نصّ أو مستند', srcUrlSub: 'يُقرأ نصّ الصفحة',
      srcYtSub: 'يُقرأ النصّ المكتوب للفيديو', srcTextSub: 'الصق أي نصّ مباشرة',
      srcFindSub: 'يبحث ويقترح صفحات تناسب موضوعك',
      pasteTitle: 'نصّ جديد', pasteHint: 'الصق النصّ هنا',
      urlTitle: 'رابط موقع', urlHint: 'https://…',
      ytTitle: 'رابط يوتيوب', ytHint: 'https://youtube.com/watch?v=…',
      findTitle: 'اكتشاف مصادر', findHint: 'عن أي موضوع تبحث؟',
      reading: 'يقرأ المصدر…', added: 'أُضيف المصدر', failed: 'تعذّر قراءة المصدر',
      chars: 'حرف', words: 'كلمة', remove: 'إزالة', rename: 'إعادة تسمية',
      del: 'حذف', delBook: 'حذف الدفتر', delAsk: 'يُحذف الدفتر ومصادره نهائياً؟',
      preview: 'معاينة المصدر', copy: 'نسخ', copied: 'نُسخ',
      askPh: 'اسأل عن مصادرك…', askTitle: 'اسأل الدفتر',
      noSrcYet: 'أضف مصدراً أوّلاً ليجيبك الدفتر منه.',
      thinking: 'يقرأ المصادر…', saveNote: 'حفظ كملاحظة', noted: 'حُفظت الملاحظة',
      citeTitle: 'المصدر', chatEmpty: 'اسأل أي شيء عن مصادرك',
      chatEmptySub: 'كل إجابة تأتي من مصادرك وحدها، ومعها رقم يفتح النصّ الأصلي.',
      sugg: 'أسئلة مقترحة',
      stAudio: 'ملخّص صوتي', stAudioSub: 'حوار بصوتين عن مصادرك',
      stMind: 'خريطة ذهنية', stMindSub: 'شجرة أفكار قابلة للتوسيع',
      stStudy: 'دليل دراسي', stStudySub: 'شرح وأسئلة ومصطلحات',
      stBrief: 'تقرير موجز', stBriefSub: 'خلاصة تنفيذية بالأهم',
      stFaq: 'أسئلة شائعة', stFaqSub: 'سؤال وجواب من المصادر',
      stTime: 'خطّ زمني', stTimeSub: 'ترتيب الأحداث والتواريخ',
      stCards: 'بطاقات مراجعة', stCardsSub: 'وجه وظهر لكل مفهوم',
      stQuiz: 'اختبار', stQuizSub: 'أسئلة بخيارات مع التصحيح',
      stNotes: 'الملاحظات', stNotesSub: 'ما حفظته من الإجابات',
      generate: 'توليد', regen: 'إعادة التوليد', working: 'يعمل…',
      ready: 'جاهز', openWord: 'فتح', saveFile: 'حفظ ملفاً',
      podPrep: 'يحضّر الحلقة', podOf: 'من', podPlay: 'تشغيل', podPause: 'إيقاف',
      podScript: 'النصّ', hostM: 'سامر', hostF: 'لمى',
      podStyle: 'نمط الحلقة', podDeep: 'نقاش معمّق', podBrief: 'موجز سريع',
      podDebate: 'مناظرة', podCrit: 'قراءة ناقدة',
      cardFlip: 'اقلب البطاقة', cardOf: 'من', cardKnew: 'أعرفها',
      cardAgain: 'راجعها', cardDone: 'انتهت البطاقات', again: 'من البداية',
      quizCheck: 'تحقّق', quizNext: 'التالي', quizScore: 'نتيجتك',
      quizRight: 'صحيح', quizWrong: 'غير صحيح', quizWhy: 'الشرح',
      genFail: 'تعذّر التوليد، حاول مرّة أخرى',
      mindTap: 'انقر أي فرع لتسأل عنه',
      noteEmpty: 'لا ملاحظات بعد',
      bigSrc: 'المصدر كبير جداً، اقتُطع ما يزيد',
      quota: 'ذاكرة الجهاز ممتلئة، احذف مصدراً أو دفتراً'
    },
    en: {
      books: 'Notebooks', newBook: 'New notebook', noBooks: 'No notebooks yet',
      noBooksSub: 'A notebook holds your sources and answers only from them, pointing to where each fact came from.',
      srcWord: 'source', srcsWord: 'sources', untitled: 'Untitled notebook',
      tabSrc: 'Sources', tabChat: 'Chat', tabStudio: 'Studio',
      addSrc: 'Add source', noSrc: 'No sources yet',
      noSrcSub: 'Add a file, link or text to get started.',
      srcFile: 'File from device', srcUrl: 'Website link', srcYt: 'YouTube video',
      srcText: 'Pasted text', srcFind: 'Discover sources',
      srcFileSub: 'PDF, text or document', srcUrlSub: 'Reads the page text',
      srcYtSub: 'Reads the video transcript', srcTextSub: 'Paste any text',
      srcFindSub: 'Searches the web for fitting pages',
      pasteTitle: 'New text', pasteHint: 'Paste text here',
      urlTitle: 'Website link', urlHint: 'https://…',
      ytTitle: 'YouTube link', ytHint: 'https://youtube.com/watch?v=…',
      findTitle: 'Discover sources', findHint: 'What topic are you after?',
      reading: 'Reading source…', added: 'Source added', failed: 'Could not read the source',
      chars: 'chars', words: 'words', remove: 'Remove', rename: 'Rename',
      del: 'Delete', delBook: 'Delete notebook', delAsk: 'Delete this notebook and its sources?',
      preview: 'Source preview', copy: 'Copy', copied: 'Copied',
      askPh: 'Ask about your sources…', askTitle: 'Ask the notebook',
      noSrcYet: 'Add a source first.',
      thinking: 'Reading the sources…', saveNote: 'Save as note', noted: 'Saved to notes',
      citeTitle: 'Source', chatEmpty: 'Ask anything about your sources',
      chatEmptySub: 'Every answer comes from your sources, with a number that opens the original text.',
      sugg: 'Suggested questions',
      stAudio: 'Audio overview', stAudioSub: 'Two hosts discuss your sources',
      stMind: 'Mind map', stMindSub: 'An expandable tree of ideas',
      stStudy: 'Study guide', stStudySub: 'Explanations, terms and questions',
      stBrief: 'Briefing doc', stBriefSub: 'The essentials, condensed',
      stFaq: 'FAQ', stFaqSub: 'Questions answered from sources',
      stTime: 'Timeline', stTimeSub: 'Events in order',
      stCards: 'Flashcards', stCardsSub: 'Front and back per concept',
      stQuiz: 'Quiz', stQuizSub: 'Multiple choice with answers',
      stNotes: 'Notes', stNotesSub: 'Answers you saved',
      generate: 'Generate', regen: 'Regenerate', working: 'Working…',
      ready: 'Ready', openWord: 'Open', saveFile: 'Save as file',
      podPrep: 'Preparing episode', podOf: 'of', podPlay: 'Play', podPause: 'Pause',
      podScript: 'Transcript', hostM: 'Sam', hostF: 'Lama',
      podStyle: 'Episode style', podDeep: 'Deep dive', podBrief: 'The brief',
      podDebate: 'Debate', podCrit: 'Critique',
      cardFlip: 'Flip card', cardOf: 'of', cardKnew: 'I knew it',
      cardAgain: 'Review again', cardDone: 'Deck finished', again: 'Start over',
      quizCheck: 'Check', quizNext: 'Next', quizScore: 'Your score',
      quizRight: 'Correct', quizWrong: 'Not quite', quizWhy: 'Why',
      genFail: 'Generation failed, try again',
      mindTap: 'Tap a branch to ask about it',
      noteEmpty: 'No notes yet',
      bigSrc: 'Source too large, the tail was trimmed',
      quota: 'Device storage is full, remove a source or notebook'
    }
  };

  function t(k) {
    var l = (A && A.lang && A.lang() === 'en') ? 'en' : 'ar';
    return (L[l] && L[l][k]) || L.ar[k] || k;
  }

  function isAr() { return !(A && A.lang && A.lang() === 'en'); }

  /* ------------------------------------------------------------- التخزين */

  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (!o || !o.books || typeof o.books.length !== 'number') { o = { books: [] }; }
      return o;
    } catch (e) { return { books: [] }; }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); }
    catch (e) { A.toast(t('quota')); }
  }

  function srcText(id) {
    try { return localStorage.getItem(TKEY + id) || ''; } catch (e) { return ''; }
  }

  function setSrcText(id, txt) {
    try { localStorage.setItem(TKEY + id, txt); return true; }
    catch (e) { A.toast(t('quota')); return false; }
  }

  function dropSrcText(id) {
    try { localStorage.removeItem(TKEY + id); } catch (e) {}
  }

  function book(id) {
    var i;
    for (i = 0; i < db.books.length; i++) { if (db.books[i].id === id) { return db.books[i]; } }
    return null;
  }

  function nid() {
    return 'n' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  }

  function liveSrcs(bk) {
    var out = [], i;
    for (i = 0; i < bk.srcs.length; i++) { if (bk.srcs[i].on !== false) { out.push(bk.srcs[i]); } }
    return out;
  }

  /* --------------------------------------------------------- أدوات النصّ */

  /* تطبيع عربي خفيف: يوحّد الألف والياء والتاء المربوطة ويسقط التشكيل،
     فتتطابق «إسلامية» و«اسلاميه» عند الموازنة بكلمات السؤال. */
  function norm(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[\u0622\u0623\u0625]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .toLowerCase();
  }

  function words(s) {
    var raw = norm(s).split(/[^0-9a-z\u0621-\u064A]+/), out = [], i;
    for (i = 0; i < raw.length; i++) { if (raw[i].length > 2) { out.push(raw[i]); } }
    return out;
  }

  /* يقطّع نصّ المصدر إلى مقاطع متقاربة الطول عند حدود الجمل. */
  function chunksOf(txt) {
    var parts = String(txt || '').split(/(?:\r?\n){2,}/);
    var out = [], buf = '', i, p;
    for (i = 0; i < parts.length; i++) {
      p = parts[i].replace(/^\s+|\s+$/g, '');
      if (!p) { continue; }
      while (p.length > CHUNK * 1.8) {
        var cut = p.lastIndexOf('. ', CHUNK);
        if (cut < CHUNK * 0.4) { cut = p.lastIndexOf('\u060C ', CHUNK); }
        if (cut < CHUNK * 0.4) { cut = CHUNK; }
        out.push(p.slice(0, cut + 1));
        p = p.slice(cut + 1);
      }
      if ((buf + ' ' + p).length > CHUNK && buf) { out.push(buf); buf = p; }
      else { buf = buf ? (buf + '\n' + p) : p; }
    }
    if (buf) { out.push(buf); }
    return out;
  }

  /* ترجيح لفظي: تكرار كلمة السؤال داخل المقطع مرجَّحاً بندرتها عبر المقاطع.
     لا نحتاج متجهات دلالية هنا، فالدفتر صغير والمقاطع قليلة. */
  function rank(chunks, query, topK) {
    var qw = words(query), df = {}, i, j, w, seen;
    if (!qw.length) { return chunks.slice(0, topK); }
    var toks = [];
    for (i = 0; i < chunks.length; i++) {
      toks[i] = words(chunks[i].text);
      seen = {};
      for (j = 0; j < toks[i].length; j++) {
        w = toks[i][j];
        if (!seen[w]) { seen[w] = 1; df[w] = (df[w] || 0) + 1; }
      }
    }
    var scored = [];
    for (i = 0; i < chunks.length; i++) {
      var tf = {}, s = 0;
      for (j = 0; j < toks[i].length; j++) { tf[toks[i][j]] = (tf[toks[i][j]] || 0) + 1; }
      for (j = 0; j < qw.length; j++) {
        w = qw[j];
        if (!tf[w]) { continue; }
        var idf = Math.log(1 + chunks.length / (1 + (df[w] || 0)));
        s += idf * (1 + Math.log(tf[w]));
      }
      if (s > 0) { scored.push({ s: s, c: chunks[i] }); }
    }
    scored.sort(function (a, b) { return b.s - a.s; });
    var out = [];
    for (i = 0; i < scored.length && out.length < topK; i++) { out.push(scored[i].c); }
    return out;
  }

  /* يبني سياقاً مرقّماً بالمصادر. مع سؤال: انتقاء المقاطع الأقرب.
     بلا سؤال (الاستوديو): عيّنة موزّعة على كامل كل مصدر. */
  function context(bk, query, budget) {
    var srcs = liveSrcs(bk), i, j, all = [], map = [];
    for (i = 0; i < srcs.length; i++) {
      var s = srcs[i];
      map.push({ n: i + 1, id: s.id, title: s.title });
      var cs = chunksOf(srcText(s.id));
      for (j = 0; j < cs.length; j++) { all.push({ n: i + 1, title: s.title, text: cs[j], pos: j }); }
    }
    if (!all.length) { return { text: '', map: map, used: [] }; }

    var pick;
    if (query) {
      pick = rank(all, query, 60);
      /* نضمن حضور كل مصدر مفعّل ولو بمقطع واحد حتى لا يختفي من الإجابة */
      for (i = 0; i < srcs.length; i++) {
        var has = false;
        for (j = 0; j < pick.length; j++) { if (pick[j].n === i + 1) { has = true; break; } }
        if (!has) {
          for (j = 0; j < all.length; j++) { if (all[j].n === i + 1) { pick.push(all[j]); break; } }
        }
      }
    } else {
      pick = [];
      var per = Math.max(1, Math.floor(budget / Math.max(1, srcs.length) / CHUNK));
      for (i = 0; i < srcs.length; i++) {
        var mine = [];
        for (j = 0; j < all.length; j++) { if (all[j].n === i + 1) { mine.push(all[j]); } }
        if (mine.length <= per) { pick = pick.concat(mine); }
        else {
          var step = mine.length / per;
          for (j = 0; j < per; j++) { pick.push(mine[Math.floor(j * step)]); }
        }
      }
    }

    pick.sort(function (a, b) { return a.n === b.n ? a.pos - b.pos : a.n - b.n; });
    var txt = '', used = [], lastN = -1, total = 0;
    for (i = 0; i < pick.length; i++) {
      var p = pick[i];
      if (total + p.text.length > budget) { break; }
      if (p.n !== lastN) {
        txt += (txt ? '\n\n' : '') + '[' + p.n + '] ' + p.title + '\n';
        lastN = p.n;
      }
      txt += p.text + '\n';
      total += p.text.length;
      used.push(p);
    }
    return { text: txt, map: map, used: used };
  }

  /* --------------------------------------------------- نداء النموذج */

  var jobs = {}, jseq = 1;

  function gen(opts) {
    var id = 'nb:' + (jseq++);
    var m = A.model();
    jobs[id] = { text: '', done: opts.done, delta: opts.delta };
    A.Bridge.send({
      id: id,
      provider: m.provider,
      model: m.id,
      system: opts.system,
      messages: [{ role: 'user', content: opts.user }],
      maxTokens: opts.maxTokens || 2600,
      temperature: opts.temp === undefined ? 0.35 : opts.temp
    });
    return id;
  }

  function cancel(id) {
    if (!id || !jobs[id]) { return; }
    delete jobs[id];
    try { A.Bridge.stop(id); } catch (e) {}
  }

  function onStream(id, type, data) {
    var j = jobs[id];
    if (!j) { return; }
    if (type === 'delta') {
      j.text += data;
      if (j.delta) { j.delta(j.text); }
      return;
    }
    if (type === 'done' || type === 'error') {
      delete jobs[id];
      if (j.done) { j.done(type === 'error' ? String(data || 'error') : null, j.text); }
    }
  }

  /* يستخرج JSON من ردّ قد يحيطه بشرح أو بسياج شفرة. */
  function jsonOf(raw) {
    var s = String(raw || '');
    s = s.replace(/```[a-z]*\s*/gi, '').replace(/```/g, '');
    var a = s.indexOf('{'), b = s.indexOf('[');
    var i = (a < 0) ? b : (b < 0 ? a : Math.min(a, b));
    if (i < 0) { return null; }
    var open = s.charAt(i), close = open === '{' ? '}' : ']';
    var depth = 0, q = false, esc = false, k;
    for (k = i; k < s.length; k++) {
      var ch = s.charAt(k);
      if (esc) { esc = false; continue; }
      if (ch === '\\') { esc = true; continue; }
      if (ch === '"') { q = !q; continue; }
      if (q) { continue; }
      if (ch === open) { depth++; }
      else if (ch === close) { depth--; if (!depth) { break; } }
    }
    try { return JSON.parse(s.slice(i, k + 1)); } catch (e) { return null; }
  }

  /* ------------------------------------------------------ جلب المصادر */

  function proxyUrl(u) {
    return 'https://appassets.androidplatform.net/__net?u=' + encodeURIComponent(u);
  }

  function httpGet(url, cb) {
    var x = new XMLHttpRequest();
    var target = /^https?:\/\//i.test(url) ? proxyUrl(url) : url;
    try { x.open('GET', target, true); } catch (e) { cb('open', ''); return; }
    x.timeout = 45000;
    x.onload = function () { cb(x.status >= 200 && x.status < 400 ? null : 'http-' + x.status, x.responseText || ''); };
    x.onerror = function () { cb('net', ''); };
    x.ontimeout = function () { cb('timeout', ''); };
    try { x.send(null); } catch (e2) { cb('send', ''); }
  }

  /* يحوّل صفحة HTML إلى نصّ قراءة نظيف. */
  function pageText(html) {
    var s = String(html || '');
    s = s.replace(/<script[\s\S]*?<\/script>/gi, ' ')
         .replace(/<style[\s\S]*?<\/style>/gi, ' ')
         .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
         .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
         .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
         .replace(/<header[\s\S]*?<\/header>/gi, ' ');
    s = s.replace(/<\/(p|div|li|h[1-6]|tr|section|article|br)>/gi, '\n')
         .replace(/<br\s*\/?>/gi, '\n');
    s = s.replace(/<[^>]+>/g, ' ');
    s = s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
         .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
         .replace(/&[a-z]+;/gi, ' ');
    s = s.replace(/[ \t\u00A0]+/g, ' ').replace(/\n[ \t]+/g, '\n')
         .replace(/\n{3,}/g, '\n\n').replace(/^\s+|\s+$/g, '');
    return s;
  }

  function htmlTitle(html) {
    var m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(String(html || ''));
    if (!m) { return ''; }
    return pageText(m[1]).slice(0, 90);
  }

  function ytId(url) {
    var s = String(url || '');
    var m = /[?&]v=([A-Za-z0-9_-]{6,})/.exec(s) || /youtu\.be\/([A-Za-z0-9_-]{6,})/.exec(s)
         || /shorts\/([A-Za-z0-9_-]{6,})/.exec(s) || /embed\/([A-Za-z0-9_-]{6,})/.exec(s);
    return m ? m[1] : '';
  }

  /* نصّ فيديو يوتيوب: نقرأ صفحة المشاهدة، نستخرج رابط قائمة النصوص من
     بيانات اللاعب، ثم نجلب ملف النصّ ونحوّله إلى فقرات. */
  function ytText(url, cb) {
    var id = ytId(url);
    if (!id) { cb('bad-url', null); return; }
    httpGet('https://www.youtube.com/watch?v=' + id + '&hl=ar', function (e, html) {
      if (e || !html) { cb(e || 'empty', null); return; }
      var title = '';
      var mt = /"title":\s*"((?:[^"\\]|\\.)*)"/.exec(html);
      if (mt) { try { title = JSON.parse('"' + mt[1] + '"'); } catch (e1) { title = ''; } }
      var tracks = [];
      var re = /"baseUrl":\s*"((?:[^"\\]|\\.)*?timedtext[^"\\]*?)"/g, m;
      while ((m = re.exec(html))) {
        var u = m[1].replace(/\\u0026/g, '&').replace(/\\\//g, '/');
        tracks.push(u);
      }
      if (!tracks.length) { cb('no-captions', null); return; }
      var pickUrl = tracks[0], i;
      for (i = 0; i < tracks.length; i++) {
        if (tracks[i].indexOf('lang=ar') >= 0) { pickUrl = tracks[i]; break; }
        if (tracks[i].indexOf('lang=en') >= 0) { pickUrl = tracks[i]; }
      }
      httpGet(pickUrl, function (e2, xml) {
        if (e2 || !xml) { cb(e2 || 'empty-cc', null); return; }
        var out = [], rx = /<text[^>]*>([\s\S]*?)<\/text>/g, mm, line;
        while ((mm = rx.exec(xml))) {
          line = pageText(mm[1]);
          if (line) { out.push(line); }
        }
        if (!out.length) { cb('empty-cc', null); return; }
        var body = out.join(' ').replace(/\s+/g, ' ');
        var para = [], step = 700, k;
        for (k = 0; k < body.length; k += step) { para.push(body.slice(k, k + step)); }
        cb(null, { title: title || ('YouTube ' + id), text: para.join('\n\n') });
      });
    });
  }

  /* ------------------------------------------------------- بناء الصفحات */

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (html !== undefined) { e.innerHTML = html; }
    return e;
  }

  function ensurePages() {
    if (elPage) { return; }
    var host = document.getElementById('app');

    elPage = el('section', 'page nb-page');
    elPage.id = 'nbPage';
    elPage.innerHTML =
      '<header class="page-top">' +
        '<button class="icon-btn" id="nbBack">' + A.icon('chev') + '</button>' +
        '<div class="page-title" id="nbTitle"></div>' +
        '<button class="icon-btn" id="nbAdd">' + A.icon('folderAdd') + '</button>' +
      '</header>' +
      '<div class="page-body" id="nbBody"></div>';
    host.appendChild(elPage);

    elView = el('section', 'page nb-view');
    elView.id = 'nbView';
    elView.innerHTML =
      '<header class="page-top">' +
        '<button class="icon-btn" id="nbvBack">' + A.icon('chev') + '</button>' +
        '<div class="page-title" id="nbvTitle"></div>' +
        '<button class="icon-btn" id="nbvMenu">' + A.icon('list') + '</button>' +
      '</header>' +
      '<div class="nb-tabs" id="nbTabs">' +
        '<button class="nb-tab" data-tab="src"></button>' +
        '<button class="nb-tab" data-tab="chat"></button>' +
        '<button class="nb-tab" data-tab="studio"></button>' +
      '</div>' +
      '<div class="page-body nb-vbody" id="nbvBody"></div>' +
      '<div class="nb-ask" id="nbAsk">' +
        '<textarea id="nbAskIn" rows="1"></textarea>' +
        '<button class="nb-send" id="nbAskGo">' +
          '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
          'stroke-linecap="round" stroke-linejoin="round">' +
          '<line x1="12" y1="20" x2="12" y2="5"></line>' +
          '<polyline points="6 11 12 5 18 11"></polyline></svg>' +
        '</button>' +
      '</div>';
    host.appendChild(elView);

    elOut = el('section', 'page nb-out');
    elOut.id = 'nbOut';
    elOut.innerHTML =
      '<header class="page-top">' +
        '<button class="icon-btn" id="nboBack">' + A.icon('chev') + '</button>' +
        '<div class="page-title" id="nboTitle"></div>' +
        '<button class="icon-btn" id="nboMenu">' + A.icon('list') + '</button>' +
      '</header>' +
      '<div class="page-body nb-obody" id="nboBody"></div>';
    host.appendChild(elOut);

    document.getElementById('nbBack').addEventListener('click', closeBooks);
    document.getElementById('nbAdd').addEventListener('click', newBook);
    document.getElementById('nbvBack').addEventListener('click', backToList);
    document.getElementById('nbvMenu').addEventListener('click', function (ev) {
      bookMenu(ev.currentTarget);
    });
    document.getElementById('nboBack').addEventListener('click', closeOut);
    document.getElementById('nboMenu').addEventListener('click', function (ev) {
      outMenu(ev.currentTarget);
    });
    var tabs = elView.querySelectorAll('.nb-tab'), i;
    for (i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        setTab(this.getAttribute('data-tab'));
      });
    }
    document.getElementById('nbAskGo').addEventListener('click', sendAsk);
    var ta = document.getElementById('nbAskIn');
    ta.addEventListener('input', function () {
      ta.style.height = 'auto';
      ta.style.height = Math.min(ta.scrollHeight, 120) + 'px';
    });
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendAsk(); }
    });
  }

  function showPage(p, on) {
    if (on) {
      p.style.display = 'flex';
      void p.offsetWidth;
      p.classList.add('show');
    } else {
      p.classList.remove('show');
      setTimeout(function () {
        if (!p.classList.contains('show')) { p.style.display = 'none'; }
      }, 240);
    }
  }

  /* ------------------------------------------------------ قائمة الدفاتر */

  function openBooks() {
    db = load();
    ensurePages();
    document.getElementById('nbTitle').textContent = t('books');
    renderBooks();
    showPage(elPage, true);
  }

  function closeBooks() {
    showPage(elPage, false);
  }

  function renderBooks() {
    var b = document.getElementById('nbBody'), i;
    if (!db.books.length) {
      b.innerHTML =
        '<div class="nb-empty">' +
          '<span class="nb-empty-ic">' + A.icon('folder') + '</span>' +
          '<h3>' + A.esc(t('noBooks')) + '</h3>' +
          '<p>' + A.esc(t('noBooksSub')) + '</p>' +
          '<button class="nb-cta" id="nbFirst">' + A.esc(t('newBook')) + '</button>' +
        '</div>';
      document.getElementById('nbFirst').addEventListener('click', newBook);
      return;
    }
    var h = '<div class="nb-grid">';
    for (i = 0; i < db.books.length; i++) {
      var bk = db.books[i];
      var n = bk.srcs.length;
      h += '<div class="nb-card" data-id="' + bk.id + '">' +
             '<span class="nb-card-ic">' + A.icon('book') + '</span>' +
             '<span class="nb-card-t">' + A.esc(bidi(bk.title || t('untitled'))) + '</span>' +
             '<span class="nb-card-s">' + n + ' ' + A.esc(n === 1 ? t('srcWord') : t('srcsWord')) + '</span>' +
           '</div>';
    }
    h += '</div>';
    b.innerHTML = h;
    var cards = b.querySelectorAll('.nb-card');
    for (i = 0; i < cards.length; i++) {
      cards[i].addEventListener('click', function () { openBook(this.getAttribute('data-id')); });
    }
  }

  function newBook() {
    A.dialog({
      title: t('newBook'), input: '', placeholder: t('untitled'),
      onOk: function (v) {
        var bk = {
          id: nid(), title: (v || '').replace(/^\s+|\s+$/g, '') || t('untitled'),
          ts: Date.now(), srcs: [], chat: [], notes: [], out: {}
        };
        db.books.unshift(bk);
        save();
        renderBooks();
        openBook(bk.id);
      }
    });
  }

  function bookMenu(anchor) {
    A.menu(anchor, [
      {
        k: 'ren', label: t('rename'), icon: 'pencil', run: function () {
          A.dialog({
            title: t('rename'), input: cur.title, onOk: function (v) {
              cur.title = (v || '').replace(/^\s+|\s+$/g, '') || t('untitled');
              save();
              document.getElementById('nbvTitle').textContent = cur.title;
              renderBooks();
            }
          });
        }
      },
      {
        k: 'del', label: t('delBook'), icon: 'trash', danger: true, run: function () {
          A.dialog({
            title: t('delBook'), text: t('delAsk'), okText: t('del'), danger: true,
            onOk: function () {
              var i, j;
              for (i = 0; i < cur.srcs.length; i++) { dropSrcText(cur.srcs[i].id); }
              for (j = 0; j < db.books.length; j++) {
                if (db.books[j].id === cur.id) { db.books.splice(j, 1); break; }
              }
              save();
              backToList();
              renderBooks();
            }
          });
        }
      }
    ]);
  }

  /* -------------------------------------------------------- صفحة الدفتر */

  function openBook(id) {
    cur = book(id);
    if (!cur) { return; }
    if (!cur.out) { cur.out = {}; }
    if (!cur.chat) { cur.chat = []; }
    if (!cur.notes) { cur.notes = []; }
    document.getElementById('nbvTitle').textContent = cur.title;
    setTab(cur.srcs.length ? 'chat' : 'src');
    showPage(elView, true);
  }

  function backToList() {
    showPage(elView, false);
    renderBooks();
  }

  function setTab(name) {
    tab = name;
    var tabs = elView.querySelectorAll('.nb-tab'), i, k;
    var labels = { src: t('tabSrc'), chat: t('tabChat'), studio: t('tabStudio') };
    for (i = 0; i < tabs.length; i++) {
      k = tabs[i].getAttribute('data-tab');
      tabs[i].textContent = labels[k] + (k === 'src' && cur ? ' (' + cur.srcs.length + ')' : '');
      if (k === name) { tabs[i].classList.add('on'); } else { tabs[i].classList.remove('on'); }
    }
    document.getElementById('nbAsk').style.display = (name === 'chat') ? 'flex' : 'none';
    document.getElementById('nbAskIn').setAttribute('placeholder', t('askPh'));
    if (name === 'src') { renderSrcs(); }
    else if (name === 'chat') { renderChat(); }
    else { renderStudio(); }
  }

  /* ------------------------------------------------------------ المصادر */

  function srcIcon(kind) {
    if (kind === 'url') { return A.icon('globe'); }
    if (kind === 'yt') { return A.icon('play'); }
    if (kind === 'text') { return A.icon('type'); }
    if (kind === 'note') { return A.icon('pencil'); }
    return A.icon('file');
  }

  /* حجم المصدر بالكلمات: رقم صريح تحت الألف، وبالآلاف فوقها */
  function srcSize(chars) {
    var w = Math.max(1, Math.round(chars / 5.5));
    if (w < 1000) { return w + ' ' + t('words'); }
    return (Math.round(w / 100) / 10) + 'k ' + t('words');
  }

  /* عزل المقاطع اللاتينية داخل نصّ عربي كي لا ينقلب ترتيبها
     مثال: «تقرير 2026.pdf» كانت تُعرض «pdf.2026 تقرير» */
  function bidi(s) {
    if (!s) { return ''; }
    return String(s).replace(/([A-Za-z0-9][A-Za-z0-9._@:\/+#&?=-]*)/g, '\u200E$1\u200E');
  }

  function renderSrcs() {
    var b = document.getElementById('nbvBody'), i;
    var h = '<button class="nb-addsrc" id="nbAddSrc">' + A.icon('folderAdd') +
            '<span>' + A.esc(t('addSrc')) + '</span></button>';
    if (!cur.srcs.length) {
      h += '<div class="nb-empty sm">' +
             '<h3>' + A.esc(t('noSrc')) + '</h3><p>' + A.esc(t('noSrcSub')) + '</p></div>';
    } else {
      h += '<div class="nb-srcs">';
      for (i = 0; i < cur.srcs.length; i++) {
        var s = cur.srcs[i];
        var kw = srcSize(s.chars);
        h += '<div class="nb-src' + (s.on === false ? ' off' : '') + '" data-id="' + s.id + '">' +
               '<span class="nb-src-ic">' + srcIcon(s.kind) + '</span>' +
               '<span class="nb-src-tx">' +
                 '<b>' + A.esc(bidi(s.title)) + '</b>' +
                 '<i>' + A.esc(kw) + '</i>' +
               '</span>' +
               '<button class="nb-sw' + (s.on === false ? '' : ' on') + '" data-sw="' + s.id + '"></button>' +
             '</div>';
      }
      h += '</div>';
    }
    b.innerHTML = h;
    document.getElementById('nbAddSrc').addEventListener('click', addSrcSheet);
    var rows = b.querySelectorAll('.nb-src');
    for (i = 0; i < rows.length; i++) {
      rows[i].addEventListener('click', function (e) {
        if (e.target.getAttribute('data-sw')) { return; }
        srcSheet(this.getAttribute('data-id'));
      });
    }
    var sws = b.querySelectorAll('.nb-sw');
    for (i = 0; i < sws.length; i++) {
      sws[i].addEventListener('click', function (e) {
        e.stopPropagation();
        var s = srcById(this.getAttribute('data-sw'));
        if (!s) { return; }
        s.on = (s.on === false);
        save();
        renderSrcs();
        A.haptic(8);
      });
    }
  }

  function srcById(id) {
    var i;
    for (i = 0; i < cur.srcs.length; i++) { if (cur.srcs[i].id === id) { return cur.srcs[i]; } }
    return null;
  }

  function srcSheet(id) {
    var s = srcById(id);
    if (!s) { return; }
    A.sheet(t('preview'), function (body) {
      var txt = srcText(id);
      body.innerHTML =
        '<div class="nb-prev-h">' + srcIcon(s.kind) + '<b>' + A.esc(bidi(s.title)) + '</b></div>' +
        (s.url ? '<a class="nb-prev-u" href="' + A.esc(s.url) + '" target="_blank">' + A.esc(s.url) + '</a>' : '') +
        '<div class="nb-prev">' + A.esc(txt.slice(0, 6000)) + (txt.length > 6000 ? '\u2026' : '') + '</div>' +
        '<button class="nb-danger" id="nbDelSrc">' + A.esc(t('remove')) + '</button>';
      document.getElementById('nbDelSrc').addEventListener('click', function () {
        var i;
        for (i = 0; i < cur.srcs.length; i++) {
          if (cur.srcs[i].id === id) { cur.srcs.splice(i, 1); break; }
        }
        dropSrcText(id);
        save();
        A.closeSheet();
        renderSrcs();
        setTab('src');
      });
    });
  }

  function addSrcSheet() {
    A.sheet(t('addSrc'), function (body) {
      var opts = [
        ['file', t('srcFile'), t('srcFileSub'), 'file'],
        ['url', t('srcUrl'), t('srcUrlSub'), 'globe'],
        ['yt', t('srcYt'), t('srcYtSub'), 'play'],
        ['text', t('srcText'), t('srcTextSub'), 'type'],
        ['find', t('srcFind'), t('srcFindSub'), 'browse']
      ];
      var h = '<div class="nb-opts">', i;
      for (i = 0; i < opts.length; i++) {
        h += '<button class="nb-opt" data-k="' + opts[i][0] + '">' +
               '<span class="nb-opt-ic">' + A.icon(opts[i][3]) + '</span>' +
               '<span class="nb-opt-tx"><b>' + A.esc(opts[i][1]) + '</b><i>' + A.esc(opts[i][2]) + '</i></span>' +
             '</button>';
      }
      h += '</div>';
      body.innerHTML = h;
      var bs = body.querySelectorAll('.nb-opt');
      for (i = 0; i < bs.length; i++) {
        bs[i].addEventListener('click', function () {
          var k = this.getAttribute('data-k');
          A.closeSheet();
          setTimeout(function () { addSrc(k); }, 180);
        });
      }
    });
  }

  function addSrc(kind) {
    if (kind === 'text') {
      A.dialog({
        title: t('pasteTitle'), input: '', placeholder: t('pasteHint'),
        onOk: function (v) {
          var s = String(v || '').replace(/^\s+|\s+$/g, '');
          if (!s) { return; }
          var title = s.split('\n')[0].slice(0, 48) || t('srcText');
          pushSrc({ kind: 'text', title: title, text: s });
        }
      });
      return;
    }
    if (kind === 'url' || kind === 'yt') {
      A.dialog({
        title: kind === 'yt' ? t('ytTitle') : t('urlTitle'), input: '',
        placeholder: kind === 'yt' ? t('ytHint') : t('urlHint'),
        onOk: function (v) {
          var u = String(v || '').replace(/^\s+|\s+$/g, '');
          if (!u) { return; }
          if (!/^https?:\/\//i.test(u)) { u = 'https://' + u; }
          A.toast(t('reading'));
          if (kind === 'yt' || ytId(u)) {
            ytText(u, function (e, r) {
              if (e || !r) { A.toast(t('failed')); return; }
              pushSrc({ kind: 'yt', title: r.title, text: r.text, url: u });
            });
          } else {
            httpGet(u, function (e, html) {
              if (e || !html) { A.toast(t('failed')); return; }
              var txt = pageText(html);
              if (txt.length < 120) { A.toast(t('failed')); return; }
              pushSrc({ kind: 'url', title: htmlTitle(html) || u.replace(/^https?:\/\//, '').slice(0, 48), text: txt, url: u });
            });
          }
        }
      });
      return;
    }
    if (kind === 'file') { pickFile(); return; }
    if (kind === 'find') { discover(); }
  }

  function pushSrc(o) {
    var id = nid();
    var txt = String(o.text || '');
    if (txt.length > MAX_SRC_CHARS) { txt = txt.slice(0, MAX_SRC_CHARS); A.toast(t('bigSrc')); }
    if (!setSrcText(id, txt)) { return; }
    cur.srcs.push({
      id: id, kind: o.kind, title: o.title || t('srcWord'),
      chars: txt.length, on: true, url: o.url || '', ts: Date.now()
    });
    save();
    A.haptic(10);
    A.toast(t('added'));
    setTab('src');
  }

  /* ملفات الجهاز: نمرّ بمسار المرفقات نفسه، ثم نقرأ النصّ المستخرج
     من الغلاف الأصلي (PDF أو نصّ) عبر جسر attText. */
  function pickFile() {
    if (!A.nativeHas('pick') || !A.nativeHas('attText')) {
      A.toast(t('failed'));
      return;
    }
    A.onAttach(function (list) {
      var i, left = 0;
      for (i = 0; i < list.length; i++) {
        if (!list[i] || !list[i].id) { continue; }
        left++;
        (function (a) {
          A.attText(a.id, function (r) {
            left--;
            var txt = (r && r.text) || '';
            if (txt.length < 40) { A.toast(t('failed')); return; }
            pushSrc({ kind: 'file', title: a.name || 'ملف', text: txt });
          });
        }(list[i]));
      }
      if (!left) { A.toast(t('failed')); }
    });
    A.Bridge.pick('file');
  }

  /* اكتشاف المصادر: النموذج يقترح استعلامات، ونجلب صفحات نتائجها. */
  function discover() {
    A.dialog({
      title: t('findTitle'), input: '', placeholder: t('findHint'),
      onOk: function (v) {
        var q = String(v || '').replace(/^\s+|\s+$/g, '');
        if (!q) { return; }
        A.toast(t('reading'));
        httpGet('https://duckduckgo.com/html/?q=' + encodeURIComponent(q), function (e, html) {
          if (e || !html) { A.toast(t('failed')); return; }
          var links = [], re = /<a[^>]+class="[^"]*result__a[^"]*"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, m;
          while ((m = re.exec(html)) && links.length < 8) {
            var u = m[1];
            var dm = /uddg=([^&]+)/.exec(u);
            if (dm) { u = decodeURIComponent(dm[1]); }
            if (!/^https?:/i.test(u)) { continue; }
            links.push({ url: u, title: pageText(m[2]).slice(0, 70) });
          }
          if (!links.length) { A.toast(t('failed')); return; }
          pickFound(links);
        });
      }
    });
  }

  function pickFound(links) {
    A.sheet(t('findTitle'), function (body) {
      var h = '<div class="nb-found">', i;
      for (i = 0; i < links.length; i++) {
        h += '<button class="nb-fitem" data-i="' + i + '">' +
               '<span class="nb-opt-ic">' + A.icon('globe') + '</span>' +
               '<span class="nb-opt-tx"><b>' + A.esc(bidi(links[i].title)) + '</b>' +
               '<i>' + A.esc(links[i].url.replace(/^https?:\/\//, '').slice(0, 52)) + '</i></span>' +
             '</button>';
      }
      h += '</div>';
      body.innerHTML = h;
      var bs = body.querySelectorAll('.nb-fitem');
      for (i = 0; i < bs.length; i++) {
        bs[i].addEventListener('click', function () {
          var L2 = links[parseInt(this.getAttribute('data-i'), 10)];
          this.classList.add('busy');
          httpGet(L2.url, function (e, html) {
            if (e || !html) { A.toast(t('failed')); return; }
            var txt = pageText(html);
            if (txt.length < 120) { A.toast(t('failed')); return; }
            pushSrc({ kind: 'url', title: L2.title || htmlTitle(html), text: txt, url: L2.url });
            A.closeSheet();
          });
        });
      }
    });
  }

  /* ------------------------------------------------------------ المحادثة */

  var SYS_CHAT_AR =
    'أنت مساعد بحثي داخل «دفتر» في تطبيق rev. تجيب من المصادر المرفقة وحدها.\n' +
    'القواعد:\n' +
    '1) لا تستعمل أي معلومة من خارج المصادر، ولا تخمّن ولا تكمل من معرفتك العامة.\n' +
    '2) ضع رقم المصدر بين قوسين مربّعين بعد كل معلومة: [1] أو [2][3].\n' +
    '3) إن لم تجد الجواب في المصادر فقل صراحةً: «لا تذكر المصادر هذا»، ثم اقترح ما يمكن إضافته.\n' +
    '4) اكتب بالعربية بأسلوب واضح مباشر، فقرات قصيرة، بلا حشو وبلا تكرار السؤال.\n' +
    '5) عند المقارنة أو التعارض بين المصادر، بيّن الاختلاف مع رقم كل طرف.';

  var SYS_CHAT_EN =
    'You are a research assistant inside a notebook in the rev app. Answer only from the attached sources.\n' +
    '1) Never use knowledge outside the sources and never guess.\n' +
    '2) Put the source number in square brackets after each fact: [1] or [2][3].\n' +
    '3) If the answer is not in the sources, say plainly that the sources do not cover it, then suggest what to add.\n' +
    '4) Write clearly and briefly, short paragraphs, no filler.\n' +
    '5) When sources disagree, show both sides with their numbers.';

  function renderChat() {
    var b = document.getElementById('nbvBody'), i;
    if (!cur.srcs.length) {
      b.innerHTML = '<div class="nb-empty sm"><h3>' + A.esc(t('noSrcYet')) + '</h3></div>';
      return;
    }
    if (!cur.chat.length) {
      b.innerHTML =
        '<div class="nb-empty sm">' +
          '<span class="nb-empty-ic">' + A.icon('sparkles') + '</span>' +
          '<h3>' + A.esc(t('chatEmpty')) + '</h3><p>' + A.esc(t('chatEmptySub')) + '</p>' +
          '<div class="nb-sugg" id="nbSugg"></div>' +
        '</div>';
      suggest();
      return;
    }
    var h = '<div class="nb-msgs" id="nbMsgs">';
    for (i = 0; i < cur.chat.length; i++) { h += msgHtml(cur.chat[i], i); }
    h += '</div>';
    b.innerHTML = h;
    bindCites();
    b.scrollTop = b.scrollHeight;
  }

  function msgHtml(m, i) {
    if (m.role === 'user') {
      return '<div class="nb-m nb-mu"><div class="nb-bub">' + A.esc(m.text) + '</div></div>';
    }
    var body = citeHtml(A.md(m.text || ''), m.map || []);
    return '<div class="nb-m nb-ma" data-i="' + i + '">' +
             '<div class="nb-body">' + body + '</div>' +
             (m.text ? '<div class="nb-mact">' +
               '<button class="nb-mbtn" data-note="' + i + '">' + A.icon('pencil') + '<span>' + A.esc(t('saveNote')) + '</span></button>' +
               '<button class="nb-mbtn" data-copy="' + i + '">' + A.icon('copy') + '</button>' +
             '</div>' : '') +
           '</div>';
  }

  /* يحوّل [3] داخل الردّ إلى رقاقة تفتح نصّ المصدر الأصلي. */
  function citeHtml(html, map) {
    return String(html).replace(/\[(\d{1,2})\]/g, function (all, n) {
      var k = parseInt(n, 10);
      if (!map.length || k < 1 || k > 20) { return all; }
      return '<button class="nb-cite" data-cite="' + k + '">' + k + '</button>';
    });
  }

  function bindCites() {
    var b = document.getElementById('nbvBody');
    var cs = b.querySelectorAll('.nb-cite'), i;
    for (i = 0; i < cs.length; i++) {
      cs[i].addEventListener('click', function () {
        var n = parseInt(this.getAttribute('data-cite'), 10);
        var host = this;
        while (host && !host.getAttribute('data-i')) { host = host.parentNode; }
        var m = host ? cur.chat[parseInt(host.getAttribute('data-i'), 10)] : null;
        openCite(m, n);
      });
    }
    var ns = b.querySelectorAll('[data-note]');
    for (i = 0; i < ns.length; i++) {
      ns[i].addEventListener('click', function () {
        var m = cur.chat[parseInt(this.getAttribute('data-note'), 10)];
        cur.notes.unshift({ id: nid(), text: m.text, ts: Date.now() });
        save();
        A.toast(t('noted'));
      });
    }
    var cps = b.querySelectorAll('[data-copy]');
    for (i = 0; i < cps.length; i++) {
      cps[i].addEventListener('click', function () {
        var m = cur.chat[parseInt(this.getAttribute('data-copy'), 10)];
        A.Bridge.copy(m.text || '');
        A.toast(t('copied'));
      });
    }
  }

  function openCite(m, n) {
    if (!m || !m.map) { return; }
    var i, src = null;
    for (i = 0; i < m.map.length; i++) { if (m.map[i].n === n) { src = m.map[i]; break; } }
    if (!src) { return; }
    A.sheet(t('citeTitle') + ' ' + n, function (body) {
      var h = '<div class="nb-prev-h">' + A.icon('file') + '<b>' + A.esc(bidi(src.title)) + '</b></div>';
      var hits = [], k;
      for (k = 0; k < (m.used || []).length; k++) {
        if (m.used[k].n === n) { hits.push(m.used[k].text); }
      }
      if (!hits.length) { hits = [srcText(src.id).slice(0, 2500)]; }
      for (k = 0; k < hits.length && k < 6; k++) {
        h += '<div class="nb-quote">' + A.esc(hits[k]) + '</div>';
      }
      body.innerHTML = h;
    });
  }

  function suggest() {
    var box = document.getElementById('nbSugg');
    if (!box) { return; }
    var ctx = context(cur, '', 9000);
    if (!ctx.text) { return; }
    box.innerHTML = '<span class="nb-dots"><i></i><i></i><i></i></span>';
    gen({
      system: isAr()
        ? 'اقترح ثلاثة أسئلة قصيرة جداً (أقل من ٧ كلمات) يطرحها قارئ على هذه المصادر. أعدها JSON: ["…","…","…"] بلا أي نصّ آخر.'
        : 'Suggest three very short questions (under 7 words) a reader would ask these sources. Reply as JSON: ["…","…","…"] only.',
      user: ctx.text.slice(0, 9000),
      maxTokens: 200, temp: 0.6,
      done: function (err, out) {
        var arr = jsonOf(out);
        if (!arr || !arr.length) { box.innerHTML = ''; return; }
        var h = '', i;
        for (i = 0; i < arr.length && i < 3; i++) {
          h += '<button class="nb-chip" data-q="' + A.esc(String(arr[i])) + '">' + A.esc(String(arr[i])) + '</button>';
        }
        box.innerHTML = h;
        var bs = box.querySelectorAll('.nb-chip');
        for (i = 0; i < bs.length; i++) {
          bs[i].addEventListener('click', function () { ask(this.getAttribute('data-q')); });
        }
      }
    });
  }

  function sendAsk() {
    var ta = document.getElementById('nbAskIn');
    var q = String(ta.value || '').replace(/^\s+|\s+$/g, '');
    if (!q) { return; }
    ta.value = '';
    ta.style.height = 'auto';
    ask(q);
  }

  function ask(q) {
    if (!cur.srcs.length) { A.toast(t('noSrcYet')); return; }
    var ctx = context(cur, q, CTX_CHAT);
    cur.chat.push({ role: 'user', text: q, ts: Date.now() });
    var am = { role: 'ai', text: '', map: ctx.map, used: ctx.used, ts: Date.now() };
    cur.chat.push(am);
    save();
    renderChat();
    var body = document.getElementById('nbvBody');
    var node = body.querySelectorAll('.nb-ma');
    node = node[node.length - 1];
    if (node) { node.querySelector('.nb-body').innerHTML = '<span class="nb-dots"><i></i><i></i><i></i></span>'; }

    var hist = '', i, h0 = cur.chat.slice(-7, -2);
    for (i = 0; i < h0.length; i++) {
      hist += (h0[i].role === 'user' ? 'س: ' : 'ج: ') + String(h0[i].text).slice(0, 400) + '\n';
    }
    gen({
      system: isAr() ? SYS_CHAT_AR : SYS_CHAT_EN,
      user: (isAr() ? 'المصادر:\n' : 'Sources:\n') + ctx.text +
            (hist ? (isAr() ? '\n\nسياق سابق:\n' : '\n\nEarlier:\n') + hist : '') +
            (isAr() ? '\n\nالسؤال: ' : '\n\nQuestion: ') + q,
      maxTokens: 1800, temp: 0.25,
      delta: function (txt) {
        am.text = txt;
        if (node) { node.querySelector('.nb-body').innerHTML = citeHtml(A.md(txt), ctx.map); }
        body.scrollTop = body.scrollHeight;
      },
      done: function (err, txt) {
        am.text = txt || (err ? t('genFail') : '');
        save();
        renderChat();
      }
    });
  }

  /* ========================================================================
     الاستوديو
     ======================================================================
     كل بطاقة تُنتج شيئاً واحداً من المصادر: مستنداً نصّياً، أو بنية يعرضها
     مكوّن خاصّ (خريطة، بطاقات، اختبار)، أو حلقة صوتية بصوتين. الناتج يُحفظ
     داخل الدفتر فيُفتح لاحقاً بلا إعادة توليد، ويُمسح تلقائياً عند تغيّر
     المصادر لأنّه لم يعد يمثّلها.
     ==================================================================== */

  /* مفاتيح نصّية إضافية يستعملها الاستوديو وحده */
  (function () {
    var add = {
      ar: {
        share: 'مشاركة', outDel: 'حذف الناتج', askAbout: 'اسأل عن هذا',
        podBuild: 'يحضّر الأصوات', podFail: 'تعذّر تحضير الصوت',
        podNow: 'يتحدّث الآن', podReplay: 'إعادة', podSpeed: 'السرعة',
        quizDone: 'انتهى الاختبار', quizRetry: 'أعد الاختبار',
        cardsLeft: 'بقي', mindAll: 'توسيع الكل', mindNone: 'طيّ الكل',
        outEmpty: 'لم يُنتج شيء، أعد المحاولة',
        srcChanged: 'تغيّرت المصادر، أعد التوليد ليطابقها',
        pickStyle: 'اختر نمط الحلقة', gens: 'يولّد من مصادرك…',
        notesDel: 'حذف الملاحظة', studioNeedSrc: 'أضف مصدراً ليعمل الاستوديو'
      },
      en: {
        share: 'Share', outDel: 'Delete output', askAbout: 'Ask about this',
        podBuild: 'Preparing audio', podFail: 'Could not prepare the audio',
        podNow: 'Now speaking', podReplay: 'Replay', podSpeed: 'Speed',
        quizDone: 'Quiz finished', quizRetry: 'Try again',
        cardsLeft: 'left', mindAll: 'Expand all', mindNone: 'Collapse all',
        outEmpty: 'Nothing was produced, try again',
        srcChanged: 'Sources changed, regenerate to match them',
        pickStyle: 'Pick an episode style', gens: 'Generating from your sources…',
        notesDel: 'Delete note', studioNeedSrc: 'Add a source to use the studio'
      }
    };
    var k;
    for (k in add.ar) { if (add.ar.hasOwnProperty(k)) { L.ar[k] = add.ar[k]; } }
    for (k in add.en) { if (add.en.hasOwnProperty(k)) { L.en[k] = add.en[k]; } }
  }());

  var STUDIO = [
    { k: 'audio', ic: 'speaker', t: 'stAudio', s: 'stAudioSub' },
    { k: 'mind',  ic: 'brain',   t: 'stMind',  s: 'stMindSub'  },
    { k: 'study', ic: 'book',    t: 'stStudy', s: 'stStudySub' },
    { k: 'brief', ic: 'list',    t: 'stBrief', s: 'stBriefSub' },
    { k: 'faq',   ic: 'info',    t: 'stFaq',   s: 'stFaqSub'   },
    { k: 'time',  ic: 'clock',   t: 'stTime',  s: 'stTimeSub'  },
    { k: 'cards', ic: 'card',    t: 'stCards', s: 'stCardsSub' },
    { k: 'quiz',  ic: 'check',   t: 'stQuiz',  s: 'stQuizSub'  },
    { k: 'notes', ic: 'pencil',  t: 'stNotes', s: 'stNotesSub' }
  ];

  /* صيغة العدد العربية: مفرد ومثنّى وجمع */
  function noteCount(n) {
    if (!isAr()) { return n + (n === 1 ? ' note' : ' notes'); }
    if (n === 1) { return 'ملاحظة واحدة'; }
    if (n === 2) { return 'ملاحظتان'; }
    if (n <= 10) { return n + ' ملاحظات'; }
    return n + ' ملاحظة';
  }

  function stItem(k) {
    var i;
    for (i = 0; i < STUDIO.length; i++) { if (STUDIO[i].k === k) { return STUDIO[i]; } }
    return null;
  }

  function renderStudio() {
    var b = document.getElementById('nbvBody'), i;
    if (!cur.srcs.length) {
      b.innerHTML = '<div class="nb-empty sm"><h3>' + A.esc(t('studioNeedSrc')) + '</h3>' +
                    '<p>' + A.esc(t('noSrcSub')) + '</p></div>';
      return;
    }
    var h = '<div class="nb-st">';
    for (i = 0; i < STUDIO.length; i++) {
      var it = STUDIO[i];
      var isBusy = !!busy[it.k];
      var ready = it.k === 'notes' ? (cur.notes.length > 0) : !!cur.out[it.k];
      var sub = isBusy ? t('working')
              : (it.k === 'notes'
                  ? (cur.notes.length ? noteCount(cur.notes.length) : t('stNotesSub'))
                  : (ready ? t('ready') : t(it.s)));
      h += '<button class="nb-stc' + (ready ? ' ready' : '') + (isBusy ? ' busy' : '') + '" data-k="' + it.k + '">' +
             '<span class="nb-stc-ic">' + A.icon(it.ic) + '</span>' +
             '<span class="nb-stc-tx">' +
               '<b>' + A.esc(t(it.t)) + '</b>' +
               '<i>' + A.esc(sub) + '</i>' +
             '</span>' +
             (isBusy ? '<span class="nb-dots sm"><i></i><i></i><i></i></span>'
                     : (ready ? '<span class="nb-stc-dot"></span>' : '')) +
           '</button>';
    }
    h += '</div>';
    b.innerHTML = h;
    var cs = b.querySelectorAll('.nb-stc');
    for (i = 0; i < cs.length; i++) {
      cs[i].addEventListener('click', function () { studioTap(this.getAttribute('data-k')); });
    }
  }

  function studioTap(k) {
    if (busy[k]) { return; }
    if (k === 'notes') { openOut('notes'); return; }
    if (cur.out[k]) { openOut(k); return; }
    if (k === 'audio') { podStyleSheet(); return; }
    studioRun(k);
  }

  /* -------------------------------------------------- مطالبات المولّدات */

  var DOC_AR = {
    study:
      'أنت تصنع «دليلاً دراسياً» من مصادر القارئ وحدها، بالماركداون وبالعربية.\n' +
      'البنية المطلوبة حرفياً:\n' +
      '## نظرة عامة\nفقرة واحدة تشرح ما تغطّيه المصادر مجتمعة.\n' +
      '## المفاهيم الأساسية\nمن ستة إلى عشرة مفاهيم، كل مفهوم عنوان «### اسم المفهوم» وتحته شرح من سطرين إلى أربعة.\n' +
      '## مصطلحات\nقائمة «- **المصطلح** — تعريفه في جملة».\n' +
      '## أسئلة للمراجعة\nعشرة أسئلة مرقّمة، ثم «### الإجابات» وتحتها إجابات مختصرة مرقّمة بنفس الترتيب.',
    brief:
      'أنت تكتب «تقريراً موجزاً» تنفيذياً من المصادر وحدها، بالماركداون وبالعربية.\n' +
      'البنية المطلوبة حرفياً:\n' +
      '## الخلاصة\nثلاث جمل تكفي من لا وقت لديه.\n' +
      '## أهم النقاط\nمن خمس إلى ثماني نقاط، كل نقطة جملة محكمة.\n' +
      '## التفاصيل التي تهمّ\nفقرتان إلى ثلاث فقرات.\n' +
      '## ما لم تجب عنه المصادر\nنقطتان إلى أربع.',
    faq:
      'استخرج من المصادر وحدها الأسئلة التي يطرحها قارئ فعلاً، بالماركداون وبالعربية.\n' +
      'من ثمانية إلى اثني عشر سؤالاً مرتّبة من العام إلى الدقيق.\n' +
      'ابدأ بعنوان «## أسئلة شائعة»، ثم لكل سؤال عنوان «### نصّ السؤال» وتحته الجواب في فقرة قصيرة.\n' +
      'لا تضع سؤالاً لا تجيب عنه المصادر.',
    time:
      'رتّب ما ورد في المصادر وحدها ترتيباً زمنياً، بالماركداون وبالعربية.\n' +
      'ابدأ بعنوان «## الخطّ الزمني» ولا تكتب شيئاً قبله.\n' +
      'كل محطة سطر واحد بالشكل: «- **التاريخ أو المرحلة** — ما حدث».\n' +
      'إن خلت المصادر من تواريخ صريحة فرتّب المراحل أو الخطوات بالترتيب المنطقي وسمِّ كل مرحلة بوضوح.'
  };

  var DOC_EN = {
    study:
      'You are building a study guide from the reader\u2019s sources only, in Markdown, in English.\n' +
      'Use exactly this structure:\n' +
      '## Overview\nOne paragraph on what the sources cover together.\n' +
      '## Key concepts\nSix to ten concepts, each as "### Concept" with two to four lines under it.\n' +
      '## Glossary\nA list of "- **Term** \u2014 one-sentence definition".\n' +
      '## Review questions\nTen numbered questions, then "### Answers" with short numbered answers.',
    brief:
      'You are writing an executive briefing from the sources only, in Markdown, in English.\n' +
      'Use exactly this structure:\n' +
      '## Bottom line\nThree sentences for someone with no time.\n' +
      '## Key points\nFive to eight tight one-sentence points.\n' +
      '## Details that matter\nTwo or three paragraphs.\n' +
      '## What the sources do not answer\nTwo to four points.',
    faq:
      'Pull the questions a real reader would ask, answered from the sources only, in Markdown, in English.\n' +
      'Eight to twelve questions, ordered general to specific.\n' +
      'Start with "## FAQ", then each question as "### The question" with a short answer under it.\n' +
      'Never include a question the sources cannot answer.',
    time:
      'Order what the sources say chronologically, in Markdown, in English.\n' +
      'Start with "## Timeline" and write nothing before it.\n' +
      'Each entry is one line: "- **Date or stage** \u2014 what happened".\n' +
      'If there are no explicit dates, order the stages logically and name each one.'
  };

  var RULES_AR =
    '\n\nقواعد ملزمة:\n' +
    '1) لا تستعمل أي معلومة من خارج المصادر المرفقة ولا تخمّن ولا تكمل من معرفتك.\n' +
    '2) ضع رقم المصدر بين قوسين مربّعين بعد كل معلومة: [1] أو [2][3].\n' +
    '3) لا مقدّمة عن عملك ولا خاتمة تعليقية، ابدأ بالمحتوى مباشرة.\n' +
    '4) عربية واضحة مباشرة، بلا حشو وبلا تكرار.';

  var RULES_EN =
    '\n\nHard rules:\n' +
    '1) Use nothing outside the attached sources and never guess.\n' +
    '2) Put the source number in brackets after each fact: [1] or [2][3].\n' +
    '3) No preamble about your work and no closing commentary, start with the content.\n' +
    '4) Clear direct English, no filler, no repetition.';

  var JSONP_AR = {
    mind:
      'حلّل المصادر إلى خريطة ذهنية عربية. أعد JSON فقط بلا أي نصّ آخر وبلا سياج شفرة:\n' +
      '{"title":"الموضوع العام","children":[{"title":"محور","note":"جملة تشرحه","children":[{"title":"فرع","note":"جملة"}]}]}\n' +
      'من أربعة إلى سبعة محاور، ولكل محور من ثلاثة إلى ستة فروع، والعمق ثلاث طبقات كحدّ أقصى.\n' +
      'العناوين قصيرة (كلمتان إلى أربع كلمات)، وnote جملة واحدة مفيدة من المصادر.',
    cards:
      'اصنع بطاقات مراجعة من المصادر. أعد JSON فقط بلا أي نصّ آخر وبلا سياج شفرة:\n' +
      '{"cards":[{"q":"وجه البطاقة: سؤال أو مصطلح","a":"ظهرها: الجواب في جملة أو جملتين"}]}\n' +
      'من اثنتي عشرة إلى ثماني عشرة بطاقة تغطّي أهمّ ما في المصادر، بلا تكرار، ومن السهل إلى الأصعب.',
    quiz:
      'اصنع اختباراً من المصادر. أعد JSON فقط بلا أي نصّ آخر وبلا سياج شفرة:\n' +
      '{"questions":[{"q":"نصّ السؤال","options":["خيار","خيار","خيار","خيار"],"answer":0,"why":"لماذا هذا هو الصحيح حسب المصادر"}]}\n' +
      'عشرة أسئلة، أربعة خيارات لكل سؤال، answer رقم الخيار الصحيح ابتداءً من صفر.\n' +
      'الخيارات الخاطئة معقولة وقريبة لا سخيفة، وsequence الأجوبة الصحيحة موزّع لا ثابت.'
  };

  var JSONP_EN = {
    mind:
      'Turn the sources into a mind map. Reply with JSON only, no other text, no code fence:\n' +
      '{"title":"Overall topic","children":[{"title":"Branch","note":"one sentence","children":[{"title":"Leaf","note":"one sentence"}]}]}\n' +
      'Four to seven branches, three to six leaves each, three levels deep at most.\n' +
      'Titles are short (two to four words); note is one useful sentence from the sources.',
    cards:
      'Build flashcards from the sources. Reply with JSON only, no other text, no code fence:\n' +
      '{"cards":[{"q":"front: a question or term","a":"back: the answer in one or two sentences"}]}\n' +
      'Twelve to eighteen cards covering the essentials, no duplicates, easy to harder.',
    quiz:
      'Build a quiz from the sources. Reply with JSON only, no other text, no code fence:\n' +
      '{"questions":[{"q":"question","options":["a","b","c","d"],"answer":0,"why":"why this is right per the sources"}]}\n' +
      'Ten questions, four options each, answer is the zero-based index of the right option.\n' +
      'Wrong options are plausible, not silly, and the correct index varies across questions.'
  };

  function sysFor(k) {
    var ar = isAr();
    if (k === 'mind' || k === 'cards' || k === 'quiz') {
      return (ar ? JSONP_AR : JSONP_EN)[k] +
             (ar ? '\nاعتمد على المصادر وحدها ولا تخترع شيئاً.'
                 : '\nUse the sources only and invent nothing.');
    }
    return (ar ? DOC_AR : DOC_EN)[k] + (ar ? RULES_AR : RULES_EN);
  }

  /* -------------------------------------------------------- تشغيل التوليد */

  function studioRun(k, extra) {
    if (busy[k]) { return; }
    var ctx = context(cur, '', CTX_STUDIO);
    if (!ctx.text) { A.toast(t('noSrcYet')); return; }
    busy[k] = true;
    if (tab === 'studio') { renderStudio(); }
    var isJson = (k === 'mind' || k === 'cards' || k === 'quiz' || k === 'audio');
    var sys = (k === 'audio') ? podSystem(extra) : sysFor(k);
    gen({
      system: sys,
      user: (isAr() ? 'المصادر:\n' : 'Sources:\n') + ctx.text,
      maxTokens: k === 'audio' ? 3400 : (k === 'study' ? 3200 : 2600),
      temp: (k === 'audio') ? 0.7 : 0.3,
      done: function (err, raw) {
        busy[k] = false;
        var ok = false;
        if (!err && raw) {
          if (isJson) {
            var o = jsonOf(raw);
            if (o) { cur.out[k] = { kind: k, data: o, ts: Date.now(), map: ctx.map, sig: srcSig(), style: extra || '' }; ok = true; }
          } else if (String(raw).replace(/\s/g, '').length > 60) {
            cur.out[k] = { kind: k, md: String(raw), ts: Date.now(), map: ctx.map, sig: srcSig() };
            ok = true;
          }
        }
        save();
        if (tab === 'studio') { renderStudio(); }
        if (!ok) { A.toast(err ? t('genFail') : t('outEmpty')); return; }
        A.haptic(12);
        openOut(k);
      }
    });
  }

  /* بصمة المصادر المفعّلة: يتغيّر الناتج عن مصادره فنُعلم المستخدم */
  function srcSig() {
    var s = liveSrcs(cur), i, out = '';
    for (i = 0; i < s.length; i++) { out += s[i].id + ':' + s[i].chars + ';'; }
    return out;
  }

  /* -------------------------------------------------------- صفحة الناتج */

  function openOut(k) {
    outKey = k;
    var it = stItem(k);
    document.getElementById('nboTitle').textContent = t(it ? it.t : 'stNotes');
    renderOut();
    showPage(elOut, true);
  }

  function closeOut() {
    podStop();
    showPage(elOut, false);
    outKey = '';
    if (tab === 'studio') { renderStudio(); }
  }

  function outMenu(anchor) {
    var k = outKey, items = [];
    if (k !== 'notes') {
      items.push({
        k: 'regen', label: t('regen'), icon: 'refresh', run: function () {
          var style = (cur.out[k] && cur.out[k].style) || '';
          delete cur.out[k];
          save();
          closeOut();
          setTimeout(function () { studioRun(k, style); }, 260);
        }
      });
    }
    items.push({
      k: 'copy', label: t('copy'), icon: 'copy', run: function () {
        A.Bridge.copy(outPlain());
        A.toast(t('copied'));
      }
    });
    items.push({
      k: 'share', label: t('share'), icon: 'share', run: function () {
        try { A.Bridge.share(outPlain()); } catch (e) { A.Bridge.copy(outPlain()); A.toast(t('copied')); }
      }
    });
    if (k !== 'notes') {
      items.push({
        k: 'del', label: t('outDel'), icon: 'trash', danger: true, run: function () {
          delete cur.out[k];
          save();
          closeOut();
        }
      });
    }
    A.menu(anchor, items);
  }

  /* نصّ خام للناتج الحالي، للنسخ والمشاركة */
  function outPlain() {
    var o = cur.out[outKey], i, s = '';
    if (outKey === 'notes') {
      for (i = 0; i < cur.notes.length; i++) { s += cur.notes[i].text + '\n\n---\n\n'; }
      return s;
    }
    if (!o) { return ''; }
    if (o.md) { return o.md; }
    var d = o.data;
    if (outKey === 'cards' && d && d.cards) {
      for (i = 0; i < d.cards.length; i++) { s += (i + 1) + ') ' + d.cards[i].q + '\n   ' + d.cards[i].a + '\n'; }
      return s;
    }
    if (outKey === 'quiz' && d && d.questions) {
      for (i = 0; i < d.questions.length; i++) {
        var q = d.questions[i], j;
        s += (i + 1) + ') ' + q.q + '\n';
        for (j = 0; j < (q.options || []).length; j++) {
          s += '   ' + (j === q.answer ? '\u2713 ' : '- ') + q.options[j] + '\n';
        }
        if (q.why) { s += '   > ' + q.why + '\n'; }
      }
      return s;
    }
    if (outKey === 'audio' && d && d.turns) {
      s = (d.title || '') + '\n\n';
      for (i = 0; i < d.turns.length; i++) {
        s += (d.turns[i].s === 'f' ? t('hostF') : t('hostM')) + ': ' + d.turns[i].t + '\n\n';
      }
      return s;
    }
    if (outKey === 'mind' && d) { return mindPlain(d, 0); }
    return JSON.stringify(d || {}, null, 2);
  }

  function mindPlain(n, depth) {
    var pad = '', i, s;
    for (i = 0; i < depth; i++) { pad += '  '; }
    s = pad + '- ' + (n.title || '') + (n.note ? ' — ' + n.note : '') + '\n';
    for (i = 0; i < ((n.children && n.children.length) || 0); i++) {
      s += mindPlain(n.children[i], depth + 1);
    }
    return s;
  }

  function renderOut() {
    var b = document.getElementById('nboBody');
    var o = cur.out[outKey];
    if (outKey === 'notes') { renderNotes(b); return; }
    if (!o) { b.innerHTML = '<div class="nb-empty sm"><h3>' + A.esc(t('outEmpty')) + '</h3></div>'; return; }
    var warn = (o.sig && o.sig !== srcSig())
      ? '<div class="nb-warn">' + A.icon('warn') + '<span>' + A.esc(t('srcChanged')) + '</span></div>' : '';
    if (o.md) {
      b.innerHTML = warn + '<div class="nb-doc">' + citeHtml(A.md(o.md), o.map || []) + '</div>';
      bindOutCites(o);
      return;
    }
    if (outKey === 'mind') { renderMind(b, warn, o); return; }
    if (outKey === 'cards') { renderCards(b, warn, o); return; }
    if (outKey === 'quiz') { renderQuiz(b, warn, o); return; }
    if (outKey === 'audio') { renderPod(b, warn, o); return; }
    b.innerHTML = warn + '<div class="nb-doc">' + A.esc(JSON.stringify(o.data)) + '</div>';
  }

  /* استشهادات داخل مستندات الاستوديو تفتح نصّ المصدر نفسه */
  function bindOutCites(o) {
    var b = document.getElementById('nboBody');
    var cs = b.querySelectorAll('.nb-cite'), i;
    for (i = 0; i < cs.length; i++) {
      cs[i].addEventListener('click', function () {
        var n = parseInt(this.getAttribute('data-cite'), 10);
        openCite({ map: o.map || [], used: [] }, n);
      });
    }
  }

  /* ---------------------------------------------------- الخريطة الذهنية */

  function renderMind(b, warn, o) {
    var d = o.data || {};
    var h = warn +
      '<div class="nb-mind-top">' +
        '<b>' + A.esc(d.title || cur.title) + '</b>' +
        (d.note ? '<span class="nb-mt-n">' + A.esc(d.note) + '</span>' : '') +
        '<span>' + A.esc(t('mindTap')) + '</span>' +
      '</div><div class="nb-mind" id="nbMind">';
    /* الجذر معروض في الترويسة، فنبدأ من فروعه مباشرة بلا تكرار */
    var rk = (d.children && d.children.length) ? d.children : null, k;
    if (rk) {
      for (k = 0; k < rk.length; k++) { h += mindNode(rk[k], 0, '0.' + k); }
    } else {
      h += mindNode(d, 0, '0');
    }
    h += '</div>';
    b.innerHTML = h;
    var rows = b.querySelectorAll('.nb-mn-h'), i;
    for (i = 0; i < rows.length; i++) {
      rows[i].addEventListener('click', function (e) {
        var row = this.parentNode;
        if (e.target.getAttribute && e.target.getAttribute('data-ask') !== null) { return; }
        if (row.getAttribute('data-leaf') === '1') { mindAsk(this.getAttribute('data-title')); return; }
        row.classList.toggle('open');
        A.haptic(6);
      });
    }
    var asks = b.querySelectorAll('[data-ask]');
    for (i = 0; i < asks.length; i++) {
      asks[i].addEventListener('click', function (e) {
        e.stopPropagation();
        mindAsk(this.getAttribute('data-ask'));
      });
    }
  }

  function mindNode(n, depth, path) {
    var kids = (n.children && n.children.length) ? n.children : null;
    var h = '<div class="nb-mn d' + Math.min(depth, 3) + (depth < 2 ? ' open' : '') + '"' +
            ' data-leaf="' + (kids ? '0' : '1') + '">' +
            '<div class="nb-mn-h" data-title="' + A.esc(n.title || '') + '">' +
              (kids ? '<span class="nb-mn-cv">' + A.icon('chev') + '</span>' : '<span class="nb-mn-dot"></span>') +
              '<span class="nb-mn-t">' + A.esc(n.title || '') + '</span>' +
              '<button class="nb-mn-ask" data-ask="' + A.esc(n.title || '') + '">' + A.icon('sparkles') + '</button>' +
            '</div>';
    if (n.note) { h += '<div class="nb-mn-n">' + A.esc(n.note) + '</div>'; }
    if (kids) {
      var i;
      h += '<div class="nb-mn-k">';
      for (i = 0; i < kids.length; i++) { h += mindNode(kids[i], depth + 1, path + '.' + i); }
      h += '</div>';
    }
    return h + '</div>';
  }

  function mindAsk(title) {
    if (!title) { return; }
    closeOut();
    setTimeout(function () {
      setTab('chat');
      ask(isAr() ? ('اشرح «' + title + '» بالتفصيل من المصادر.')
                 : ('Explain "' + title + '" in detail from the sources.'));
    }, 240);
  }

  /* ------------------------------------------------------ بطاقات المراجعة */

  var cardState = { i: 0, flip: false, known: {} };

  function renderCards(b, warn, o) {
    var list = (o.data && o.data.cards) || [];
    if (!list.length) { b.innerHTML = '<div class="nb-empty sm"><h3>' + A.esc(t('outEmpty')) + '</h3></div>'; return; }
    if (cardState.key !== outKey + o.ts) { cardState = { key: outKey + o.ts, i: 0, flip: false, known: {} }; }
    var left = 0, i;
    for (i = 0; i < list.length; i++) { if (!cardState.known[i]) { left++; } }
    if (cardState.i >= list.length) {
      b.innerHTML = warn +
        '<div class="nb-done">' +
          '<span class="nb-done-ic">' + A.icon('check') + '</span>' +
          '<h3>' + A.esc(t('cardDone')) + '</h3>' +
          '<p>' + (list.length - left) + ' / ' + list.length + '</p>' +
          '<button class="nb-btn" id="nbCardAgain">' + A.esc(t('again')) + '</button>' +
        '</div>';
      document.getElementById('nbCardAgain').addEventListener('click', function () {
        cardState = { key: outKey + o.ts, i: 0, flip: false, known: {} };
        renderOut();
      });
      return;
    }
    var c = list[cardState.i];
    b.innerHTML = warn +
      '<div class="nb-cardwrap">' +
        '<div class="nb-cardnum">' + (cardState.i + 1) + ' ' + A.esc(t('cardOf')) + ' ' + list.length + '</div>' +
        '<div class="nb-card3' + (cardState.flip ? ' flip' : '') + '" id="nbCard">' +
          '<div class="nb-c3f"><span>' + A.esc(c.q || '') + '</span></div>' +
          '<div class="nb-c3b"><span>' + A.esc(c.a || '') + '</span></div>' +
        '</div>' +
        '<div class="nb-cardhint">' + A.esc(t('cardFlip')) + '</div>' +
        '<div class="nb-cardacts">' +
          '<button class="nb-btn ghost" id="nbCardAgain2">' + A.esc(t('cardAgain')) + '</button>' +
          '<button class="nb-btn" id="nbCardKnew">' + A.esc(t('cardKnew')) + '</button>' +
        '</div>' +
      '</div>';
    document.getElementById('nbCard').addEventListener('click', function () {
      cardState.flip = !cardState.flip;
      this.classList.toggle('flip');
      A.haptic(6);
    });
    document.getElementById('nbCardKnew').addEventListener('click', function () {
      cardState.known[cardState.i] = true;
      cardState.i++; cardState.flip = false;
      renderOut();
    });
    document.getElementById('nbCardAgain2').addEventListener('click', function () {
      cardState.i++; cardState.flip = false;
      renderOut();
    });
  }

  /* -------------------------------------------------------------- اختبار */

  var quizState = { i: 0, pick: -1, shown: false, score: 0, key: '' };

  function renderQuiz(b, warn, o) {
    var qs = (o.data && (o.data.questions || o.data.quiz)) || [];
    if (!qs.length) { b.innerHTML = '<div class="nb-empty sm"><h3>' + A.esc(t('outEmpty')) + '</h3></div>'; return; }
    if (quizState.key !== outKey + o.ts) { quizState = { key: outKey + o.ts, i: 0, pick: -1, shown: false, score: 0 }; }
    if (quizState.i >= qs.length) {
      var pct = Math.round(quizState.score * 100 / qs.length);
      b.innerHTML = warn +
        '<div class="nb-done">' +
          '<span class="nb-done-ic">' + A.icon(pct >= 60 ? 'check' : 'refresh') + '</span>' +
          '<h3>' + A.esc(t('quizScore')) + '</h3>' +
          '<p class="nb-score">' + quizState.score + ' / ' + qs.length + '</p>' +
          '<button class="nb-btn" id="nbQuizAgain">' + A.esc(t('quizRetry')) + '</button>' +
        '</div>';
      document.getElementById('nbQuizAgain').addEventListener('click', function () {
        quizState = { key: outKey + o.ts, i: 0, pick: -1, shown: false, score: 0 };
        renderOut();
      });
      return;
    }
    var q = qs[quizState.i], i;
    var ans = typeof q.answer === 'number' ? q.answer : 0;
    var h = warn +
      '<div class="nb-quiz">' +
        '<div class="nb-qbar"><i style="width:' + Math.round(quizState.i * 100 / qs.length) + '%"></i></div>' +
        '<div class="nb-qnum">' + (quizState.i + 1) + ' ' + A.esc(t('cardOf')) + ' ' + qs.length + '</div>' +
        '<div class="nb-qq">' + A.esc(q.q || '') + '</div>' +
        '<div class="nb-qops">';
    for (i = 0; i < (q.options || []).length; i++) {
      var cls = 'nb-qop';
      if (quizState.shown) {
        if (i === ans) { cls += ' right'; }
        else if (i === quizState.pick) { cls += ' wrong'; }
      } else if (i === quizState.pick) { cls += ' pick'; }
      h += '<button class="' + cls + '" data-i="' + i + '">' +
             '<span class="nb-qop-k">' + String.fromCharCode(65 + i) + '</span>' +
             '<span>' + A.esc(q.options[i]) + '</span>' +
           '</button>';
    }
    h += '</div>';
    if (quizState.shown) {
      var good = quizState.pick === ans;
      h += '<div class="nb-qwhy' + (good ? ' ok' : '') + '">' +
             '<b>' + A.esc(good ? t('quizRight') : t('quizWrong')) + '</b>' +
             (q.why ? '<p>' + A.esc(q.why) + '</p>' : '') +
           '</div>' +
           '<button class="nb-btn" id="nbQuizGo">' + A.esc(t('quizNext')) + '</button>';
    } else {
      h += '<button class="nb-btn" id="nbQuizGo"' + (quizState.pick < 0 ? ' disabled' : '') + '>' +
             A.esc(t('quizCheck')) + '</button>';
    }
    h += '</div>';
    b.innerHTML = h;
    var ops = b.querySelectorAll('.nb-qop');
    for (i = 0; i < ops.length; i++) {
      ops[i].addEventListener('click', function () {
        if (quizState.shown) { return; }
        quizState.pick = parseInt(this.getAttribute('data-i'), 10);
        A.haptic(6);
        renderOut();
      });
    }
    document.getElementById('nbQuizGo').addEventListener('click', function () {
      if (!quizState.shown) {
        if (quizState.pick < 0) { return; }
        quizState.shown = true;
        if (quizState.pick === ans) { quizState.score++; A.haptic(10); }
        renderOut();
        return;
      }
      quizState.i++; quizState.pick = -1; quizState.shown = false;
      renderOut();
    });
  }

  /* ----------------------------------------------------------- الملاحظات */

  function renderNotes(b) {
    var i;
    if (!cur.notes.length) {
      b.innerHTML = '<div class="nb-empty sm"><h3>' + A.esc(t('noteEmpty')) + '</h3>' +
                    '<p>' + A.esc(t('stNotesSub')) + '</p></div>';
      return;
    }
    var h = '<div class="nb-notes">';
    for (i = 0; i < cur.notes.length; i++) {
      h += '<div class="nb-note">' +
             '<div class="nb-note-b">' + A.md(cur.notes[i].text || '') + '</div>' +
             '<button class="nb-note-x" data-n="' + cur.notes[i].id + '">' + A.icon('trash') + '</button>' +
           '</div>';
    }
    h += '</div>';
    b.innerHTML = h;
    var xs = b.querySelectorAll('.nb-note-x');
    for (i = 0; i < xs.length; i++) {
      xs[i].addEventListener('click', function () {
        var id = this.getAttribute('data-n'), j;
        for (j = 0; j < cur.notes.length; j++) {
          if (cur.notes[j].id === id) { cur.notes.splice(j, 1); break; }
        }
        save();
        renderOut();
      });
    }
  }

  /* ------------------------------------------------------- الملخّص الصوتي */

  var POD_STYLE_AR = {
    deep: 'نقاش معمّق: يفكّكان الفكرة طبقةً طبقة، يضربان أمثلة من المصادر، ويربطان بين المحاور.',
    brief: 'موجز سريع: حلقة قصيرة مركّزة لا تتجاوز ستة عشر دوراً، تعطي الزبدة بلا استطراد.',
    debate: 'مناظرة: يتبنّى كل منهما زاوية مختلفة ممّا ورد في المصادر ويردّ على الآخر باحترام وبالأدلّة.',
    crit: 'قراءة ناقدة: يسألان عن الثغرات والافتراضات غير المعلنة وما تسكت عنه المصادر.'
  };
  var POD_STYLE_EN = {
    deep: 'Deep dive: unpack the idea layer by layer, use examples from the sources, connect the threads.',
    brief: 'The brief: a short focused episode, at most sixteen turns, straight to the substance.',
    debate: 'Debate: each host takes a different angle found in the sources and answers the other with evidence.',
    crit: 'Critique: probe the gaps, the unstated assumptions, and what the sources leave out.'
  };

  function podSystem(style) {
    var ar = isAr();
    var sty = (ar ? POD_STYLE_AR : POD_STYLE_EN)[style || 'deep'];
    if (ar) {
      return 'اكتب حلقة حوارية منطوقة بصوتين عن المصادر المرفقة وحدها.\n' +
        'المتحدّثان: "m" وهو ' + t('hostM') + ' يقود الحلقة ويسأل ويلخّص، و"f" وهي ' + t('hostF') +
        ' تشرح وتضيف التفاصيل والأمثلة.\n' +
        'أعد JSON فقط بلا أي نصّ آخر وبلا سياج شفرة:\n' +
        '{"title":"عنوان الحلقة","turns":[{"s":"m","t":"…"},{"s":"f","t":"…"}]}\n' +
        'من عشرين إلى ثمانية وعشرين دوراً متبادلاً، كل دور جملة إلى ثلاث جمل.\n' +
        'الأسلوب: ' + sty + '\n' +
        'كلام طبيعي مسموع كما ينطقه بشر: بلا عناوين، بلا نقاط، بلا رموز، بلا أقواس مربّعة، ' +
        'بلا أرقام مصادر، ولا تقل «المصدر الأول» ولا «حسب الملف».\n' +
        'افتتح بترحيب قصير يذكر الموضوع، وأغلق بخلاصة في سطرين.\n' +
        'كل ما يقال يجب أن يكون في المصادر، ولا تخترع رقماً ولا اسماً ولا تاريخاً.';
    }
    return 'Write a two-host spoken episode about the attached sources only.\n' +
      'Hosts: "m" is ' + t('hostM') + ', he leads, asks and recaps; "f" is ' + t('hostF') +
      ', she explains and adds detail and examples.\n' +
      'Reply with JSON only, no other text, no code fence:\n' +
      '{"title":"Episode title","turns":[{"s":"m","t":"…"},{"s":"f","t":"…"}]}\n' +
      'Twenty to twenty-eight alternating turns, one to three sentences each.\n' +
      'Style: ' + sty + '\n' +
      'Natural spoken language: no headings, no bullets, no symbols, no brackets, no source numbers, ' +
      'never say "source one" or "according to the file".\n' +
      'Open with a short welcome naming the topic, close with a two-line takeaway.\n' +
      'Everything said must be in the sources; invent no number, name or date.';
  }

  function podStyleSheet() {
    A.sheet(t('pickStyle'), function (body) {
      var opts = [
        ['deep', t('podDeep'), isAr() ? 'الأطول والأشمل' : 'Longest and fullest', 'brain'],
        ['brief', t('podBrief'), isAr() ? 'حلقة قصيرة' : 'A short episode', 'bolt'],
        ['debate', t('podDebate'), isAr() ? 'وجهتا نظر' : 'Two viewpoints', 'wave'],
        ['crit', t('podCrit'), isAr() ? 'أسئلة صعبة' : 'The hard questions', 'eye']
      ];
      var h = '<div class="nb-opts">', i;
      for (i = 0; i < opts.length; i++) {
        h += '<button class="nb-opt" data-k="' + opts[i][0] + '">' +
               '<span class="nb-opt-ic">' + A.icon(opts[i][3]) + '</span>' +
               '<span class="nb-opt-tx"><b>' + A.esc(opts[i][1]) + '</b><i>' + A.esc(opts[i][2]) + '</i></span>' +
             '</button>';
      }
      h += '</div>';
      body.innerHTML = h;
      var bs = body.querySelectorAll('.nb-opt');
      for (i = 0; i < bs.length; i++) {
        bs[i].addEventListener('click', function () {
          var k = this.getAttribute('data-k');
          A.closeSheet();
          setTimeout(function () { studioRun('audio', k); }, 180);
        });
      }
    });
  }

  /* حالة المشغّل: المقاطع محضّرة مسبقاً كـ Blob مستقلّة */
  var pod = { clips: null, key: '', i: 0, on: false, audio: null, prep: false };

  function podStop() {
    if (pod.audio) {
      try { pod.audio.pause(); } catch (e) {}
      pod.audio.onended = null;
      pod.audio.onerror = null;
    }
    pod.on = false;
  }

  function podFree() {
    var i;
    if (pod.clips) {
      for (i = 0; i < pod.clips.length; i++) {
        try { URL.revokeObjectURL(pod.clips[i].url); } catch (e) {}
      }
    }
    pod.clips = null;
    pod.key = '';
    pod.i = 0;
  }

  function renderPod(b, warn, o) {
    var d = o.data || {};
    var turns = d.turns || [];
    var i;
    if (!turns.length) { b.innerHTML = '<div class="nb-empty sm"><h3>' + A.esc(t('outEmpty')) + '</h3></div>'; return; }
    var key = cur.id + ':' + o.ts;
    if (pod.key !== key) { podStop(); podFree(); pod.key = key; }

    var h = warn +
      '<div class="nb-pod">' +
        '<div class="nb-pod-art">' + A.icon('speaker') + '</div>' +
        '<div class="nb-pod-t">' + A.esc(d.title || cur.title) + '</div>' +
        '<div class="nb-pod-s">' + A.esc(t('hostM')) + ' \u00B7 ' + A.esc(t('hostF')) +
          ' \u00B7 ' + turns.length + ' ' + A.esc(isAr() ? 'مقطعاً' : 'turns') + '</div>' +
        '<div class="nb-pod-ctl">' +
          '<button class="nb-pod-play" id="nbPodPlay">' + A.icon(pod.on ? 'stopc' : 'play') +
            '<span>' + A.esc(pod.on ? t('podPause') : t('podPlay')) + '</span></button>' +
        '</div>' +
        '<div class="nb-pod-prog" id="nbPodProg"></div>' +
      '</div>' +
      '<div class="nb-pod-script" id="nbPodScript">';
    for (i = 0; i < turns.length; i++) {
      h += '<div class="nb-pt' + (turns[i].s === 'f' ? ' f' : ' m') + (i === pod.i && pod.on ? ' now' : '') +
             '" data-i="' + i + '">' +
             '<span class="nb-pt-w">' + A.esc(turns[i].s === 'f' ? t('hostF') : t('hostM')) + '</span>' +
             '<span class="nb-pt-t">' + A.esc(turns[i].t || '') + '</span>' +
           '</div>';
    }
    h += '</div>';
    b.innerHTML = h;
    document.getElementById('nbPodPlay').addEventListener('click', function () { podToggle(turns, key); });
    var ps = b.querySelectorAll('.nb-pt');
    for (i = 0; i < ps.length; i++) {
      ps[i].addEventListener('click', function () {
        var n = parseInt(this.getAttribute('data-i'), 10);
        if (!pod.clips) { return; }
        pod.i = n;
        podPlayAt(turns);
      });
    }
  }

  function podToggle(turns, key) {
    if (pod.on) { podStop(); podMark(turns); podBtn(false); return; }
    if (pod.clips && pod.key === key) { pod.on = true; podBtn(true); podPlayAt(turns); return; }
    podBuild(turns, key);
  }

  function podBtn(on) {
    var b = document.getElementById('nbPodPlay');
    if (!b) { return; }
    b.innerHTML = A.icon(on ? 'stopc' : 'play') + '<span>' + A.esc(on ? t('podPause') : t('podPlay')) + '</span>';
  }

  /* تحضير كل المقاطع قبل التشغيل حتى لا تنقطع الحلقة بين دور وآخر.
     ZTTS يحرّر عنوان blob السابق عند كل نداء جديد، فننسخ البايتات فوراً
     إلى Blob خاصّ بنا ثم نتركه للمشغّل. */
  function podBuild(turns, key) {
    if (pod.prep) { return; }
    if (!window.ZTTS || !window.ZTTS.synth) { A.toast(t('podFail')); return; }
    pod.prep = true;
    podFree();
    pod.key = key;
    var clips = [], i = 0;
    var prog = document.getElementById('nbPodProg');

    function setProg(n) {
      if (!prog) { return; }
      prog.innerHTML =
        '<div class="nb-pod-bar"><i style="width:' + Math.round(n * 100 / turns.length) + '%"></i></div>' +
        '<span>' + A.esc(t('podPrep')) + ' ' + n + ' ' + A.esc(t('podOf')) + ' ' + turns.length + '</span>';
    }

    function fail() {
      pod.prep = false;
      podFree();
      if (prog) { prog.innerHTML = '<span class="nb-pod-err">' + A.esc(t('podFail')) + '</span>'; }
    }

    function step() {
      if (pod.key !== key) { pod.prep = false; return; }
      if (i >= turns.length) {
        pod.prep = false;
        pod.clips = clips;
        pod.i = 0;
        pod.on = true;
        if (prog) { prog.innerHTML = ''; }
        podBtn(true);
        podPlayAt(turns);
        return;
      }
      var tn = turns[i];
      var voice = (tn.s === 'f') ? 'rev-F4' : 'rev-M1';
      var line = String(tn.t || '').replace(/^\s+|\s+$/g, '');
      if (!line) { i++; setProg(i); setTimeout(step, 0); return; }
      window.ZTTS.synth(line, { voice: voice }, function (err, r) {
        if (pod.key !== key) { pod.prep = false; return; }
        if (err || !r || !r.blobUrl) { fail(); return; }
        var x = new XMLHttpRequest();
        try { x.open('GET', r.blobUrl, true); } catch (e) { fail(); return; }
        x.responseType = 'arraybuffer';
        x.onload = function () {
          if (pod.key !== key) { pod.prep = false; return; }
          var url;
          try { url = URL.createObjectURL(new Blob([x.response], { type: r.mime || 'audio/mpeg' })); }
          catch (e2) { fail(); return; }
          clips.push({ url: url, s: tn.s });
          i++;
          setProg(i);
          setTimeout(step, 0);
        };
        x.onerror = function () { fail(); };
        try { x.send(null); } catch (e3) { fail(); }
      });
    }
    setProg(0);
    step();
  }

  function podPlayAt(turns) {
    if (!pod.clips || pod.i >= pod.clips.length) {
      pod.on = false;
      pod.i = 0;
      podBtn(false);
      podMark(turns);
      return;
    }
    pod.on = true;
    podMark(turns);
    if (!pod.audio) { pod.audio = new Audio(); }
    var a = pod.audio;
    a.onended = function () {
      if (!pod.on) { return; }
      pod.i++;
      podPlayAt(turns);
    };
    a.onerror = function () {
      if (!pod.on) { return; }
      pod.i++;
      podPlayAt(turns);
    };
    a.src = pod.clips[pod.i].url;
    try { a.play(); } catch (e) {}
  }

  /* إبراز السطر المنطوق وتمريره إلى منتصف الشاشة */
  function podMark(turns) {
    var box = document.getElementById('nbPodScript');
    if (!box) { return; }
    var rows = box.querySelectorAll('.nb-pt'), i;
    for (i = 0; i < rows.length; i++) {
      if (i === pod.i && pod.on) {
        rows[i].classList.add('now');
        var body = document.getElementById('nboBody');
        if (body) {
          var top = rows[i].offsetTop - Math.round(body.clientHeight / 2) + 40;
          try { body.scrollTop = Math.max(0, top); } catch (e) {}
        }
      } else {
        rows[i].classList.remove('now');
      }
    }
  }

  /* ------------------------------------------------------------- التصدير */

  window.ZNB = {
    boot: function (api) { A = api; },
    open: openBooks,
    stream: onStream,
    isOpen: function () {
      return !!(elOut && elOut.classList.contains('show')) ||
             !!(elView && elView.classList.contains('show')) ||
             !!(elPage && elPage.classList.contains('show'));
    },
    back: function () {
      if (elOut && elOut.classList.contains('show')) { closeOut(); return true; }
      if (elView && elView.classList.contains('show')) { backToList(); return true; }
      if (elPage && elPage.classList.contains('show')) { closeBooks(); return true; }
      return false;
    },
    /* نقاط امتداد يملؤها الجزء الثاني (الاستوديو) */
    _t: t, _ctx: context, _gen: gen, _json: jsonOf, _save: save,
    _cur: function () { return cur; }, _tab: setTab, _el: el, _nid: nid,
    _isAr: isAr, _api: function () { return A; },
    _open: openBook, _out: openOut, _run: studioRun, _pod: function () { return pod; }
  };

}(window, document));
