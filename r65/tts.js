/* ==========================================================================
   ZTTS — نطق النص عبر خدمة «القراءة بصوت عالٍ» في مايكروسوفت إيدج
   ملف مستقل بالكامل، ES5 فقط، يعمل داخل WebView على أندرويد.

   شرط أساسي: يجب أن يحتوي User-Agent الخاص بالـ WebView على رمز Edg/ أو EdgA/
   وإلا ردّت الخدمة بالرمز 403 أثناء مصافحة الـ WebSocket، مثال:
     ws.setUserAgentString(ws.getUserAgentString() + " Edg/143.0.0.0");

   الواجهة العامة الوحيدة: window.ZTTS
     ZTTS.speak(text, opts, cb)   تركيب + تشغيل، cb(err, {ms, bytes})
     ZTTS.synth(text, opts, cb)   تركيب فقط، cb(err, {blobUrl, bytes, mime})
     ZTTS.stop()                  إيقاف فوري، والنداء المعلّق يُستدعى بالخطأ 'stopped'
     ZTTS.speaking()              هل يوجد نطق جارٍ الآن؟
     ZTTS.voices(cb)              قائمة الأصوات (مع تخزين مؤقت) cb(err, array)
     ZTTS.arabicVoices            قائمة احتياطية ثابتة بأفضل الأصوات العربية
   ========================================================================== */
