"use strict";
/* اختبارات بلا مكتبات: منطق استيراد القرآن والبحث + أمان تقديم الملفات */
const assert = require("assert");
const fs = require("fs");
const path = require("path");

global.window = global;                 // quran.js يتوقع window.EM
require("../web/js/quran.js");
const Q = window.EM.quran;
const { resolveWebPath, mimeFor } = require("../lib/serve");

const WEB = path.join(__dirname, "..", "web");
const raw = fs.readFileSync(path.join(WEB, "data", "quran-uthmani.txt"));
let n = 0;
const ok = (name, fn) => { Promise.resolve().then(fn).then(() => { n++; console.log("✔", name); }, e => { console.error("✘", name, "\n  ", e.message); process.exitCode = 1; }); };
const file = buf => ({ arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) });

(async () => {
  // --- الاستيراد من الملف المضمَّن
  ok("الملف المضمَّن: 6236 آية و114 سورة", async () => {
    assert.strictEqual(await Q.importFile(file(raw)), 6236);
    const s = new Set(); for (let i = 1; i <= 114; i++) if (Q.surahVerses(i).length) s.add(i);
    assert.strictEqual(s.size, 114);
  });
  await new Promise(r => setTimeout(r, 50));

  const count = { 1: 7, 2: 286, 9: 129, 36: 83, 114: 6 };
  ok("عدد آيات سور معروفة", () => Object.entries(count).forEach(([s, c]) => assert.strictEqual(Q.surahVerses(+s).length, c, "سورة " + s)));
  ok("البسملة مفصولة من أول آية في كل سورة (عدا الفاتحة والتوبة)", () => {
    for (let s = 2; s <= 114; s++) if (s !== 9) assert.ok(!Q.surahVerses(s)[0][3].startsWith(Q.norm("بسم الله الرحمن الرحيم")), "سورة " + s);
    assert.ok(Q.surahVerses(1)[0][3].startsWith(Q.norm("بسم")));           // الفاتحة: البسملة هي الآية 1
    assert.strictEqual(Q.surahVerses(2)[0][2], "الٓمٓ");
    assert.ok(Q.surahVerses(9)[0][3].startsWith(Q.norm("براءة")));
    assert.ok(Q.surahVerses(112)[0][2].startsWith("قُلْ هُوَ"));
  });

  // --- البحث (كان بعضها يعيد 0 نتائج)
  const hit = (q, s, a) => Q.search(q).some(v => v[0] === s && v[1] === a);
  ok("الصلاة (صلوٰة) تُوجد", () => assert.ok(Q.search("الصلاة").length > 50 && hit("الصلاة", 2, 43)));
  ok("الزكاة والحياة", () => { assert.ok(Q.search("الزكاة").length > 20); assert.ok(Q.search("الحياة الدنيا").length > 20); });
  ok("القرآن (قرءان)", () => assert.ok(Q.search("القرآن").length > 30));
  ok("الآخرة والملائكة", () => { assert.ok(Q.search("الآخرة").length > 100); assert.ok(Q.search("الملائكة").length > 50); });
  ok("آية الكرسي أولًا", () => { const r = Q.search("الله لا إله إلا هو الحي القيوم"); assert.deepStrictEqual([r[0][0], r[0][1]], [2, 255]); });
  ok("إخلاص بدون تشكيل", () => assert.deepStrictEqual(Q.search("قل هو الله أحد", 112).map(v => v[1]), [1]));
  ok("استعلام فارغ أو حروف تشكيل فقط لا يعيد شيئًا", () => { assert.strictEqual(Q.search("   ").length, 0); assert.strictEqual(Q.search("ً").length, 0); });

  // --- صيغ ملفات مختلفة للاستيراد
  const txt = raw.toString("utf8");
  const variants = {
    "UTF-8 مع BOM": Buffer.concat([Buffer.from([0xEF, 0xBB, 0xBF]), raw]),
    "أسطر CRLF": Buffer.from(txt.replace(/\n/g, "\r\n"), "utf8"),
    "UTF-16LE مع BOM": Buffer.concat([Buffer.from([0xFF, 0xFE]), Buffer.from(txt, "utf16le")]),
    "مسافات حول الفواصل": Buffer.from(txt.replace(/^(\d+)\|(\d+)\|/gm, "$1 | $2 | "), "utf8")
  };
  for (const [name, buf] of Object.entries(variants)) {
    ok("استيراد: " + name, async () => {
      assert.strictEqual(await Q.importFile(file(buf)), 6236);
      assert.strictEqual(Q.surahVerses(2)[0][2], "الٓمٓ", "البسملة لم تُفصل");
      assert.ok(hit("الصلاة", 2, 43));
    });
    await new Promise(r => setTimeout(r, 20));
  }

  // --- ملفات خاطئة تُرفض برسالة واضحة
  ok("رفض ملف نصي عشوائي", async () => { await assert.rejects(Q.importFile(file(Buffer.from("hello world"))), /لا توجد أسطر/); });
  ok("رفض ملف ناقص", async () => { await assert.rejects(Q.importFile(file(Buffer.from(txt.split("\n").slice(0, 500).join("\n")))), /ناقص/); });

  // --- أمان تقديم الملفات
  ok("resolveWebPath: الجذر والملفات", () => {
    assert.strictEqual(resolveWebPath(WEB, "app://exam/"), path.join(WEB, "index.html"));
    assert.strictEqual(resolveWebPath(WEB, "app://exam/data/quran-uthmani.txt"), path.join(WEB, "data", "quran-uthmani.txt"));
    assert.strictEqual(resolveWebPath(WEB, "app://exam/js/app.js?x=1"), path.join(WEB, "js", "app.js"));
  });
  ok("resolveWebPath: لا يخرج أبدًا من مجلد web", () => {
    const inside = f => f === null || path.relative(WEB, f).split(path.sep)[0] !== "..";
    ["app://exam/../package.json", "app://exam/%2e%2e/%2e%2e/etc/passwd", "app://exam/..%2fmain.js", "app://exam/..%5cmain.js", "app://exam/a/../../main.js"]
      .forEach(u => assert.ok(inside(resolveWebPath(WEB, u)), u));
    assert.strictEqual(resolveWebPath(WEB, "app://exam/..%2fmain.js"), null);
  });
  ok("mimeFor", () => { assert.strictEqual(mimeFor("a.js"), "text/javascript; charset=utf-8"); assert.strictEqual(mimeFor("q.txt"), "text/plain; charset=utf-8"); });

  setTimeout(() => console.log(process.exitCode ? "\nفشلت اختبارات" : "\nنجحت كل الاختبارات (" + n + ")"), 100);
})();
