/* ربط الواجهة: التبويبات، الأسئلة، الدرجات، المعاينة، الطباعة، التدقيق، الأرشيف */
"use strict";
(function () {
  const $ = id => document.getElementById(id);
  const E = EM.esc;
  const PAGE_H = 297 * 96 / 25.4;   // ارتفاع A4 بالبكسل

  /* ---------- التبويبات ---------- */
  function showTab(name) {
    document.querySelectorAll(".panel").forEach(p => p.classList.toggle("on", p.id === "tab-" + name));
    document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === name));
    if (name === "output") renderPreview();
    if (name === "marks") renderMarks();
    if (name === "archive") renderArchive();
    window.scrollTo({ top: 0 });
  }

  /* ---------- ربط الحقول بالحالة ---------- */
  function readEl(el) {
    if (el.type === "checkbox") return el.checked;
    if (el.type === "number" || el.type === "range") return el.value === "" ? "" : parseFloat(el.value);
    return el.value;
  }
  function writeEl(el, v) { if (el.type === "checkbox") el.checked = !!v; else el.value = v == null ? "" : v; }
  function syncOuts() { document.querySelectorAll("[data-out]").forEach(o => (o.textContent = EM.get(o.dataset.out))); }
  function bindAll() {
    document.querySelectorAll("[data-bind]").forEach(el => {
      writeEl(el, EM.get(el.dataset.bind));
      const h = () => { EM.set(el.dataset.bind, readEl(el)); EM.save(); syncOuts(); onChanged(el.dataset.bind); };
      el.addEventListener("input", h); el.addEventListener("change", h);
    });
    syncOuts(); refreshLogo();
  }
  function onChanged(path) {
    if (path === "info.total") renderMarks();
    if (/^design\.(lang|numbering|itemNum)$/.test(path)) renderQuestions();
    if ($("tab-output").classList.contains("on")) schedulePreview();
  }

  /* ---------- الشعار ---------- */
  function refreshLogo() { const i = $("logoPreview"), l = EM.S.info.logo; i.hidden = !l; if (l) i.src = l; }
  function initLogo() {
    $("btnLogo").addEventListener("click", () => $("logoFile").click());
    $("btnLogoRemove").addEventListener("click", () => { EM.S.info.logo = ""; EM.save(); refreshLogo(); });
    $("logoFile").addEventListener("change", e => {
      const f = e.target.files[0]; e.target.value = ""; if (!f) return;
      const fr = new FileReader();
      fr.onload = () => {
        const im = new Image();
        im.onload = () => {
          const k = Math.min(1, 300 / Math.max(im.width, im.height)), c = document.createElement("canvas");
          c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          EM.S.info.logo = c.toDataURL("image/png"); EM.save(); refreshLogo();
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(f);
    });
  }

  /* ---------- بطاقات الأسئلة ---------- */
  const latin = () => EM.S.design.lang !== "ar";
  const dirA = () => " dir='" + (latin() ? "ltr" : "rtl") + "' lang='" + EM.S.design.lang + "'";
  const rich = (f, ph, html) => "<div class='rich' contenteditable='true'" + dirA() + " data-f='" + f + "' data-ph='" + ph + "'>" + (html || "") + "</div>";
  const TYPES = [["normal", "تحرير"], ["mcq", "اختيار من متعدد (سؤال واحد)"], ["mcqs", "فقرات اختيار من متعدد (لكل فرع خياراته)"], ["tf", "صح / خطأ"], ["match", "مزاوجة (عمودان)"]];
  function optRows(opts, correct, name, fo, fc) {
    const L = EM.LABELS[EM.S.design.lang];
    return "<div class='mcqopts'>" + opts.map((o, k) => "<div><input type='radio' name='" + name + "' data-f='" + fc + "' data-k='" + k + "' " + (correct === k ? "checked" : "") + " title='الإجابة الصحيحة'>" +
      "<b>" + L.branch[k] + ")</b><input data-f='" + fo + "' data-k='" + k + "'" + dirA() + " value='" + E(o) + "' placeholder='الخيار'></div>").join("") + "</div>";
  }
  function qCardHtml(q, i) {
    const L = EM.LABELS.ar;
    let h = "<div class='qcard' data-id='" + q.id + "'><div class='qhead'><span class='qtitle'>" + E(EM.qName(i, "ar")) + (EM.S.design.numbering === "alpha" ? " — " + EM.LATIN[i] + "." : "") + "</span>" +
      "<label class='meta' style='display:flex;gap:4px;align-items:center'>الدرجة <input class='mk' type='number' step='0.5' min='0' data-f='mark' value='" + E(q.mark) + "'></label>" +
      "<button class='iconbtn' data-act='up' title='أعلى'>↑</button><button class='iconbtn' data-act='down' title='أسفل'>↓</button>" +
      "<button class='iconbtn' data-act='dup' title='نسخ'>⧉</button><button class='iconbtn' data-act='del' title='حذف'>🗑</button></div>";
    h += "<input data-f='note' list='dlNotes'" + dirA() + " placeholder='عنوان القسم / ملاحظة بجانب العنوان (اختياري) — اختر من الاقتراحات أو اكتب' value='" + E(q.note) + "' style='margin-bottom:6px'>";
    h += rich("html", "اكتب نص السؤال هنا… (أو القطعة المراد قراءتها)", q.html);
    if (q.type === "mcq") h += optRows(q.opts, q.correct, "c" + q.id, "opt", "correct");
    if (q.type === "match") {
      h += "<div class='meta' style='margin:6px 0 2px'>كل صف: عنصر العمود (A) وما يقابله الصحيح في العمود (B). يُرتَّب العمود (B) تلقائيًا بترتيب ثابت ونموذج الإجابة يتبعه.</div>";
      h += q.pairs.map((p, k) => "<div class='mcqopts'><div><b>" + (EM.itemStart(i) + k + 1) + "</b><input data-f='pa' data-k='" + k + "'" + dirA() + " value='" + E(p.a) + "' placeholder='العنصر (A)'>" +
        "<input data-f='pb' data-k='" + k + "'" + dirA() + " value='" + E(p.b) + "' placeholder='ما يقابله (B)'><button class='iconbtn' data-act='delpair' data-k='" + k + "' title='حذف'>✕</button></div></div>").join("");
      h += "<textarea data-f='extra'" + dirA() + " rows='2' placeholder='خيارات إضافية في العمود (B) بلا مقابل (كل سطر خيار) — اختياري' style='width:100%;margin-top:4px'>" + E(q.extra) + "</textarea>";
      h += "<button class='btn sm ghost' data-act='addpair' style='margin-top:4px'>➕ صف مزاوجة</button>";
    } else {
      q.branches.forEach((b, k) => {
        h += "<div class='branch' data-bid='" + b.id + "'><div class='bhead'><span class='blabel'>" + E(EM.itemTag(i, k, EM.S.design.lang).replace(/[-.]$/, "")) + "</span>" +
          "<label class='meta' style='display:flex;gap:4px;align-items:center'>درجة <input class='mk' type='number' step='0.5' min='0' data-f='bmark' value='" + E(b.mark) + "' style='width:64px;padding:4px'></label>" +
          (q.type === "tf" ? "<label class='meta'>الصواب <select data-f='btf'><option value='1'" + (b.tf ? " selected" : "") + ">" + EM.LABELS[EM.S.design.lang].tf[0] + " (صح)</option><option value='0'" + (!b.tf ? " selected" : "") + ">" + EM.LABELS[EM.S.design.lang].tf[1] + " (خطأ)</option></select></label>" : "") +
          "<span style='flex:1'></span><button class='iconbtn' data-act='delb' title='حذف الفرع'>✕</button></div>" +
          rich("html", "نص الفرع…", b.html) +
          (q.type === "mcqs" ? optRows(b.opts, b.correct, "c" + b.id, "bopt", "bcorrect") : "") +
          "<details class='ans'><summary>✔ نموذج إجابة الفرع</summary>" + rich("ans", "الإجابة النموذجية…", b.ans).replace("class='rich'", "class='rich ansed'") + "</details></div>";
      });
    }
    h += "<details class='ans'><summary>✔ نموذج إجابة السؤال" + (q.ans ? " •" : "") + "</summary>" + rich("ans", "الإجابة النموذجية…", q.ans).replace("class='rich'", "class='rich ansed'") + "</details>";
    h += "<div class='qfoot'>" + (q.type === "match" ? "" : "<button class='btn sm ghost' data-act='addb'>➕ " + (q.type === "tf" ? "عبارة" : "فرع") + "</button>") +
      "<label class='meta'>النوع <select data-f='type'>" + TYPES.map(t => "<option value='" + t[0] + "'" + (q.type === t[0] ? " selected" : "") + ">" + t[1] + "</option>").join("") + "</select></label>" +
      "<label class='meta'>سطور الإجابة <input type='number' min='0' max='12' data-f='lines' value='" + E(q.lines) + "' placeholder='افتراضي' style='width:78px;padding:4px'></label>" +
      (q.type === "match" ? "" : "<label class='meta'>سطور نقطية تحت كل فرع <input type='number' min='0' max='6' data-f='blines' value='" + E(q.blines) + "' placeholder='0' style='width:64px;padding:4px'></label>") + "</div></div>";
    return h;
  }
  function renderQuestions() {
    $("dlNotes").innerHTML = (EM.NOTES[EM.S.design.lang] || []).map(n => "<option value='" + E(n) + "'>").join("");
    $("qList").innerHTML = EM.S.questions.map(qCardHtml).join("");
    $("qCount").textContent = "(" + EM.S.questions.length + ")";
  }
  const findQ = id => EM.S.questions.find(q => q.id === id);

  function initQuestions() {
    const list = $("qList");
    const ctx = el => {
      const card = el.closest(".qcard"); if (!card) return {};
      const q = findQ(card.dataset.id), br = el.closest(".branch");
      return { card, q, b: br && q ? q.branches.find(x => x.id === br.dataset.bid) : null };
    };
    list.addEventListener("input", e => {
      const el = e.target, f = el.dataset.f; if (!f) return;
      const { q, b } = ctx(el); if (!q) return;
      if (el.classList.contains("rich")) { (b || q)[f] = el.innerHTML; }
      else if (f === "mark") q.mark = el.value;
      else if (f === "note") q.note = el.value;
      else if (f === "lines") q.lines = el.value;
      else if (f === "blines") q.blines = el.value;
      else if (f === "bmark" && b) b.mark = el.value;
      else if (f === "opt") q.opts[+el.dataset.k] = el.value;
      else if (f === "bopt" && b) b.opts[+el.dataset.k] = el.value;
      else if (f === "pa" && q.pairs[+el.dataset.k]) q.pairs[+el.dataset.k].a = el.value;
      else if (f === "pb" && q.pairs[+el.dataset.k]) q.pairs[+el.dataset.k].b = el.value;
      else if (f === "extra") q.extra = el.value;
      EM.save(); onChanged("q");
    });
    list.addEventListener("change", e => {
      const el = e.target, { q } = ctx(el); if (!q) return;
      if (el.dataset.f === "type") { q.type = el.value; EM.save(); renderQuestions(); }
      if (el.dataset.f === "correct") { q.correct = +el.dataset.k; EM.save(); }
      const { b } = ctx(el);
      if (el.dataset.f === "bcorrect" && b) { b.correct = +el.dataset.k; EM.save(); }
      if (el.dataset.f === "btf" && b) { b.tf = el.value === "1"; EM.save(); onChanged("q"); }
    });
    list.addEventListener("click", e => {
      const btn = e.target.closest("[data-act]"); if (!btn) return;
      const { q, b } = ctx(btn), qs = EM.S.questions, i = qs.indexOf(q), act = btn.dataset.act;
      if (act === "up" && i > 0) [qs[i - 1], qs[i]] = [qs[i], qs[i - 1]];
      else if (act === "down" && i < qs.length - 1) [qs[i + 1], qs[i]] = [qs[i], qs[i + 1]];
      else if (act === "dup") { const c = JSON.parse(JSON.stringify(q)); c.id = EM.uid(); c.branches.forEach(x => (x.id = EM.uid())); qs.splice(i + 1, 0, c); }
      else if (act === "del") { if (qs.length === 1) qs[0] = EM.newQ(); else if (confirm("حذف هذا السؤال؟")) qs.splice(i, 1); else return; }
      else if (act === "addb") q.branches.push(EM.newBranch());
      else if (act === "addpair") q.pairs.push(EM.newPair());
      else if (act === "delpair") q.pairs.splice(+btn.dataset.k, 1);
      else if (act === "delb") q.branches.splice(q.branches.indexOf(b), 1);
      EM.save(); renderQuestions();
    });
    $("btnAddQ").addEventListener("click", () => { EM.S.questions.push(EM.newQ()); EM.save(); renderQuestions(); const c = $("qList").lastElementChild; if (c) c.scrollIntoView({ behavior: "smooth", block: "center" }); });
    $("btnDemo").addEventListener("click", () => {
      if (EM.S.questions.some(q => q.html || q.branches.length) && !confirm("سيُستبدل محتوى الأسئلة الحالي بمثال جاهز. متابعة؟")) return;
      const F = EM.fmt, q1 = EM.newQ(), q2 = EM.newQ(), q3 = EM.newQ();
      Object.assign(q1, { mark: 10, type: "mcq", note: "اختر الإجابة الصحيحة", html: "ما الناتج الرئيسي لعملية البناء الضوئي في النبات؟", opts: ["الأوكسجين والغلوكوز", "ثاني أوكسيد الكربون والماء", "النيتروجين", "الأمونيا"], correct: 0, ans: "الأوكسجين والغلوكوز" });
      Object.assign(q2, { mark: 10, html: "حلّ المعادلة التالية: " + F("x^2 - 5x + 6 = 0") + " ثم احسب قيمة " + F("frac{x_1 + x_2}{2}") + ".", ans: F("x = 2") + " أو " + F("x = 3") + "، والناتج " + F("frac{5}{2}") });
      Object.assign(q3, { mark: 10, html: "اكتب معادلة التفاعل ثم أجب:", branches: [
        { id: EM.uid(), html: "أكمل: " + F("6CO2 + 6H2O -> C6H12O6 + 6O2", "chem"), mark: 5, ans: "الغلوكوز والأوكسجين" },
        { id: EM.uid(), html: "عرّف عملية التنفس الخلوي.", mark: 5, ans: "عملية أكسدة الغذاء داخل الخلية لتحرير الطاقة." }] });
      EM.S.questions = [q1, q2, q3]; Object.assign(EM.S.info, { school: "ثانوية النور", subject: "الأحياء", grade: "التاسع", time: "ساعتان", total: 30 });
      EM.save(); bindAll(); renderQuestions(); EM.toast("تم تحميل مثال جاهز");
    });

    /* ---- نماذج امتحانات اللغات الجاهزة (إنكليزي / فرنسي) بنفس بنية امتحان الشهادة ---- */
    const BR = o => Object.assign(EM.newBranch(), o), QQ = o => Object.assign(EM.newQ(), o);
    const DEMOS = {
      en: {
        subject: "اللغة الإنكليزية",
        qs: () => [
          QQ({ type: "mcqs", mark: 40, note: "Read the following text then choose the correct answer a, b, c, or d:",
            html: "<div>Omar lives in Homs with his family. Every morning he walks to school with his brother. After school, he plays football with his friends in the park. In the evening he does his homework and reads a story before going to bed.</div>",
            branches: [BR({ html: "Omar lives in ………", opts: ["Aleppo", "Homs", "Damascus", "Hama"], correct: 1 }),
              BR({ html: "He goes to school ………", opts: ["by bus", "by car", "on foot", "by bike"], correct: 2 }),
              BR({ html: "He plays football in the ………", opts: ["street", "park", "garden", "school"], correct: 1 }),
              BR({ html: "In the evening he ………", opts: ["watches TV", "sleeps", "does his homework", "goes out"], correct: 2 })] }),
          QQ({ type: "tf", mark: 20, note: "Write true (T) or false (F):",
            branches: [BR({ html: "Omar walks to school alone.", tf: false }), BR({ html: "He plays football after school.", tf: true }), BR({ html: "He reads a story before bed.", tf: true })] }),
          QQ({ type: "normal", mark: 20, note: "Answer the following questions about the text:", blines: 1,
            branches: [BR({ html: "Where does Omar live?", ans: "He lives in Homs." }), BR({ html: "What does he do in the evening?", ans: "He does his homework and reads a story." })] }),
          QQ({ type: "mcqs", mark: 40, note: "Choose the correct answer a, b, c, or d:",
            branches: [BR({ html: "She ……… to school every day.", opts: ["go", "goes", "going", "gone"], correct: 1 }),
              BR({ html: "They ……… football yesterday.", opts: ["play", "plays", "played", "playing"], correct: 2 }),
              BR({ html: "There ……… two books on the desk.", opts: ["is", "are", "was", "be"], correct: 1 })] }),
          QQ({ type: "match", mark: 20, note: "Match each item in (A) with the suitable choice from (B):",
            pairs: [{ a: "doctor", b: "works in a hospital" }, { a: "teacher", b: "works in a school" }, { a: "farmer", b: "works on a farm" }, { a: "pilot", b: "flies a plane" }], extra: "cooks in a restaurant" }),
          QQ({ type: "normal", mark: 30, note: "Write suitable questions about the underlined words:", blines: 1,
            branches: [BR({ html: "Omar lives in <u>Homs</u>.", ans: "Where does Omar live?" }), BR({ html: "He plays football <u>after school</u>.", ans: "When does he play football?" }), BR({ html: "He has <u>two</u> brothers.", ans: "How many brothers does he have?" })] }),
          QQ({ type: "normal", mark: 30, note: "Write a 50-word paragraph about ONE of the following topics:", lines: 6,
            html: "<div>1. My best friend &nbsp;&nbsp; 2. My daily routine &nbsp;&nbsp; 3. My favourite hobby</div>" })
        ]
      },
      fr: {
        subject: "اللغة الفرنسية",
        qs: () => [
          QQ({ type: "mcqs", mark: 40, note: "Lisez le texte puis choisissez la bonne réponse a, b, c ou d :",
            html: "<div>Samir habite à Homs avec sa famille. Chaque matin, il va à l'école à pied avec son frère. Après les cours, il joue au football avec ses amis dans le parc. Le soir, il fait ses devoirs et lit une histoire avant de se coucher.</div>",
            branches: [BR({ html: "Samir habite à ………", opts: ["Alep", "Homs", "Damas", "Hama"], correct: 1 }),
              BR({ html: "Il va à l'école ………", opts: ["en bus", "en voiture", "à pied", "à vélo"], correct: 2 }),
              BR({ html: "Il joue au football dans le ………", opts: ["parc", "jardin", "stade", "lycée"], correct: 0 }),
              BR({ html: "Le soir, il ………", opts: ["regarde la télé", "dort", "fait ses devoirs", "sort"], correct: 2 })] }),
          QQ({ type: "tf", mark: 20, note: "Répondez par Vrai (V) ou Faux (F) :",
            branches: [BR({ html: "Samir va à l'école seul.", tf: false }), BR({ html: "Il joue au football après les cours.", tf: true }), BR({ html: "Il lit une histoire avant de dormir.", tf: true })] }),
          QQ({ type: "normal", mark: 20, note: "Répondez aux questions suivantes d'après le texte :", blines: 1,
            branches: [BR({ html: "Où habite Samir ?", ans: "Il habite à Homs." }), BR({ html: "Que fait-il le soir ?", ans: "Il fait ses devoirs et lit une histoire." })] }),
          QQ({ type: "mcqs", mark: 40, note: "Choisissez la bonne réponse a, b, c ou d :",
            branches: [BR({ html: "Elle ……… à l'école tous les jours.", opts: ["vais", "va", "allons", "vont"], correct: 1 }),
              BR({ html: "Nous ……… du football hier.", opts: ["jouons", "jouez", "avons joué", "jouent"], correct: 2 }),
              BR({ html: "Il y a deux ……… sur la table.", opts: ["livre", "livres", "livrent", "livré"], correct: 1 })] }),
          QQ({ type: "match", mark: 20, note: "Associez chaque élément de (A) au choix qui convient dans (B) :",
            pairs: [{ a: "le médecin", b: "travaille à l'hôpital" }, { a: "le professeur", b: "travaille à l'école" }, { a: "l'agriculteur", b: "travaille à la ferme" }, { a: "le pilote", b: "conduit un avion" }], extra: "cuisine au restaurant" }),
          QQ({ type: "normal", mark: 30, note: "Posez des questions sur les mots soulignés :", blines: 1,
            branches: [BR({ html: "Samir habite à <u>Homs</u>.", ans: "Où habite Samir ?" }), BR({ html: "Il joue au football <u>après les cours</u>.", ans: "Quand joue-t-il au football ?" }), BR({ html: "Il a <u>deux</u> frères.", ans: "Combien de frères a-t-il ?" })] }),
          QQ({ type: "normal", mark: 30, note: "Écrivez un paragraphe de 50 mots sur UN des sujets suivants :", lines: 6,
            html: "<div>1. Mon meilleur ami &nbsp;&nbsp; 2. Ma journée &nbsp;&nbsp; 3. Mon passe-temps préféré</div>" })
        ]
      }
    };
    const loadDemo = lang => {
      if (EM.S.questions.some(q => q.html || q.branches.length || q.pairs.length) && !confirm("سيُستبدل محتوى الأسئلة الحالي بنموذج جاهز. متابعة؟")) return;
      Object.assign(EM.S.design, EM.STYLE_PRESETS[lang]);
      EM.S.questions = DEMOS[lang].qs();
      Object.assign(EM.S.info, { subject: DEMOS[lang].subject, total: EM.S.questions.reduce((s, q) => s + EM.qMark(q), 0), time: "ساعة ونصف" });
      EM.save(true); bindAll(); renderQuestions(); EM.toast("تم تحميل النموذج — راجع تبويب «المعاينة»");
    };
    $("btnDemoEn").addEventListener("click", () => loadDemo("en"));
    $("btnDemoFr").addEventListener("click", () => loadDemo("fr"));
    const applyStyle = lang => { Object.assign(EM.S.design, EM.STYLE_PRESETS[lang]); EM.save(true); bindAll(); renderQuestions(); if ($("tab-output").classList.contains("on")) renderPreview(); EM.toast("تم تطبيق النمط"); };
    $("btnStyleEn").addEventListener("click", () => applyStyle("en"));
    $("btnStyleFr").addEventListener("click", () => applyStyle("fr"));
  }

  /* ---------- الدرجات ---------- */
  function renderMarks() {
    const qs = EM.S.questions, total = +EM.S.info.total || 0;
    $("marksWrap").innerHTML = "<table class='mtab'><thead><tr><th>السؤال</th><th>الدرجة</th><th>الفروع</th></tr></thead><tbody>" +
      qs.map((q, i) => "<tr><td>" + E(EM.qName(i, "ar")) + "</td><td><input type='number' step='0.5' min='0' data-qi='" + i + "' value='" + E(q.mark) + "'></td><td>" +
        (q.branches.length ? q.branches.map((b, k) => EM.LABELS.ar.branch[k] + ": " + (b.mark === "" ? "—" : E(b.mark))).join(" · ") : "—") + "</td></tr>").join("") +
      "</tbody><tfoot><tr><td>المجموع</td><td id='mSum'></td><td id='mState'></td></tr></tfoot></table>";
    updateMarkSum();
    $("marksWrap").querySelectorAll("input[data-qi]").forEach(inp => inp.addEventListener("input", () => {
      EM.S.questions[+inp.dataset.qi].mark = inp.value; EM.save(); updateMarkSum();
      const c = $("qList").children[+inp.dataset.qi]; if (c) c.querySelector("input[data-f=mark]").value = inp.value;
    }));
  }
  function updateMarkSum() {
    const s = EM.totalMarks(), t = +EM.S.info.total || 0, el = $("mState"); if (!el) return;
    $("mSum").textContent = Math.round(s * 100) / 100;
    el.innerHTML = !t ? "" : (Math.abs(s - t) < 0.001 ? "<span class='okc'>✔ يطابق الدرجة الكلية (" + t + ")</span>" : "<span class='warn'>⚠ الدرجة الكلية " + t + " — الفرق " + Math.round((s - t) * 100) / 100 + "</span>");
  }
  $("btnSpread").addEventListener("click", () => {
    const t = +EM.S.info.total || 0, n = EM.S.questions.length; if (!t || !n) return EM.toast("حدّد الدرجة الكلية أولًا", true);
    const each = Math.floor(t / n * 2) / 2; let rem = t - each * n;
    EM.S.questions.forEach((q, i) => { q.mark = String(each + (i === n - 1 ? rem : 0)); });
    EM.save(); renderMarks(); renderQuestions();
  });

  /* ---------- المعاينة ---------- */
  let pt = null;
  function schedulePreview() { clearTimeout(pt); pt = setTimeout(renderPreview, 350); }
  function renderPreview() {
    const box = $("preview"); box.innerHTML = EM.paper.render(EM.S);
    const wrap = $("previewWrap"), avail = wrap.clientWidth - 24, w = 210 * 96 / 25.4;
    const p = box.firstChild; p.style.zoom = avail > 0 && avail < w ? (avail / w).toFixed(3) : "";
  }

  /* ---------- الطباعة مع الملاءمة ---------- */
  function fitSheets(area, pages) {
    area.style.cssText = "display:block;position:absolute;left:-99999px;top:0;visibility:hidden;width:210mm";
    area.querySelectorAll(".sheet:not(.land) > .paper").forEach(p => {
      let z = 1;
      for (let n = 0; n < 8; n++) {
        p.style.zoom = z; p.style.width = (210 / z) + "mm"; p.style.minHeight = (296.5 / z) + "mm";
        const h = p.getBoundingClientRect().height, target = PAGE_H * pages - 2;
        if (h <= target + 1) break;
        z = z * target / h * 0.985;
      }
      p.style.margin = "0";
    });
    area.querySelectorAll(".sheet:not(.land)").forEach(s => { s.style.height = "calc(296.5mm * " + pages + ")"; s.style.overflow = "hidden"; });
    area.style.cssText = "";
  }
  function doPrint(mode) {
    const area = $("printArea"), pages = +EM.S.design.fit || 0;
    const android = !!(window.Android && typeof Android.printPage === "function"), land = (+EM.S.design.perPage || 1) > 1;
    // على أندرويد لا يمكن خلط صفحات أفقية وعمودية في مهمة طباعة واحدة، فيُطبع نموذج الإجابة منفصلًا
    area.innerHTML = EM.paper.printHtml(EM.S, mode, { noKey: android && land });
    if (android && land && mode === "exam" && EM.S.design.answersSheet) EM.toast("طباعة أفقية: اطبع نموذج الإجابة بزر «طباعة نموذج الإجابة» بشكل منفصل");
    if (pages) fitSheets(area, pages);
    setTimeout(() => { if (android) Android.printPage(land && mode === "exam"); else window.print(); }, 60);
  }

  /* ---------- التدقيق ---------- */
  const PUNCT = [[/[ \t ]+([،؛؟!])/g, "$1"], [/([،؛؟])(?=[^\s\d<)\]])/g, "$1 "], [/ {2,}/g, " "]];
  const RULES = EM.SPELL.concat(PUNCT);
  function fields() {
    const out = [];
    EM.S.questions.forEach((q, i) => {
      const n = EM.qName(i, "ar");
      out.push({ label: n, o: q, k: "html" }); out.push({ label: n + " — الإجابة", o: q, k: "ans" });
      q.branches.forEach((b, k) => { out.push({ label: n + " — فرع " + EM.LABELS.ar.branch[k], o: b, k: "html" }); out.push({ label: n + " — إجابة فرع " + EM.LABELS.ar.branch[k], o: b, k: "ans" }); });
    });
    return out;
  }
  function textNodes(root) { const a = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) a.push(n); return a; }
  function runProof() {
    const issues = [];
    fields().forEach((f, fi) => {
      const root = document.createElement("div"); root.innerHTML = f.o[f.k] || "";
      textNodes(root).forEach(tn => RULES.forEach((r, ri) => {
        const re = new RegExp(r[0].source, r[0].flags), m = re.exec(tn.data);
        if (m) issues.push(ri >= EM.SPELL.length ? { fi, ri, label: f.label, from: "تنسيق المسافات وعلامات الترقيم", to: "مسافات صحيحة" } :
          { fi, ri, label: f.label, from: m[0], to: m[0].replace(new RegExp(r[0].source, r[0].flags.replace("g", "")), r[1]) });
      }));
    });
    const seen = new Set(), uniq = issues.filter(x => { const k = x.fi + "|" + x.ri; if (seen.has(k)) return false; seen.add(k); return true; });
    $("proofOut").innerHTML = uniq.length ? uniq.map((x, n) => "<div class='proofitem'>" + E(x.label) + ": «" + E(x.from) + "» ← «" + E(x.to) + "» <button class='btn sm green' data-n='" + n + "'>إصلاح</button></div>").join("") : "<div class='okc' style='margin-top:8px'>✔ لم يُعثر على أخطاء شائعة.</div>";
    $("btnFixAll").hidden = !uniq.length;
    $("proofOut").dataset.issues = JSON.stringify(uniq.map(x => [x.fi, x.ri]));
  }
  function fix(pairs) {
    const fs = fields();
    pairs.forEach(([fi, ri]) => {
      const f = fs[fi], root = document.createElement("div"); root.innerHTML = f.o[f.k] || "";
      textNodes(root).forEach(tn => (tn.data = tn.data.replace(new RegExp(RULES[ri][0].source, RULES[ri][0].flags), RULES[ri][1])));
      f.o[f.k] = root.innerHTML;
    });
    EM.save(); renderQuestions(); runProof(); EM.toast("تم الإصلاح ✔");
  }
  $("btnProof").addEventListener("click", runProof);
  $("btnFixAll").addEventListener("click", () => fix(JSON.parse($("proofOut").dataset.issues || "[]")));
  $("proofOut").addEventListener("click", e => { const b = e.target.closest("[data-n]"); if (b) fix([JSON.parse($("proofOut").dataset.issues)[+b.dataset.n]]); });

  /* ---------- الأرشيف ---------- */
  function renderArchive() {
    const a = EM.archive.list();
    $("examList").innerHTML = a.length ? a.map(x => "<div class='exitem' data-id='" + x.id + "'><b>" + E(x.name) + "</b><span class='meta'>" + new Date(x.savedAt).toLocaleDateString("ar") + "</span>" +
      "<button class='btn sm' data-a='load'>فتح</button><button class='btn sm danger' data-a='del'>حذف</button></div>").join("") : "<div class='meta' style='margin:10px 0'>لا توجد امتحانات محفوظة بعد.</div>";
  }
  $("btnSaveExam").addEventListener("click", () => {
    const name = $("saveName").value.trim() || (EM.S.info.subject + " " + EM.S.info.grade).trim() || "امتحان";
    if (EM.archive.add(name)) { $("saveName").value = ""; renderArchive(); EM.toast("تم الحفظ في الأرشيف ✔"); }
  });
  $("examList").addEventListener("click", e => {
    const b = e.target.closest("[data-a]"); if (!b) return; const id = b.closest(".exitem").dataset.id;
    if (b.dataset.a === "del") { if (confirm("حذف هذا الامتحان من الأرشيف؟")) { EM.archive.remove(id); renderArchive(); } }
    else { const it = EM.archive.get(id); if (it && confirm("سيُستبدل الامتحان الحالي بالمحفوظ. متابعة؟")) { EM.S = EM.normalize(it.data); EM.save(true); renderAll(); showTab("info"); EM.toast("تم فتح الامتحان"); } }
  });
  $("btnExport").addEventListener("click", EM.exp.exportJson);
  $("btnImport").addEventListener("click", () => $("jsonFile").click());
  $("jsonFile").addEventListener("change", async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    try { EM.S = EM.normalize(JSON.parse(await f.text())); EM.save(true); renderAll(); EM.toast("تم الاستيراد ✔"); } catch (x) { EM.toast("ملف غير صالح", true); }
  });
  $("btnWipe").addEventListener("click", () => { if (confirm("مسح الامتحان الحالي وبدء امتحان جديد؟ (الأرشيف لا يتأثر)")) { EM.S = EM.defaults(); EM.save(true); renderAll(); showTab("info"); } });

  /* ---------- القرآن ---------- */
  let qHits = [], qShown = 0;
  function renderHits(more) {
    const box = $("qResults");
    if (!more) { box.innerHTML = ""; qShown = 0; }
    const part = qHits.slice(qShown, qShown + 30); qShown += part.length;
    box.querySelectorAll(".moreb").forEach(x => x.remove());
    if (!qHits.length) { box.innerHTML = "<div class='meta'>لا نتائج.</div>"; return; }
    part.forEach(v => {
      const d = document.createElement("div"); d.className = "qitem";
      d.innerHTML = "<div class='qtext'>﴿ " + E(v[2]) + " ﴾</div><div class='qmeta'><span class='meta'>" + E(EM.quran.ref(v)) + "</span><button class='btn sm green'>⬇️ إدراج</button></div>";
      d.querySelector("button").addEventListener("click", () => {
        if (!EM.editor.hasActive()) return EM.toast("اضغط داخل نص سؤال أو فرع (تبويب الأسئلة) أولًا", true);
        showTab("questions");
        setTimeout(() => EM.editor.insertHTML("<span class='ayah'>﴿ " + E(v[2]) + " ﴾</span>" + ($("qRef").checked ? " <span class='qref'>" + E(EM.quran.ref(v)) + "</span>" : "") + "&nbsp;"), 30);
      });
      box.appendChild(d);
    });
    if (qShown < qHits.length) { const m = document.createElement("button"); m.className = "btn ghost sm moreb"; m.textContent = "عرض المزيد (" + (qHits.length - qShown) + ")"; m.onclick = () => renderHits(true); box.appendChild(m); }
  }
  async function initQuran() {
    $("qSurah").innerHTML = "<option value='0'>كل السور</option>" + EM.SURAHS.map((s, i) => "<option value='" + (i + 1) + "'>" + (i + 1) + " — " + s + "</option>").join("");
    const ok = await EM.quran.load(), note = $("quranSetup");
    if (!ok) {
      note.hidden = false;
      note.innerHTML = "نص القرآن غير مضمَّن في البرنامج. حمّل ملف <b>quran-uthmani.txt</b> (النص العثماني، صيغة Tanzil) من <a href='https://tanzil.net/download/' target='_blank' rel='noopener'>tanzil.net/download</a> ثم اختره هنا مرة واحدة فقط — يُحفظ على جهازك ويعمل دون إنترنت.<div class='actions'><button class='btn sm' id='btnQFile'>📂 اختيار ملف القرآن</button><input type='file' id='qFile' hidden></div>";
      $("btnQFile").onclick = () => $("qFile").click();
      $("qFile").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { const n = await EM.quran.importFile(f); note.hidden = true; EM.toast("تم تحميل " + n + " آية ✔"); } catch (x) { EM.toast((x && x.message) || "الملف غير مطابق للصيغة المطلوبة", true); } };
    }
    $("btnQSearch").addEventListener("click", async () => {
      if (!(await EM.quran.load())) return EM.toast("حمّل ملف القرآن أولًا", true);
      const q = $("qSearch").value.trim(), s = +$("qSurah").value;
      qHits = q ? EM.quran.search(q, s) : (s ? EM.quran.surahVerses(s) : []);
      if (!q && !s) return EM.toast("اكتب كلمات أو اختر سورة", true);
      renderHits(false);
    });
    $("qSearch").addEventListener("keydown", e => { if (e.key === "Enter") $("btnQSearch").click(); });
  }

  /* ---------- بدء التشغيل ---------- */
  function renderAll() { bindAll(); renderQuestions(); renderMarks(); }
  function init() {
    EM.load();
    $("dlSubjects").innerHTML = EM.SUBJECTS.map(s => "<option value='" + E(s) + "'>").join("");
    $("dlGrades").innerHTML = EM.GRADES.map(s => "<option value='" + E(s) + "'>").join("");
    $("dlTerms").innerHTML = EM.TERMS.map(s => "<option value='" + E(s) + "'>").join("");
    $("dlPhrases").innerHTML = EM.PHRASES.map(s => "<option value='" + E(s) + "'>").join("");
    ["creditLink", "creditLink2"].forEach(id => { const a = $(id); a.textContent = EM.CREDIT.name; a.href = EM.CREDIT.url; });
    document.querySelectorAll("#tabs button").forEach(b => b.addEventListener("click", () => showTab(b.dataset.tab)));
    initLogo(); initQuestions(); EM.editor.init(); initQuran(); renderAll();
    $("btnPrint").addEventListener("click", () => doPrint("exam"));
    $("btnPrintKey").addEventListener("click", () => doPrint("key"));
    $("btnRefresh").addEventListener("click", renderPreview);
    $("btnWord").addEventListener("click", async () => { try { EM.toast("جارٍ تجهيز ملف Word…"); await EM.exp.docx(); } catch (e) { console.error(e); EM.toast("تعذّر إنشاء ملف Word", true); } });
    $("btnExcel").addEventListener("click", () => { try { EM.exp.xlsx(); } catch (e) { console.error(e); EM.toast("تعذّر إنشاء ملف Excel", true); } });
    window.addEventListener("resize", () => { if ($("tab-output").classList.contains("on")) renderPreview(); });
    window.addEventListener("beforeunload", () => EM.save(true));
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !window.Android) navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  document.addEventListener("DOMContentLoaded", init);
})();
