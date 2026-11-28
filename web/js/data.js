/* صانع الامتحانات المفتوح — بيانات ثابتة (مواد، صفوف، رموز، قوانين، أشكال، تدقيق) */
"use strict";
window.EM = window.EM || {};

EM.CREDIT = { name: "المدرس محمد مسطو", url: "https://wa.me/963944943481" };

EM.SUBJECTS = ["التربية الإسلامية", "اللغة العربية", "اللغة الإنجليزية", "اللغة الفرنسية", "الرياضيات",
  "الفيزياء", "الكيمياء", "الأحياء", "علم الأحياء", "العلوم", "العلوم العامة", "علم الأرض", "الاجتماعيات",
  "التاريخ", "الجغرافية", "التربية الوطنية", "الحاسوب", "التربية الرياضية", "التربية الفنية", "التربية الموسيقية"];

EM.GRADES = ["الأول الابتدائي", "الثاني الابتدائي", "الثالث الابتدائي", "الرابع الابتدائي", "الخامس الابتدائي",
  "السادس الابتدائي", "السابع", "الثامن", "التاسع", "الأول المتوسط", "الثاني المتوسط", "الثالث المتوسط",
  "العاشر", "الحادي عشر العلمي", "الحادي عشر الأدبي", "الثالث الثانوي العلمي", "الثالث الثانوي الأدبي",
  "الرابع العلمي", "الرابع الأدبي", "الخامس العلمي", "الخامس الأدبي", "السادس العلمي", "السادس الأدبي"];

EM.TERMS = ["الدور الأول", "الدور الثاني", "الدور الثالث", "الفصل الأول", "الفصل الثاني", "امتحان الشهر الأول",
  "امتحان الشهر الثاني", "امتحان الشهر الثالث", "امتحان نصف السنة", "امتحان نهاية السنة", "مذاكرة", "اختبار قصير"];

EM.PHRASES = ["مع أطيب تمنياتنا لكم بالنجاح والتوفيق", "ثق بنفسك… النجاح حليف المجتهدين",
  "ركّز جيدًا قبل الإجابة، وراجع إجاباتك قبل التسليم", "بالتوفيق والنجاح الدائم إن شاء الله"];

EM.ORD_AR = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر",
  "الحادي عشر", "الثاني عشر", "الثالث عشر", "الرابع عشر", "الخامس عشر"];

/* عبارات الورقة المطبوعة حسب اللغة */
EM.LABELS = {
  ar: { dir: "rtl", question: "السؤال", marks: "درجة", subject: "المادة", grade: "الصف", date: "التاريخ", time: "الزمن",
    total: "الدرجة الكلية", year: "العام الدراسي", teacher: "مدرّس المادة", key: "نموذج الإجابة", obtained: "الدرجة المستحقة",
    full: "الدرجة", sum: "المجموع", marksTitle: "تبويب الدرجات", branch: ["أ", "ب", "ج", "د", "هـ", "و", "ز", "ح", "ط", "ي"], ordinal: true,
    name: "الاسم", number: "الرقم", tf: ["ص", "خ"], colA: "( أ )", colB: "( ب )", pts: "درجة" },
  en: { dir: "ltr", question: "Question", marks: "marks", subject: "Subject", grade: "Class", date: "Date", time: "Time",
    total: "Total marks", year: "Academic year", teacher: "Teacher", key: "Answer Key", obtained: "Score",
    full: "Marks", sum: "Total", marksTitle: "Marks Table", branch: ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"], ordinal: false,
    name: "Name", number: "No.", tf: ["T", "F"], colA: "( A )", colB: "( B )", pts: "pts" },
  fr: { dir: "ltr", question: "Question", marks: "points", subject: "Matière", grade: "Classe", date: "Date", time: "Durée",
    total: "Total", year: "Année scolaire", teacher: "Enseignant", key: "Corrigé", obtained: "Note",
    full: "Points", sum: "Total", marksTitle: "Barème", branch: ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"], ordinal: false,
    name: "Nom", number: "N°", tf: ["V", "F"], colA: "( A )", colB: "( B )", pts: "pts" },
  tr: { dir: "ltr", question: "Soru", marks: "puan", subject: "Ders", grade: "Sınıf", date: "Tarih", time: "Süre",
    total: "Toplam", year: "Eğitim yılı", teacher: "Öğretmen", key: "Cevap anahtarı", obtained: "Not",
    full: "Puan", sum: "Toplam", marksTitle: "Puan Tablosu", branch: ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"], ordinal: false,
    name: "Adı Soyadı", number: "No", tf: ["D", "Y"], colA: "( A )", colB: "( B )", pts: "puan" }
};

