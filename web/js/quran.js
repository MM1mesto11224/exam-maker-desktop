/* البحث في القرآن الكريم — يعمل دون إنترنت.
   النص يُقرأ من الملف المضمَّن data/quran-uthmani.txt (صيغة Tanzil: رقم السورة|رقم الآية|النص)
   أو من ملف يختاره المستخدم ويُحفظ في IndexedDB. انظر data/README.md.
   تصحيحات الاستيراد (نسخة سطح المكتب):
   - القراءة لا تعتمد على fetch وحده (يفشل مع file://)؛ يوجد مسار احتياطي عبر window.desktop.readQuran.
   - إزالة BOM وفكّ UTF-16 وأسطر CRLF، وقبول فواصل ومسافات زائدة.
   - فصل البسملة بالكلمات لا بمطابقة النص الحرفية، فلا تتأثر بفروق الترميز.
   - توحيد صلوٰة/زكوٰة/حيوٰة مع صلاة/زكاة/حياة، وإهمال الهمزة المنفردة (قرءان = قرآن).
   - ملف محفوظ تالف لا يحجب النسخة المضمَّنة؛ ورسائل الخطأ تُظهر السبب. */
"use strict";
window.EM = window.EM || {};

EM.SURAHS = ["الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس", "هود", "يوسف", "الرعد", "إبراهيم", "الحجر", "النحل", "الإسراء", "الكهف", "مريم", "طه", "الأنبياء", "الحج", "المؤمنون", "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم", "لقمان", "السجدة", "الأحزاب", "سبأ", "فاطر", "يس", "الصافات", "ص", "الزمر", "غافر", "فصلت", "الشورى", "الزخرف", "الدخان", "الجاثية", "الأحقاف", "محمد", "الفتح", "الحجرات", "ق", "الذاريات", "الطور", "النجم", "القمر", "الرحمن", "الواقعة", "الحديد", "المجادلة", "الحشر", "الممتحنة", "الصف", "الجمعة", "المنافقون", "التغابن", "الطلاق", "التحريم", "الملك", "القلم", "الحاقة", "المعارج", "نوح", "الجن", "المزمل", "المدثر", "القيامة", "الإنسان", "المرسلات", "النبأ", "النازعات", "عبس", "التكوير", "الانفطار", "المطففين", "الانشقاق", "البروج", "الطارق", "الأعلى", "الغاشية", "الفجر", "البلد", "الشمس", "الليل", "الضحى", "الشرح", "التين", "العلق", "القدر", "البينة", "الزلزلة", "العاديات", "القارعة", "التكاثر", "العصر", "الهمزة", "الفيل", "قريش", "الماعون", "الكوثر", "الكافرون", "النصر", "المسد", "الإخلاص", "الفلق", "الناس"];