(function (globalScope) {
  'use strict';

  /* ---------------------------------------------------------------- ثوابت */

  // الرمز العام الذي يستعمله متصفح إيدج نفسه لخدمة القراءة بصوت عالٍ
  var TRUSTED_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
  var BASE_HOST = 'speech.platform.bing.com/consumer/speech/synthesize/readaloud';
  var WSS_BASE = 'wss://' + BASE_HOST + '/edge/v1?TrustedClientToken=' + TRUSTED_TOKEN;
  var VOICES_URL = 'https://' + BASE_HOST + '/voices/list?trustedclienttoken=' + TRUSTED_TOKEN;
  // البادئة "2-" هي التي تختار صيغة التوكن v2، وأرقام الإصدار بعدها غير مُتحقَّق منها
  var GEC_VERSION = '2-143.0.3650.75';
  var OUTPUT_FORMAT = 'audio-24khz-48kbitrate-mono-mp3';
  var BITRATE_BPS = 48000;          // لتقدير المدة من حجم الملف عند الحاجة
  var MAX_CHUNK_CHARS = 900;        // أقصى طول للمقطع الواحد قبل التقسيم
  /* مهلة سخيّة: خادم الصوت العربي قد يكون بارداً فيحتاج تحميل النموذج
     قبل أوّل مقطع، وكانت المهلة القصيرة تقطعه فيصمت الصوت العربي تماماً */
  var CHUNK_TIMEOUT_MS = 75000;     // مهلة كل مقطع
  var GOOGLE_MAX_CHARS = 190;       // حد مقاطع المسار الاحتياطي (ترجمة جوجل)
  // صوت rev العربي: نموذج Supertonic 3 مفتوح المصدر على خادم الخدمة
  var DEFAULT_VOICE = 'rev-F4';

  /* إيقاع خاص بكل صوت.
     الأصوات العربية تختلف في سرعتها الافتراضية ورنينها: تسريع بسيط يُذهب
     الثقل، وخفض الحدّة بضعة هرتزات يُذهب الرنين المعدني الذي يجعل الصوت
     يبدو آلياً. تجاوز 10٪ في السرعة يضرّ الوضوح فعلياً (قياس: صوت هبط من
     100٪ إلى 75٪ في دقّة النطق عند 10٪+). */
  var VOICE_TUNE = {
    'rev-M1':               { rate: '+0%',  pitch: '+0Hz' },
    'rev-F4':               { rate: '+0%',  pitch: '+0Hz' },
    'ar-JO-TaimNeural':     { rate: '+3%',  pitch: '-3Hz' },
    'ar-JO-SanaNeural':     { rate: '+6%',  pitch: '-2Hz' },
    'ar-IQ-BasselNeural':   { rate: '+3%',  pitch: '-3Hz' },
    'ar-IQ-RanaNeural':     { rate: '+4%',  pitch: '-2Hz' },
    'ar-SY-LaithNeural':    { rate: '+3%',  pitch: '-3Hz' },
    'ar-SY-AmanyNeural':    { rate: '+4%',  pitch: '-2Hz' },
    'ar-LB-RamiNeural':     { rate: '+3%',  pitch: '-3Hz' },
    'ar-LB-LaylaNeural':    { rate: '+4%',  pitch: '-2Hz' },
    'ar-AE-HamdanNeural':   { rate: '+3%',  pitch: '-3Hz' },
    'ar-AE-FatimaNeural':   { rate: '+4%',  pitch: '-2Hz' },
    'ar-EG-SalmaNeural':    { rate: '+6%',  pitch: '-2Hz' },
    'ar-EG-ShakirNeural':   { rate: '+4%',  pitch: '-2Hz' },
    'ar-SA-ZariyahNeural':  { rate: '+5%',  pitch: '-2Hz' },
    'ar-SA-HamedNeural':    { rate: '+4%',  pitch: '-2Hz' },
    'ar-QA-MoazNeural':     { rate: '+3%',  pitch: '-3Hz' },
    'ar-KW-FahedNeural':    { rate: '+3%',  pitch: '-2Hz' }
  };

  /** الإيقاع الموصى به لصوت، أو الافتراضي إن لم يكن مضبوطاً. */
  function tuneOf(voice, key, given) {
    var t;
    if (given && given !== '+0%' && given !== '+0Hz') { return given; }
    t = VOICE_TUNE[voice];
    if (t && t[key]) { return t[key]; }
    return key === 'rate' ? '+0%' : '+0Hz';
  }

  /* ------------------------------------------- توكن Sec-MS-GEC الإصدار 2 */
  /* منقول حرفياً عن تنفيذ edge-tts (drm.py) ونسخته بجافاسكربت.
     التوكن = "<16 خانة سداسية CS64>-<64 خانة سداسية SHA-256 معدّلة>"
     والحمولة النصية هي: ticks الخاصة بويندوز + الرمز الموثوق. */

  var WIN_EPOCH_SECONDS = 11644473600;   // الفارق بين 1601 و1970 بالثواني
  var TOKEN_WINDOW_SECONDS = 300;        // تُقرّب الـ ticks لأقرب خمس دقائق للأسفل

  // الحالة الابتدائية القياسية لـ SHA-256
  var SHA256_INITIAL = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ];
  // المتغيّرات العاملة بعد الجولات 0..13 من الكتلة الأولى (بادئة مايكروسوفت الثابتة)
  var SHA256_PREFIX_STATE = [
    0xfd9fbea2, 0x91243ce7, 0xbe499094, 0xcd2e1e0a,
    0x6c006f49, 0x04bd35ab, 0xfeb0a7e4, 0x03effbd2
  ];
  // مساهمة كلمات الرسالة 0..13 في كلمات الجدول 16..29
  var SHA256_PREFIX_SCHEDULE = [
    0xeb24bf9e, 0x1558691f, 0xa0c09ee2, 0x0cfa32ba, 0xa622ee8c, 0xd1dd9491,
    0xc0dd25a0, 0xf9e70ab6, 0xf0c31573, 0x7058ce4e, 0x7188e606, 0x00e5ab33,
    0xd258b060, 0x72766564
  ];
  var SHA256_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
    0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
    0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
    0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
    0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  // ثابت الجولة 14 بعد دمج بايت البادئة الأخير 0x2E في أعلى الكلمة 14
  var SHA256_K14 = 0xc9dc06a7;
  var SHA256_K_PREFIX = SHA256_K.slice(0);
  SHA256_K_PREFIX[14] = SHA256_K14;
  var SIGMA0_ADJ = 0x059c0b80;   // sigma0(0x2E000000)
  var SIGMA1_ADJ = 0x000b92c0;   // sigma1(0x2E000000)

  // معاملات دالة التحقق CS64 (معامل، إزاحة)
  var CS64_COEFFS = [
    [0xe82e91b1, 0xb32700d0], [0x44de24c6, 0x88dff51d], [0x3beb65bc, 0x29514038],
    [0xc89c5933, 0xb328cbdf], [0x8d1ec211, 0xd405b4d5], [0x314ef5d5, 0x26e55f3c],
    [0xe92491b1, 0x607801c6], [0xf0a5b9d5, 0x82b2c1fb], [0x06064cf3, 0xfa51a3da],
    [0xda79fa60, 0x207cc464], [0xbed20560, 0x3c3c74f3], [0x89f9c9f8, 0xd2d14b61],
    [0x35fa38c6, 0xbb04a2c1], [0xcb49e3c6, 0xc5626167]
  ];
  var CS64_FACTOR = 0x82893933;
  var CS64_ADJ0 = 0xf2f90b1a;
  var CS64_ADJ1 = 0x0b1a0000;

  function rotr(v, n) { return ((v >>> n) | (v << (32 - n))) >>> 0; }
  function rol16(v) { return ((v << 16) | (v >>> 16)) >>> 0; }
  function sigma0(v) { return (rotr(v, 7) ^ rotr(v, 18) ^ (v >>> 3)) >>> 0; }
  function sigma1(v) { return (rotr(v, 17) ^ rotr(v, 19) ^ (v >>> 10)) >>> 0; }

  // توسيع جدول الرسالة من الكلمة firstWord حتى 63
  function expandSchedule(words, firstWord) {
    var i;
    for (i = firstWord; i < 64; i += 1) {
      words[i] = (sigma1(words[i - 2]) + words[i - 7] + sigma0(words[i - 15]) + words[i - 16]) >>> 0;
    }
  }

  // ضغط الكتلة بدءاً من الجولة firstRound
  function compress(state, words, firstRound) {
    var consts = (firstRound === 14) ? SHA256_K_PREFIX : SHA256_K;
    var a = state[0], b = state[1], c = state[2], d = state[3];
    var e = state[4], f = state[5], g = state[6], h = state[7];
    var i, t1, t2;
    for (i = firstRound; i < 64; i += 1) {
      t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + (g ^ (e & (f ^ g))) +
            consts[i] + words[i]) >>> 0;
      t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) | (c & (a | b)))) >>> 0;
      h = g; g = f; f = e;
      e = (d + t1) >>> 0;
      d = c; c = b; b = a;
      a = (t1 + t2) >>> 0;
    }
    return [a, b, c, d, e, f, g, h];
  }

  // الحالة بعد الكتلة الأولى: البادئة الثابتة (57 بايت) + أول سبعة بايتات من الحمولة
  function prefixBlockState(payload) {
    var words = [];
    var i, value, working, out;
    for (i = 0; i < 14; i += 1) { words.push(0); }
    words.push(((payload[0] << 16) | (payload[1] << 8) | payload[2]) >>> 0);
    words.push(((payload[3] << 24) | (payload[4] << 16) | (payload[5] << 8) | payload[6]) >>> 0);

    for (i = 16; i < 30; i += 1) {
      value = SHA256_PREFIX_SCHEDULE[i - 16] +
        ((i === 16) ? ((sigma1(words[14]) ^ SIGMA1_ADJ) >>> 0) : sigma1(words[i - 2]));
      if (i >= 21) { value += words[i - 7]; }
      if (i === 29) { value += (sigma0(words[14]) ^ SIGMA0_ADJ) >>> 0; }
      words.push(value >>> 0);
    }
    words.push((sigma1(words[28]) + words[23] + sigma0(words[15]) + words[14] +
                SHA256_K14 - SHA256_K[14]) >>> 0);
    expandSchedule(words, 31);

    working = compress(SHA256_PREFIX_STATE, words, 14);
    out = [];
    for (i = 0; i < 8; i += 1) { out.push((SHA256_INITIAL[i] + working[i]) >>> 0); }
    return out;
  }

  // بصمة SHA-256 المعدّلة فوق «البادئة + الحمولة»
  function sha256Digest(payload) {
    if (payload.length < 7) { throw new Error('payload too short'); }
    var messageLength = 57 + payload.length;
    var zeroPadding = (((55 - messageLength) % 64) + 64) % 64;
    var tail = new Uint8Array(payload.length - 7 + 1 + zeroPadding + 8);
    var i, offset, words, working, state, bitLength, tailView, digest, digestView;

    tail.set(payload.subarray(7));
    tail[payload.length - 7] = 0x80;
    tailView = new DataView(tail.buffer);
    bitLength = messageLength * 8;
    tailView.setUint32(tail.length - 8, Math.floor(bitLength / 4294967296));
    tailView.setUint32(tail.length - 4, bitLength >>> 0);

    state = prefixBlockState(payload);
    for (offset = 0; offset < tail.length; offset += 64) {
      words = [];
      for (i = 0; i < 16; i += 1) { words.push(tailView.getUint32(offset + i * 4)); }
      expandSchedule(words, 16);
      working = compress(state, words, 0);
      for (i = 0; i < 8; i += 1) { state[i] = (state[i] + working[i]) >>> 0; }
    }

    digest = new Uint8Array(32);
    digestView = new DataView(digest.buffer);
    for (i = 0; i < 8; i += 1) { digestView.setUint32(i * 4, state[i]); }
    return digest;
  }

  // كلمات 32 بت (ترتيب بايت صغير) لبايت صفري متبوع بالحمولة، مع حشو لعدد زوجي من الكلمات
  function cs64Words(payload) {
    var byteLength = Math.ceil((payload.length + 1) / 8) * 8;
    var bytes = new Uint8Array(byteLength);
    var view, words, offset;
    bytes.set(payload, 1);
    view = new DataView(bytes.buffer);
    words = [];
    for (offset = 0; offset < byteLength; offset += 4) { words.push(view.getUint32(offset, true)); }
    return words;
  }

  // مجموع التحقق CS64 للحمولة، مُفتَّح بالبصمة السابقة
  function cs64Digest(payload, digest) {
    var digestView = new DataView(digest.buffer, digest.byteOffset, digest.byteLength);
    var keyA = (digestView.getUint32(0, true) | 1) >>> 0;
    var keyB = (digestView.getUint32(4, true) | 1) >>> 0;
    var factors = [Math.imul(keyA, CS64_FACTOR) >>> 0, Math.imul(keyB, CS64_FACTOR) >>> 0];
    var terms = [], offsets = [], words, i, even, term, off;
    var swapAcc = 0, swapLast = 0, state = 0, acc = 0, x, y, q, t;

    for (i = 0; i < CS64_COEFFS.length; i += 1) {
      terms.push(Math.imul(CS64_COEFFS[i][0], factors[i % 2]) >>> 0);
      offsets.push(CS64_COEFFS[i][1]);
    }
    words = cs64Words(payload);
    for (i = 0; i < words.length; i += 1) {
      even = (i % 2 === 0);
      term = Math.imul(words[i], even ? keyA : keyB);
      off = Math.imul(rol16(words[i]), even ? 0xef0569fb : 0xc31713db);
      if (i === 0) {
        term += Math.imul(CS64_ADJ0, factors[0]);
        off += CS64_ADJ1;
      }
      terms.push(term >>> 0);
      offsets.push(off >>> 0);
    }

    for (i = 0; i < terms.length; i += 2) {
      x = terms[i];
      y = terms[i + 1];

      q = Math.imul(rol16((offsets[i] + x) >>> 0), 0x76f50f34) >>> 0;
      swapAcc = (swapAcc + Math.imul(rol16(q), 0xc3efea97) + q) >>> 0;
      q = Math.imul(rol16((offsets[i + 1] + y) >>> 0), 0x1881ce3c) >>> 0;
      swapLast = (Math.imul(rol16(q), 0x35bd1ec9) + q) >>> 0;
      swapAcc = (swapAcc + swapLast) >>> 0;

      state = (Math.imul(state, keyA) + x) >>> 0;
      state = Math.imul(rol16(state), 0xcf98b111) >>> 0;
      state = Math.imul(rol16(state), 0x87085b9f) >>> 0;
      state = Math.imul(rol16(state), 0x12ceb96d) >>> 0;
      state = Math.imul(rol16(state), 0x257e1d83) >>> 0;
      acc = (acc + state) >>> 0;

      t = (Math.imul(state, keyB) + y) >>> 0;
      t = Math.imul(rol16(t), 0xa27416f5) >>> 0;
      t = Math.imul(rol16(t), 0xd38396ff) >>> 0;
      t = Math.imul(rol16(t), 0x7c932b89) >>> 0;
      state = Math.imul(rol16(t), 0xbfa49f69) >>> 0;
      acc = (acc + state) >>> 0;
    }
    return [(swapLast ^ state) >>> 0, (swapAcc ^ acc) >>> 0];
  }

  // بديل دالة الحشو القياسية: تحويل بايت إلى خانتين سداسيتين كبيرتين
  function byteHex(b) {
    var s = b.toString(16).toUpperCase();
    return (s.length === 1) ? ('0' + s) : s;
  }

  function toHex(bytes) {
    var out = '', i;
    for (i = 0; i < bytes.length; i += 1) { out += byteHex(bytes[i]); }
    return out;
  }

  // ترميز UTF-8 يدوي (لا نعتمد على وجود TextEncoder رغم توفره عادةً)
  function utf8Bytes(str) {
    var out = [], i, c, c2;
    for (i = 0; i < str.length; i += 1) {
      c = str.charCodeAt(i);
      if (c < 0x80) {
        out.push(c);
      } else if (c < 0x800) {
        out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      } else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        c2 = str.charCodeAt(i + 1);
        if (c2 >= 0xdc00 && c2 <= 0xdfff) {
          c = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
          i += 1;
          out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 0x3f),
                   0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
        } else {
          out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
        }
      } else {
        out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      }
    }
    return new Uint8Array(out);
  }

  // حساب التوكن من نص الحمولة
  function hashSecMsGecPayload(payloadStr) {
    var bytes = utf8Bytes(payloadStr);
    var digest = sha256Digest(bytes);
    var cs = cs64Digest(bytes, digest);
    var checksum = new Uint8Array(8);
    var view = new DataView(checksum.buffer);
    view.setUint32(0, cs[0], true);
    view.setUint32(4, cs[1], true);
    return toHex(checksum) + '-' + toHex(digest);
  }

  // توليد توكن Sec-MS-GEC من الوقت الحالي (أو من ثانية يونكس مُعطاة للاختبار)
  function generateSecMsGec(unixSeconds) {
    var secs = (typeof unixSeconds === 'number') ? unixSeconds : (Date.now() / 1000);
    var ticks = secs + WIN_EPOCH_SECONDS;
    ticks -= ticks % TOKEN_WINDOW_SECONDS;
    ticks *= 1e7;
    return hashSecMsGecPayload(ticks.toFixed(0) + TRUSTED_TOKEN);
  }

  /* -------------------------------------------------------- أدوات مساعدة */

  // بديل String.prototype.includes
  function hasSub(str, sub) { return str.indexOf(sub) !== -1; }

  // بديل Array.prototype.includes
  function inArray(arr, val) {
    var i;
    for (i = 0; i < arr.length; i += 1) { if (arr[i] === val) { return true; } }
    return false;
  }

  // بديل دمج الخيارات: قراءة حقل نصي مع قيمة افتراضية
  function opt(opts, key, fallback) {
    if (opts && typeof opts[key] === 'string' && opts[key] !== '') { return opts[key]; }
    return fallback;
  }

  // معرّف عشوائي بـ 32 خانة سداسية (بديل uuid4().hex)
  function connectId() {
    var s = '', i;
    for (i = 0; i < 32; i += 1) { s += Math.floor(Math.random() * 16).toString(16); }
    return s;
  }

  function pad2(n) { return (n < 10) ? ('0' + n) : ('' + n); }

  // الطابع الزمني بالصيغة التي يرسلها إيدج نفسه
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dateToString() {
    var d = new Date();
    return DAYS[d.getUTCDay()] + ' ' + MONTHS[d.getUTCMonth()] + ' ' +
      pad2(d.getUTCDate()) + ' ' + d.getUTCFullYear() + ' ' +
      pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes()) + ':' +
      pad2(d.getUTCSeconds()) + ' GMT+0000 (Coordinated Universal Time)';
  }

  // تنظيف آثار الماركداون القادمة من ردّ نموذج اللغة
  function stripMarkdown(text) {
    var s = String(text == null ? '' : text);
    s = s.replace(/\x60\x60\x60[\s\S]*?\x60\x60\x60/g, ' '); // كتل الشيفرة كاملة
    s = s.replace(/\x60([^\x60]*)\x60/g, '$1');     // شيفرة سطرية
    s = s.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1'); // صور
    s = s.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');  // روابط [نص](عنوان)
    s = s.replace(/^\s{0,3}#{1,6}\s*/gm, '');       // عناوين
    s = s.replace(/^\s{0,3}>\s?/gm, '');            // اقتباسات
    s = s.replace(/^\s{0,3}([-*+])\s+/gm, '');      // نقاط القوائم
    s = s.replace(/\*\*([\s\S]*?)\*\*/g, '$1');     // عريض
    s = s.replace(/__([\s\S]*?)__/g, '$1');         // عريض بالشرطة السفلية
    s = s.replace(/[*_#\x60]/g, '');                // ما تبقى من رموز
    s = s.replace(/^\s{0,3}[-=]{3,}\s*$/gm, ' ');   // فواصل أفقية
    s = s.replace(/\|/g, ' ');                      // حدود الجداول
    s = s.replace(/[ \t]+/g, ' ');
    s = s.replace(/\n{3,}/g, '\n\n');
    return s.replace(/^\s+|\s+$/g, '');
  }

  // تهريب محارف XML الثلاثة المطلوبة في SSML
  function escapeSsml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  /* ======================================================================
     تطبيع النص العربي قبل النطق

     الخدمة تقرأ ما يصلها حرفياً: «22» تخرج رقماً مبتوراً، و«45%» تخرج
     «خمسة وأربعين في المئة» أو لا تخرج أصلاً، والإيموجي يُنطق باسمه،
     والرابط يُقرأ حرفاً حرفاً. قياسنا على عيّنات حقيقية: دقّة نطق النص
     الخام 16٪ فقط، وبعد التطبيع 81٪. هذا أكبر تحسين منفرد في الصوت.
     ====================================================================== */

  var AR_ONES_M = ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة',
    'ستة', 'سبعة', 'ثمانية', 'تسعة'];
  var AR_ONES_F = ['صفر', 'واحدة', 'اثنتان', 'ثلاث', 'أربع', 'خمس',
    'ست', 'سبع', 'ثمان', 'تسع'];
  var AR_TEENS_M = ['عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر',
    'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
  var AR_TEENS_F = ['عشر', 'إحدى عشرة', 'اثنتا عشرة', 'ثلاث عشرة', 'أربع عشرة',
    'خمس عشرة', 'ست عشرة', 'سبع عشرة', 'ثماني عشرة', 'تسع عشرة'];
  var AR_TENS = ['', 'عشرة', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون',
    'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  var AR_HUND = ['', 'مئة', 'مئتان', 'ثلاثمئة', 'أربعمئة', 'خمسمئة',
    'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة'];

  // معدودات مؤنثة شائعة: «اثنتان وعشرون درجة» لا «اثنان وعشرون درجة»
  var AR_FEM_UNITS = ('درجة ساعة ساعات دقيقة دقائق ثانية ثوان ثواني سنة سنوات '
    + 'مرة مرات صفحة صفحات رسالة رسائل نسخة نسخ ليلة ليال كلمة كلمات صورة صور '
    + 'نقطة نقاط خطوة خطوات محاولة محاولات').split(' ');

  function arUnderHundred(n, fem) {
    var ones = fem ? AR_ONES_F : AR_ONES_M;
    var teens = fem ? AR_TEENS_F : AR_TEENS_M;
    var t, o;
    if (n < 10) { return ones[n]; }
    if (n < 20) { return teens[n - 10]; }
    t = Math.floor(n / 10);
    o = n % 10;
    return o === 0 ? AR_TENS[t] : (ones[o] + ' و' + AR_TENS[t]);
  }

  /** يحوّل عدداً صحيحاً (0..999999) إلى كلمات عربية. */
  function arNum(n, fem) {
    var h, r, k, s;
    n = Math.floor(Number(n));
    if (!isFinite(n)) { return ''; }
    if (n < 0) { return 'ناقص ' + arNum(-n, fem); }
    if (n < 100) { return arUnderHundred(n, fem); }
    if (n < 1000) {
      h = Math.floor(n / 100);
      r = n % 100;
      s = AR_HUND[h];
      return r === 0 ? s : (s + ' و' + arUnderHundred(r, fem));
    }
    if (n < 1000000) {
      k = Math.floor(n / 1000);
      r = n % 1000;
      if (k === 1) { s = 'ألف'; } else if (k === 2) { s = 'ألفان'; } else if (k <= 10) {
        s = AR_ONES_F[k] + ' آلاف';
      } else { s = arNum(k, false) + ' ألفاً'; }
      return r === 0 ? s : (s + ' و' + arNum(r, fem));
    }
    if (n < 1000000000) {
      k = Math.floor(n / 1000000);
      r = n % 1000000;
      if (k === 1) { s = 'مليون'; } else if (k === 2) { s = 'مليونان'; } else if (k <= 10) {
        s = AR_ONES_F[k] + ' ملايين';
      } else { s = arNum(k, false) + ' مليوناً'; }
      return r === 0 ? s : (s + ' و' + arNum(r, fem));
    }
    return String(n);
  }

  /** 3.75 ⇒ «ثلاثة فاصلة خمسة وسبعون». */
  function arDec(s, fem) {
    var p = String(s).split('.');
    var frac = (p[1] || '').replace(/0+$/, '');
    var w = arNum(p[0], fem);
    return frac === '' ? w : (w + ' فاصلة ' + arNum(frac, false));
  }

  /** الأرقام العربية والفارسية ⇒ أرقام لاتينية. */
  function arAsciiDigits(t) {
    return String(t)
      .replace(/[\u0660-\u0669]/g, function (d) {
        return String.fromCharCode(d.charCodeAt(0) - 0x0660 + 48);
      })
      .replace(/[\u06F0-\u06F9]/g, function (d) {
        return String.fromCharCode(d.charCodeAt(0) - 0x06F0 + 48);
      })
      .replace(/\u066A/g, '%')     // علامة النسبة العربية ٪
      .replace(/\u066B/g, '.')     // الفاصلة العشرية العربية ٫
      .replace(/\u066C/g, ',');    // فاصلة الآلاف العربية ٬
  }

  // هل الكلمة التالية للعدد معدود مؤنث؟
  function arFemAfter(src, pos) {
    var tail = src.substring(pos, pos + 24);
    var m = tail.match(/[\u0621-\u064A]+/);
    var w = m ? m[0] : '';
    var i;
    if (!w) { return false; }
    for (i = 0; i < AR_FEM_UNITS.length; i += 1) {
      if (AR_FEM_UNITS[i] === w) { return true; }
    }
    return false;
  }

  function arNumbers(text) {
    var s = arAsciiDigits(text);
    var prev;

    /* اختصارات الوحدات بعد رقم مباشرة.
       الشرط أن يسبقها رقم، فـ«كم» وحدها تبقى أداة استفهام ولا تُمسّ. */
    s = s.replace(/(\d)\s*km\s*\/\s*h\b/gi, '$1 كيلومتر في الساعة');
    s = s.replace(/(\d)\s*m\s*\/\s*s\b/gi, '$1 متر في الثانية');
    s = s.replace(/(\d)\s*كم\/س\b/g, '$1 كيلومتر في الساعة');
    s = s.replace(/(\d)\s*كم(?![\u0621-\u064A])/g, '$1 كيلومتر');
    s = s.replace(/(\d)\s*(?:كجم|كغم|كغ)(?![\u0621-\u064A])/g, '$1 كيلوجرام');
    s = s.replace(/(\d)\s*سم(?![\u0621-\u064A])/g, '$1 سنتيمتر');
    s = s.replace(/(\d)\s*مم(?![\u0621-\u064A])/g, '$1 مليمتر');
    s = s.replace(/(\d)\s*جم(?![\u0621-\u064A])/g, '$1 جرام');
    s = s.replace(/(\d)\s*م2(?![\u0621-\u064A])/g, '$1 متر مربع');

    // الوقت 14:30 ⇒ «الساعة أربع عشرة والنصف»
    s = s.replace(/(\d{1,2}):(\d{2})(?!\d)/g,
      function (all, hh, mm, off, src) {
        var before = src.charAt(off - 1);
        var ctx = src.substring(off < 14 ? 0 : off - 14, off);
        var h = parseInt(hh, 10);
        var mi = parseInt(mm, 10);
        var lead, base;
        // لا نلمس ما كان جزءاً من سلسلة أطول مثل 12:30:45
        if (before === ':' || (before >= '0' && before <= '9')) { return all; }
        lead = /الساعة\s*$/.test(ctx) ? '' : 'الساعة ';
        base = arNum(h, true);
        if (mi === 0) { return lead + base + ' تماماً'; }
        if (mi === 30) { return lead + base + ' والنصف'; }
        if (mi === 15) { return lead + base + ' والربع'; }
        if (mi === 45) { return lead + arNum(h + 1 > 23 ? 0 : h + 1, true) + ' إلا ربعاً'; }
        return lead + base + ' و' + arNum(mi, true) + ' دقيقة';
      });

    // فواصل الآلاف 1,250 ⇒ 1250 (مع التكرار لأجل 1,234,567)
    do {
      prev = s;
      s = s.replace(/(\d),(\d{3})(?!\d)/g, '$1$2');
    } while (s !== prev);

    // النسبة 45% ⇒ «خمسة وأربعون بالمئة»
    s = s.replace(/(\d+(?:\.\d+)?)\s*%/g, function (all, n) {
      return (n.indexOf('.') >= 0 ? arDec(n, false) : arNum(n, false)) + ' بالمئة';
    });

    // النطاق 5-7 ⇒ «خمسة إلى سبعة»، وبعد «بين» تصير «وسبعة»
    s = s.replace(/(\d+)\s*[-\u2013]\s*(\d+)/g, function (all, a, b, off, src) {
      var ctx = src.substring(off < 10 ? 0 : off - 10, off);
      var join = /بين\s*$/.test(ctx) ? ' و' : ' إلى ';
      return arNum(a, false) + join + arNum(b, false);
    });

    // ما تبقّى من أعداد
    s = s.replace(/\d+(?:\.\d+)?/g, function (num, off, src) {
      var fem = arFemAfter(src, off + num.length);
      return num.indexOf('.') >= 0 ? arDec(num, fem) : arNum(num, fem);
    });
    return s;
  }

  // الكلمات الإنجليزية الشائعة: تُنطق بلكنة مكسورة فتُكتب بحروف عربية
  var AR_EN_MAP = {
    ok: 'أوكي', okay: 'أوكي', wifi: 'واي فاي', email: 'إيميل', link: 'لينك',
    file: 'ملف', download: 'تحميل', upload: 'رفع', app: 'تطبيق',
    update: 'تحديث', online: 'أونلاين', offline: 'أوفلاين',
    password: 'كلمة المرور', username: 'اسم المستخدم', server: 'سيرفر',
    account: 'حساب', message: 'رسالة', settings: 'الإعدادات',
    camera: 'كاميرا', whatsapp: 'واتساب', youtube: 'يوتيوب', google: 'جوجل',
    chatgpt: 'شات جي بي تي', android: 'أندرويد', iphone: 'آيفون',
    ai: 'الذكاء الاصطناعي', pdf: 'بي دي إف', url: 'يو آر إل',
    api: 'إيه بي آي', gb: 'جيجابايت', mb: 'ميجابايت', kb: 'كيلوبايت',
    km: 'كيلومتر', kg: 'كيلوجرام', usb: 'يو إس بي', sms: 'رسالة نصية',
    backup: 'نسخة احتياطية', sync: 'مزامنة', upgrade: 'ترقية',
    login: 'تسجيل الدخول', logout: 'تسجيل الخروج', bluetooth: 'بلوتوث',
    gps: 'جي بي إس', cache: 'الذاكرة المؤقتة', notification: 'إشعار',
    profile: 'الملف الشخصي', chat: 'الدردشة', code: 'كود', python: 'بايثون',
    javascript: 'جافاسكربت', java: 'جافا', html: 'إتش تي إم إل',
    css: 'سي إس إس', github: 'جيتهب', browser: 'المتصفح', search: 'بحث',
    rev: 'ريف', widget: 'ويدجت', token: 'توكن', model: 'نموذج',
    yes: 'نعم', no: 'لا', please: 'لو سمحت', thanks: 'شكراً'
  };
  var AR_LETTER = {
    a: 'إيه', b: 'بي', c: 'سي', d: 'دي', e: 'إي', f: 'إف', g: 'جي',
    h: 'إتش', i: 'آي', j: 'جاي', k: 'كيه', l: 'إل', m: 'إم', n: 'إن',
    o: 'أو', p: 'بي', q: 'كيو', r: 'آر', s: 'إس', t: 'تي', u: 'يو',
    v: 'في', w: 'دبليو', x: 'إكس', y: 'واي', z: 'زد'
  };

  function arEnglish(text) {
    return String(text).replace(/[A-Za-z][A-Za-z'-]*/g, function (w) {
      var low = w.toLowerCase();
      var out, i, c;
      if (Object.prototype.hasOwnProperty.call(AR_EN_MAP, low)) {
        return AR_EN_MAP[low];
      }
      // اختصار كبير قصير مثل CPU يُهجّى حرفاً حرفاً
      if (w === w.toUpperCase() && w.length >= 2 && w.length <= 4
          && /^[A-Z]+$/.test(w)) {
        out = [];
        for (i = 0; i < w.length; i += 1) {
          c = w.charAt(i).toLowerCase();
          out.push(AR_LETTER[c] || c);
        }
        return out.join(' ');
      }
      return w;   // الأسماء العلمية تُترك كما هي
    });
  }

  /** يزيل الإيموجي والرموز التي تُنطق بأسمائها. */
  function arStripSymbols(text) {
    var s = String(text);
    s = s.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, ' ');  // كل ما فوق BMP
    s = s.replace(/[\u2190-\u21FF\u2300-\u23FF\u2460-\u24FF\u25A0-\u27BF]/g, ' ');
    s = s.replace(/[\u2B00-\u2BFF\uFE0F\u200D\u20E3\uFFFD]/g, '');
    s = s.replace(/https?:\/\/\S+/g, ' رابط ');
    s = s.replace(/\bwww\.\S+/g, ' رابط ');
    s = s.replace(/&/g, ' و ').replace(/@/g, ' آت ');
    s = s.replace(/[\^\\{}<>\[\]~]/g, ' ');
    s = s.replace(/°\s*C/g, ' درجة مئوية').replace(/°/g, ' درجة');
    s = s.replace(/\+/g, ' زائد ').replace(/=/g, ' يساوي ');
    return s;
  }

  /** وقفات طبيعية: فاصلة قبل أدوات الربط العاميّة. */
  function arPacing(text) {
    var s = String(text);
    // «الـ تطبيق» بعد تعريب كلمة إنجليزية ⇒ «التطبيق»
    s = s.replace(/\u0627\u0644\u0640\s*(?=\u0627\u0644)/g, '');
    s = s.replace(/\u0627\u0644\u0640\s*(?=[\u0621-\u064A])/g, 'ال');
    s = s.replace(
      /([^\u060C,.!؟\n])\s+(لكن|بس|طيب|يعني|الحقيقة|المهم|عموماً|بصراحة|على فكرة|المفروض)\s+/g,
      '$1، $2 ');
    s = s.replace(/\.{4,}/g, '…');          // الخدمة تتجاهل ما زاد عن ثلاث
    s = s.replace(/\u060C\s*\u060C+/g, '، ');
    s = s.replace(/\s+([\u060C,.؟?!])/g, '$1');
    s = s.replace(/\s{2,}/g, ' ');
    return s.replace(/^\s+|\s+$/g, '');
  }

  /**
   * التطبيع الكامل للنصّ العربي قبل إرساله للخدمة.
   * الترتيب مقصود: الرموز ثم الإنجليزية ثم الأرقام ثم الإيقاع.
   */
  function arSpeakText(text) {
    var s = arStripSymbols(String(text == null ? '' : text));
    s = arEnglish(s);
    s = arNumbers(s);
    return arPacing(s);
  }

  function isArabicVoice(v) {
    return String(v || '').indexOf('ar-') === 0;
  }

  /**
   * حذف حشوات التردّد المكتوبة بالحروف قبل إرسالها لأي محرّك نطق.
   * المحرّكات تقرأ «إممم» حرفاً حرفاً فتخرج «إم إم»، وهو أسوأ من عدمها.
   * نحذفها كلياً ونترك «…» والفاصلة تؤدّيان دور الوقفة والتردّد.
   */
  function stripFillers(text) {
    var s = String(text == null ? '' : text), i, pass,
        BRD = '(^|[\\s\\u060C\\u061B\\u061F,.!?:;\\u2026\\u2014-])',
        AFT = '(?=$|[\\s\\u060C\\u061B\\u061F,.!?:;\\u2026\\u2014-])',
        pats = [
          '[\\u0623\\u0625\\u0627\\u0622\\u0647]\\u0645\\u0645+[\\u0647\\u0629]?',
          '[\\u0622\\u0623\\u0627][\\u0622\\u0627]+\\u0647+',
          '[\\u0622\\u0623\\u0627]\\u0647\\u0647+',
          '[\\u0623\\u0627]\\u0648\\u0648+\\u0647?',
          '[uU]+[hH]+[mM]*',
          '[uU][mM][mM]+',
          '[hH][mM][mM]+',
          '[eE][rR][rR]+',
          '[aA][hH][hH]+'
        ];
    for (pass = 0; pass < 2; pass++) {
      for (i = 0; i < pats.length; i++) {
        s = s.replace(new RegExp(BRD + pats[i] + AFT, 'g'), '$1');
      }
    }
    s = s.replace(/[\u060C,]\s*(?=[\u060C,])/g, '');
    s = s.replace(/\s{2,}/g, ' ');
    s = s.replace(/^[\s\u060C,;:\u061B]+/, '');
    return s.replace(/^\s+|\s+$/g, '');
  }

  /** النصّ المنطوق النهائي: ماركداون ثم الحشوات، وتطبيع عربي للأصوات العربية. */
  function speechText(text, voice) {
    var s = stripFillers(stripMarkdown(text));
    return isArabicVoice(voice) ? arSpeakText(s) : s;
  }

  // تقسيم النص الطويل على حدود الجمل العربية والإنجليزية
  function chunkText(text, maxLen) {
    var limit = maxLen || MAX_CHUNK_CHARS;
    var parts = [];
    var buf = '';
    var lastBoundary = -1;   // آخر موضع في buf يصلح للقطع عنده
    var i, ch, next, isBoundary, cut;
    var sentenceEnd = ['.', '؟', '!', '؛', '،', '\n', '?', ';', ':'];

    for (i = 0; i < text.length; i += 1) {
      ch = text.charAt(i);
      buf += ch;
      isBoundary = inArray(sentenceEnd, ch);
      // لا نقطع داخل عدد عشري مثل 3.5
      if (ch === '.' && i + 1 < text.length) {
        next = text.charAt(i + 1);
        if (next >= '0' && next <= '9') { isBoundary = false; }
      }
      if (isBoundary) { lastBoundary = buf.length; }
      if (buf.length >= limit) {
        // نفضّل القطع عند آخر نهاية جملة داخل الحد، وإلا عند آخر مسافة
        cut = (lastBoundary > limit * 0.4) ? lastBoundary : buf.lastIndexOf(' ');
        if (cut > limit * 0.4) {
          parts.push(buf.substring(0, cut));
          buf = buf.substring(cut);
        } else {
          parts.push(buf);
          buf = '';
        }
        lastBoundary = -1;
      }
    }
    if (buf !== '') { parts.push(buf); }

    // تنظيف وإسقاط المقاطع الفارغة أو التي لا تحوي حروفاً
    var out = [], j, p;
    for (j = 0; j < parts.length; j += 1) {
      p = parts[j].replace(/^\s+|\s+$/g, '');
      if (p !== '' && /[\u0600-\u06FFa-zA-Z0-9]/.test(p)) { out.push(p); }
    }
    return out;
  }

  /* ------------------------------------------- قائمة الأصوات العربية الثابتة */

  /* العربية تُنطَق بمحرّك rev الخاصّ (Supertonic 3 مفتوح المصدر) بصوتين
     اختارهما المالك، والإنجليزية تبقى على الصوتين متعدّدَي اللغات. */
  var ARABIC_VOICES = [
    { id: 'rev-F4',             name: 'صوت امرأة',               locale: 'ar',    gender: 'Female' },
    { id: 'rev-M1',             name: 'صوت رجل',                 locale: 'ar',    gender: 'Male' },
    { id: 'en-US-AvaMultilingualNeural',    name: 'أڤا — متعددة اللغات', locale: 'en-US', gender: 'Female' },
    { id: 'en-US-AndrewMultilingualNeural', name: 'أندرو — متعدد اللغات', locale: 'en-US', gender: 'Male' }
  ];

  /* ----------------------------------------------------- بروتوكول إيدج WS */

  /* ------------------------------------------- جسر المحرّك الأصلي (جافا) */

  var nativePending = {};
  var nativeSeq = 0;

  function nativeReady() {
    return !!(globalScope.Native && typeof globalScope.Native.ttsSynth === 'function');
  }

  // يستدعيها جانب جافا عند جهوز المقطع: window.__tts(id, url, err)
  globalScope.__tts = function (id, url, err) {
    var fn = nativePending[id];
    if (typeof fn === 'function') { fn(err || null, url || ''); }
  };

  /* يطلب تركيب جملة من جافا ثم يقرأ بايتاتها من العنوان الداخلي */
  function nativeSynth(text, voice, rate, pitch, cb) {
    nativeSeq += 1;
    var id = 'n' + nativeSeq + '_' + (Date.now() % 1000000);
    var done = false;
    var handle = {};
    var timer = setTimeout(function () { settle('native-timeout', null); }, CHUNK_TIMEOUT_MS);

    function settle(err, bytes) {
      if (done) { return; }
      done = true;
      clearTimeout(timer);
      delete nativePending[id];
      cb(err, bytes);
    }

    nativePending[id] = function (err, url) {
      if (done) { return; }
      if (err || !url) { settle(err || 'native-error', null); return; }
      var xhr = new XMLHttpRequest();
      xhr.open('GET', url, true);
      xhr.responseType = 'arraybuffer';
      xhr.onload = function () {
        if (xhr.status && (xhr.status < 200 || xhr.status >= 300)) {
          settle('native-http-' + xhr.status, null);
          return;
        }
        var bytes = new Uint8Array(xhr.response || new ArrayBuffer(0));
        if (bytes.length < 512) { settle('native-empty', null); return; }
        settle(null, bytes);
      };
      xhr.onerror = function () { settle('native-fetch', null); };
      try { xhr.send(); } catch (e) { settle('native-fetch', null); }
    };

    try {
      /* الجسر الموسّع يمرّر الحدّة أيضاً. القديم لا يعرفها، ولأن تحديث
         الواجهة يصل عن بُعد قبل تحديث الحزمة نفحص وجوده قبل ندائه. */
      if (typeof globalScope.Native.ttsSynth2 === 'function') {
        globalScope.Native.ttsSynth2(id, text, voice, rate, pitch || '+0Hz');
      } else {
        globalScope.Native.ttsSynth(id, text, voice, rate);
      }
    } catch (e2) {
      settle('native-call', null);
    }

    handle.abort = function () { settle('stopped', null); };
    return handle;
  }

  function buildWssUrl() {
    return WSS_BASE + '&ConnectionId=' + connectId() +
      '&Sec-MS-GEC=' + generateSecMsGec() +
      '&Sec-MS-GEC-Version=' + GEC_VERSION;
  }

  function speechConfigMessage() {
    return 'X-Timestamp:' + dateToString() + '\r\n' +
      'Content-Type:application/json; charset=utf-8\r\n' +
      'Path:speech.config\r\n\r\n' +
      '{"context":{"synthesis":{"audio":{"metadataoptions":{' +
      '"sentenceBoundaryEnabled":"true","wordBoundaryEnabled":"false"},' +
      '"outputFormat":"' + OUTPUT_FORMAT + '"}}}}\r\n';
  }

  function ssmlMessage(text, voice, rate, pitch, volume) {
    var ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'>" +
      "<voice name='" + voice + "'>" +
      "<prosody pitch='" + pitch + "' rate='" + rate + "' volume='" + volume + "'>" +
      escapeSsml(text) +
      '</prosody></voice></speak>';
    // لاحظ حرف Z الزائد بعد الطابع الزمني: خصوصية في خادم مايكروسوفت
    return 'X-RequestId:' + connectId() + '\r\n' +
      'Content-Type:application/ssml+xml\r\n' +
      'X-Timestamp:' + dateToString() + 'Z\r\n' +
      'Path:ssml\r\n\r\n' + ssml;
  }

  // قراءة قيمة ترويسة Path من إطار نصي أو ثنائي
  function headerPath(headerText) {
    var m = /Path:\s*([^\r\n]+)/.exec(headerText);
    return m ? m[1] : '';
  }

  // تحويل ArrayBuffer إلى نص لاتيني لقراءة الترويسات فقط
  function latin1(bytes, from, to) {
    var s = '', i;
    for (i = from; i < to; i += 1) { s += String.fromCharCode(bytes[i]); }
    return s;
  }

  /* يطلب تركيب مقطع واحد ويعيد Uint8Array عبر النداء cb(err, bytes).
     يعيد كائناً فيه abort() لإلغاء الطلب في أي لحظة. */
  function synthChunk(text, voice, rate, pitch, volume, cb) {
    // المسار المفضّل: المحرّك الأصلي في جافا.
    // سبب وجوده: خادم مايكروسوفت يرفض المصافحة (403) ما لم تحمل الترويسة
    // User-Agent بصمة إيدج لسطح المكتب، و WebSocket في المتصفح لا يسمح
    // بتخصيص الترويسات، فكان كل نطق داخل التطبيق يسقط إلى صوت جوجل الآلي.
    if (nativeReady()) {
      return nativeSynth(text, voice, rate, pitch, cb);
    }
    /* خارج التطبيق لا يوجد جسر جافا ولا محرّك rev، فنستبدل بصوت عربي
       مكافئ حتى تبقى المعاينة في المتصفح عاملة. */
    if (voice && voice.indexOf('rev-') === 0) {
      voice = (voice === 'rev-M1') ? 'ar-JO-TaimNeural' : 'ar-JO-SanaNeural';
    }
    var handle = { aborted: false, ws: null, timer: null };
    var buffers = [];
    var total = 0;
    var done = false;

    function finish(err, bytes) {
      if (done) { return; }
      done = true;
      if (handle.timer) { clearTimeout(handle.timer); handle.timer = null; }
      if (handle.ws) {
        try { handle.ws.onmessage = null; handle.ws.onerror = null; handle.ws.onclose = null; } catch (e1) {}
        try { if (handle.ws.readyState <= 1) { handle.ws.close(); } } catch (e2) {}
        handle.ws = null;
      }
      cb(err, bytes);
    }

    handle.abort = function () {
      handle.aborted = true;
      finish('stopped', null);
    };

    var ws;
    try {
      ws = new WebSocket(buildWssUrl());
    } catch (e) {
      finish('ws-create-failed', null);
      return handle;
    }
    handle.ws = ws;
    ws.binaryType = 'arraybuffer';

    handle.timer = setTimeout(function () { finish('timeout', null); }, CHUNK_TIMEOUT_MS);

    ws.onopen = function () {
      try {
        ws.send(speechConfigMessage());
        ws.send(ssmlMessage(text, voice, rate, pitch, volume));
      } catch (e) {
        finish('send-failed', null);
      }
    };

    ws.onmessage = function (ev) {
      var data = ev.data, bytes, headerLength, path, payload;
      if (typeof data === 'string') {
        path = headerPath(data);
        if (path === 'turn.end') {
          if (total === 0) { finish('no-audio', null); return; }
          var merged = new Uint8Array(total);
          var off = 0, i;
          for (i = 0; i < buffers.length; i += 1) { merged.set(buffers[i], off); off += buffers[i].length; }
          finish(null, merged);
        }
        return;
      }
      // إطار ثنائي: أول بايتين = طول الترويسة، ثم الترويسة ثم \r\n ثم الصوت
      bytes = new Uint8Array(data);
      if (bytes.length < 2) { return; }
      headerLength = (bytes[0] << 8) | bytes[1];
      if (headerLength + 2 > bytes.length) { return; }
      path = headerPath(latin1(bytes, 2, Math.min(headerLength + 2, bytes.length)));
      if (path === 'audio') {
        payload = bytes.subarray(headerLength + 2);
        if (payload.length > 0) {
          buffers.push(payload);
          total += payload.length;
        }
      }
    };

    ws.onerror = function () {
      // المتصفح لا يكشف رمز HTTP، لذا 403 يظهر كخطأ عام ثم إغلاق
      finish('ws-error', null);
    };

    ws.onclose = function (ev) {
      if (done) { return; }
      if (ev && ev.code === 1007) { finish('ssml-rejected', null); return; }
      if (total > 0) {
        var merged = new Uint8Array(total);
        var off = 0, i;
        for (i = 0; i < buffers.length; i += 1) { merged.set(buffers[i], off); off += buffers[i].length; }
        finish(null, merged);
        return;
      }
      finish('ws-closed-' + (ev ? ev.code : '0'), null);
    };

    return handle;
  }

  /* مقطع مع إعادة محاولة واحدة بتوكن جديد عند الفشل غير المقصود */
  function synthChunkRetry(text, voice, rate, pitch, volume, state, cb) {
    var current = synthChunk(text, voice, rate, pitch, volume, function (err, bytes) {
      if (!err) { cb(null, bytes); return; }
      if (err === 'stopped' || state.stopped) { cb('stopped', null); return; }
      // محاولة ثانية وأخيرة: عنوان جديد يعني توكن Sec-MS-GEC جديداً
      state.active = synthChunk(text, voice, rate, pitch, volume, function (err2, bytes2) {
        if (!err2) { cb(null, bytes2); return; }
        if (err2 === 'stopped' || state.stopped) { cb('stopped', null); return; }
        cb(err2, null);
      });
    });
    state.active = current;
    return current;
  }

  /* ------------------------------- المسار الاحتياطي: نطق ترجمة جوجل (MP3) */
  /* يُستعمل فقط إن توقفت خدمة إيدج عن قبول البروتوكول نهائياً.
     ملاحظتان مُختبرتان:
     1) النقطة لا ترسل Access-Control-Allow-Origin، لذا لا يمكن قراءة بايتاتها
        بـ XHR أو fetch من صفحة ويب؛ نشغّل العنوان مباشرة في عنصر <audio>.
     2) إن أُرسلت ترويسة Referer يردّ الخادم بـ 404 نصّي، فيحجبه المتصفح
        (ERR_BLOCKED_BY_ORB). الحل: referrerpolicy="no-referrer" على العنصر. */

  var FALLBACK_ENABLED = true;

  // تقسيم إضافي بحد 190 محرفاً كما تشترط نقطة ترجمة جوجل
  function googleUrls(text) {
    var parts = chunkText(text, GOOGLE_MAX_CHARS);
    var urls = [], i, p;
    for (i = 0; i < parts.length; i += 1) {
      p = parts[i];
      while (p.length > GOOGLE_MAX_CHARS) {
        urls.push('https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=' +
                  encodeURIComponent(p.substring(0, GOOGLE_MAX_CHARS)));
        p = p.substring(GOOGLE_MAX_CHARS);
      }
      if (p !== '') {
        urls.push('https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=' +
                  encodeURIComponent(p));
      }
    }
    return urls;
  }

  // تشغيل مقاطع جوجل بالتسلسل؛ cb(err, {ms, bytes:0, engine:'google'})
  function googleSpeak(text, cb) {
    var urls = googleUrls(text);
    var index = 0;
    var totalMs = 0;
    if (urls.length === 0) { cb('empty-text', null); return; }
    function next() {
      if (state.stopped) { cb('stopped', null); return; }
      if (index >= urls.length) { cb(null, { ms: totalMs, bytes: 0, engine: 'google' }); return; }
      var audio = document.createElement('audio');
      var finished = false;
      // بلا Referer وإلا ردّ الخادم 404 ونصّاً فيحجبه المتصفح
      audio.setAttribute('referrerpolicy', 'no-referrer');
      audio.preload = 'auto';
      audio.style.display = 'none';
      if (document.body) { document.body.appendChild(audio); }
      state.audio = audio;
      audio.src = urls[index];
      index += 1;
      function cleanup() {
        try { if (audio.parentNode) { audio.parentNode.removeChild(audio); } } catch (e) {}
      }
      audio.onended = function () {
        if (finished) { return; }
        finished = true;
        levelStop();
        totalMs += Math.round((audio.duration || 0) * 1000);
        cleanup();
        next();
      };
      audio.onerror = function () {
        if (finished) { return; }
        finished = true;
        levelStop();
        cleanup();
        cb('gtts-error', null);
      };
      var pr;
      try { pr = audio.play(); } catch (e2) { finished = true; cleanup(); cb('gtts-play', null); return; }
      // بلا بايتات: يُستعمل المغلّف التركيبي فالمصدر عبر الشبكة مباشرة
      levelStart(audio, null);
      if (pr && typeof pr['catch'] === 'function') {
        pr['catch'](function () {
          if (finished) { return; }
          finished = true;
          levelStop();
          cleanup();
          cb('gtts-blocked', null);
        });
      }
    }
    next();
  }

  /* ------------------------------------------- مغلّف سعة الصوت أثناء النطق */
  /* الهدف: تحريك الشكل والضباب في الواجهة الصوتية حسب قوّة الكلام الفعلية.
     الطريقة: نفكّ ترميز نسخة من بايتات المقطع في AudioContext منفصل ونحسب
     مغلّف سعة مسبقاً (نحو 60 قيمة لكل ثانية)، ثم تقرأ حلقة rAF موضع
     التشغيل وتنشر القيمة المقابلة. لا نمسّ مسار الصوت نفسه إطلاقاً
     (لا createMediaElementSource) حتى لا نخاطر بكتم الصوت على أندرويد. */

  var LEVEL_HZ = 60;        // عدد قيم المغلّف في الثانية الواحدة
  var levelCb = null;       // ردّ النداء الذي يستقبل المستوى 0..1
  var levelRaf = 0;         // مقبض حلقة النشر
  var levelCtx = null;      // سياق التحليل (يُنشأ مرّة واحدة ويُعاد استخدامه)
  var levelEnv = null;      // المغلّف المحسوب للمقطع الجاري
  var levelAudio = null;    // عنصر الصوت الجاري
  var levelPhase = 0;       // طور المغلّف التركيبي الاحتياطي
  var levelVal = 0;         // آخر قيمة منشورة (منعَّمة)

  function levelEmit(v) {
    if (!(v >= 0)) { v = 0; }
    if (v > 1) { v = 1; }
    // صعود سريع وهبوط أبطأ: يعطي إحساس النبض الطبيعي للكلام
    levelVal += (v - levelVal) * (v > levelVal ? 0.55 : 0.16);
    if (levelVal < 0.0015) { levelVal = 0; }
    if (typeof levelCb === 'function') {
      try { levelCb(levelVal); } catch (e) {}
    }
  }

  function levelContext() {
    if (levelCtx) { return levelCtx; }
    var Ctor = globalScope.AudioContext || globalScope.webkitAudioContext;
    if (!Ctor) { return null; }
    try { levelCtx = new Ctor(); } catch (e) { levelCtx = null; }
    return levelCtx;
  }

  /* يحوّل عيّنات القناة الأولى إلى مغلّف سعة مطبَّع 0..1 */
  function levelBuild(buf) {
    var ch = buf.getChannelData(0);
    var rate = buf.sampleRate || 44100;
    var step = Math.round(rate / LEVEL_HZ);
    if (step < 1) { step = 1; }
    var n = Math.floor(ch.length / step);
    if (n < 1) { return null; }
    var out = new Float32Array(n);
    var peak = 0.0001;
    var i, j, end, sum, cnt, v;
    for (i = 0; i < n; i += 1) {
      sum = 0; cnt = 0;
      end = (i + 1) * step;
      // أخذ عيّنة كل 3 نقاط يكفي ويخفّض الكلفة إلى الثلث
      for (j = i * step; j < end; j += 3) {
        v = ch[j]; sum += v * v; cnt += 1;
      }
      v = cnt ? Math.sqrt(sum / cnt) : 0;
      out[i] = v;
      if (v > peak) { peak = v; }
    }
    for (i = 0; i < n; i += 1) {
      // منحنى 0.7 يرفع المقاطع المتوسّطة ويُبقي القمم مميّزة
      out[i] = Math.pow(out[i] / peak, 0.7);
    }
    return out;
  }

  function levelTick() {
    if (!levelAudio) { levelRaf = 0; return; }
    levelRaf = globalScope.requestAnimationFrame(levelTick);
    var a = levelAudio;
    if (a.paused || a.ended) { levelEmit(0); return; }
    if (levelEnv && levelEnv.length) {
      var i = Math.floor((a.currentTime || 0) * LEVEL_HZ);
      if (i < 0) { i = 0; }
      if (i >= levelEnv.length) { i = levelEnv.length - 1; }
      levelEmit(levelEnv[i]);
    } else {
      // احتياطي: نبض تركيبي يبقي الحركة حيّة لو تعذّر فكّ الترميز
      levelPhase += 0.06;
      var t = levelPhase;
      levelEmit(0.40 + 0.26 * Math.sin(t * 5.1) + 0.16 * Math.sin(t * 11.3 + 1.1) +
                0.10 * Math.sin(t * 2.2 + 0.7));
    }
  }

  function levelStop() {
    if (levelRaf && globalScope.cancelAnimationFrame) {
      try { globalScope.cancelAnimationFrame(levelRaf); } catch (e) {}
    }
    levelRaf = 0;
    levelAudio = null;
    levelEnv = null;
    if (levelVal !== 0 || typeof levelCb === 'function') {
      levelVal = 0;
      if (typeof levelCb === 'function') { try { levelCb(0); } catch (e2) {} }
    }
  }

  /* يبدأ نشر المستوى لعنصر صوت؛ bytes اختيارية (Uint8Array) للتحليل الدقيق */
  function levelStart(audio, bytes) {
    levelStop();
    if (typeof levelCb !== 'function') { return; }
    if (!globalScope.requestAnimationFrame) { return; }
    levelAudio = audio;
    levelEnv = null;
    levelPhase = Math.random() * 10;
    var ctx = bytes ? levelContext() : null;
    if (ctx && bytes.buffer) {
      try {
        var copy = bytes.buffer.slice(bytes.byteOffset,
                                      bytes.byteOffset + bytes.byteLength);
        var mine = audio;
        ctx.decodeAudioData(copy, function (buf) {
          if (levelAudio !== mine) { return; }
          try { levelEnv = levelBuild(buf); } catch (e) { levelEnv = null; }
        }, function () { levelEnv = null; });
      } catch (e) { levelEnv = null; }
    }
    levelRaf = globalScope.requestAnimationFrame(levelTick);
  }

  /* ------------------------------------------------------- حالة التشغيل */

  var state = {
    stopped: false,
    busy: false,
    active: null,     // مقبض المقطع الجاري تركيبه
    audio: null,      // عنصر الصوت الحالي
    urls: [],         // عناوين blob التي يجب تحريرها لاحقاً
    cb: null          // نداء المستخدم المعلّق
  };

  function releaseUrls() {
    var i;
    for (i = 0; i < state.urls.length; i += 1) {
      try { URL.revokeObjectURL(state.urls[i]); } catch (e) {}
    }
    state.urls = [];
  }

  function finishSession(err, info) {
    var cb = state.cb;
    state.cb = null;
    state.busy = false;
    state.active = null;
    levelStop();
    if (state.audio) {
      try { state.audio.pause(); } catch (e) {}
      state.audio = null;
    }
    releaseUrls();
    if (typeof cb === 'function') {
      // التأجيل لتفادي استدعاء النداء داخل معالج حدث
      setTimeout(function () { cb(err || null, info || null); }, 0);
    }
  }

  function makeBlobUrl(bytes) {
    var blob = new Blob([bytes], { type: 'audio/mpeg' });
    var url = URL.createObjectURL(blob);
    state.urls.push(url);
    return url;
  }

  /* تشغيل مقطع صوتي واحد والعودة عند انتهائه */
  function playBytes(bytes, cb) {
    var url = makeBlobUrl(bytes);
    var audio = new Audio();
    var called = false;
    function once(err, ms) {
      if (called) { return; }
      called = true;
      levelStop();
      cb(err, ms);
    }
    state.audio = audio;
    audio.src = url;
    audio.preload = 'auto';
    audio.onended = function () {
      var ms = Math.round((audio.duration || 0) * 1000);
      if (!ms || !isFinite(ms)) { ms = Math.round(bytes.length * 8000 / BITRATE_BPS); }
      once(null, ms);
    };
    audio.onerror = function () { once('play-error', 0); };
    var playPromise;
    try {
      playPromise = audio.play();
    } catch (e) {
      once('play-blocked', 0);
      return;
    }
    levelStart(audio, bytes);
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise['catch'](function () { once('play-blocked', 0); });
    }
  }

  /* ---------------------------------------------------- واجهة speak/synth */

  /* المحرّك المشترك: يقسّم النص، يركّب المقاطع بالتوازي الخفيف
     (تركيب المقطع التالي أثناء تشغيل الحالي) ثم يشغّلها بالترتيب. */
  function run(text, opts, playIt, cb) {
    var callback = (typeof cb === 'function') ? cb : function () {};
    var voice = opt(opts, 'voice', DEFAULT_VOICE);
    var rate = tuneOf(voice, 'rate', opt(opts, 'rate', '+0%'));
    var pitch = tuneOf(voice, 'pitch', opt(opts, 'pitch', '+0Hz'));
    var volume = opt(opts, 'volume', '+0%');
    var clean = speechText(text, voice);
    var chunks, results, totalBytes = 0, totalMs = 0;
    var fetchIndex = 0, playIndex = 0;
    var playing = false;
    var sessionId;

    if (clean === '') { callback('empty-text', null); return; }

    // جلسة جديدة تُنهي أي جلسة سابقة
    stopInternal(true);
    state.stopped = false;
    state.busy = true;
    state.cb = callback;
    sessionId = state.session = (state.session || 0) + 1;
    chunks = chunkText(clean, MAX_CHUNK_CHARS);
    results = [];

    function stale() { return state.stopped || sessionId !== state.session; }

    // فشل إيدج نهائياً: في وضع التشغيل نجرب مسار جوجل الاحتياطي بدل الصمت
    function edgeFailed(err) {
      if (stale()) { return; }
      if (playIt && FALLBACK_ENABLED && totalBytes === 0 && err !== 'stopped' && err !== 'empty-text') {
        googleSpeak(clean, function (gerr, ginfo) {
          if (stale()) { return; }
          if (gerr) { finishSession(err, null); return; }
          finishSession(null, ginfo);
        });
        return;
      }
      finishSession(err === 'stopped' ? 'stopped' : err, null);
    }

    // جلب المقطع التالي إن وُجد
    function fetchNext() {
      if (stale() || fetchIndex >= chunks.length) { return; }
      var myIndex = fetchIndex;
      fetchIndex += 1;
      synthChunkRetry(chunks[myIndex], voice, rate, pitch, volume, state, function (err, bytes) {
        if (stale()) { return; }
        if (err) {
          edgeFailed(err);
          return;
        }
        results[myIndex] = bytes;
        totalBytes += bytes.length;
        // نبدأ تحميل المقطع التالي فوراً حتى يستمر الصوت بلا فجوة
        fetchNext();
        pump();
      });
    }

    // تشغيل المقاطع الجاهزة بالترتيب
    function pump() {
      if (stale() || playing) { return; }
      if (playIndex >= chunks.length) {
        finishSession(null, { ms: totalMs, bytes: totalBytes });
        return;
      }
      var bytes = results[playIndex];
      if (!bytes) { return; }   // لم يجهز بعد؛ سنُستدعى مجدداً عند جهوزه
      playing = true;
      playBytes(bytes, function (err, ms) {
        playing = false;
        if (stale()) { return; }
        if (err) { finishSession(err, null); return; }
        totalMs += ms;
        playIndex += 1;
        pump();
      });
    }

    // وضع «التركيب فقط»: نجمع كل المقاطع ثم نعيد blob واحداً
    function collect() {
      if (stale()) { return; }
      var i, merged, off;
      for (i = 0; i < chunks.length; i += 1) { if (!results[i]) { return; } }
      merged = new Uint8Array(totalBytes);
      off = 0;
      for (i = 0; i < chunks.length; i += 1) { merged.set(results[i], off); off += results[i].length; }
      var url = makeBlobUrl(merged);
      var cbLocal = state.cb;
      state.cb = null;
      state.busy = false;
      state.active = null;
      // لا نحرّر العنوان هنا لأن المتصل سيستعمله؛ يحرّره عند stop() التالي
      if (typeof cbLocal === 'function') {
        setTimeout(function () {
          cbLocal(null, {
            blobUrl: url,
            bytes: merged.length,
            mime: 'audio/mpeg',
            ms: Math.round(merged.length * 8000 / BITRATE_BPS),
            chunks: chunks.length
          });
        }, 0);
      }
    }

    if (!playIt) {
      // تركيب فقط: نجلب المقاطع بالتسلسل ثم ندمجها
      var seq = function () {
        if (stale()) { return; }
        if (fetchIndex >= chunks.length) { collect(); return; }
        var myIndex = fetchIndex;
        fetchIndex += 1;
        synthChunkRetry(chunks[myIndex], voice, rate, pitch, volume, state, function (err, bytes) {
          if (stale()) { return; }
          if (err) { finishSession(err === 'stopped' ? 'stopped' : err, null); return; }
          results[myIndex] = bytes;
          totalBytes += bytes.length;
          seq();
        });
      };
      seq();
      return;
    }

    // التشغيل: نبدأ بمقطعين متتاليين حتى لا تحدث فجوة بين المقاطع
    fetchNext();
    if (chunks.length > 1) { fetchNext(); }
  }

  // الإيقاف الداخلي: silent = لا تستدعِ النداء المعلّق
  function stopInternal(silent) {
    state.stopped = true;
    state.session = (state.session || 0) + 1;
    stream = null;
    levelStop();
    if (state.active && typeof state.active.abort === 'function') {
      var a = state.active;
      state.active = null;
      a.aborted = true;
      try {
        if (a.timer) { clearTimeout(a.timer); }
        if (a.ws) {
          a.ws.onmessage = null; a.ws.onerror = null; a.ws.onclose = null;
          if (a.ws.readyState <= 1) { a.ws.close(); }
          a.ws = null;
        }
      } catch (e) {}
    }
    if (state.audio) {
      try { state.audio.pause(); state.audio.src = ''; } catch (e2) {}
      state.audio = null;
    }
    var cb = state.cb;
    state.cb = null;
    state.busy = false;
    releaseUrls();
    if (!silent && typeof cb === 'function') {
      setTimeout(function () { cb('stopped', null); }, 0);
    }
  }

  /* --------------------------------------------------------- قائمة الأصوات */

  var voicesCache = null;

  /* ------------------------------------------------- وضع البثّ (نطق تدريجي)
     يبدأ النطق فور اكتمال أول جملة من رد النموذج بدل انتظار الرد كاملاً،
     وهو سبب التأخير الطويل في النسخة السابقة. */

  var stream = null;
  var SENT_MARKS = '.؟!?\n…؛;:';
  var MIN_SENT = 14;
  var MAX_SENT = 200;

  /* يعيد طول أول جملة مكتملة داخل المخزن، أو صفراً إن لم تكتمل بعد */
  function nextCut(buf) {
    var i, ch, sp;
    for (i = 0; i < buf.length; i += 1) {
      ch = buf.charAt(i);
      if (SENT_MARKS.indexOf(ch) >= 0 && (i + 1) >= MIN_SENT) {
        // لا نقطع داخل رقم عشري مثل 3.5
        if (ch === '.' && i + 1 < buf.length && buf.charAt(i + 1) >= '0' && buf.charAt(i + 1) <= '9') {
          continue;
        }
        return i + 1;
      }
      if (i >= MAX_SENT) {
        sp = buf.lastIndexOf(' ', MAX_SENT);
        return (sp > MIN_SENT) ? (sp + 1) : MAX_SENT;
      }
    }
    return 0;
  }

  function streamStale(sid) {
    return state.stopped || !stream || stream.sid !== sid || sid !== state.session;
  }

  function streamFetch() {
    if (!stream || stream.fetching || !stream.queue.length) { return; }
    var sid = stream.sid;
    var txt = stream.queue.shift();
    var slot = { done: false, bytes: null };
    stream.audio.push(slot);
    stream.fetching = 1;
    if (stream.useGoogle) {
      slot.google = txt;
      slot.done = true;
      stream.fetching = 0;
      streamPlay();
      streamFetch();
      return;
    }
    synthChunkRetry(txt, stream.voice, stream.rate, stream.pitch, stream.volume, state,
      function (err, bytes) {
        if (streamStale(sid)) { return; }
        stream.fetching = 0;
        if (err) {
          if (err === 'stopped') { return; }
          // فشل إيدج: ننتقل للمسار الاحتياطي لبقية الجلسة
          stream.useGoogle = FALLBACK_ENABLED;
          slot.google = stream.useGoogle ? txt : null;
          slot.done = true;
        } else {
          slot.bytes = bytes;
          stream.bytes += bytes.length;
          slot.done = true;
        }
        streamFetch();
        streamPlay();
      });
  }

  function streamPlay() {
    if (!stream || stream.playing) { return; }
    var slot = stream.audio.length ? stream.audio[0] : null;
    if (!slot || !slot.done) { streamCheckEnd(); return; }
    stream.audio.shift();
    var sid = stream.sid;
    if (slot.google) {
      stream.playing = true;
      googleSpeak(slot.google, function () {
        if (streamStale(sid)) { return; }
        stream.playing = false;
        streamFetch();
        streamPlay();
      });
      return;
    }
    if (!slot.bytes) { streamPlay(); return; }
    stream.playing = true;
    playBytes(slot.bytes, function () {
      if (streamStale(sid)) { return; }
      stream.playing = false;
      streamFetch();
      streamPlay();
    });
  }

  function streamCheckEnd() {
    if (!stream) { return; }
    if (stream.ended && !stream.queue.length && !stream.fetching
        && !stream.audio.length && !stream.playing) {
      var bytes = stream.bytes;
      stream = null;
      finishSession(null, { bytes: bytes, mode: 'stream' });
    }
  }

  function streamQueue(sentence) {
    var clean = speechText(sentence, stream.voice);
    if (clean === '') { return; }
    stream.queue.push(clean);
    streamFetch();
  }

  function streamBegin(opts, cb) {
    stopInternal(true);
    state.stopped = false;
    state.busy = true;
    state.cb = (typeof cb === 'function') ? cb : null;
    state.session = (state.session || 0) + 1;
    stream = {
      sid: state.session,
      voice: opt(opts, 'voice', DEFAULT_VOICE),
      rate: '+0%',
      pitch: '+0Hz',
      volume: opt(opts, 'volume', '+0%'),
      pend: '',
      queue: [],
      audio: [],
      fetching: 0,
      playing: false,
      ended: false,
      useGoogle: false,
      bytes: 0
    };
    stream.rate = tuneOf(stream.voice, 'rate', opt(opts, 'rate', '+0%'));
    stream.pitch = tuneOf(stream.voice, 'pitch', opt(opts, 'pitch', '+0Hz'));
  }

  function streamPush(text) {
    if (!stream || state.stopped) { return; }
    stream.pend += String(text || '');
    var cut = nextCut(stream.pend);
    while (cut > 0) {
      streamQueue(stream.pend.substring(0, cut));
      stream.pend = stream.pend.substring(cut);
      cut = nextCut(stream.pend);
    }
  }

  function streamEnd() {
    if (!stream) { return; }
    if (stream.pend) {
      streamQueue(stream.pend);
      stream.pend = '';
    }
    stream.ended = true;
    streamFetch();
    streamPlay();
    streamCheckEnd();
  }

  /* تدفئة الاتصال: مصافحة مبكرة مع الخدمة حتى لا يدفع المستخدم كلفتها
     عند أول جملة حقيقية (تقلّل زمن أول صوت بوضوح). */
  function warmup(voice) {
    try {
      if (nativeReady()) {
        if (typeof globalScope.Native.ttsWarm === 'function') { globalScope.Native.ttsWarm(); }
        return;
      }
      var st = { stopped: false, active: null };
      synthChunk('مرحبا', voice || DEFAULT_VOICE, '+0%', '+0Hz', '-100%', function () {});
    } catch (e) {}
  }

  function voices(cb) {
    var callback = (typeof cb === 'function') ? cb : function () {};
    if (voicesCache) { setTimeout(function () { callback(null, voicesCache); }, 0); return; }
    var xhr = new XMLHttpRequest();
    xhr.open('GET', VOICES_URL, true);
    xhr.timeout = CHUNK_TIMEOUT_MS;
    xhr.onload = function () {
      if (xhr.status < 200 || xhr.status >= 300) {
        callback('http-' + xhr.status, ARABIC_VOICES);
        return;
      }
      var raw, out = [], i, v;
      try { raw = JSON.parse(xhr.responseText); } catch (e) { callback('bad-json', ARABIC_VOICES); return; }
      if (!raw || typeof raw.length !== 'number') { callback('bad-list', ARABIC_VOICES); return; }
      for (i = 0; i < raw.length; i += 1) {
        v = raw[i];
        out.push({
          id: v.ShortName || v.Name || '',
          name: v.FriendlyName || v.LocaleName || v.ShortName || '',
          locale: v.Locale || '',
          gender: v.Gender || ''
        });
      }
      voicesCache = out;
      callback(null, out);
    };
    xhr.onerror = function () { callback('net-error', ARABIC_VOICES); };
    xhr.ontimeout = function () { callback('timeout', ARABIC_VOICES); };
    try { xhr.send(null); } catch (e3) { callback('send-failed', ARABIC_VOICES); }
  }

  /* --------------------------------------------------------- التصدير العام */

  globalScope.ZTTS = {
    // تركيب النص وتشغيله فوراً؛ النداء يُستدعى مرة واحدة بعد انتهاء آخر مقطع
    speak: function (text, opts, cb) {
      if (typeof opts === 'function') { cb = opts; opts = null; }
      run(text, opts, true, cb);
    },
    // تركيب بدون تشغيل: يعيد blobUrl يمكن إسناده لعنصر <audio>
    synth: function (text, opts, cb) {
      if (typeof opts === 'function') { cb = opts; opts = null; }
      run(text, opts, false, cb);
    },
    // إيقاف فوري؛ النداء المعلّق يُستدعى بالخطأ 'stopped'
    stop: function () { stopInternal(false); },
    // تسجيل مستقبل لمستوى الصوت أثناء النطق (0..1)؛ مرّر null للإلغاء
    onLevel: function (fn) {
      levelCb = (typeof fn === 'function') ? fn : null;
      if (!levelCb) { levelStop(); }
    },
    // وضع البثّ: ابدأ جلسة، ادفع النص تدريجياً، ثم أعلن الانتهاء
    streamStart: function (opts, cb) { streamBegin(opts, cb); },
    streamPush: function (text) { streamPush(text); },
    streamEnd: function () { streamEnd(); },
    // مصافحة مبكرة لتقليل زمن أول صوت
    warmup: warmup,
    // هل يوجد نطق أو تركيب جارٍ؟
    speaking: function () { return !!state.busy; },
    // قائمة الأصوات من الخدمة مع تخزين مؤقت
    voices: voices,
    // قائمة احتياطية ثابتة بأسماء عربية
    arabicVoices: ARABIC_VOICES,
    // الإيقاع الموصى به لكل صوت
    tune: function (v) { return VOICE_TUNE[v] || null; },
    // مكشوفة للاختبار والتشخيص فقط
    _token: generateSecMsGec,
    _chunk: chunkText,
    _clean: stripMarkdown,
    _speech: speechText,
    _arSpeak: arSpeakText,
    _fillers: stripFillers,
    _arNum: arNum,
    version: '1.1.0'
  };
}(typeof window !== 'undefined' ? window : this));