/* عناوين جاهزة للأقسام حسب لغة الورقة (تظهر كاقتراحات في خانة الملاحظة) */
EM.NOTES = {
  ar: ["اختر الإجابة الصحيحة", "أجب عن الأسئلة الآتية", "ضع إشارة (✓) أو (✗)", "صل بين العمودين", "أكمل الفراغات", "علّل ما يأتي"],
  en: ["Read the following text then choose the correct answer a, b, c, or d:", "Read the following text then do the tasks below:",
    "Write true (T) or false (F):", "Answer the following questions about the text:", "Choose the correct answer a, b, c, or d:",
    "Match each item in (A) with the suitable choice from (B):", "Write suitable questions about the underlined words:",
    "Answer the following questions:", "Write a 50-word paragraph about ONE of the following topics:",
    "Complete the sentences with the words in the box:", "Put the verbs between brackets in the correct tense:",
    "Rewrite the sentences as indicated:", "Fill in the blanks with a suitable word:"],
  fr: ["Lisez le texte puis choisissez la bonne réponse a, b, c ou d :", "Lisez le texte puis faites les activités suivantes :",
    "Répondez par Vrai (V) ou Faux (F) :", "Répondez aux questions suivantes d'après le texte :", "Choisissez la bonne réponse a, b, c ou d :",
    "Associez chaque élément de (A) au choix qui convient dans (B) :", "Posez des questions sur les mots soulignés :",
    "Répondez aux questions :", "Écrivez un paragraphe de 50 mots sur UN des sujets suivants :",
    "Complétez les phrases avec les mots de la liste :", "Mettez les verbes entre parenthèses au temps convenable :",
    "Réécrivez les phrases comme indiqué :", "Complétez avec un mot qui convient :"],
  tr: ["Aşağıdaki metni dikkatlice okuyunuz ve altındaki soruları cevaplayınız.", "Doğru olanlar için “Doğru”, yanlış olanlar için “Yanlış” yazınız.",
    "Doğru seçeneği işaretleyiniz.", "Aşağıdaki soruları metne göre cevaplayınız.", "Boşluğa uygun olan kelimeyi yazınız.",
    "Cümleleri mantıklı bir sıraya koyunuz (1-5).", "Diyaloğu sıralayınız.", "Altı çizili kelimelerle ilgili sorular yazınız.", "En az 40 kelimeyle yazınız."]
};

/* قوالب تنسيق جاهزة. الإنكليزي: عمودان وعناوين A/B/C كما في قالب الإنكليزية.
   الفرنسي: عمود واحد وأجزاء I- II- III- وبنود 1- 2- مع درجة كل بند (10 pts) وخيارات a- b- c- d- في سطر
   كما في قوالب الفرنسية (الأساسي، الثالث الأدبي، الثالث العلمي). */
EM.STYLE_PRESETS = {
  en: { lang: "en", hlang: "ar", numbering: "alpha", itemNum: "continuous", itemSep: "auto", optSep: ".", optLetters: "auto", optsLayout: "grid", itemMarkFmt: "plain",
    cols: "2", nameFields: true, endText: "End of Exam", font: "'Times New Roman',serif", size: 15, lineH: 1.5, qgap: 3, sep: "none", marksTable: false, answersSheet: true, qcolor: "#000000" },
  fr: { lang: "fr", hlang: "ar", numbering: "default", itemNum: "continuous", itemSep: "-", optSep: "-", optLetters: "auto", optsLayout: "row4", itemMarkFmt: "unit",
    cols: "1", nameFields: true, endText: "………………………………………………Fin………………………………………………", font: "'Times New Roman',serif", size: 15, lineH: 1.35, qgap: 2, sep: "none", marksTable: false, answersSheet: true, qcolor: "#000000" },
  "ar-sci": { lang: "ar", hlang: "same", numbering: "default", itemNum: "restart", itemSep: ")", optSep: "", optLetters: "latin", optsLayout: "row4", itemMarkFmt: "unit",
    cols: "1", nameFields: false, endText: "انتهت الأسئلة", sep: "none", marksTable: false, answersSheet: true },
  tr: { lang: "tr", hlang: "ar", numbering: "default", itemNum: "continuous", itemSep: ".", optSep: ")", optLetters: "auto", optsLayout: "row4", itemMarkFmt: "unit",
    cols: "1", nameFields: true, endText: "………………………………………………Başarılar………………………………………………", font: "'Times New Roman',serif", size: 15, lineH: 1.35, qgap: 2, sep: "none", marksTable: false, answersSheet: true, qcolor: "#000000" },
  "ar-islamic": { lang: "ar", hlang: "same", numbering: "default", itemNum: "restart", itemSep: "-", optSep: "", optLetters: "arabic", optsLayout: "row4", itemMarkFmt: "unit",
    cols: "1", nameFields: false, endText: "انتهت الأسئلة", sep: "none", marksTable: false, answersSheet: true },
  "ar-lang": { lang: "ar", hlang: "same", numbering: "default", itemNum: "restart", itemSep: "-", optSep: "", optLetters: "arabic", optsLayout: "row4", itemMarkFmt: "unit",
    cols: "1", nameFields: false, endText: "انتهت الأسئلة", sep: "none", marksTable: false, answersSheet: true }
};


