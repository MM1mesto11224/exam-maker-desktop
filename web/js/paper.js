/* رسم ورقة الامتحان ونموذج الإجابة (للمعاينة والطباعة) */
"use strict";
window.EM = window.EM || {};

EM.paper = (function () {
  const E = EM.esc;
  const num = v => { const n = parseFloat(v); return isNaN(n) ? "" : (Math.round(n * 100) / 100); };

  /* لغة الترويسة قد تختلف عن لغة الأسئلة (ترويسة عربية فوق أسئلة إنكليزية) */
  const headLabels = d => EM.LABELS[d.hlang && d.hlang !== "same" ? d.hlang : d.lang];
  const DOTS = "…………………………";

  function header(S, L) {
    const i = S.info, d = S.design;
    const logo = i.logo ? "<img src='" + i.logo + "' alt=''>" : "";
    const row = (k, v) => v ? "<div><b>" + k + ":</b> " + E(v) + "</div>" : "";
    const dateTxt = i.date || "";
    const fields = d.nameFields ? "<div><b>" + L.name + ":</b> " + DOTS + "</div><div><b>" + L.number + ":</b> " + DOTS + "</div>" : "";
    return "<div class='ph phd-" + d.head + "' dir='" + L.dir + "'>" +
      "<div class='colr'>" + (i.ministry ? "<div class='min'>" + E(i.ministry) + "</div>" : "") + "<div class='sname'>" + E(i.school) + "</div></div>" +
      "<div class='colc'>" + logo + (i.year ? "<div class='yr'>" + E(i.year) + "</div>" : "") + "<div class='trm'>" + E(i.term) + "</div></div>" +
      "<div class='coll'>" + fields + row(L.subject, i.subject) + row(L.grade, i.grade) + row(L.date, dateTxt) + row(L.time, i.time) +
      row(L.total, i.total === "" ? "" : String(i.total)) + "</div></div>";
  }

  function poetry(S) {
    const i = S.info; if (!i.poet && !i.verses.trim()) return "";
    return "<div class='poetry'>" + (i.poet ? "<div class='poet'>" + E(i.poet) + "</div>" : "") +
      "<div class='verses'>" + i.verses.split("\n").filter(x => x.trim()).map(E).join("<br>") + "</div></div>";
  }

  function sep(d) {
    if (d.sep === "none") return "";
    const mid = d.sep === "orn" ? "❖" : d.sep === "star" ? "✦" : "";
    return "<div class='qsep'><span class='ql'></span>" + (mid ? "<span class='qo'>" + mid + "</span><span class='ql'></span>" : "") + "</div>";
  }

  function linesHtml(q, d) {
    const n = q.lines === "" || q.lines == null ? +d.lines || 0 : +q.lines || 0;
    return n > 0 ? "<div class='alines'>" + "<div></div>".repeat(Math.min(n, 12)) + "</div>" : "";
  }

  const hasText = h => h && h.replace(/<[^>]*>|&nbsp;/g, "").trim();
  const dotted = n => n > 0 ? "<div class='alines'>" + "<div></div>".repeat(Math.min(n, 6)) + "</div>" : "";

  /* خيارات فقرة اختيار من متعدد: a. … b. … c. … d. … */
  function optsHtml(b, L, layout) {
    const o = b.opts.map((t, k) => t ? "<span class='bo'><b>" + L.branch[k] + ".</b> " + E(t) + "</span>" : "").join("");
    return o ? "<div class='bopts " + (layout || "grid") + "'>" + o + "</div>" : "";
  }
  /* جدول المزاوجة: العمود (A) مرقّم، والعمود (B) بحروف بترتيب ثابت */
  function matchHtml(q, idx, L) {
    const left = q.pairs.map((p, i) => ({ a: p.a, i })).filter(x => x.a.trim() || q.pairs[x.i].b.trim());
    const right = EM.matchOrder(q), n = Math.max(left.length, right.length);
    let rows = "";
    for (let r = 0; r < n; r++) {
      rows += "<tr><td>" + (left[r] ? "<span class='bl'>" + EM.itemTag(idx, r).replace(/-$/, ".") + "</span> " + E(left[r].a) : "") + "</td>" +
        "<td>" + (right[r] ? "<b>" + L.branch[r] + ".</b> " + E(right[r].t) : "") + "</td></tr>";
    }
    return "<table class='mtable'><thead><tr><th>" + L.colA + "</th><th>" + L.colB + "</th></tr></thead><tbody>" + rows + "</tbody></table>";
  }

  function questionHtml(q, idx, S, key) {
    const d = S.design, L = EM.LABELS[d.lang], alpha = d.numbering === "alpha";
    const tag = k => EM.itemTag(idx, k);
    let h = "<div class='pq" + (alpha ? " alpha" : "") + "'><div class='pqtitle'><span><span class='qnum'>" + E(EM.qTitle(idx)) + "</span>" +
      (q.note ? " <span class='pqnote'>" + E(q.note) + "</span>" : "") + "</span>" +
      "<span class='pm'>(" + num(EM.qMark(q)) + " " + L.marks + ")</span></div>";
    if (!key) {
      if (q.html) h += "<div class='pqtext'>" + q.html + "</div>";
      if (q.type === "mcq") {
        h += "<div class='mcq'>" + q.opts.map((o, k) => o ? "<div><b>" + L.branch[k] + (d.itemNum === "branch" ? ")" : ".") + "</b> " + E(o) + "</div>" : "").join("") + "</div>";
      }
      if (q.type === "match") h += matchHtml(q, idx, L);
      else q.branches.forEach((b, k) => {
        h += "<div class='pbranch'><span class='bl'>" + tag(k) + "</span><div class='bt'>" + b.html +
          (q.type === "mcqs" ? optsHtml(b, L, d.optsLayout) : "") +
          dotted(+q.blines || 0) + "</div>" +
          (q.type === "tf" ? "<span class='tfbox'>(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)</span>" : "") +
          (num(b.mark) !== "" ? "<span class='bm'>(" + num(b.mark) + ")</span>" : "") + "</div>";
      });
      h += linesHtml(q, d);
    } else {
      let any = false;
      if (q.type === "mcq" && q.opts[q.correct]) { any = true; h += "<div class='ansprint'><span class='alab'>✔</span> " + L.branch[q.correct] + ") " + E(q.opts[q.correct]) + "</div>"; }
      if (q.type === "match") {
        const right = EM.matchOrder(q), parts = [];
        q.pairs.forEach((p, i) => { if (!p.a.trim() && !p.b.trim()) return; const r = right.findIndex(x => x.i === i); parts.push(tag(parts.length) + " → " + (r < 0 ? "?" : L.branch[r])); });
        if (parts.length) { any = true; h += "<div class='ansprint'>" + parts.map(E).join(" &nbsp; ") + "</div>"; }
      }
      if (hasText(q.ans)) { any = true; h += "<div class='ansprint'>" + q.ans + "</div>"; }
      q.branches.forEach((b, k) => {
        let a = "";
        if (q.type === "mcqs" && b.opts[b.correct]) a += "<span class='alab'>✔</span> " + L.branch[b.correct] + ") " + E(b.opts[b.correct]) + " ";
        if (q.type === "tf") a += "<b>" + (b.tf ? L.tf[0] : L.tf[1]) + "</b> ";
        if (hasText(b.ans)) a += b.ans;
        if (a) {
          any = true;
          h += "<div class='pbranch'><span class='bl'>" + tag(k) + "</span><div class='bt ansprint'>" + a + "</div>" +
            (num(b.mark) !== "" ? "<span class='bm'>(" + num(b.mark) + ")</span>" : "") + "</div>";
        }
      });
      if (!any) h += "<div class='pqtext meta2'>—</div>";
    }
    return h + "</div>";
  }

  function marksTable(S, L) {
    const qs = S.questions;
    const th = qs.map((q, i) => "<th>" + (i + 1) + "</th>").join("");
    const full = qs.map(q => "<td>" + num(EM.qMark(q)) + "</td>").join("");
    const blank = qs.map(() => "<td>&nbsp;</td>").join("");
    return "<div class='mtabp'><div class='mtabh'>" + L.marksTitle + "</div><table><tr><th></th>" + th + "<th>" + L.sum + "</th></tr>" +
      "<tr><th>" + L.full + "</th>" + full + "<td><b>" + num(EM.totalMarks()) + "</b></td></tr>" +
      "<tr><th>" + L.obtained + "</th>" + blank + "<td>&nbsp;</td></tr></table></div>";
  }

  /* key=true: نموذج الإجابة */
  function render(S, opts) {
    opts = opts || {};
    const d = S.design, L = EM.LABELS[d.lang], HL = headLabels(d), key = !!opts.key, cols = d.cols === "2";
    const style = "--hc:" + d.hcolor + ";--qc:" + d.qcolor + ";--qgap:" + d.qgap + "mm;font-family:" + d.font +
      ";font-size:" + d.size + "px;line-height:" + d.lineH + ";color:" + d.tcolor + ";--hs:" + d.hsize + "px;padding-top:" + d.padTop + "mm";
    let h = "<div class='paper' dir='" + L.dir + "' style=\"" + style + "\"><div class='frame " + d.frame + "'></div><div class='pcontent'>";
    h += header(S, HL);
    if (key) h += "<div class='akey' dir='" + HL.dir + "'>" + L.key + "</div>";
    else {
      h += poetry(S);
      if (d.instr && d.instrText) h += "<div class='instr " + d.instrColor + "'>" + E(d.instrText) + "</div>";
    }
    if (cols) h += "<div class='qcols'>";
    S.questions.forEach((q, i) => { if (i && !cols) h += sep(d); h += questionHtml(q, i, S, key); });
    if (cols) h += "</div>";
    if (!key && d.marksTable) h += marksTable(S, L);
    if (!key && d.endText) h += "<div class='pend' dir='" + HL.dir + "'>– " + E(d.endText) + " –</div>";
    h += "<div class='pfoot' dir='" + HL.dir + "'><span>" + (S.info.teacher ? HL.teacher + ": " + E(S.info.teacher) : "") + "</span></div>";
    if (d.phrase && !key) h += "<div class='phrase'>" + E(d.phrase) + "</div>";
    return h + "</div></div>";
  }

  /* تجميع صفحات الطباعة: نسخ × عدد في الصفحة × ملاءمة */
  function printHtml(S, mode, o) {
    o = o || {};
    const d = S.design, per = +d.perPage || 1, copies = Math.max(1, +d.copies || 1);
    const sheets = Math.ceil(copies / per);
    const key = mode === "key";
    const one = render(S, { key });
    let out = "";
    for (let s = 0; s < sheets; s++) {
      if (per === 1) out += "<div class='sheet'>" + one + "</div>";
      else out += "<div class='sheet land n" + per + "'>" + ("<div class='cell'>" + one + "</div>").repeat(per) + "</div>";
    }
    if (mode === "exam" && d.answersSheet && !o.noKey) out += "<div class='sheet'>" + render(S, { key: true }) + "</div>";
    return out;
  }

  return { render, printHtml };
})();
