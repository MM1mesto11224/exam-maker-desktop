/* مكتبة قوالب المواد — مبنية على القوالب الرسمية المرفقة (بنية الأسئلة والدرجات وتعليمات الأقسام).
   كل قالب: مادة + صف + فرع (إن وُجد). التحميل يضع بنية الأسئلة فارغة جاهزة للتعبئة، ولا يمسّ شعارك ومدرستك. */
(function () {
  "use strict";
  const EM = window.EM;
  const ORD = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن"];
  const ORD2 = ["أولاً:", "ثانياً:", "ثالثاً:", "رابعاً:", "خامساً:", "سادساً:", "سابعاً:", "ثامناً:"];
  const ORD3 = ["أولاً-", "ثانياً-", "ثالثاً-", "رابعاً-", "خامساً-", "سادساً-", "سابعاً-"];
  const GRADES = { 7: "السابع", 8: "الثامن", 9: "التاسع (الشهادة الإعدادية)", 10: "العاشر (الأول الثانوي)", 11: "الحادي عشر (الثاني الثانوي)", 12: "الثالث الثانوي (بكالوريا)", 99: "جميع الصفوف (القالب لا يحدد صفًّا)" };
  const GRADE_SHORT = { 7: "السابع", 8: "الثامن", 9: "التاسع", 10: "العاشر", 11: "الحادي عشر", 12: "الثالث الثانوي", 99: "" };

  /* ---------- أدوات البناء ---------- */
  const items = (n, im, ih) => Array.from({ length: n }, (_, i) => Object.assign(EM.newBranch(), {
    mark: Array.isArray(im) ? (im[i] == null ? "" : im[i]) : (im == null ? "" : im),
    hint: Array.isArray(ih) ? (ih[i] || "") : (ih || "")
  }));
  function Q(o) {
    const q = Object.assign(EM.newQ(), {
      type: o.type || "normal", title: o.title || "", note: o.note || "", mark: o.mark == null ? "" : o.mark, markText: o.markText || "",
      hideTitle: !!o.hideTitle, hideMark: !!o.hideMark, skipTotal: !!o.skip, boxed: !!o.boxed, ul: !!o.ul, noTag: !!o.noTag,
      hint: o.hint || "", lines: o.lines == null ? "" : o.lines, blines: o.blines == null ? "" : o.blines, html: o.html || "", sentences: o.sentences || ""
    });
    if (o.n) q.branches = items(o.n, o.im, o.ih);
    if (o.labels) { q.branches = items(o.labels.length, o.im, o.ih); q.branches.forEach((b, i) => { b.html = o.labels[i]; }); q.noTag = true; }
    if (o.pairs) q.pairs = Array.from({ length: o.pairs }, () => EM.newPair());
    return q;
  }
  /* عنوان جزء (لا يدخل في المجموع) */
  const part = (title, note, markText) => Q({ title, note, markText, hideMark: !markText, skip: true });
  /* سؤال بعنوان «السؤال الأول:» */
  const sq = (i, note, o) => Q(Object.assign({ title: "السؤال " + ORD[i] + ":", note }, o));
  const MC = "اختر الإجابة الصحيحة لكل مما يأتي ثم انقلها إلى ورقة إجابتك:";
  const TF = "ضع كلمة (صح) أمام العبارة الصحيحة وكلمة (غلط) أمام العبارة المغلوطة:";
  const FILL = "املأ الفراغات الآتية بما يناسبها:";
  const PROB = ["المسألة الأولى:", "المسألة الثانية:", "المسألة الثالثة:", "المسألة الرابعة:"];
  const WH = "عرّف – اكتب صيغ المركبات أو سمّ المركبات – اكتب أو أتمم معادلة ثم وازنها – أعطِ تفسيراً علمياً – عدّد – قارن بين – اكتب نصاً – سؤال خط بياني أو مخطط بياني أو جدول – صنّف";

  /* ---------- السجل ---------- */
  const LIST = [];
  function T(m) { m.id = m.id || ("t" + LIST.length); LIST.push(m); }

  /* ======== اللغة الفرنسية (3 قوالب) — البنية: I- II- III- وبنود 1- مع (10 pts) وخيارات a- b- c- d- ======== */
  const frCommon = (nTF, nMC, nQ, imA, imB, imC, partMarkI) => [
    part("I- Compréhension écrite :", ""),
    Q({ title: "I-", note: "Lisez bien le texte suivant puis faites les activités ci-dessous.", markText: partMarkI, skip: true, ul: true, boxed: true, hint: "اكتب النص هنا (النص من المنهاج)" }),
    Q({ title: "A-", note: "Répondez par « Vrai » ou « Faux ».", hideMark: true, ul: true, n: nTF, im: imA }),
    Q({ title: "B-", note: "Faites le bon choix.", hideMark: true, ul: true, type: "mcqs", n: nMC, im: imB }),
    Q({ title: "C-", note: nQ.note, hideMark: true, ul: true, n: nQ.n, im: imC, mark: nQ.mark })
  ];
  const frEnd = () => [
    Q({ title: "", hideTitle: true, hideMark: true, type: "order", mark: 40, html: "Remettez ce texte dans l'ordre de 1 à " + 5 + ".", sentences: "\n\n\n\n" }),
    Q({ hideTitle: true, hideMark: true, noTag: false, n: 1, im: 60, lines: 8, ih: "الموضوع المطلوب (اختر موضوعين ليختار الطالب أحدهما)" })
  ];
  T({
    subject: "اللغة الفرنسية", grade: 9, branch: "", note: "الشهادة الأساسية والإعدادية الشرعية", style: "fr", total: 400,
    info: { subject: "اللغة الفرنسية", grade: "التاسع", time: "ساعة ونصف", total: 400, ministry: "وزارة التربية والتعليم" },
    build: () => {
      const qs = frCommon(6, 3, { note: "Répondez à trois questions seulement des questions suivantes.", n: 4, mark: 60 }, 10, 10, 20, "150 points");
      qs.push(part("II-", "Grammaire et structures de langue :", "150 points"));
      qs.push(Q({ hideTitle: true, note: "Choisissez la bonne réponse :", hideMark: true, ul: true, type: "mcqs", n: 15, im: 10 }));
      qs.push(part("III-", "Expression écrite :", "100 points"));
      const e = frEnd(); e[0].html = "Remettez ce texte dans l'ordre de 1 à 5."; e[0].sentences = "\n\n\n\n";
      e[1].branches[0].html = "Choisissez <u>l'un</u> de ces deux sujets suivants.";
      return qs.concat(e);
    }
  });
  T({
    subject: "اللغة الفرنسية", grade: 12, branch: "أدبي وشرعي", style: "fr", total: 400,
    info: { subject: "اللغة الفرنسية", grade: "الثالث الثانوي الأدبي والشرعي", total: 400 },
    build: () => {
      const qs = [
        part("I- Compréhension écrite :", ""),
        Q({ title: "I-1 -", note: "Lisez bien le texte suivant puis faites les activités ci-dessous.", markText: "120 points", skip: true, ul: true, boxed: true, hint: "اكتب النص الأول هنا" }),
        Q({ title: "A-", note: "Répondez par « Vrai » ou « Faux ».", hideMark: true, ul: true, n: 6, im: 10 }),
        Q({ title: "B-", note: "Faites le bon choix.", hideMark: true, ul: true, type: "mcqs", n: 2, im: 10 }),
        Q({ title: "C-", note: "Répondez aux questions suivantes.", hideMark: true, ul: true, n: 2, im: 20 }),
        Q({ title: "I-2 -", note: "Lisez bien le texte suivant puis faites les activités ci-dessous.", markText: "100 points", skip: true, ul: true, boxed: true, hint: "اكتب النص الثاني هنا" }),
        Q({ hideTitle: true, note: "Faites le bon choix :", hideMark: true, type: "mcqs", n: 5, im: 20 }),
        part("II-", "Grammaire et structures de langue :", "80 points"),
        Q({ hideTitle: true, note: "Choisissez la bonne réponse :", hideMark: true, ul: true, type: "mcqs", n: 10, im: 8 }),
        part("III-", "Expression écrite :", "100 points"),
        Q({ hideTitle: true, hideMark: true, type: "order", mark: 40, html: "Remettez ce texte dans l'ordre de 1 à 6.", sentences: "\n\n\n\n\n" }),
        Q({ hideTitle: true, hideMark: true, n: 1, im: 60, lines: 8, ih: "الموضوع المطلوب" })
      ];
      qs[qs.length - 1].branches[0].html = "Traitez le sujet suivant";
      return qs;
    }
  });
  T({
    subject: "اللغة الفرنسية", grade: 12, branch: "علمي", style: "fr", total: 300,
    info: { subject: "اللغة الفرنسية", grade: "الثالث الثانوي العلمي", total: 300 },
    build: () => {
      const qs = frCommon(6, 2, { note: "Répondez aux questions suivantes.", n: 2 }, 10, 10, 20, "120 points");
      qs.push(part("II-", "Grammaire et structures de langue :", "80 points"));
      qs.push(Q({ hideTitle: true, note: "Choisissez la bonne réponse :", hideMark: true, ul: true, type: "mcqs", n: 10, im: 8 }));
      qs.push(part("III-", "Expression écrite :", "100 points"));
      qs.push(Q({ hideTitle: true, hideMark: true, type: "order", mark: 40, html: "Remettez ce texte dans l'ordre de 1 à 6.", sentences: "\n\n\n\n\n" }));
      const last = Q({ hideTitle: true, hideMark: true, n: 1, im: 60, lines: 8, ih: "الموضوع المطلوب" }); last.branches[0].html = "Traitez le sujet suivant"; qs.push(last);
      return qs;
    }
  });

  /* ======== اللغة الإنكليزية (التاسع) — A. B. C. بعمودين ======== */
  T({
    subject: "اللغة الإنكليزية", grade: 9, branch: "", note: "الشهادة الأساسية والإعدادية الشرعية", style: "en", total: 400,
    info: { subject: "اللغة الإنكليزية", grade: "التاسع", time: "ساعة ونصف", total: 400, ministry: "وزارة التربية والتعليم" },
    build: () => [
      Q({ note: "Read the following text then choose the correct answer a, b, c, or d:", mark: 50, boxed: true, type: "mcqs", n: 5, hint: "النص من المنهاج أو من كتاب النشاط، من 100 إلى 130 كلمة" }),
      Q({ note: "Read the following text then do the tasks below:", mark: 50, boxed: true, skip: true, markText: "50 marks", hint: "النص من المنهاج أو من كتاب النشاط، من 100 إلى 130 كلمة" }),
      Q({ title: "-", hideTitle: true, note: "Write true (T) or false (F):", hideMark: true, type: "tf", n: 3, im: 10 }),
      Q({ hideTitle: true, note: "Answer the following questions about the text:", hideMark: true, n: 2, im: 10, blines: 1 }),
      Q({ note: "Choose the correct answer a, b, c, or d:", mark: 150, type: "mcqs", n: 15, hint: "الجمل مما تعلمه الطالب من مفردات وأحرف جر وصوتيات وقواعد وأزمنة" }),
      Q({ note: "Match each item in ( A ) with the suitable choice from ( B ):", mark: 50, type: "match", pairs: 5 }),
      Q({ note: "Write suitable questions about the underlined words:", mark: 30, n: 3, blines: 1 }),
      Q({ note: "Answer the following questions:", mark: 20, n: 2, blines: 2 }),
      Q({ note: "Write a 50-word paragraph about ONE of the following topics:", mark: 50, lines: 8, hint: "موضوعان يختار الطالب أحدهما" })
    ]
  });

  /* ======== الفيزياء ======== */
  const sciHead = (i, note, o) => sq(i, note, o);
  const sciProblems = (i, np, each, note) => sq(i, note, { labels: PROB.slice(0, np), im: each, lines: 0, mark: np * each, markText: (np * each) + " درجة" + (np > 1 ? " (لكل مسألة " + each + " درجة)" : ""), blines: 5 });
  T({
    subject: "الفيزياء", grade: 10, branch: "", style: "ar-sci", total: 200,
    info: { subject: "الفيزياء", grade: "العاشر", total: 200 },
    build: () => [
      sciHead(0, MC, { type: "mcqs", n: 2, mark: 20 }),
      sciHead(1, "أجب عن ثلاثة فقط من الأسئلة الأربعة الآتية:", { n: 4, mark: 60, markText: "20 درجة لكل سؤال", hint: WH }),
      sciProblems(2, 2, 60, "حل المسألتين الآتيتين:")
    ]
  });
  T({
    subject: "الفيزياء", grade: 12, branch: "علمي", style: "ar-sci", total: 400,
    info: { subject: "الفيزياء", grade: "الثالث الثانوي العلمي", time: "3 ساعات", total: 400, ministry: "وزارة التربية والتعليم" },
    build: () => [
      sciHead(0, MC, { type: "mcqs", n: 4, mark: 40 }),
      sciHead(1, "أجب عن سؤالين فقط من الأسئلة الثلاثة الآتية:", { n: 3, mark: 40, markText: "2×20 = 40 درجة", hint: "(عدد مع الشرح – بيّن بالرسم – فسّر – اقترح حلاً – استنتج – اكتب نص (نظرية أو قانون) – عرّف – برهن – اكتب المصطلح العلمي – قارن – وازن – ...)" }),
      sciHead(2, "أجب عن سؤالين فقط من الأسئلة الثلاثة الآتية:", { n: 3, mark: 50, markText: "2×25 = 50 درجة", hint: "(عدد مع الشرح – اعطِ تفسيراً علمياً باستخدام العلاقات الرياضية – قارن – بيّن بالرسم – اقترح حلاً – استنتج – اكتب نص (نظرية أو قانون) – صنّف – ...)" }),
      sciHead(3, "أجب عن السؤال الآتي:", { mark: 30, lines: 4, hint: "(استنتج – ادرس حركة – بيّن بالرسم – أعطِ تفسيراً علمياً باستخدام العلاقات الرياضية – اقترح حلاً) أو قد يأتي السؤال هنا مركباً" }),
      sciProblems(4, 4, 60, "حل المسائل الآتية:")
    ]
  });

  /* ======== الكيمياء ======== */
  const chemQ2 = WH + " – احسب عدد التحولات – اقترح طريقة أو حلاً أو بيّن أثر – ماذا تلاحظ أو تتوقع";
  T({
    subject: "الكيمياء", grade: 10, branch: "علمي", style: "ar-sci", total: 200,
    info: { subject: "الكيمياء", grade: "العاشر (الأول الثانوي العلمي)", total: 200 },
    build: () => [
      sciHead(0, MC, { type: "mcqs", n: 2, mark: 20 }),
      sciHead(1, "أجب عن ثلاثة فقط من الأسئلة الأربعة الآتية:", { n: 4, mark: 60, markText: "20 درجة لكل سؤال", hint: WH }),
      sciProblems(2, 2, 60, "حل المسألتين الآتيتين:")
    ]
  });
  T({
    subject: "الكيمياء", grade: 11, branch: "علمي", style: "ar-sci", total: 200,
    info: { subject: "الكيمياء", grade: "الحادي عشر (الثاني الثانوي العلمي)", total: 200 },
    build: () => [
      sciHead(0, MC, { type: "mcqs", n: 2, mark: 20 }),
      sciHead(1, "أجب عن ثلاثة فقط من الأسئلة الأربعة الآتية:", { n: 4, mark: 60, markText: "20 درجة لكل سؤال", hint: WH }),
      sciProblems(2, 3, 40, "حل المسائل الآتية:")
    ]
  });
  T({
    subject: "الكيمياء", grade: 12, branch: "علمي", style: "ar-sci", total: 200,
    info: { subject: "الكيمياء", grade: "الثالث الثانوي العلمي", total: 200 },
    build: () => [
      sciHead(0, "اختر الإجابة الصحيحة لكل مما يأتي ثم انقلها إلى ورقة إجابتك:", { type: "mcqs", n: 3, mark: 30, markText: "30 درجة" }),
      sciHead(1, "أجب عن اثنين فقط من الأسئلة الثلاثة الآتية:", { n: 3, mark: 20, markText: "20 درجة (10 درجات لكل سؤال)", hint: WH }),
      sciHead(2, "أجب عن اثنين فقط من الأسئلة الثلاثة الآتية:", { n: 3, mark: 30, markText: "30 درجة (15 درجة لكل سؤال)", hint: chemQ2 }),
      sciProblems(3, 4, 30, "حل المسائل الآتية:")
    ]
  });

  /* ======== الفيزياء والكيمياء (7، 8، 9) ======== */
  T({
    subject: "الفيزياء والكيمياء", grade: 7, branch: "", style: "ar-sci", total: 200,
    info: { subject: "الفيزياء والكيمياء", grade: "السابع", total: 200 },
    build: () => [
      sciHead(0, "اختر الإجابة الصحيحة لكل مما يأتي: (سؤالين فيزياء + سؤالين كيمياء)", { type: "mcqs", n: 4, mark: 40 }),
      sciHead(1, "أجب عن الأسئلة الأربعة الآتية: (3 أسئلة فيزياء + سؤال كيمياء)", { n: 4, mark: 80, markText: "20 درجة لكل سؤال" }),
      sciHead(2, "حل المسألة الآتية: (فيزياء)", { mark: 80, lines: 6 })
    ]
  });
  const phch = (grade, three) => () => [
    part("أولاً: الفيزياء", ""),
    sciHead(0, "اختر الإجابة الصحيحة لكل مما يأتي:", { type: "mcqs", n: 2, mark: 20 }),
    sciHead(1, "أجب عن سؤالين فقط من الأسئلة الثلاثة الآتية:", { n: 3, mark: 40, markText: "20 درجة لكل سؤال" }),
    sciHead(2, three ? "حل إحدى المسألتين الآتيتين:" : "حل المسألة الآتية:", { mark: 40, lines: 6 }),
    part("ثانياً: الكيمياء", ""),
    sciHead(0, "اختر الإجابة الصحيحة لكل مما يأتي:", { type: "mcqs", n: 2, mark: 20 }),
    sciHead(1, "أجب عن سؤالين فقط من الأسئلة الثلاثة الآتية:", { n: 3, mark: 40, markText: "20 درجة لكل سؤال" }),
    sciHead(2, three ? "حل إحدى المسألتين الآتيتين:" : "حل المسألة الآتية:", { mark: 40, lines: 6 })
  ];
  T({ subject: "الفيزياء والكيمياء", grade: 8, branch: "", style: "ar-sci", total: 200, info: { subject: "الفيزياء والكيمياء", grade: "الثامن", total: 200 }, build: phch(8, false) });
  T({ subject: "الفيزياء والكيمياء", grade: 9, branch: "", note: "الشهادة الإعدادية", style: "ar-sci", total: 200,
    info: { subject: "الفيزياء والكيمياء", grade: "التاسع", time: "ساعتان", total: 200, ministry: "وزارة التربية والتعليم" }, build: phch(9, true) });

  /* ======== الأحياء ======== */
  T({
    subject: "علم الأحياء", grade: 9, branch: "", note: "الشهادة الإعدادية الشرعية", style: "ar-islamic", total: 200,
    info: { subject: "علم الأحياء", grade: "التاسع", total: 200, ministry: "وزارة الأوقاف" },
    build: () => [
      sq(0, "اختر الإجابة الصحيحة في كل مما يأتي وانقلها إلى ورقة إجابتك.", { type: "mcqs", n: 6, mark: 60, hint: "ستة بنود تتضمن (مفاهيم ومصطلحات علمية، مواقع، وظائف، شكلاً تخطيطياً أو خطاً بيانياً...)" }),
      sq(1, "أجب عن الأسئلة الآتية:", { n: 2, mark: 20, ih: ["الرسمة (مسميات أو أسئلة على الرسم)", "اذكر وظيفة واحدة لكل مما يأتي: أو حدد بدقة موقع كل مما يأتي: أو ماذا ينتج عن كل مما يأتي:"] }),
      sq(2, "أعطِ تفسيراً علمياً لأربعة فقط مما يأتي:", { n: 5, mark: 40, markText: "40 درجة", hint: "إدراج خمسة تعاليل" }),
      sq(3, "أجب عن الأسئلة الآتية:", { n: 2, mark: 40, ih: ["مخطط أو خارطة مفاهيم أو خط بياني أو جدول", "رتّب بدقة ....."] }),
      sq(4, "اختر اثنتين من المقارنات الآتية:", { n: 3, mark: 24 }),
      sq(5, "تفكير ناقد ويشمل:", { mark: 16, lines: 4, hint: "دراسة حالة (ربط المفاهيم العلمية بالواقع والحياة) أو سؤال لربط مفاهيم علمية وظيفية متعددة من عدة دروس" })
    ]
  });
  T({
    subject: "علم الأحياء", grade: 12, branch: "علمي", style: "ar-islamic", total: 300,
    info: { subject: "علم الأحياء", grade: "الثالث الثانوي العلمي", time: "ساعتان ونصف", total: 300, ministry: "وزارة التربية والتعليم" },
    build: () => [
      Q({ title: ORD3[0], note: "اختر الإجابة الصحيحة في كل مما يأتي:", type: "mcqs", n: 10, mark: 100, hint: "عشرة بنود (مفاهيم ومصطلحات علمية ومواقع ووظائف وشكلاً تخطيطياً أو خطاً بيانياً)" }),
      Q({ title: ORD3[1], note: "أجب عن الأسئلة الآتية:", n: 3, mark: 38, ih: ["الرسمة (مسميات أو أسئلة على الرسم)", "رتّب بدقة: ....", "حدد بدقة موقع كل مما يأتي: أو ماذا ينتج: أو اذكر وظيفة واحدة لكل مما يأتي:"] }),
      Q({ title: ORD3[2], note: "أعطِ تفسيراً علمياً لخمسة فقط مما يأتي:", n: 6, mark: 50 }),
      Q({ title: ORD3[3], note: "الوراثة:", lines: 6, mark: 50, hint: "تتضمن (مسألة وراثية ومفاهيم علمية)" }),
      Q({ title: ORD3[4], note: "خارطة مفاهيم أو خط بياني أو مخطط أو جدول.", mark: 30, lines: 4 }),
      Q({ title: ORD3[5], note: "اختر إحدى المقارنتين الآتيتين:", n: 2, mark: 16 }),
      Q({ title: ORD3[6], note: "تفكير ناقد ويشمل:", mark: 16, lines: 3, hint: "دراسة حالة (ربط المفاهيم العلمية بالواقع والحياة) أو سؤال لربط مفاهيم علمية وظيفية متعددة بين الدروس" })
    ]
  });

  /* ======== الفلسفة والعلوم الإنسانية ======== */
  T({
    subject: "الفلسفة والعلوم الإنسانية", grade: 12, branch: "أدبي وشرعي", style: "ar-islamic", total: 400,
    info: { subject: "الفلسفة والعلوم الإنسانية", grade: "الثالث الثانوي الأدبي والشرعي", total: 400 },
    build: () => [
      part(ORD2[0], "أجب عن الأسئلة الآتية:", "120 درجة"),
      Q({ title: "1)", note: "اختر الجواب الصحيح مما يأتي، وانقله إلى ورقة إجابتك: (اختيار من متعدد)", type: "mcqs", n: 6, mark: 60, markText: "6 أسئلة، لكل سؤال 10 درجات" }),
      Q({ title: "2)", note: "انقل الجمل الآتية إلى ورقة إجابتك، واكتب كلمة (صحيحة) أمام الجملة الصحيحة، وكلمة (مغلوطة) أمام الجملة المغلوطة:", n: 4, mark: 40, markText: "4 جمل، لكل جملة 10 درجات" }),
      Q({ title: "3)", note: "حدد معنى المصطلحين الآتيين:", n: 2, mark: 20, markText: "20 درجة، لكل مصطلح 10 درجات", hint: "(أو) أنسب .. إلى .... الذي ينتمي إليه (أو) صل بين .... و ......" }),
      sq(1, "أجب عن ثلاثة من الأسئلة الآتية:", { title: ORD2[1], n: 4, mark: 60, markText: "60 درجة، لكل سؤال 20 درجة", ih: "علّل (.... أو) فسّر ......." }),
      Q({ title: ORD2[2], note: "أجب عن السؤالين الآتيين:", n: 2, mark: 40, markText: "40 درجة، لكل سؤال 20 درجة", ih: ["وازن بين (.... أو) طابق بين ....", "ميّز بين (.... أو) قابل بين ...."] }),
      Q({ title: ORD2[3], note: "أجب عن أحد السؤالين الآتيين:", n: 2, mark: 40, markText: "40 درجة لأحد السؤالين", ih: ["ابحث في (........... أو) وضّح .............", "ضع تصوراً عن (...... أو) اشرح ......."] }),
      part(ORD2[4], "اقرأ النص الآتي ثم أجب عن الأسئلة الواردة:", "60 درجة"),
      Q({ hideTitle: true, hideMark: true, boxed: true, hint: "يقول ............................................................" }),
      Q({ hideTitle: true, hideMark: true, n: 3, im: [20, 20, 20], ih: ["حدد الإشكالية التي يطرحها النص (أو) الفكرة الجوهرية التي يدل عليها النص", "استخلص فكرتين فرعيتين في النص (لكل فكرة 10 درجات)", "اكتب (أو صغ أو ابنِ أو ركّب) مقطعاً مدعماً بالأمثلة من واقعك حول فكرة أو أهمية أو دور ... بما لا يقل عن فكرتين وبما لا يتجاوز الأربعة أسطر."] }),
      Q({ title: ORD2[5], note: "اكتب في أحد الموضوعين الآتيين:", n: 2, mark: 80, markText: "80 درجة", lines: 10, hint: "أقدم رؤية حول (... أو) قارن بين (.... أو) عالج مشكلة ... — العناصر: المقدمة 5، الصلب 60، النتيجة 5، الرأي الشخصي المعلل 10" })
    ]
  });

  /* ======== اللغة التركية (قالب الصفحتين) — I- II- III- وبنود متسلسلة 1…30 ======== */
  T({
    subject: "اللغة التركية", grade: 99, branch: "", note: "قالب الصفحتين", style: "tr", total: 400,
    info: { subject: "اللغة التركية", grade: "", total: 400 },
    build: () => [
      part("I- Okuma- Anlama Bölümü", "", "150 Puan"),
      Q({ title: "", hideTitle: true, note: "Aşağıdaki metni dikkatlice okuyunuz ve altındaki soruları cevaplayınız.", hideMark: true, skip: true, ul: true, boxed: true, hint: "اكتب النص هنا (النص من المنهاج)" }),
      Q({ title: "A-", note: "Aşağıdaki ifadelerden doğru olanlar için “Doğru”, yanlış olanlar için “Yanlış” yazınız.", markText: "(60 Puan)", hideMark: true, ul: true, type: "tf", n: 6, im: 10 }),
      Q({ title: "B-", note: "Doğru seçeneği işaretleyiniz.", markText: "(30 Puan)", hideMark: true, ul: true, type: "mcqs", n: 3, im: 10 }),
      Q({ title: "C-", note: "Aşağıdaki soruları metne göre cevaplayınız.", markText: "(60 Puan)", hideMark: true, ul: true, n: 4, im: 15 }),
      part("II- Dil Bilgisi ve Dil Yapıları", "", "150 Puan"),
      Q({ title: "", hideTitle: true, note: "Doğru seçeneği işaretleyiniz:", hideMark: true, ul: true, type: "mcqs", n: 15, im: 10 }),
      part("III- Yazılı Anlatım", "", "100 Puan"),
      Q({ title: "", hideTitle: true, hideMark: true, type: "order", mark: 40, html: "Diyaloğu sıralayınız (40 Puan). Aşağıdaki cümleleri mantıklı bir sıraya koyunuz (1-5):", sentences: "\n\n\n\n" }),
      Q({ title: "", hideTitle: true, hideMark: true, n: 1, im: 60, lines: 8, ih: "موضوع الكتابة (60 Puan) — مثل: ... (En az 40 Kelime)" })
    ]
  });

  /* ======== المواد الشرعية الجديدة (وزارة الأوقاف) ======== */
  const MCQ_Q = "اختر الإجابة الصحيحة ممّا يأتي وانقلها إلى ورقة إجابتك:";
  const CORR = "صوّب ما تحته خط في كل مما يأتي:";
  const FILLQ = "املأ الفراغات الآتية بما يناسبها وانقلها إلى ورقة إجابتك:";
  /* سؤال أول ثلاثي: اختيار من متعدد + تصويب + فراغات */
  const trio3 = (title, marks, nMC) => [
    sq(0, "أجب عن الأسئلة الآتية:", { skip: true, markText: title }),
    Q({ title: "1-", note: MCQ_Q, type: "mcqs", n: nMC || 4, mark: marks[0] }),
    Q({ title: "2-", note: CORR, n: 4, mark: marks[1] }),
    Q({ title: "3-", note: FILLQ, n: 4, mark: marks[2] })
  ];
  T({
    subject: "علم الفرائض", grade: 12, branch: "شرعي", style: "ar-islamic", total: 200,
    info: { subject: "علم الفرائض", grade: "الثالث الثانوي", time: "ساعة واحدة", total: 200, ministry: "وزارة الأوقاف" },
    build: () => [
      sq(0, "أجب عن الأسئلة الآتية:", { skip: true, markText: "60 درجة" }),
      Q({ title: "1-", note: "اختر الإجابة الصحيحة لكل مما يأتي وانقلها إلى ورقة إجابتك / أو حدد الإجابة الخاطئة:", type: "mcqs", n: 4, mark: 20 }),
      Q({ title: "2-", note: "املأ الفراغات الآتية بما يناسبها:", n: 4, mark: 20 }),
      Q({ title: "3-", note: "صوّب ما تحته خط في العبارات الآتية:", n: 4, mark: 20 }),
      sq(1, "آية قرآنية أو حديث شريف:", { mark: 30, markText: "30 درجة", n: 2, ih: ["بيّن كيف استدل ................ / بيّن المراد من .......... / رتّب ......................", "ما حكم ................ / بيّن أقوال الفقهاء في ............ / عدّد أحوال ................"] }),
      sq(2, "أجب عن الأسئلة الآتية:", { mark: 30, markText: "30 درجة", n: 2, ih: ["عرّف (عدداً محدداً) مما يأتي (يُكتب تعريف إضافي على المطلوب)", "علّل كلاً مما يأتي:"] }),
      sq(3, "أجب عن الأسئلة الآتية:", { mark: 30, markText: "30 درجة", n: 2, ih: ["اكتب بيتين من أبيات الإمام الرحبي في ................... / أو أكمل أبيات الرحبية من ...................", "انقل الجدول الآتي إلى ورقة إجابتك ثم صنّف الحالات الآتية ضمن الجدول / أو أتمم الخارطة المفاهيمية الآتية بما يناسبها ..."] }),
      sq(4, "حلّ مسألتين من المسائل الآتية: (ثلاث مسائل)", { mark: 50, markText: "50 درجة", n: 3 })
    ]
  });
  /* الفقه الإسلامي — المرحلة الإعدادية (300) */
  T({
    subject: "الفقه الإسلامي", grade: 99, branch: "", note: "المرحلة الإعدادية — 300", style: "ar-islamic", total: 300,
    info: { subject: "الفقه الإسلامي", grade: "", time: "ساعة ونصف", total: 300, ministry: "وزارة الأوقاف" },
    build: () => [
      sq(0, "أجب عن الأسئلة الآتية:", { skip: true, markText: "100 درجة" }),
      Q({ title: "أ-", note: MCQ_Q, type: "mcqs", n: 5, mark: 40, hint: "توزيع الدرجات داخل السؤال اقتراحي (40/30/30) — عدّله من تبويب الدرجات" }),
      Q({ title: "ب-", note: "صوّب ما تحته خط في كل مما يأتي / ضع كلمة (صح) أمام العبارة الصحيحة، وكلمة (غلط) أمام العبارة المغلوطة:", n: 3, mark: 30 }),
      Q({ title: "ج-", note: FILLQ, n: 3, mark: 30 }),
      sq(1, "أجب عن الأسئلة الآتية:", { mark: 80, markText: "80 درجة", n: 3, ih: ["عرّف (عدداً محدداً) مما يأتي: (يُكتب تعريف إضافي على المطلوب).", "اكتب دليلاً (يمكن تحديد نوع الدليل من القرآن والسنة أو أحدهما) على كلّ مما يأتي:", "علِّل كلاً مما يأتي: (4 من 5)"] }),
      sq(2, "أجب عن الأسئلة الآتية:", { mark: 60, markText: "60 درجة", n: 2, ih: ["بيّن الحكم الشرعي مع التعليل لكل مما يأتي:", "أتمم الخريطة المفاهيمية بما يناسبها:"] }),
      sq(3, "أجب عن سؤالين مما يأتي:", { mark: 60, markText: "60 درجة", n: 3, ih: ["وازن بين ما يأتي من حيث (.......) ، أو صنّف كلاً مما يأتي:", "عدّد (عدداً محدداً) مما يأتي:", "وضّح باختصار ، أو بيّن الحكمة من تشريع .........................."] })
    ]
  });
  /* الفقه الإسلامي — الثالث الثانوي (400): الأبحاث الفقهية 300 + القواعد الفقهية 100 */
  T({
    subject: "الفقه الإسلامي", grade: 12, branch: "شرعي", note: "400 (أبحاث 300 + قواعد 100)", style: "ar-islamic", total: 400,
    info: { subject: "الفقه الإسلامي", grade: "الثالث الثانوي", time: "ساعتان", total: 400, ministry: "وزارة الأوقاف" },
    build: () => [
      part("أولاً: الأبحاث الفقهية:", "", "300 درجة"),
      sq(0, "أجب عن الأسئلة الآتية:", { skip: true, markText: "60 درجة" }),
      Q({ title: "1-", note: MCQ_Q, type: "mcqs", n: 4, mark: 20 }),
      Q({ title: "2-", note: CORR, n: 4, mark: 20 }),
      Q({ title: "3-", note: FILLQ, n: 4, mark: 20 }),
      sq(1, "أجب عن الأسئلة الآتية:", { mark: 60, markText: "60 درجة", n: 3, ih: ["عرّف (عدداً محدداً) مما يأتي (يُكتب تعريف إضافي على المطلوب)", "اكتب دليلاً نقلياً على مشروعية كل مما يأتي:", "بيّن حكمة التشريع لكل مما يأتي:"] }),
      sq(2, "أجب عن الأسئلة الآتية:", { mark: 60, markText: "60 درجة", n: 2, ih: ["بيّن الحكم الشرعي مع التعليل لكل مما يأتي:", "صنّف كلاً مما يأتي (...........) على: (...........) / أو نظّم جدولاً تبيّن فيه شروط كل من ...................."] }),
      sq(3, "أجب عن الأسئلة الآتية:", { mark: 60, markText: "60 درجة", n: 3, ih: ["وازن بين ........... من حيث (..........) / أو قارن بين .....................", "كيف استدل / أو استنتج .........................", "عدّد ..............."] }),
      sq(4, "أجب عن الأسئلة الآتية:", { mark: 60, markText: "60 درجة", n: 3, ih: ["علّل كلاً مما يأتي:", "أتمم الخريطة المفاهيمية الآتية بما يناسبها.", "سؤال مقالي: اشرح أو وضّح / أو مسألة تطبيقية."] }),
      part("ثانياً: القواعد الفقهية:", "", "100 درجة"),
      sq(0, "", { mark: 60, markText: "60 درجة", n: 2, ih: ["عرّف ما يأتي: / أو استنبط فائدة ...", "اكتب معنى ومستنداً ومثالاً لكل من القاعدتين الآتيتين: / أو اكتب مستنداً ومثالاً لكل من القواعد الآتية:"] }),
      sq(1, "", { mark: 40, markText: "40 درجة", n: 2, ih: ["اكتب القاعدة الفقهية لكل من المسائل الآتية: / أو بيّن الحكم الشرعي لكل من المسألتين الآتيتين.", ""] })
    ]
  });
  /* العقيدة الإسلامية (200) — الثانوي، وتعديل السؤال الثالث للإعدادي */
  const aqeedaCommon = (q3) => [
    sq(0, "أجب عن الأسئلة الآتية:", { skip: true, markText: "60 درجة" }),
    Q({ title: "1-", note: MCQ_Q, type: "mcqs", n: 4, mark: 20 }),
    Q({ title: "2-", note: CORR, n: 4, mark: 20 }),
    Q({ title: "3-", note: FILLQ, n: 4, mark: 20 }),
    sq(1, "أجب عن الأسئلة الآتية:", { mark: 60, markText: "60 درجة", n: 3, ih: ["وضِّح مفهوم (عدداً محدداً) مما يأتي (يُكتب مفهوم إضافي على المطلوب) / أو عرِّف (للمرحلة الإعدادية) ...", "اكتب دليلاً (يمكن تحديد نوع الدليل كالقرآن والسنة أو دليل عقلي) على كلّ مما يأتي:", "علِّل كلاً مما يأتي: (4 من 5)"] }),
    q3,
    sq(3, "أجب عن سؤالين مما يأتي:", { mark: 40, markText: "40 درجة", n: 3, ih: ["وازنْ بين ما يأتي من حيث (...) ، أو صنّف كلاً مما يأتي:", "عدّد (عدداً محدداً) مما يأتي:", "ما حكم الأمور الآتية ، أو بيِّن الحكمة من ..."] })
  ];
  T({
    subject: "العقيدة الإسلامية", grade: 12, branch: "شرعي", style: "ar-islamic", total: 200,
    info: { subject: "العقيدة الإسلامية", grade: "الثالث الثانوي", time: "ساعة", total: 200, ministry: "وزارة الأوقاف" },
    build: () => aqeedaCommon(sq(2, "أجب عن الأسئلة الآتية:", { mark: 40, markText: "40 درجة", n: 2, ih: ["ناقش أقوالَ العلماء مع ذكر الأدلّة فيما يأتي:", "كيف تردُّ على (شبهة، أو نظرية باطلة، أو فهم خاطئ، أو رأي مخالف لأهل السنة) مع الأدلة."] }))
  });
  T({
    subject: "العقيدة الإسلامية", grade: 99, branch: "", note: "المرحلة الإعدادية (السؤال الثالث معدّل)", style: "ar-islamic", total: 200,
    info: { subject: "العقيدة الإسلامية", grade: "", time: "ساعة", total: 200, ministry: "وزارة الأوقاف" },
    build: () => aqeedaCommon(sq(2, "أجب عن الأسئلة الآتية:", { mark: 40, markText: "40 درجة", n: 2, ih: ["أتمم الخريطة المفاهيمية الآتية بما يناسبها وانقلها إلى ورقة إجابتك.", "ما الموقف السلوكي الواجب على المؤمن في المواقف الآتية:"] }))
  });
  /* الدعوة والحوار والإعلام (100) */
  T({
    subject: "الدعوة والحوار والإعلام", grade: 99, branch: "", note: "قالب مقترح", style: "ar-islamic", total: 100,
    info: { subject: "الدعوة والحوار والإعلام", grade: "", total: 100, ministry: "وزارة الأوقاف" },
    build: () => [
      sq(0, "اختر الإجابة الصحيحة لكل مما يأتي، وانقلها إلى ورقة إجابتك:", { type: "mcqs", n: 5, mark: 25, markText: "25 درجة" }),
      sq(1, "املأ الفراغات بما يناسبها، وانقلها إلى ورقة إجابتك:", { n: 3, mark: 15, markText: "15 درجة" }),
      sq(2, "استنتج من مضمون الأدلّة الآتية ما يشير إلى / ما يدلّ على ...........:", { n: 3, mark: 15, markText: "15 درجة" }),
      sq(3, "اقرأ النصّ الآتي ثم أجب عن الأسئلة ..........:", { boxed: true, n: 3, mark: 25, markText: "25 درجة", hint: "النص — ثم أسئلة عليه" }),
      sq(4, "انقل الأرقام الموجودة في خريطة المفاهيم إلى ورقة إجابتك واكتب عند كلّ رقم ما يناسبه:", { n: 4, mark: 20, markText: "20 درجة", hint: "خريطة المفاهيم (أدرجها كصورة أو جدول)" })
    ]
  });

  /* ======== تكنولوجيا المعلومات والاتصالات ======== */
  T({
    subject: "تكنولوجيا المعلومات والاتصالات", grade: 99, branch: "", style: "ar-islamic", total: 100,
    info: { subject: "تكنولوجيا المعلومات والاتصالات", grade: "", time: "ساعة واحدة", total: 100, ministry: "وزارة الأوقاف" },
    build: () => [
      part("السؤال الأول:", "أجب عن الأسئلة الآتية:"),
      Q({ title: "1-", note: "اختر الإجابة الصحيحة.", type: "mcqs", n: 6, mark: 30 }),
      Q({ title: "2-", note: "ضع كلمة (صح) أمام العبارة الصحيحة، وكلمة (غلط) أمام العبارة المغلوطة:", n: 5, mark: 15 }),
      Q({ title: "3-", note: "املأ الفراغات الآتية بما يناسبها:", n: 5, mark: 15 }),
      sq(1, "أجب على سؤالين من الأسئلة الثلاثة الآتية:", { n: 3, mark: 10, ih: ["اكتب خوارزمية.", "حوّل من النظام العشري إلى النظام الثنائي.", "حوّل من النظام العشري إلى الست عشري."] }),
      sq(2, "أجب عن سؤالين من الأسئلة الثلاثة الآتية:", { n: 3, mark: 30, ih: ["لغات البرمجة: اكتب برنامجاً بلغة ...", "برامج الأوفيس: Word / Excel ...", "ذكاء اصطناعي: اكتب prompt ..."] })
    ]
  });

  /* ======== العلوم الشرعية ======== */
  const trio = (extra) => [
    Q({ title: "1-", note: "اختر الإجابة الصحيحة مما يأتي وانقلها إلى ورقة إجابتك:", type: "mcqs", n: 4, mark: extra[0] }),
    Q({ title: "2-", note: "اكتب كلمة (صح) أمام الجملة الصحيحة، وكلمة (غلط) أمام الجملة المغلوطة / أو صوّب ما تحته خط في كل مما يأتي:", n: 4, mark: extra[1] }),
    Q({ title: "3-", note: "املأ الفراغات الآتية بما يناسبها:", n: 4, mark: extra[2] })
  ];
  T({
    subject: "التجويد", grade: 99, branch: "", style: "ar-islamic", total: 100,
    info: { subject: "التجويد", grade: "", total: 100, ministry: "وزارة الأوقاف" },
    build: () => [
      part("السؤال الأول:", "أجب عن الأسئلة الآتية:", "40 درجة"),
      Q({ hideTitle: true, hideMark: true, boxed: true, hint: "قال الله تعالى: ﴿ ... آية أو آيات قرآنية ... ﴾" }),
      Q({ title: "1 -", note: "استخرج من الآية السابقة الأحكام التجويدية الآتية مع التعليل:", n: 4, mark: 20 }),
      Q({ title: "2 -", note: "أعطِ مثالاً لكل مما يأتي:", n: 4, mark: 20 }),
      part("السؤال الثاني:", "أجب عن الأسئلة الآتية:", "40 درجة"),
      Q({ title: "1 -", note: "اختر الإجابة الصحيحة مما يأتي وانقلها إلى ورقة إجابتك:", type: "mcqs", n: 3, mark: 15 }),
      Q({ title: "2 –", note: "اكتب كلمة (صح) أمام الجملة الصحيحة، وكلمة (غلط) أمام الجملة المغلوطة / أو صوّب ما تحته خط في كل مما يأتي:", n: 4, mark: 15 }),
      Q({ title: "3 -", note: "املأ الفراغات الآتية بما يناسبها:", n: 3, mark: 10 }),
      sq(2, "أجب عن أحد السؤالين الآتيين:", { n: 2, mark: 20, ih: ["عرّف كلاً مما يأتي (..........) / عدّد ...", "بيّن الحكم التجويدي لكلٍ مما يأتي: (..........) / ارسم خريطة مفاهيمية لـ ..."] })
    ]
  });
  T({
    subject: "التفسير", grade: 99, branch: "", style: "ar-islamic", total: 200,
    info: { subject: "التفسير", grade: "", total: 200, ministry: "وزارة الأوقاف" },
    build: () => [
      sq(0, "تدبّر قوله تعالى: ﴿ ... آيات كريمة من المقرر ... ﴾ ثم أجب عن الأسئلة الآتية:", { markText: "60 درجة", mark: 60, boxed: true, ih: "", hint: "الآيات", n: 3, labels: ["أ- فسِّر قوله تعالى: ﴿ ... آية أو أجزاء من آيات ... ﴾.", "ب- سؤال تطبيقي من فهم معاني الآيات (المرحلة الإعدادية)، أو سبب نزول الآية أو أوجه الإعراب أو لطائف بلاغية (المرحلة الثانوية).", "ج- ما الهدي الإلهي المستفاد من الآية أو الآيات السابقة."] }),
      sq(1, "قال تعالى: ﴿ ... آية أو آيات كريمة من المقرر ... ﴾", { mark: 40, labels: ["أ- بيّن معنى كل مما يأتي: (مفردة أولى – مفردة ثانية) / أو بيّن معنى التركيب القرآني الآتي: ﴿ ... ﴾.", "ب- سؤال تطبيقي: في ضوء فهمك للنص السابق استنتج من الآيات: التوجيهات / الأحوال ..."] }),
      sq(2, "أجب عن الأسئلة الآتية:", { hideMark: false, skip: true, markText: "60 درجة" }),
      Q({ title: "1-", note: "اختر الإجابة الصحيحة مما يأتي وانقلها إلى ورقة إجابتك:", type: "mcqs", n: 4, mark: 20 }),
      Q({ title: "2-", note: "اكتب كلمة (صح) أمام الجملة الصحيحة، وكلمة (غلط) أمام الجملة المغلوطة / أو صوّب ما تحته خط في كل مما يأتي:", n: 4, mark: 20 }),
      Q({ title: "3-", note: "املأ الفراغات الآتية بما يناسبها:", n: 4, mark: 20 }),
      sq(3, "أجب عن سؤالين فقط مما يأتي:", { mark: 40, markText: "40 درجة", n: 3, ih: ["علّل كلاً مما يأتي:", "لطيفة بيانية / فائدة تربوية / موقف سلوكي مستنبط من آية قرآنية.", "بيّن الحكمة من كل مما يأتي:"] })
    ]
  });
  const siraHalf = (first) => [
    part(first, "", ""),
    sq(0, "أجب عن الأسئلة الآتية:", { skip: true, markText: "60 درجة" }),
    Q({ title: "1 -", note: "اختر الإجابة الصحيحة مما يأتي، ثم انقلها إلى ورقة إجابتك:", type: "mcqs", n: 4, mark: 20 }),
    Q({ title: "2 –", note: "أجب بصح أو غلط / أو صوّب ما تحته خط، في كل مما يأتي:", n: 4, mark: 20 }),
    Q({ title: "3 –", note: "املأ الفراغات الآتية بما يناسبها، ثم انقلها إلى ورقة إجابتك:", n: 4, mark: 20 }),
    sq(1, "أجب عن الأسئلة الآتية:", { mark: 60, markText: "60 درجة", n: 2, ih: ["انسب كل حدث من الأحداث الآتية للسنة التي وقع فيها / أو رتّب الأحداث الآتية وفق تسلسل وقوعها / أو انقل الأرقام المحددة على الخط الزمني", "في حق من نزل قوله تعالى ... / أو ما المناسبة التي نزل فيها قوله تعالى: أ- ﴿ ... ﴾ ب- ﴿ ... ﴾ ت- ﴿ ... ﴾"] }),
    sq(2, "أجب عن الأسئلة الآتية:", { mark: 40, markText: "40 درجة", n: 2, ih: ["ما الدرس المستفاد من ... أو ما الحكمة ...", "من القائل؟ / أو: في حق من قال رسول الله ﷺ ...؟ (وتدرج تحتها عدة بنود 3-4)"] }),
    sq(3, "أجب عن سؤالين فقط مما يأتي:", { mark: 40, markText: "40 درجة", n: 3, ih: ["علّل أربعاً مما يأتي: (4 من 5)", "سؤال تحليل: حدث من الأحداث المدروسة.", "سؤال تطبيقي: إسقاط حدث من الأحداث المدروسة على واقعنا."] })
  ];
  T({
    subject: "السيرة والشمائل النبوية", grade: 99, branch: "", style: "ar-islamic", total: 400,
    info: { subject: "السيرة والشمائل النبوية", grade: "", time: "ساعتان", total: 400, ministry: "وزارة الأوقاف" },
    build: () => siraHalf("السيرة النبوية:").concat(siraHalf("الشمائل النبوية:"))
  });
  T({
    subject: "علوم القرآن", grade: 11, branch: "شرعي", style: "ar-islamic", total: 200,
    info: { subject: "علوم القرآن", grade: "الثاني الثانوي", total: 200, ministry: "وزارة الأوقاف" },
    build: () => [
      sq(0, "أجب عن الأسئلة الآتية:", { skip: true, markText: "60 درجة" }),
      Q({ title: "1 -", note: "عرّف كلاً مما يأتي:", n: 4, mark: 20 }),
      Q({ title: "2 -", note: "علّل كلاً مما يأتي:", n: 4, mark: 20 }),
      Q({ title: "3 –", note: "عدّد .....", mark: 20, lines: 3 }),
      sq(1, "وازن بين ... / كيف نتوصل لـ... / ما المزايا لـ... / كيف تستدل على ... / وضّح ...", { mark: 40, lines: 6 }),
      sq(2, "أجب عن الأسئلة الآتية:", { skip: true, markText: "60 درجة" }),
      Q({ title: "1 -", note: "اختر الإجابة الصحيحة مما يأتي وانقلها إلى ورقة إجابتك:", type: "mcqs", n: 4, mark: 20 }),
      Q({ title: "2 -", note: "اكتب كلمة (صح) أمام الجملة الصحيحة، وكلمة (غلط) أمام الجملة المغلوطة / أو صوّب ما تحته خط في كل مما يأتي:", n: 4, mark: 20 }),
      Q({ title: "3-", note: "املأ الفراغات الآتية بما يناسبها:", n: 4, mark: 20 }),
      sq(3, "أجب عن سؤالين فقط مما يأتي:", { mark: 40, markText: "40 درجة", n: 3, ih: ["من خلال دراستك لـ .................... ما الحكمة من ....................؟", "تحدث عن ..............................", "اشرح بالتفصيل / اشرح بإيجاز ..................................."] })
    ]
  });
  /* الحديث الشريف، مصطلح الحديث، أصول الفقه: مجموع كل منها 200 */
  const mcTfFill = (ma, mb, mc, dd) => [
    Q({ title: "1-", note: "اختر الإجابة الصحيحة مما يأتي وانقلها إلى ورقة إجابتك:", type: "mcqs", n: dd || 5, mark: ma }),
    Q({ title: "2-", note: "ضع كلمة (صح) أمام العبارة الصحيحة، وكلمة (غلط) أمام العبارة المغلوطة" + (dd === 4 ? " / أو صوّب ما تحته خط في كل مما يأتي:" : ":"), n: dd || 5, mark: mb }),
    Q({ title: "3-", note: "املأ الفراغات الآتية بما يناسبها وانقلها إلى ورقة إجابتك:", n: 3, mark: mc })
  ];
  T({
    subject: "الحديث الشريف", grade: 99, branch: "", style: "ar-islamic", total: 200,
    info: { subject: "الحديث الشريف", grade: "", time: "ساعة واحدة", total: 200, ministry: "وزارة الأوقاف" },
    build: () => [
      part("السؤال الأول:", "أجب عن الأسئلة الآتية:")].concat(mcTfFill(25, 25, 20, 5)).concat([
      sq(1, "قال رسول الله ﷺ: (........ حديث شريف ........)", { mark: 60, markText: "60 درجة", n: 3, ih: ["اشرح معنى الكلمات الآتية، أو اكتب ما يدل على المعنيين الآتيين.", "استنتج من الحديث السابق هدياً نبوياً استفدته منه.", "وازن بين (...... و ......) من حيث (......) / أو أتمم الخريطة المفاهيمية بما يناسبها / أو ما الموقف السلوكي الواجب على المؤمن اتباعه في كل مما يأتي:"] }),
      sq(2, "علّل كلاً مما يأتي / أو بيّن الحكمة من ....", { mark: 30, n: 3 }),
      sq(3, "اكتب الحديثين الشريفين الآتيين، وسمّ راوي كل منهما من الصحابة رضوان الله عليهم:", { mark: 40, n: 2, hint: "ملاحظة: في الصفين الثاني الثانوي والثالث الثانوي أن تتضمن الأسئلة سؤال من الإعراب والبلاغة." })
    ])
  });
  T({
    subject: "مصطلح الحديث", grade: 12, branch: "شرعي", style: "ar-islamic", total: 200,
    info: { subject: "مصطلح الحديث", grade: "الثالث الثانوي", time: "ساعة واحدة", total: 200, ministry: "وزارة الأوقاف" },
    build: () => [part("السؤال الأول:", "أجب عن الأسئلة الآتية:")].concat(mcTfFill(20, 20, 20, 4)).concat([
      sq(1, "", { hideMark: false, mark: 60, n: 2, ih: ["عرّف (عدد محدد) مما يأتي (يكتب تعريف إضافي على المطلوب)", "علّل كلاً مما يأتي:"] }),
      sq(2, "صنّف – وضّح – رتّب – خريطة مفاهيم – .........", { mark: 20, lines: 4 }),
      sq(3, "", { mark: 60, n: 3, ih: ["ما حكم .......", "وازن بين ...............", "انسب كل كتاب إلى مؤلفه:"] })
    ])
  });
  T({
    subject: "أصول الفقه", grade: 12, branch: "شرعي", style: "ar-islamic", total: 200,
    info: { subject: "أصول الفقه", grade: "الثالث الثانوي", time: "ساعة ونصف", total: 200, ministry: "وزارة الأوقاف" },
    build: () => [part("السؤال الأول:", "أجب عن الأسئلة الآتية:", "60 درجة")].concat(mcTfFill(0, 0, 0, 4)).concat([
      sq(1, "أجب عن الأسئلة الآتية:", { mark: 40, n: 2, ih: ["عرّف (عدد محدد) مما يأتي (يكتب تعريف إضافي على المطلوب)", "علّل كلاً مما يأتي:"] }),
      sq(2, "أجب عن الأسئلة الآتية:", { mark: 60, n: 3, ih: ["صنّف – قارن – رتّب – ما الفرق.", "أتمم الخريطة المفاهيمية الآتية بما يناسبها:", "اكتب مثالاً من القرآن الكريم أو السنة النبوية لكل ما يأتي:"] }),
      sq(3, "أجب عن سؤالين فقط مما يأتي:", { mark: 40, n: 3, ih: ["كيف استدل / أو استنتج / أو مسألة تطبيقية.", "بيّن آراء العلماء في المسألة الأصولية مع الأدلة / أو نورد دليل شرعي ونكتب سؤال عليه.", "بيّن الحكم الفقهي لكل من المسائل الآتية مع كيفية الاستدلال / أو مع ذكر القاعدة الأصولية لها."] })
    ])
  });
  /* مجموع أصول الفقه: السؤال الأول 60 مقسوم على بنوده */
  LIST[LIST.length - 1].fix = qs => { const q1 = qs.filter(q => !q.skipTotal); q1[0].mark = 24; q1[1].mark = 20; q1[2].mark = 16; };

  /* ======== اللغة العربية ======== */
  const poemBlock = (n) => ({ title: ORD2[0] });
  const arMC = (n, per) => ({ type: "mcqs", n, mark: n * per, markText: n * per + " درجة – لكل سؤال " + per + " درجات" });
  const lit9 = (sec1, sec2) => () => [
    part("أولاً:", "الفهم والتحليل والحفظ", "160 درجة"),
    Q({ title: "أ –", note: "اختر الإجابة الصحيحة، ثم انقلها إلى ورقة إجابتك فيما يأتي:", ul: false, type: "mcqs", n: 4, mark: 40, markText: "40 درجة – لكل سؤال 10 درجات",
      hint: "معنى أو مرادف أو ضد / الفكرة العامة للنص / فكرة بيت أو مضمونه / سؤال موازنة" }),
    Q({ title: "ب –", note: "أجب عن الأسئلة الآتية", n: 6, im: [20, 20, 20, 30, 10, 20], markText: "120 درجة",
      ih: ["ما مظاهر أو مؤشرات أو أدلة على معنى أو وضّح معنى أو سبب ونتيجة.", "ما مظاهر أو مؤشرات أو أدلة ...", "اشرح معنى البيت ... شرحاً وافياً.", "اكتب ثلاثة أبيات مما تحفظ من إحدى القصيدتين الآتيتين: أ- قصيدة ... للشاعر ... ب- قصيدة ... للشاعر ...", "قائل البيت الآتي: ... أ- ... ب- ... ج- ... د- ...", "انقل البيت الآتي إلى ورقة إجابتك ثم اضبط أواخر الكلمات المشار إليها بخط."] }),
    part("ثانياً:", "التذوق الجمالي", "50 درجة"),
    Q({ hideTitle: true, note: "املأ الفراغ بما يناسبه، ثم انقله إلى ورقة إجابتك فيما يأتي:", hideMark: true, n: 3, im: [10, 20, 20],
      ih: ["الشعور العاطفي الذي تجلى في البيت ... هو ... ومن أدوات التعبير الألفاظ أو التراكيب مثل ...", "من مصادر الموسيقا الداخلية في البيت ... مثاله ... أو المحسن البديعي مثاله ...", "الصورة البيانية: تشبيه تام الأركان أو تشبيه بليغ أو استعارة ..."] }),
    part("ثالثاً:", "قواعد اللغة والصرف والإملاء", "210 درجة"),
    Q({ title: "أ -", note: "أعرب من النص السابق ثلاث كلمات مما وضع تحته خط إعراب مفردات، وما بين قوسين إعراب جمل.", mark: 50, lines: 6 }),
    Q({ title: "ب -", note: "أجب عن أربعة من الأسئلة الآتية", n: 5, mark: 80, markText: "80 درجة – لكل سؤال 20 درجة", ih: "سؤال قواعد تطبيقي عن أية ظاهرة نحوية درسها الطالب في كتابه." }),
    Q({ title: "ج -", note: "املأ الفراغ بما يناسبه، ثم انقله إلى ورقة إجابتك فيما يأتي:", n: 4, im: [10, 20, 10, 10], hideMark: true,
      ih: ["سؤال قواعد تطبيقي بشكل فراغات ...", "نجد معنى كلمة ... وفق ورودها في معجم يأخذ بأوائل الكلمات ...", "كُتبت الهمزة الأولية همزة وصل / قطع في كلمة (...) لأنها ...", "كُتبت التاء مربوطة / مبسوطة في كلمة (...) لأنها ... أو الألف ممدودة / مقصورة ..."] }),
    Q({ title: "د -", note: "اختر الإجابة الصحيحة ثم انقلها إلى ورقة إجابتك فيما يأتي:", type: "mcqs", n: 3, mark: 30, markText: "30 درجة لكل سؤال 10 درجة", hint: "سؤال في الصرف (المشتقات، المصادر، المجرد والمزيد، الصحيح والمعتل، الجامد بنوعيه ...)" }),
    Q({ title: ORD2[3], note: "القراءة", n: 3, mark: 20, markText: "20 درجة – أجب عن سؤالين (لكل سؤال 10 درجات)", ih: "سؤال في القراءة من نصوص الكتاب المدروسة.", hint: "ورد في رواية (...) للكاتب (...): ......" }),
    part(ORD2[4], "التعبير", "160 درجة"),
    Q({ title: "أ -", note: "التعبير الإبداعي: اكتب في واحد من الموضوعين الآتيين:", n: 2, mark: 100, markText: "100 درجة", lines: 10 }),
    Q({ title: "ب -", note: "التعبير الوظيفي:", mark: 60, markText: "60 درجة", lines: 8 })
  ];
  T({ subject: "اللغة العربية", grade: 7, branch: "", style: "ar-lang", total: 600, info: { subject: "اللغة العربية", grade: "السابع", total: 600, ministry: "وزارة الأوقاف" }, build: lit9(), note: "بنفس تقسيم قالب التاسع كما يظهر في القالب المرفق" });
  T({ subject: "اللغة العربية", grade: 8, branch: "", style: "ar-lang", total: 600, info: { subject: "اللغة العربية", grade: "الثامن", total: 600, ministry: "وزارة الأوقاف" }, build: lit9(), note: "بنفس تقسيم قالب التاسع كما يظهر في القالب المرفق" });
  T({ subject: "اللغة العربية", grade: 9, branch: "", style: "ar-lang", total: 600, info: { subject: "اللغة العربية", grade: "التاسع", total: 600, ministry: "وزارة الأوقاف" }, build: lit9() });
  T({
    subject: "اللغة العربية", grade: 10, branch: "", style: "ar-lang", total: 500,
    info: { subject: "اللغة العربية", grade: "العاشر", total: 500, ministry: "وزارة الأوقاف" },
    build: () => [
      part("أولاً:", "", "125 درجة"),
      Q({ title: "أ -", note: "اختر الإجابة الصحيحة، ثم انقلها إلى ورقة إجابتك فيما يأتي:", type: "mcqs", n: 6, mark: 60, markText: "60 درجة لكل سؤال 10 درجات" }),
      Q({ title: "ب -", note: "أجب عن الأسئلة الآتية", n: 5, im: [10, 10, 20, 20, 5], markText: "65 درجة",
        ih: ["هات مظاهر أو مؤشرات أو أدلة على معنى أو وضّح معنى أو سبب ونتيجة.", "هات مظاهر أو مؤشرات ...", "اشرح معنى البيت ... شرحاً وافياً.", "قال الشاعر ... وقال الشاعر ... وازن بين هذين البيتين من حيث المضمون.", "استخرج من مضمون البيت ... قيمة بارزة فيه."] }),
      part("ثانياً:", "المستوى الفني", "50 درجة"),
      Q({ title: "أ -", note: "املأ الفراغ بما يناسبه، ثم انقله إلى ورقة إجابتك فيما يأتي:", hideMark: true, n: 2, im: [10, 10], ih: ["أفاد استعمال الشاعر الفعل المضارع أو الماضي أو الجملة الاسمية ... في البيت ... الدلالة على ...", "الشعور العاطفي الذي تجلى في البيت ... هو ... ومن أدوات التعبير عنه ..."] }),
      Q({ title: "ب -", note: "أجب عن السؤالين الآتيين:", hideMark: true, n: 2, im: [10, 20], ih: ["هات مصدراً من مصادر الموسيقا الداخلية في البيت ومثّل له أو استخرج أسلوباً خبرياً وآخر إنشائياً ...", "حلل الصورة الآتية: (...) ثم سمّها، واشرح وظيفة ... فيها."] }),
      part("ثالثاً:", "التطبيق وقواعد اللغة والنحو والإملاء والعروض", "125 درجة"),
      Q({ title: "أ -", note: "املأ الفراغ بما يناسبه، ثم انقله إلى ورقة إجابتك فيما يأتي:", hideMark: true, n: 4, im: [10, "", 10, 5], ih: ["وزن كلمة (...) هو ... أو مصدر الفعل ...", "العلة الصرفية في كلمة (...) هي ...", "كتبت الهمزة الأولية همزة وصل / قطع في كلمة (...) لأنها ...", "الترتيب الصحيح للكلمات الآتية وفق ورودها في معجم يأخذ بأوائل الكلمات هو ..."] }),
      Q({ title: "ب -", note: "أجب عن الأسئلة الآتية:", hideMark: true, n: 4, im: [10, 10, 50, 30], ih: ["استخرج من البيت ... حرف جر وحدد نوعه أو أعرب مجروره.", "اجعل الجملة الآتية جواباً لقسم محذوف بقرينة دلت عليه.", "أعرب من النص ما وضع تحته خط إعراب مفردات، وما بين قوسين إعراب جمل.", "قطّع عروضياً الشطر الآتي أو صدر البيت ... ثم سمّ بحره."] }),
      Q({ title: ORD2[3], note: "المطالعة", n: 2, mark: 20, markText: "20 درجة", ih: "سؤال من أسئلة دروس المطالعة." }),
      part(ORD2[4], "المستوى الإبداعي", "180 درجة"),
      Q({ title: "أ -", note: "اكتب الموضوع الآتي: موضوع عن إحدى الوحدات المدروسة في الكتاب على أن يتألف الموضوع من ثلاث فكر من قصائد الكتاب المدروسة، ولا يوجد فكرة خارجية ولا شاهد توظيف خارجي.", mark: 120, lines: 12 }),
      Q({ title: "ب -", note: "اكتب في واحد من الموضوعين الآتيين:", n: 2, mark: 60, lines: 8, ih: ["اكتب مقالة تتحدث فيها عن ...", "كلفك (مديرك أو ...) بموجب كتاب إعداد تقرير عن ... اكتب هذا التقرير مستوفياً عناصره."] })
    ]
  });
  T({
    subject: "اللغة العربية", grade: 12, branch: "أدبي", style: "ar-lang", total: 600,
    info: { subject: "اللغة العربية", grade: "الثالث الثانوي الأدبي", total: 600, ministry: "وزارة الأوقاف" },
    build: () => [
      part("أولاً:", "", "145 درجة"),
      Q({ title: "أ -", note: "اختر الإجابة الصحيحة، ثم انقلها إلى ورقة إجابتك فيما يأتي:", type: "mcqs", n: 8, mark: 80, markText: "80 درجة – لكل سؤال 10 درجات" }),
      Q({ title: "ب -", note: "أجب عن الأسئلة الآتية", n: 5, im: [10, 10, 20, 20, 5], markText: "65 درجة", ih: ["هات مظاهر أو مؤشرات أو أدلة ...", "هات مظاهر أو مؤشرات ...", "قال الشاعر ... وقال الشاعر ... وازن بين هذين البيتين من حيث المضمون.", "اشرح معنى البيت ... شرحاً وافياً.", "قال الشاعر: ... استخرج من مضمون البيت قيمة بارزة فيه."] }),
      part("ثانياً:", "المستوى الفني", "70 درجة"),
      Q({ title: "أ -", note: "املأ الفراغ بما يناسبه، ثم انقله إلى ورقة إجابتك فيما يأتي:", hideMark: true, n: 3, im: [10, 10, 10] }),
      Q({ title: "ب -", note: "أجب عن السؤالين الآتيين:", hideMark: true, n: 3, im: [5, 5, 30], ih: ["مصدر من مصادر الموسيقا الداخلية في البيت ... ومثّل له.", "استخرج أسلوباً خبرياً أو إنشائياً ...", "حلل الصورة (...) ثم سمّها واشرح وظيفة ... فيها."] }),
      part("ثالثاً:", "التطبيق وقواعد اللغة والنحو والإملاء", "150 درجة"),
      Q({ title: "أ -", note: "املأ الفراغ بما يناسبه، ثم انقله إلى ورقة إجابتك فيما يأتي:", hideMark: true, n: 3, im: [10, 10, 10] }),
      Q({ title: "ب -", note: "أجب عن الأسئلة الآتية:", hideMark: true, n: 5, im: [10, 10, 10, 60, 30], ih: ["", "", "", "أعرب من النص ما وضع تحته خط إعراب مفردات، وما بين قوسين إعراب جمل.", "قطّع عروضياً الشطر الآتي ثم سمّ بحره وحدد قافيته أو حرف الروي."] }),
      part("رابعاً:", "المنهج النقدي والرواية والمطالعة", "55 درجة"),
      Q({ hideTitle: true, hideMark: true, n: 4, im: [20, 10, 10, 15], ih: ["قال الشاعر ... شكّل من ألفاظ النص السابق معجماً لغوياً لـ (...) ثم ادرس تمثيل ذلك المعجم لمكنونات اللاشعور لديه.", "سؤال عن رواية.", "سؤال من أسئلة دروس المطالعة.", "سؤال من أسئلة دروس المطالعة."] }),
      part("خامساً:", "المستوى الإبداعي", "180 درجة"),
      Q({ title: "أ -", note: "اكتب الموضوع الآتي: عن إحدى الوحدات المدروسة في الكتاب على أن يتألف من أربع فكر.", mark: 120, lines: 12 }),
      Q({ title: "ب -", note: "اكتب في واحد من الموضوعين الآتيين:", n: 2, mark: 60, lines: 8 })
    ]
  });
  T({
    subject: "اللغة العربية", grade: 11, branch: "قالب 400 درجة (تقسيم تقريبي)", style: "ar-lang", total: 400,
    info: { subject: "اللغة العربية", grade: "", total: 400, ministry: "وزارة الأوقاف" },
    note: "القالب المرفق لا يحدد الصف، ودرجات بعض البنود غير مقروءة فيه فجُعل تقسيمه على مستوى الأقسام فقط — راجعه وعدّله",
    build: () => [
      part("أولاً:", "", "105 درجة"),
      Q({ title: "أ -", note: "اختر الإجابة الصحيحة، ثم انقلها إلى ورقة إجابتك فيما يأتي:", type: "mcqs", n: 6, mark: 60, markText: "60 درجة – لكل سؤال 10 درجات" }),
      Q({ title: "ب -", note: "أجب عن الأسئلة الآتية", n: 4, mark: 45, markText: "45 درجة" }),
      Q({ title: ORD2[1], note: "المستوى الفني", n: 3, mark: 50, markText: "50 درجة" }),
      Q({ title: ORD2[2], note: "التطبيق", n: 4, mark: 75, markText: "75 درجة" }),
      Q({ title: ORD2[3], note: "الرواية والمطالعة", n: 2, mark: 30, markText: "30 درجة" }),
      part(ORD2[4], "المستوى الإبداعي", "140 درجة"),
      Q({ title: "أ -", note: "اكتب الموضوع الآتي: من ثلاث فكر؛ اثنتين من فكر الوحدة، وثالثة خارجية مع شاهد خارجي.", mark: 100, lines: 10 }),
      Q({ title: "ب -", note: "اكتب في واحد من الموضوعين الآتيين:", n: 2, mark: 40, lines: 6 })
    ]
  });

  /* ======== التاريخ والجغرافيا (الاجتماعيات للصفوف 7–9، والمادة نفسها للثانوي) ======== */
  const histSix = (a, b, c, d, nTitle) => [];
  const hist9 = () => [
    part("السؤال الأول:", "أجب عن الأسئلة الآتية:", "140 درجة (الأول 30د، الثاني 30د، الثالث 20د، الرابع 60د)"),
    Q({ title: "1-", note: "اختر الإجابة الصحيحة وانقلها إلى ورقة إجابتك:", type: "mcqs", n: 3, mark: 30 }),
    Q({ title: "2-", note: "انقل العبارات الآتية إلى ورقة إجابتك وضع كلمة صح أمام العبارة الصحيحة وكلمة غلط أمام العبارة المغلوطة:", n: 3, mark: 30 }),
    Q({ title: "3-", note: "رتّب الأحداث التاريخية الآتية حسب تسلسلها الزمني بدءاً من الأقدم:", n: 4, mark: 20, markText: "لكل حدث صحيح خمس درجات" }),
    Q({ title: "4-", note: "علّل ثلاثة مما يأتي:", n: 4, mark: 60, markText: "لكل تعليل 20 د" }),
    sq(1, "أجب عن أربعة فقط من الأسئلة الآتية:", { mark: 120, markText: "120 درجة (لكل سؤال 30 درجة)", labels: ORD2.slice(0, 5), hint: "يتضمن هذا السؤال أسئلة مقالية (اذكر – عدد – ما أسباب – ما بنود – ما نتائج – تحدث – ما مضمون – ما مقررات – صنف)" }),
    sq(2, "أجب عن أحد السؤالين الآتيين:", { mark: 40, markText: "40 درجة", labels: ["أولاً: وازن أو قارن في جدول", "ثانياً: عدّد أو ما بنود أو ماذا تضمن أو ما أسباب أو ما نتائج ..............."] })
  ];
  const histSec = () => [
    part("السؤال الأول:", "أجب عن الأسئلة الآتية:", "100 درجة (الأول 20د، الثاني 20د، الثالث 20د، الرابع 40د)"),
    Q({ title: "1-", note: "اختر الإجابة الصحيحة وانقلها إلى ورقة إجابتك:", type: "mcqs", n: 4, mark: 20 }),
    Q({ title: "2-", note: "انقل العبارات الآتية إلى ورقة إجابتك وضع كلمة صح أمام العبارة الصحيحة وكلمة غلط أمام العبارة المغلوطة:", n: 4, mark: 20 }),
    Q({ title: "3-", note: "رتّب الأحداث التاريخية الآتية حسب تسلسلها الزمني بدءاً من الأقدم:", n: 4, mark: 20, markText: "لكل حدث صحيح خمس درجات" }),
    Q({ title: "4-", note: "علّل اثنين مما يأتي:", n: 3, mark: 40, markText: "لكل تعليل 20 د" }),
    sq(1, "أجب عن سؤالين اثنين مما يأتي:", { mark: 60, markText: "60 د (لكل سؤال 30 د)", n: 3, ih: ["عدّد.", "اشرح أو تحدث", "ما بنود أو ما توصيات أو ما نتائج"] }),
    sq(2, "أجب عن الأسئلة الآتية:", { mark: 80, markText: "80 (الأول 30 د، الثاني 20 د، الثالث 30 د)", n: 3, im: [30, 20, 30], ih: ["صنّف في جدول.", "ماذا نستنتج.", "وازن أو قارن في جدول أو ما أوجه الشبه أو ما أوجه الاختلاف."] }),
    sq(3, "من خلال دراستك لبحث: (.........) أجب عن الأسئلة الآتية:", { mark: 60, markText: "60 د (لكل سؤال 20 د)", n: 3, ih: ["عدّد – أو ما مضمون.", "ما أسباب أو ما بنود أو ماذا يتضمن أو ما نتائج أو ما هدف أو ما إجراءات أو ما موقف ما رد ... إلخ", "انقل الأرقام الواردة في الخريطة المجاورة أو في الشكل المجاور إلى ورقة إجابتك واكتب ما يشير أو ما يرمز إليه كل رقم."] })
  ];
  const geoSec = () => [
    Q({ title: ORD2[0], note: "اختر الإجابة الصحيحة في كل مما يأتي وانقلها إلى ورقة إجابتك:", type: "mcqs", n: 6, mark: 60 }),
    Q({ title: ORD2[1], note: "ضع كلمة (صح) أمام العبارة الصحيحة وكلمة (غلط) أمام العبارة المغلوطة.", n: 4, mark: 20 }),
    Q({ title: ORD2[2], note: "فسّر العبارات الآتية تفسيراً علمياً دقيقاً:", n: 3, mark: 30 }),
    Q({ title: ORD2[3], note: "أجب عن أربع من الأسئلة الآتية:", n: 5, mark: 80, markText: "80 درجة (لكل سؤال 20 درجة)",
      hint: "يحوي السؤال رابعاً خمسة أسئلة، يجيب الطالب على أربعة أسئلة، لكل سؤال منها 20 درجة. أمثلة: (ماذا ينتج عن ...، اقترح حلاً لـ ...، صنّف ...، قارن ...، ما صفات ...، ما آلية حدوث ...، ما آلية تشكل ...، حدد العامل المساهم في ...، وضّح دور ...، ما أوجه الشبه أو الاختلاف ...، ما أهمية ...)" }),
    Q({ title: ORD2[4], note: "دقق في (الشكل أو الخريطة أو الجدول أو المخطط البياني) ثم أجب عن الأسئلة الآتية:", n: 4, mark: 30, hint: "يجيب الطالب على مجموعة من الأسئلة عددها من (2 إلى 4)" }),
    Q({ title: ORD2[5], note: "حلل النص الآتي ثم أجب عن الأسئلة الآتية:", boxed: true, n: 3, mark: 30, hint: "النص", ih: "استنتج من النص ... / حدد المشكلة الواردة في النص ... / اقترح حلاً لمشكلة ... / ما مقومات ... / ما العوامل ..." }),
    Q({ title: ORD2[6], note: "ارسم خريطة الجمهورية العربية السورية مسمّياً الحدود البرية والبحرية، وثبّت عليها مع التسمية ما يأتي:", n: 4, mark: 50 })
  ];
  const geo9 = () => [
    sq(0, "اختر الإجابة الصحيحة لست من الأسئلة السبعة الآتية ثم انقلها إلى ورقة إجابتك:", { type: "mcqs", n: 7, mark: 60 }),
    sq(1, "ضع كلمة (صح) أمام العبارة الصحيحة وكلمة (غلط) أمام العبارة المغلوطة لثلاث من العبارات الآتية.", { n: 4, mark: 30 }),
    sq(2, "فسّر ثلاثاً من العبارات الآتية تفسيراً علمياً دقيقاً.", { n: 4, mark: 30 }),
    sq(3, "أكمل خريطة المفاهيم الآتية:", { mark: 20, lines: 5 }),
    sq(4, "أجب عن أربعة من الأسئلة الخمسة الآتية:", { n: 5, mark: 80, markText: "80 درجة (لكل سؤال 20 درجة)",
      hint: "يتضمن السؤال رابعاً خمس أسئلة، يجيب الطالب عن أربعة أسئلة، لكل سؤال منها 20 درجة. أمثلة: (ماذا ينتج عن ...، اقترح حلاً لـ ...، صنّف ...، قارن ...، ما صفات ...، ما آلية حدوث ...، ما أهمية ...)" }),
    sq(5, "حلّل النص الآتي ثم أجب عن الأسئلة الآتية:", { boxed: true, n: 3, mark: 30, hint: "النص — يجيب الطالب على مجموعة من الأسئلة عددها من (3 إلى 4)" }),
    sq(6, "ارسم خريطة الجمهورية العربية السورية مسمّياً الحدود البرية والبحرية، وثبّت عليها مع التسمية ما يأتي:", { n: 4, mark: 50 })
  ];
  [7, 8, 9].forEach(g => {
    T({ subject: "الاجتماعيات (التاريخ)", grade: g, branch: "", style: "ar-hist", total: 300, note: g === 9 ? "القالب المرفق (التاسع الشرعي)" : "بنفس قالب التاسع",
      info: { subject: "الاجتماعيات (التاريخ)", grade: GRADE_SHORT[g], time: "ساعة واحدة", total: 300, ministry: "وزارة الأوقاف" }, build: hist9 });
    T({ subject: "الاجتماعيات (الجغرافيا)", grade: g, branch: "", style: "ar-hist", total: 300, note: g === 9 ? "الشهادة الأساسية والإعدادية الشرعية" : "بنفس قالب التاسع",
      info: { subject: "الاجتماعيات (الجغرافيا)", grade: GRADE_SHORT[g], time: "ساعة واحدة", total: 300, ministry: "وزارة التربية والتعليم" }, build: geo9 });
  });
  [10, 11, 12].forEach(g => {
    const lab = g === 10 ? "الأول الثانوي الأدبي" : g === 11 ? "الثاني الثانوي" : "الثالث الثانوي الأدبي والشرعي";
    T({ subject: "التاريخ", grade: g, branch: g === 10 ? "أدبي" : g === 11 ? "" : "أدبي وشرعي", style: "ar-hist", total: 300, note: g === 12 ? "القالب المرفق" : "بنفس قالب الثالث الثانوي (حسب التعميم)",
      info: { subject: "التاريخ", grade: lab, total: 300, ministry: "وزارة الأوقاف" }, build: histSec });
    T({ subject: "الجغرافيا", grade: g, branch: g === 10 ? "أدبي" : g === 11 ? "" : "أدبي وشرعي", style: "ar-hist", total: 300, note: g === 12 ? "القالب المرفق" : "بنفس قالب الثالث الثانوي (حسب التعميم)",
      info: { subject: "الجغرافيا", grade: lab, time: "ساعتان", total: 300, ministry: "وزارة التربية والتعليم" }, build: geoSec });
  });

  /* ---------- واجهة المكتبة ---------- */
  EM.STYLE_PRESETS["ar-hist"] = { lang: "ar", hlang: "same", numbering: "default", itemNum: "branch", itemSep: "-", optSep: "", optLetters: "arabic", optsLayout: "row4", itemMarkFmt: "unit",
    cols: "1", nameFields: false, endText: "انتهت الأسئلة", sep: "none", marksTable: false, answersSheet: true };

  const gradeLabel = m => GRADES[m.grade] || "";
  const optionText = m => gradeLabel(m) + (m.branch ? " — " + m.branch : "") + (m.note ? " (" + m.note + ")" : "");
  /* مرتّبة: اسم المادة ← الصف ← الفرع */
  const sorted = () => LIST.slice().sort((a, b) => a.subject.localeCompare(b.subject, "ar") || a.grade - b.grade || String(a.branch).localeCompare(String(b.branch), "ar"));

  function build(id) {
    const m = LIST.find(x => x.id === id); if (!m) return null;
    const qs = m.build(); if (m.fix) m.fix(qs);
    return { meta: m, questions: qs };
  }
  /* يطبّق القالب على الحالة الحالية: الأسئلة + نمط الطباعة + (المادة والصف والزمن والدرجة والوزارة) دون المساس بالشعار والمدرسة */
  function apply(id) {
    const r = build(id); if (!r) return false;
    const S = EM.S, base = EM.defaults().design, preset = EM.STYLE_PRESETS[r.meta.style] || {};
    ["lang", "hlang", "numbering", "itemNum", "itemSep", "optSep", "optLetters", "optsLayout", "itemMarkFmt", "cols", "nameFields", "endText"].forEach(k => { S.design[k] = base[k]; });
    ["font", "size", "lineH", "qgap", "qcolor"].forEach(k => { if (!(k in preset) && [EM.STYLE_PRESETS.en[k], EM.STYLE_PRESETS.fr[k]].includes(S.design[k])) S.design[k] = base[k]; });
    Object.assign(S.design, preset);
    S.questions = r.questions;
    const i = r.meta.info; ["subject", "grade", "time", "ministry"].forEach(k => { if (i[k] != null && i[k] !== "") S.info[k] = i[k]; });
    S.info.total = i.total;
    return true;
  }
  EM.templates = { list: sorted, build, apply, gradeLabel, optionText, all: () => LIST };
})();