EM.SYMBOLS = [
  ["عمليات", ["+", "−", "×", "÷", "=", "≠", "≈", "±", "<", ">", "≤", "≥", "%", "‰"]],
  ["رياضيات", ["√", "∛", "π", "θ", "Δ", "Σ", "∫", "∞", "∠", "°", "′", "″", "²", "³", "½", "¼", "¾", "∈", "∉", "∩", "∪", "⊂", "∴", "∵", "⊥", "∥", "α", "β", "γ", "λ", "μ", "σ", "φ", "ω"]],
  ["فيزياء وكيمياء", ["Ω", "℃", "℉", "·", "→", "⇌", "↑", "↓", "↔", "⁺", "⁻", "₀", "₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈", "₉"]],
  ["أحياء", ["♂", "♀", "×", "→", "⇄", "μm", "%", "°C"]]
];

/* صيغ كيميائية جاهزة (بصيغة المنسّق: الأرقام بعد الحروف تصبح سفلية) */
EM.FORMULAS = ["H2O", "H2SO4", "HCl", "HNO3", "NaOH", "KOH", "NaCl", "CO2", "O2", "N2", "H2", "NH3", "CH4", "C6H12O6",
  "CaCO3", "Ca(OH)2", "Fe2O3", "MgO", "CuSO4", "AgNO3", "H2O2", "C2H5OH", "CH3COOH", "ATP"];

/* قوانين ومعادلات جاهزة: [الوضع، المصدر، الوصف] */
EM.LAWS = [
  ["رياضيات", [
    ["math", "(a+b)^2 = a^2 + 2ab + b^2", "مربع مجموع حدين"],
    ["math", "(a-b)^2 = a^2 - 2ab + b^2", "مربع الفرق"],
    ["math", "a^2 - b^2 = (a-b)(a+b)", "فرق مربعين"],
    ["math", "x = frac{-b \\pm sqrt{b^2-4ac}}{2a}", "القانون العام للمعادلة التربيعية"],
    ["math", "A = \\pi r^2", "مساحة الدائرة"],
    ["math", "a^2 + b^2 = c^2", "فيثاغورس"],
    ["math", "sin^2 θ + cos^2 θ = 1", "متطابقة مثلثية"]
  ]],
  ["فيزياء", [
    ["math", "v = frac{d}{t}", "السرعة"],
    ["math", "F = m a", "قانون نيوتن الثاني"],
    ["math", "W = F d", "الشغل"],
    ["math", "P = frac{W}{t}", "القدرة"],
    ["math", "V = I R", "قانون أوم"],
    ["math", "E_k = frac{1}{2} m v^2", "طاقة الحركة"],
    ["math", "E_p = m g h", "طاقة الوضع"]
  ]],
  ["كيمياء", [
    ["chem", "n = frac{m}{M}", "عدد المولات"],
    ["chem", "C = frac{n}{V}", "التركيز المولاري"],
    ["chem", "pH = -log[H^+]", "الأس الهيدروجيني"],
    ["chem", "2H2 + O2 -> 2H2O", "تكوّن الماء"],
    ["chem", "NaOH + HCl -> NaCl + H2O", "تعادل"],
    ["chem", "N2 + 3H2 <=> 2NH3", "تفاعل انعكاسي"]
  ]],
  ["أحياء", [
    ["chem", "6CO2 + 6H2O -> C6H12O6 + 6O2", "البناء الضوئي"],
    ["chem", "C6H12O6 + 6O2 -> 6CO2 + 6H2O + ATP", "التنفس الخلوي"],
    ["chem", "ATP -> ADP + Pi + \\Delta E", "تحلل ATP"]
  ]]
];