EM.quran = (function () {
  let verses = null;           // [[surah, ayah, text, normalized]]
  const DB = "examMakerQuran", ST = "files";
  const BISM_WORDS = 4;        // بسم الله الرحمن الرحيم

  /* توحيد النص للبحث: إزالة التشكيل وتوحيد صور الحروف */
  const norm = s => String(s)
    .replace(/\u0648[\u064B-\u065F]*\u0670/g, "\u0627")                 // صلوٰة ← صلاة ، زكوٰة ← زكاة ، حيوٰة ← حياة
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08D3-\u08FF]/g, "")
    .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627").replace(/\u0649/g, "\u064A").replace(/\u0624/g, "\u0648")
    .replace(/\u0626/g, "\u064A").replace(/\u0629/g, "\u0647")
    .replace(/\u0621/g, "")                                              // قرءان = قرآن
    .replace(/\u0627/g, "");   // الألف تُكتب أحيانًا بعلامة صغيرة (ـٰ) في الرسم العثماني، فنتجاهلها في الطرفين
  const BISM_NORM = norm("بسم الله الرحمن الرحيم");

  /* فكّ ترميز الملف: UTF-8 (مع/بدون BOM) أو UTF-16 */
  function decode(src) {
    if (typeof src === "string") return src.replace(/^\uFEFF/, "");
    const u8 = src instanceof Uint8Array ? src : new Uint8Array(src);
    if (u8[0] === 0xFF && u8[1] === 0xFE) return new TextDecoder("utf-16le").decode(u8.subarray(2));
    if (u8[0] === 0xFE && u8[1] === 0xFF) return new TextDecoder("utf-16be").decode(u8.subarray(2));
    return new TextDecoder("utf-8").decode(u8).replace(/^\uFEFF/, "");
  }

  function parse(text) {
    const out = [];
    String(text).split(/\r\n|\r|\n/).forEach(line => {
      line = line.replace(/^\uFEFF/, "").trim();
      if (!line || line[0] === "#") return;
      const m = /^(\d{1,3})\s*\|\s*(\d{1,3})\s*\|\s*(.+)$/.exec(line);
      if (m) out.push([+m[1], +m[2], m[3].trim(), ""]);
    });
    // الملف يضع البسملة في بداية الآية الأولى من كل سورة (عدا الفاتحة والتوبة). نفصلها في الذاكرة فقط
    // دون تعديل الملف، فلا تظهر في نتائج البحث ولا عند إدراج الآية. المطابقة بالكلمات بعد التوحيد.
    out.forEach(v => {
      if (v[1] === 1 && v[0] !== 1 && v[0] !== 9) {
        const w = v[2].split(/\s+/);
        if (w.length > BISM_WORDS && norm(w.slice(0, BISM_WORDS).join(" ")) === BISM_NORM) v[2] = w.slice(BISM_WORDS).join(" ");
      }
      v[3] = norm(v[2]);
    });
    return out;
  }

  /* يعيد الآيات إن كانت صالحة، وإلا null */
  function check(v) {
    return v.length >= 6000 && new Set(v.map(x => x[0])).size === 114 ? v : null;
  }
  function tryParse(src) { try { return check(parse(decode(src))); } catch (e) { return null; } }

  const idb = () => new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(ST);
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  async function idbGet() { try { const db = await idb(); return await new Promise(res => { const q = db.transaction(ST).objectStore(ST).get("txt"); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }); } catch (e) { return null; } }
  async function idbPut(t) { try { const db = await idb(); await new Promise((res, rej) => { const q = db.transaction(ST, "readwrite").objectStore(ST).put(t, "txt"); q.onsuccess = res; q.onerror = rej; }); } catch (e) {} }

  /* قراءة الملف المضمَّن: fetch أولًا، ثم جسر سطح المكتب (لا يعتمد على بروتوكول الصفحة) */
  async function readBundled() {
    try { const r = await fetch("data/quran-uthmani.txt"); if (r.ok) return await r.arrayBuffer(); } catch (e) {}
    try { if (window.desktop && typeof window.desktop.readQuran === "function") return await window.desktop.readQuran(); } catch (e) {}
    return null;
  }

  async function load() {
    if (verses) return verses;
    let v = null;
    const saved = await idbGet();                       // ملف اختاره المستخدم سابقًا (إن كان صالحًا)
    if (saved) v = tryParse(saved);
    if (!v) { const buf = await readBundled(); if (buf) v = tryParse(buf); }
    if (v) verses = v;
    return verses;
  }
  async function importFile(file) {
    const txt = decode(await file.arrayBuffer());
    const all = parse(txt);
    if (!all.length) throw new Error("لا توجد أسطر بصيغة رقم_السورة|رقم_الآية|النص في هذا الملف");
    if (!check(all)) throw new Error("الملف ناقص: وُجدت " + all.length + " آية فقط، والمطلوب القرآن كاملًا (6236 آية)");
    await idbPut(txt); verses = all; return all.length;
  }

  function search(q, surah) {
    if (!verses) return [];
    const words = norm(q).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const phrase = words.join(" ");
    const hits = verses.filter(v => (!surah || v[0] === surah) && words.every(w => v[3].includes(w)));
    // الآيات التي تحوي العبارة كاملة متتالية أولًا
    return hits.filter(v => v[3].includes(phrase)).concat(hits.filter(v => !v[3].includes(phrase)));
  }
  const ref = v => "[" + EM.SURAHS[v[0] - 1] + ": " + v[1] + "]";
  const surahVerses = s => (verses || []).filter(v => v[0] === s);

  return { load, importFile, search, ref, surahVerses, norm, parse, decode };
})();
