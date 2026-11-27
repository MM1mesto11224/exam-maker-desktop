global.window = global; global.localStorage = { getItem(){return null}, setItem(){} };
global.document = { getElementById(){ return {} } };
for (const f of ["data","format","store","paper"]) require("../web/js/"+f+".js");   // يعمل بدون متصفح؛ التعقيم (DOMParser) يُستبدل أدناه
const EM = window.EM; EM.sanitize = x => x;
const Q = (o) => Object.assign(EM.newQ(), o);
const Br = (o) => Object.assign(EM.newBranch(), o);
EM.S = EM.normalize({ info: { subject: "اللغة الإنكليزية", school: "ثانوية" }, design: Object.assign(EM.defaults().design, EM.STYLE_PRESETS.en),
  questions: [
   Q({ type:"mcqs", mark:50, note:"Read the following text then choose the correct answer a, b, c, or d:", html:"<p>Text…</p>", branches:[Br({html:"1 x",opts:["a1","b1","c1","d1"],correct:2}),Br({html:"2 y",opts:["a2","b2","c2","d2"],correct:0})] }),
   Q({ type:"tf", mark:20, note:"Write true (T) or false (F):", branches:[Br({html:"Cats fly.",tf:false}),Br({html:"Sun is hot.",tf:true})] }),
   Q({ type:"match", mark:50, note:"Match:", pairs:[{a:"dog",b:"animal"},{a:"red",b:"colour"},{a:"Paris",b:"city"}], extra:"verb\nfruit" }),
   Q({ type:"normal", mark:30, note:"Write suitable questions:", blines:1, branches:[Br({html:"He <u>lives</u> in Homs."}),Br({html:"x"})] })
  ]});
const h = EM.paper.render(EM.S), k = EM.paper.render(EM.S, {key:true});
const assert = require("assert");
assert(h.includes("class='qcols'")); assert(h.includes("A.")); assert(h.includes("B.")); assert(h.includes("D."));
assert(/<span class='bl'>1\.<\/span>/.test(h)); assert(/<span class='bl'>3\.<\/span>/.test(h)); assert(/<span class='bl'>4\.<\/span>/.test(h)); assert(/<span class='bl'>9\.<\/span>/.test(h)); // continuous 1..2, 3..4, 5..7, 8..9
assert(h.includes("tfbox")); assert(h.includes("الاسم:")); assert(h.includes("dir='rtl'")); assert(h.includes("انتهت الأسئلة"));
assert(h.includes("mtable") && h.includes("( A )") && h.includes("verb") || h.includes("fruit"));
assert(k.includes("c)") && k.includes("<b>F</b>") && k.includes("→"));
console.log(EM.matchOrder(EM.S.questions[2]).map(x=>x.t+":"+x.i).join(" | "));
console.log(k.match(/→ [a-e]/g).join(" "));
// consistency: key letter must point at the right text
const q=EM.S.questions[2], right=EM.matchOrder(q);
q.pairs.forEach((p,i)=>assert.strictEqual(right.findIndex(x=>x.i===i)>=0 && right[right.findIndex(x=>x.i===i)].t, p.b));
// default (Arabic) paper unchanged in structure
EM.S = EM.defaults(); const ar = EM.paper.render(EM.S); assert(!ar.includes("qcols")); assert(ar.includes("السؤال الأول"));
console.log("✔ نمط امتحانات اللغات: العناوين A/B/C والترقيم المتسلسل والفروع والمزاوجة ونموذج الإجابة");