/* أشكال هندسية (SVG). rot = زاوية التدوير */
(function () {
  const wrap = (inner, rot) =>
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 150' width='170' height='128' fill='none' stroke='#111' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'>" +
    "<g transform='rotate(" + (rot || 0) + " 100 75)'>" + inner + "</g></svg>";
  EM.FIGURES = [
    ["مثلث", () => "<polygon points='100,20 30,125 170,125'/>"],
    ["مثلث قائم", () => "<polygon points='40,125 40,25 170,125'/><path d='M40 105H60V125'/>"],
    ["مستطيل", () => "<rect x='30' y='38' width='140' height='74'/>"],
    ["مربع", () => "<rect x='50' y='25' width='100' height='100'/>"],
    ["دائرة", () => "<circle cx='100' cy='75' r='55'/><path d='M100 75H155'/><circle cx='100' cy='75' r='2' fill='#111'/>"],
    ["متوازي أضلاع", () => "<polygon points='55,115 20,40 145,40 180,115'/>"],
    ["شبه منحرف", () => "<polygon points='20,115 65,35 135,35 180,115'/>"],
    ["مستقيمان متوازيان وقاطع", () => "<path d='M20 50H180M20 105H180M60 135L140 20'/>"],
    ["خط الأعداد", () => "<path d='M15 75H185M185 75l-8-5M185 75l-8 5M15 75l8-5M15 75l8 5'/><path d='M40 68v14M70 68v14M100 68v14M130 68v14M160 68v14'/><text x='96' y='100' font-size='13' fill='#111' stroke='none'>0</text>"],
    ["محورا الإحداثيات", () => "<path d='M100 10V140M10 75H190M100 10l-5 8M100 10l5 8M190 75l-8-5M190 75l-8 5'/><text x='108' y='20' font-size='13' fill='#111' stroke='none'>y</text><text x='180' y='95' font-size='13' fill='#111' stroke='none'>x</text>"]
  ].map(([label, f]) => ({ label, svg: rot => wrap(f(), rot) }));

  /* زاوية بقياس محدد */
  EM.angleSvg = function (deg) {
    deg = Math.max(5, Math.min(175, +deg || 45));
    const r = deg * Math.PI / 180, vx = 30, vy = 115;
    const ex = (vx + 150 * Math.cos(r)).toFixed(1), ey = (vy - 150 * Math.sin(r)).toFixed(1);
    const ax = (vx + 30 * Math.cos(r)).toFixed(1), ay = (vy - 30 * Math.sin(r)).toFixed(1);
    const tx = (vx + 52 * Math.cos(r / 2)).toFixed(1), ty = (vy - 52 * Math.sin(r / 2) + 4).toFixed(1);
    return wrap("<path d='M" + ex + " " + ey + "L" + vx + " " + vy + "H185'/><path d='M" + (vx + 30) + " " + vy + "A30 30 0 0 0 " + ax + " " + ay + "'/>" +
      "<text x='" + tx + "' y='" + ty + "' font-size='14' fill='#111' stroke='none' text-anchor='middle'>" + deg + "°</text>", 0);
  };
})();

/* قواعد التدقيق الإملائي الآمنة (الأخطاء الشائعة). حدود الكلمة بحروف عربية لأن \b لا تعمل مع العربية */
(function () {
  const pairs = [
    ["ان شاء الله", "إن شاء الله"], ["إنشاء الله", "إن شاء الله"], ["انشاء الله", "إن شاء الله"],
    ["هاذا", "هذا"], ["هاذه", "هذه"], ["ذالك", "ذلك"], ["لاكن", "لكن"], ["اللذي", "الذي"], ["اللتي", "التي"],
    ["اولئك", "أولئك"], ["الى", "إلى"], ["اذا", "إذا"], ["اجب", "أجب"], ["اكمل", "أكمل"],
    ["الاسلام", "الإسلام"], ["الاسلامية", "الإسلامية"], ["الانسان", "الإنسان"], ["الاجابة", "الإجابة"],
    ["الأجابة", "الإجابة"], ["ماهو", "ما هو"], ["ماهي", "ما هي"], ["مالذي", "ما الذي"]
  ];
  const A = "\\u0600-\\u06FF";
  EM.SPELL = pairs.map(([a, b]) => [new RegExp("(?<![" + A + "])" + a + "(?![" + A + "])", "g"), b]);
})();
