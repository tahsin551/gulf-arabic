/* Spoken Saudi Arabic: word-by-word hover help.
   Hover an Arabic word to see its English meaning.
   Hover an English word to see which Arabic word(s) in the same phrase it matches.
   Add new words to the G list below ("arabic word": "English meaning"). */
(function(){
var G={
"آسف":"sorry (man)","آسفة":"sorry (woman)","أبريل":"April","أبشر":"with pleasure, will do","أبغاك":"I need you","أبغى":"I want","أبوي":"my father","أبيض":"white","أتفق":"I agree","أتكلم":"I speak","أثقل":"I bother (burden)","أجي":"I come","أحب":"I love","أحتاج":"I need","أحجز":"I book","أحصل":"I get","أحمد":"Ahmad (a name)","أحمر":"red","أخ":"brother","أختلف":"I disagree","أختي":"my sister","أخضر":"green","أخوي":"my brother","أدرس":"I study","أدري":"I know","أدفع":"I pay","أربعة":"four","أربعطعش":"fourteen","أربعين":"forty","أرخص":"cheaper","أرسل":"send","أروح":"I go","أزرق":"blue","أسابيع":"weeks","أسبوع":"a week","أسبوعين":"two weeks","أسود":"black","أشتغل":"I work","أشعر":"I feel","أشوف":"I see, I think","أصفر":"yellow","أعرف":"I know","أغسطس":"August","أفهم":"I understand","أقدر":"I can","أقرب":"nearest","أكتوبر":"October","أكل":"food, eating","أكلنا":"we ate","أكيد":"sure, of course","ألف":"alif (letter), a thousand","أمزح":"I joke","أمس":"yesterday","أمه":"his mother","أمي":"my mother","أنا":"I","أنت":"you","أهلا":"welcome","أهم":"more important","أو":"or","أوضح":"I explain","أي":"which, any","أيام":"days","إجازة":"vacation, day off","إحدعش":"eleven","إذا":"if","إفطار":"meal to break the fast","إلى":"to","إن":"that, indeed","إنك":"that you","إيجار":"rent","إيش":"what (Hijazi)","اثنعش":"twelve","اثنين":"two","اجتماع":"meeting","اجلس":"sit","اسمك":"your name","اسمي":"my name",
"الأحد":"Sunday","الأحسن":"the best","الأخبار":"the news","الأربعاء":"Wednesday","الأهم":"the most important","الاثنين":"Monday","البلاد":"the country, home country","البنزين":"petrol","الثلاثاء":"Tuesday","الجار":"the neighbour","الجامعة":"the university","الجمعة":"Friday","الجو":"the weather","الجوال":"the mobile phone","الحبر":"the ink","الحجة":"Hijjah (pilgrimage month)","الحرم":"the Haram (the Holy Mosque)","الحساب":"the bill","الحمام":"the bathroom","الحمد":"praise","الحين":"now","الخدمات":"the services","الخط":"the line","الخميس":"Thursday","الخير":"the good","الدار":"the house","الدوام":"working hours","الساعة":"the hour, o'clock, the clock","السبت":"Saturday","السلام":"peace","السلامة":"safety","السوق":"the market","الشركة":"the company","الشعر":"poetry","الشغل":"the work","الشهر":"the month","الشي":"the thing","الشيطان":"the devil","الصاحب":"the friend","الصبح":"the morning","الصقر":"the falcon","الضيافة":"hospitality","العافية":"good health","العايلة":"the family","العجلة":"haste","الغرفة":"the room","الفندق":"the hotel","القرد":"the monkey","القهوة":"the coffee","الكتاب":"the book","الكمبيوتر":"the computer","الله":"God","اللي":"that, which, who","الليلة":"tonight","المسافة":"the distance","المشكلة":"the problem","المعلومات":"the information","الموضوع":"the topic","النبطي":"Nabati (desert poetry style)","النقطة":"the point","النور":"the light","الوقت":"the time","اليسار":"the left","اليمين":"the right","اليوم":"today","امتحان":"exam","إيميل":"email","ايميل":"email",
"بأس":"harm, trouble","بإذن":"with the permission of","باء":"baa (the letter b)","باحترام":"with respect","بالبطاقة":"by card","بالصف":"in line","بالعافية":"enjoy your meal (with good health)","بالعكس":"on the contrary","بتسافر":"you will travel","بتسوي":"you will do","بخمسين":"for fifty","بخير":"well, fine","بدري":"early","بدون":"without","برا":"outside","برتقالي":"orange (colour)","بس":"but, only","بسريرين":"with two beds","بسعدك":"with your good fortune","بسم":"in the name of","بشوف":"I will see","بعدين":"later","بعض":"each other, some","بعطيك":"I will give you","بعطيكم":"I will give you (all)","بعطيه":"I will give him","بعطيها":"I will give her","بعطيهم":"I will give them","بعيد":"far","بك":"with you, in you","بكرة":"tomorrow","بكلمك":"I will call you","بكم":"how much (is)","بنغلاديش":"Bangladesh","بني":"brown","بيت":"house","بيتنا":"our house","بيتي":"my house",
"تأخرت":"I was late","تأشيرة":"visa","تأمر":"you command","تاء":"taa (the letter t)","تبغى":"you want (to a man)","تبغين":"you want (to a woman)","تتكلم":"you speak","تجي":"you come","تدري":"you know","تروح":"you go","تزعل":"you get upset","تسأل":"you ask","تسعة":"nine","تسعطعش":"nineteen","تسعين":"ninety","تسلم":"thanks (stay safe)","تسوي":"you do","تسوين":"you do (to a woman)","تشتغل":"you work","تشرفنا":"nice to meet you","تشيل":"you carry, you take","تعال":"come","تعبان":"tired","تعطون":"you (all) give","تعطي":"you give, she gives","تعطيني":"you give me","تعيد":"you repeat","تفضل":"please, go ahead, here you are","تقبل":"accept","تقدر":"you can","تقصد":"you mean","تقلق":"you worry","تقلقي":"you worry (woman)","تكلم":"speak","تمام":"fine, great","تمزح":"you joke","تنام":"you sleep","توقعت":"I expected",
"ثاء":"thaa (the letter th)","ثلاثة":"three","ثلاثطعش":"thirteen","ثلاثين":"thirty","ثمانية":"eight","ثمانين":"eighty","ثمنطعش":"eighteen","جاي":"coming","جد":"seriously, hard work","جديد":"new","جرب":"try","جوالي":"my mobile phone","جوعان":"hungry","جيب":"bring, give","جيم":"jeem (the letter j)","حاء":"haa (a letter)","حار":"hot","حالك":"your condition","حد":"limit, extent","حسن":"goodness, kindness","حصل":"got","حصلت":"I got","حصلنا":"we got","حياك":"welcomes you","خاء":"khaa (a letter)","خبز":"bread","خدمة":"service, help","خذ":"take","خربان":"broken","خلاص":"finished, enough","خلص":"finished, finish","خلصت":"I finished","خلنا":"let us","خلني":"let me","خلها":"leave it","خمسة":"five","خمسطعش":"fifteen","خمسين":"fifty","خيرك":"your goodness",
"دال":"daal (the letter d)","دحين":"now (Hijazi)","ديسمبر":"December","ذال":"dhaal (a letter)","ذلك":"that","ذو":"the one of, owner of","راء":"raa (the letter r)","راسي":"my head","رايح":"going","رايك":"your opinion","رجال":"man, men","رحت":"I went","رخصة":"licence","رخيص":"cheap","رسالة":"message","رقمك":"your number","رقمي":"my number","رمادي":"grey","رمضان":"Ramadan","ريال":"riyal","زاي":"zaay (the letter z)","زين":"good, well","ساحب":"pulls, drags","سبتمبر":"September","سبعة":"seven","سبعطعش":"seventeen","سبعين":"seventy","ستة":"six","ستطعش":"sixteen","ستين":"sixty","سحور":"meal before dawn","سكر":"sugar","سلام":"peace","سمحت":"you permitted (please)","سنة":"year","سيارة":"car","سيارتي":"my car","سين":"seen (the letter s)","شاء":"willed","شاعر":"poet","شاي":"tea","شبعان":"full (of food)","شبعت":"I am full","شخص":"person","شركة":"company","شعر":"poetry","شغله":"his work","شفت":"I saw","شفيك":"what is wrong with you","شكرا":"thank you","شلون":"how","شلونج":"how are you (woman)","شلونك":"how are you (man)","شنو":"what (Eastern Gulf)","شوال":"Shawwal (month of Eid al-Fitr)","شوي":"a little","شي":"thing","شين":"sheen (the letters sh)","شهادة":"certificate",
"صاد":"saad (a letter)","صباح":"morning","صحيح":"right, correct","صدق":"really, truth","صدقت":"I believed","صديقي":"my friend","ضاد":"daad (a letter)","ضعيف":"weak, bad","طاء":"taa (a deep t)","طال":"became long","طبعا":"of course","طرش":"send (a message)","طرشت":"I sent","طفشت":"I am bored, fed up","طول":"straight, length","طيب":"good, fine, kind","ظاء":"dhaa (a deep dh)","عائلة":"family","عام":"year","عجبني":"I liked it","عجل":"hurry","عربي":"Arabic","عربية":"Arabic (feminine)","عساكم":"may you be","عشان":"because, so that","عشرة":"ten","عشرين":"twenty","عطاني":"he gave me","عطشان":"thirsty","عطني":"give me","عطه":"give him","عطها":"give her","عطيت":"I gave","عفوا":"you are welcome","علومك":"how are you (your news)","على":"on, at","عليك":"on you","عليكم":"upon you","عليه":"on him","عمرك":"your age","عمري":"my age","عندك":"you have","عندكم":"you (all) have","عندنا":"we have, at our place","عندي":"I have","عواده":"its returns (many Eids)","عيد":"Eid (festival), repeat","عين":"eye, ayn (a letter)",
"غالي":"expensive","غالية":"expensive (feminine)","غرفة":"room","غزال":"gazelle","غين":"ghayn (a letter)","فاء":"faa (the letter f)","فاضي":"free (not busy)","فبراير":"February","فضلك":"your kindness","فكر":"think","فكرة":"idea","فلوس":"money","فندق":"hotel","فندقكم":"your hotel","فهمت":"I understood","في":"in","فيك":"in you","فيها":"in it, in her","قاف":"gaaf (the letter q)","قبل":"before","قديم":"old","قريب":"near","قصرت":"you fell short","قصيدة":"poem","قلت":"I said, you said","قلمي":"my pen","قهوة":"coffee","قيادة":"driving","كاف":"kaaf (the letter k)","كان":"was","كتابج":"your book (woman)","كتابك":"your book","كتابنا":"our book","كتابه":"his book","كتابها":"her book","كتابهم":"their book","كتابي":"my book","كثر":"increase, more","كذا":"like this","كريم":"generous","كل":"every, all","كم":"how much, how many","كمان":"more, also","كنت":"I was, you were","كيف":"how","كيفك":"how are you (Hijazi)",
"لأن":"because","لا":"no, do not","لازم":"must, have to","لام":"laam (the letter l)","لحظة":"a moment","لحقت":"I made it in time","لذيذ":"delicious","لسا":"not yet, still","لك":"for you","لكل":"for every","لكم":"for you (all)","للحرم":"to the Haram","لله":"to God","لليوم":"for the day","لهجتنا":"our dialect","لو":"if, please","لي":"for me","ليش":"why","ليه":"why (Hijazi)","ما":"not, no","مارس":"March","مالي":"mine, my","ماي":"water","مايو":"May","مب":"not","مبارك":"blessed","مبسوط":"happy","متى":"when","محرم":"Muharram (first Islamic month)","مدرس":"teacher","مرحبا":"hello","مساء":"evening","مساعدة":"help","مستعجل":"in a hurry","مشكلة":"problem","مشكور":"thanked, thank you","مشي":"walking, on foot","مطعم":"restaurant","مع":"with","معقول":"believable, reasonable","معك":"with you","معنى":"meaning","معي":"with me","مكانك":"your place","مكتبي":"my office","ممكن":"possible, can you","من":"from, of","منا":"from us","مهمين":"important (plural)","مو":"not","موعد":"appointment","مية":"hundred","ميم":"meem (the letter m)","مين":"who",
"ناكل":"we eat","نبدأ":"we start","نبغى":"we want","نتعشى":"we have dinner","نتغدى":"we have lunch","نتقابل":"we meet","نروح":"we go","نشكر":"we thank","نشوف":"we see","نظري":"my view","نفس":"same","نمشي":"we walk, we go","نوفمبر":"November","نون":"noon (the letter n)","هاء":"haa (the letter h)","هاه":"what? well?","هذا":"this (masculine)","هذه":"this (feminine)","هذي":"this (feminine)","هلا":"welcome, hi","هم":"they","هنا":"here","هناك":"there","هو":"he","هويتك":"your ID","هي":"she",
"وأخت":"and a sister","وأربعين":"and forty","وأنت":"and you","وأنتم":"and you (all)","واحد":"one","واقعيين":"realistic (plural)","والحمد":"and praise","والله":"by God, welcome","واو":"waaw (the letters w, oo)","وايد":"very, a lot","وتسعين":"and ninety","وثلاثين":"and thirty","وثمانين":"and eighty","وجد":"found, succeeded","وجهة":"direction, viewpoint","وخلص":"and finish","وخمسين":"and fifty","ودي":"I would love to","وردي":"pink","وسبعين":"and seventy","وستين":"and sixty","وسهلا":"and ease (welcome)","وش":"what","وظيفة":"job","وعشرين":"and twenty","وعليكم":"and upon you","وقف":"stand","ولدي":"my son","ومنكم":"and from you","وين":"where",
"يا":"O (calling someone)","ياء":"yaa (the letters y, ee)","يالله":"come on","يبارك":"blesses","يبدا":"starts","يبدأ":"starts","يبون":"they want","يبي":"he wants","يحييك":"keeps you alive, greets you","يخالف":"differs, objects","يشتغل":"he works","يشويه":"grills it","يعافيك":"keeps you well","يعرف":"he knows","يعطون":"they give","يعطي":"he gives","يعطيك":"gives you","يعني":"I mean, that is","يلا":"let's go","يمكن":"maybe","يناسبك":"suits you","يناير":"January","يهديك":"guides you","يوليو":"July","يوم":"day","يومين":"two days","يونيو":"June","إتمام":"completion"
};

var HK=/[\u064B-\u065F\u0670]/g;
function nz(s){return s.replace(HK,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
var D={},IDX={};
function st(t){var s=t.replace(/(ing|ed|es|s)$/,'');return s.length>=3?s:t}
Object.keys(G).forEach(function(k){
  var nk=nz(k);D[nk]=G[k];
  G[k].toLowerCase().split(/[^a-z']+/).forEach(function(t){
    if(!t)return;
    (IDX[t]=IDX[t]||[]).push(k);
    if(t.length>3){var s=st(t);if(s!==t)(IDX[s]=IDX[s]||[]).push(k)}
  });
});
var STOP={"the":1,"a":1,"an":1,"of":1,"to":1,"is":1,"are":1,"it":1,"in":1,"on":1,"and":1,"or":1,"for":1,"with":1,"from":1,"at":1,"by":1,"be":1,"this":1,"that":1,"do":1,"does":1};

/* Arabic word -> English meaning (also handles the, and, with, for in front of a word) */
function look(w){
  var k=nz(w);
  if(D[k])return D[k];
  if(k.length>3&&k.indexOf('ال')===0&&D[k.slice(2)])return 'the '+D[k.slice(2)];
  if(k.length>2&&k.charAt(0)==='و'){
    if(D[k.slice(1)])return 'and '+D[k.slice(1)];
    if(k.length>4&&k.slice(1,3)==='ال'&&D[k.slice(3)])return 'and the '+D[k.slice(3)];
  }
  if(k.length>2&&k.charAt(0)==='ب'&&D[k.slice(1)])return 'with / in '+D[k.slice(1)];
  if(k.length>2&&k.charAt(0)==='ل'&&D[k.slice(1)])return 'for / to '+D[k.slice(1)];
  return null;
}

/* English word -> Arabic word(s) in the same phrase */
function enMatches(w,box){
  var k=w.toLowerCase().replace(/\u2019/g,"'");
  if(/n't$/.test(k))k='not';
  else if(k.indexOf("'")>0)k=k.split("'")[0];
  k=k.replace(/^'+|'+$/g,'');
  if(!k)return [];
  var keys=(IDX[k]||[]).slice();
  if(k.length>3&&IDX[st(k)])keys=keys.concat(IDX[st(k)]);
  var seen={};keys=keys.filter(function(x){if(seen[x])return false;seen[x]=1;return true});
  if(box){
    var set={};
    box.querySelectorAll('.ar').forEach(function(a){
      (a.textContent.match(/[\u0621-\u065F\u0670]+/g)||[]).forEach(function(x){set[nz(x)]=1});
    });
    var inside=keys.filter(function(x){return set[nz(x)]});
    if(inside.length)return inside.slice(0,4);
  }
  if(STOP[k])return [];
  return keys.slice(0,3);
}

/* ---- Tooltip ---- */
var css=document.createElement('style');
css.textContent='#wtip{position:fixed;z-index:99999;max-width:260px;padding:8px 11px;border-radius:10px;background:#16312b;color:#fff;font:500 .88rem/1.35 "Schibsted Grotesk",system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.28);pointer-events:none}#wtip[hidden]{display:none}#wtip .wa{font-family:"Noto Naskh Arabic",serif;font-size:1.25rem;color:#f0b83c;margin-right:8px}#wtip .wl{display:block}#wtip .wl+.wl{margin-top:4px}';
document.head.appendChild(css);
var tip=document.createElement('div');tip.id='wtip';tip.hidden=true;tip.setAttribute('aria-hidden','true');
document.body.appendChild(tip);
function hide(){tip.hidden=true}
function show(html,x,y){
  tip.innerHTML=html;tip.hidden=false;
  var r=tip.getBoundingClientRect(),vw=window.innerWidth,vh=window.innerHeight;
  var px=x+14,py=y+20;
  if(px+r.width>vw-8)px=Math.max(8,vw-r.width-8);
  if(py+r.height>vh-8)py=Math.max(8,y-r.height-12);
  tip.style.left=px+'px';tip.style.top=py+'px';
}

/* ---- Find the word under the mouse ---- */
function caret(x,y){
  var r=null;
  if(document.caretPositionFromPoint){
    var p=document.caretPositionFromPoint(x,y);
    if(p){r=document.createRange();r.setStart(p.offsetNode,p.offset);r.collapse(true)}
  }else if(document.caretRangeFromPoint){r=document.caretRangeFromPoint(x,y)}
  return r;
}
function wordAt(x,y,isAr){
  var r=caret(x,y);
  if(!r||r.startContainer.nodeType!==3)return null;
  var n=r.startContainer,t=n.nodeValue,i=r.startOffset;
  var re=isAr?/[\u0621-\u065F\u0670]/:/[A-Za-z\u2019']/;
  var a=i,b=i;
  while(a>0&&re.test(t.charAt(a-1)))a--;
  while(b<t.length&&re.test(t.charAt(b)))b++;
  if(a===b)return null;
  var rg=document.createRange();rg.setStart(n,a);rg.setEnd(n,b);
  var rs=rg.getClientRects(),ok=false;
  for(var k=0;k<rs.length;k++){var q=rs[k];if(x>=q.left-2&&x<=q.right+2&&y>=q.top-2&&y<=q.bottom+2)ok=true}
  return ok?t.slice(a,b):null;
}

var busy=false,lx=0,ly=0,lt=null;
function move(){
  busy=false;
  var el=lt;
  if(!el||document.body.classList.contains('practice')||el.closest('#qbox')){hide();return}
  var ar=el.classList.contains('ar'),en=el.classList.contains('en');
  if(!ar&&!en){hide();return}
  var w=wordAt(lx,ly,ar);
  if(!w){hide();return}
  if(ar){
    var m=look(w);
    if(!m){hide();return}
    show('<span class="wl"><span class="wa" lang="ar">'+esc(w.replace(HK,''))+'</span>'+esc(m)+'</span>',lx,ly);
  }else{
    var box=el.closest('.row,.msg,.sp-card,.quiz');
    var ks=enMatches(w,box);
    if(!ks.length){hide();return}
    show(ks.map(function(k){return '<span class="wl"><span class="wa" lang="ar">'+esc(k)+'</span>'+esc(G[k])+'</span>'}).join(''),lx,ly);
  }
}
document.addEventListener('mousemove',function(e){
  lx=e.clientX;ly=e.clientY;lt=e.target&&e.target.closest?e.target.closest('.ar,.en'):null;
  if(!lt){if(!tip.hidden)hide();return}
  if(!busy){busy=true;requestAnimationFrame(move)}
});
document.documentElement.addEventListener('mouseleave',hide);
window.addEventListener('scroll',hide,true);
document.addEventListener('click',hide);
})();