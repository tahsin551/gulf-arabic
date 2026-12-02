/* Spoken Saudi Arabic: one script for every page */
(function(){
var page=document.body.getAttribute('data-page');
var S='speechSynthesis' in window,V=null,AR=/[\u0600-\u06FF]/;

/* ---- Quiz questions for each level: [question, Arabic, answer, [wrong answers]] ---- */
var QUIZ={
"a1":[["What does this mean?", "هلا والله", "Welcome, hello", ["Goodbye", "Thank you", "Sorry"]], ["Reply to this greeting:", "السلام عليكم", "وعليكم السلام", ["مع السلامة", "شكراً", "يلا"]], ["What does this mean?", "صباح الخير", "Good morning", ["Good evening", "Goodbye", "Please"]], ["Reply to this greeting:", "صباح الخير", "صباح النور", ["مساء الخير", "عفواً", "آسف"]], ["What does this mean?", "مساء الخير", "Good evening", ["Good morning", "Thank you", "Sorry"]], ["How do you ask a woman “How are you?”", "", "شلونج؟", ["شلونك؟", "وش اسمك؟", "تفضل"]], ["What does this mean?", "الحمد لله، طيب", "Fine, thank God", ["My name is ...", "Please say it again", "Let’s go"]], ["What does this mean?", "مع السلامة", "Goodbye", ["Welcome", "Sorry", "I am from ..."]], ["What does this mean?", "وش اسمك؟", "What is your name?", ["How are you?", "Where are you from?", "How much is it?"]], ["How do you say “My name is ...”?", "", "اسمي ...", ["أنا من ...", "تشرفنا", "ما فهمت"]], ["What does this mean?", "أنا من ...", "I am from ...", ["My name is ...", "Nice to meet you", "I want ..."]], ["What does this mean?", "تشرفنا", "Nice to meet you", ["Thank you", "Goodbye", "Sorry"]], ["How do you say “I didn’t understand”?", "", "ما فهمت", ["عيد لو سمحت", "أبشر", "يلا"]], ["What does this mean?", "عيد لو سمحت", "Please say it again", ["Please, excuse me", "Thank you", "I speak a little Arabic"]], ["What do you say after someone says “شكراً” (thank you)?", "", "عفواً", ["شكراً", "آسف", "مساء الخير"]], ["What does this mean?", "أبشر", "With pleasure, will do", ["Sorry", "God willing", "Let’s go"]], ["What does this mean?", "إن شاء الله", "God willing", ["Sorry", "Welcome", "Please"]], ["Which number is this?", "خمسة", "5", ["3", "7", "10"]], ["Which number is this?", "ثمانية", "8", ["6", "3", "10"]], ["You want Arabic coffee. What do you say?", "", "أبغى قهوة عربية، لو سمحت", ["أبغى ماي", "تفضل", "هلا والله"]], ["Which number is this?", "خمسين", "50", ["15", "5", "500"]], ["Which number is this?", "عشرين", "20", ["12", "200", "30"]], ["Which number is this?", "واحد وعشرين", "21", ["12", "31", "20"]], ["Which number is this?", "مية", "100", ["10", "1,000", "90"]], ["What does this mean?", "ليش؟", "Why?", ["When?", "Where?", "Who?"]], ["What does this mean?", "متى؟", "When?", ["Why?", "What?", "How much?"]], ["What does this mean?", "وين؟", "Where?", ["Who?", "What?", "Why?"]], ["What does this mean?", "مين؟", "Who?", ["How much?", "Where?", "When?"]], ["What does this mean?", "أنت من وين؟", "Where are you from?", ["What is your name?", "How are you?", "What is your job?"]], ["Which Arabic letter makes the “sh” sound?", "", "ش", ["س", "ص", "ث"]]],
"a2":[["What does this mean?", "بكم هذا؟", "How much is this?", ["Where is the bathroom?", "I want this", "What time is it?"]], ["What does this mean?", "هذا غالي", "This is expensive", ["This is delicious", "This is near", "This is free"]], ["What does this mean?", "عندك أرخص؟", "Do you have a cheaper one?", ["How much is the bill?", "Where is the nearest restaurant?", "I will pay by card"]], ["How do you say “I want this”?", "", "أبغى هذا", ["هذا غالي", "بكم هذا؟", "عندك أرخص؟"]], ["What does this mean?", "وين الحمام؟", "Where is the bathroom?", ["Where is the market?", "What time is it?", "Who is that?"]], ["What does this mean?", "على اليمين", "On the right", ["On the left", "Straight ahead", "Near"]], ["What does this mean?", "على اليسار", "On the left", ["On the right", "Far", "Straight ahead"]], ["What does this mean?", "قريب", "Near", ["Far", "Right", "Left"]], ["What does this mean?", "بعيد", "Far", ["Near", "Tomorrow", "Yesterday"]], ["What does this mean?", "أبوي", "My father", ["My mother", "My brother", "My sister"]], ["How do you say “This is my mother”?", "", "هذي أمي", ["هذا أبوي", "عندي أخ", "هذا صديقي"]], ["What does this mean?", "عندي أخ وأخت", "I have a brother and a sister", ["I have a mother and a father", "I am 20 years old", "I want a brother"]], ["What does this mean?", "كم الساعة؟", "What time is it?", ["What day is it?", "How much is this?", "Where is it?"]], ["What does this mean?", "بكرة", "Tomorrow", ["Today", "Yesterday", "Now"]], ["What does this mean?", "اليوم", "Today", ["Tomorrow", "Yesterday", "Friday"]], ["Which day is this?", "الجمعة", "Friday", ["Sunday", "Thursday", "Saturday"]], ["Which day is this?", "الخميس", "Thursday", ["Tuesday", "Friday", "Monday"]], ["What does this mean?", "جوعان", "Hungry", ["Thirsty", "Full", "Delicious"]], ["What does this mean?", "لذيذ", "Delicious", ["Expensive", "Hungry", "Far"]], ["How do you say “Thank God, I am full”?", "", "الحمد لله، شبعت", ["أبغى ماي", "عطشان", "لذيذ"]], ["What does this mean?", "تبغى شاي؟", "Do you want tea?", ["Do you have tea?", "I want tea", "Where is the tea?"]], ["What does this mean?", "أبغى أروح البلاد", "I want to go to my country", ["I want a job", "I want to eat", "I want a vacation"]], ["What does this mean?", "خلاص", "Done! Enough!", ["Not yet", "Maybe", "Welcome"]], ["What does this mean?", "لسا", "Not yet", ["Done", "Maybe", "Tomorrow"]], ["What does this mean?", "سيارتي غالية وايد", "My car is very expensive", ["My car is old", "My car is cheap", "My car is near"]], ["What does this mean?", "لحظة", "One moment", ["Hurry up", "Let’s go", "Sorry"]], ["What does this mean?", "لا تقلق", "Don’t worry", ["Don’t go", "Don’t come", "Don’t talk"]], ["Which color is this?", "أحمر", "Red", ["Blue", "Green", "Yellow"]], ["Which color is this?", "أبيض", "White", ["Black", "Brown", "Gray"]], ["What does this mean?", "أسبوع", "A week", ["A day", "A month", "A year"]]],
"b1":[["What does this mean?", "وش تسوي بكرة؟", "What are you doing tomorrow?", ["Where are you going?", "What is your name?", "How much is it?"]], ["What does this mean?", "تبغى تروح معي؟", "Do you want to come with me?", ["Do you want some tea?", "When are you free?", "Where is the market?"]], ["What does this mean?", "أنا فاضي", "I am free", ["I am tired", "I am happy", "I am late"]], ["What does this mean?", "ما أقدر", "I can’t", ["I agree", "I am free", "God willing"]], ["What does this mean?", "نتقابل الساعة خمسة", "Let’s meet at five", ["I am five years old", "It is five riyals", "I saw five friends"]], ["You answer the phone. What does your friend ask?", "مين معي؟", "Who is this?", ["Where are you?", "What time is it?", "Who is your friend?"]], ["What does this mean?", "أبغى أحجز موعد", "I want to book an appointment", ["I want to cancel", "I want to pay", "I want to go home"]], ["What does this mean?", "متى يناسبك؟", "When suits you?", ["Where do you live?", "What is your name?", "How are you?"]], ["What does this mean?", "ممكن تعيد؟", "Can you repeat?", ["Can you help?", "Can you come?", "Can you pay?"]], ["What does this mean?", "بكلمك بعدين", "I will call you later", ["I called you yesterday", "Who is calling?", "I can’t hear you"]], ["What does this mean?", "الخط ضعيف", "The line is bad", ["The line is long", "The phone is new", "Call me later"]], ["What does this mean?", "أمس رحت السوق", "Yesterday I went to the market", ["Tomorrow I will go to the market", "I want to go to the market", "The market is near"]], ["Which word means “yesterday”?", "", "أمس", ["بكرة", "اليوم", "بعدين"]], ["What does this mean?", "شفت صديقي", "I saw my friend", ["I called my friend", "I want my friend", "I am with my friend"]], ["What does this mean?", "تأخرت شوي", "I was a little late", ["I was very happy", "I didn’t understand", "I ate a little"]], ["What does this mean?", "أتفق معك", "I agree with you", ["I don’t agree", "I am tired", "I am sorry"]], ["What does this mean?", "مب مشكلة", "No problem", ["It is a big problem", "I am sorry", "It is expensive"]], ["What does this mean?", "عجبني", "I liked it", ["I was late", "I am tired", "I can’t"]], ["What does this mean?", "عشان", "Because, so that", ["But", "Sure", "I think"]], ["How do you say “I am tired”?", "", "أنا تعبان", ["أنا مبسوط", "أنا فاضي", "مب مشكلة"]], ["What does this mean?", "طرشت لك رسالة", "I sent you a message", ["You sent me a message", "I read your message", "I called you"]], ["What does this mean?", "ما حصلت تأشيرة عائلة", "I didn’t get a family visa", ["I got a family visa", "I have no family", "I want a visa"]], ["What does this mean?", "عطني خبز", "Give me bread", ["I want bread", "Bread is cheap", "I ate bread"]], ["What does this mean?", "عطه رقمك", "Give him your number", ["Give her your number", "I gave him my number", "What is your number?"]], ["What does this mean?", "جيب واحد شاي", "Bring me one tea", ["I want coffee", "One tea is enough", "The tea is hot"]], ["What does this mean?", "عطاني", "He gave me", ["I gave him", "He gave her", "He took it"]], ["What does this mean?", "كتابي", "My book", ["Your book", "His book", "Our book"]], ["What does this mean?", "كتابها", "Her book", ["His book", "Their book", "My book"]], ["What does this mean?", "كتابنا", "Our book", ["Their book", "Your book", "My book"]], ["What does this mean?", "أحمد ما عطاني فلوس", "Ahmad didn’t give me money", ["Ahmad gave me money", "Ahmad has no money", "I didn’t give Ahmad money"]]],
"b2":[["What does this mean?", "أشتغل في شركة", "I work in a company", ["I study at university", "I have a meeting", "I want a day off"]], ["What does this mean?", "أدرس في الجامعة", "I study at university", ["I work in a company", "I have an exam", "I finished work"]], ["What does this mean?", "عندي اجتماع", "I have a meeting", ["I have an exam", "I have a friend", "I have a day off"]], ["What does this mean?", "الدوام يبدأ الساعة ثمانية", "Work starts at eight", ["Work ends at eight", "I woke up at eight", "The meeting is at eight"]], ["What does this mean?", "خلصت الشغل", "I finished the work", ["I started the work", "I want to work", "I don’t like work"]], ["What does this mean?", "أبغى إجازة", "I want a day off", ["I want a job", "I want coffee", "I have a meeting"]], ["What does this mean?", "عندي امتحان", "I have an exam", ["I have a meeting", "I have a question", "I have a friend"]], ["What does this mean?", "لا تشيل هم", "Don’t worry", ["Don’t be late", "Don’t go", "Don’t be upset"]], ["What does this mean?", "لو كنت مكانك ...", "If I were you ...", ["If you come ...", "If I am free ...", "Because of you ..."]], ["What does this mean?", "جرب هذا", "Try this", ["Buy this", "Look at this", "Leave this"]], ["What does this mean?", "فكر فيها", "Think about it", ["Forget it", "Do it now", "Ask him"]], ["What does this mean?", "علومك؟", "What’s up?", ["What is your name?", "Where are you?", "What time is it?"]], ["What does this mean?", "وش الأخبار؟", "What’s the news?", ["What is that?", "Where is it?", "What time is it?"]], ["What does this mean?", "تمام", "Great, fine", ["Sorry", "Never mind", "Really?"]], ["What does this mean?", "صدق؟", "Really?", ["Of course", "On the contrary", "Don’t worry"]], ["What does this mean?", "بالعكس", "On the contrary", ["Of course", "Really?", "Maybe"]], ["What does this mean?", "ما شاء الله", "Wow, well done (praise)", ["Sorry", "I am joking", "Don’t be upset"]], ["What does this mean?", "الله يعطيك العافية", "Thank you for your effort", ["Welcome", "Goodbye", "Sorry"]], ["What does this mean?", "أمزح معك", "I am joking", ["I am sorry", "I am angry", "I agree"]], ["Which way to ask “How are you?” is more Hijazi?", "", "كيفك؟", ["شلونك؟", "وش اسمك؟", "تفضل"]], ["What does this mean?", "بعطيك", "I will give you", ["I gave you", "He gives you", "Give me"]], ["What does this mean?", "بعطيك بعدين", "I will give you later", ["I gave you yesterday", "Give me now", "I want it later"]], ["What does this mean?", "هو يعطي", "He gives", ["He will give", "He gave", "Give!"]], ["What does this mean?", "فندق", "Hotel", ["Airport", "Market", "Mosque"]], ["What does this mean?", "أحتاج غرفة بسريرين", "I need a room with two beds", ["I need two rooms", "I want a bed", "The room is big"]], ["What does this mean?", "كم إيجار الغرفة لليوم؟", "How much is the room for one day?", ["How big is the room?", "Where is the room?", "Is the room free?"]], ["What does this mean?", "كم المسافة من هنا للحرم؟", "How far is the Haram from here?", ["How much is the ticket?", "Where is the hotel?", "Can we go on foot?"]], ["What does this mean?", "عيد مبارك", "Blessed Eid", ["Happy birthday", "Good night", "Welcome"]], ["What does this mean?", "رمضان كريم", "A greeting in Ramadan", ["Thank you", "Goodbye", "I am hungry"]], ["What does this mean?", "تقبل الله منا ومنكم", "May God accept it from us and from you", ["Congratulations on your job", "Thank you very much", "Please come in"]]],
"c1":[["What does this mean?", "على راسي", "With pleasure", ["I don’t know", "Maybe", "Goodbye"]], ["What does this mean?", "أبشر بسعدك", "Consider it done", ["Let me think", "I don’t agree", "I am busy"]], ["What does this mean?", "حياك الله", "Welcome", ["Goodbye", "Sorry", "I am full"]], ["What does this mean?", "طال عمرك", "A respectful phrase (May you live long)", ["A joke between friends", "A way to say goodbye", "A word for “maybe”"]], ["What does this mean?", "تسلم", "Thanks (stay safe)", ["Sorry", "Welcome", "Maybe"]], ["What does this mean?", "والله ودي، بس ما أقدر", "I would love to, but I can’t", ["I don’t want to", "I am free", "I agree"]], ["What does this mean?", "مشكور، بس شبعان", "Thanks, but I am full", ["Thanks, I am hungry", "Sorry, I am late", "No thanks, it is expensive"]], ["What does this mean?", "ما أبغى أثقل عليك", "I don’t want to bother you", ["I don’t want to eat", "I don’t want to go", "I don’t understand"]], ["What does this mean?", "ما يخالف", "It is okay, no problem", ["It is wrong", "I disagree", "I can’t"]], ["Someone says “إن شاء الله” when you invite them. What can it mean?", "", "Yes, maybe or a soft no", ["Always yes", "Always no", "I am sorry"]], ["What does this mean?", "بشوف", "I will see (often maybe)", ["I saw it", "Look!", "I don’t see"]], ["What does this mean?", "لا بأس", "That is fine", ["That is bad", "I am sorry", "Be careful"]], ["What does this mean?", "يمكن", "Maybe", ["Sure", "Never", "Always"]], ["What does this mean?", "شفيك؟", "What’s wrong with you?", ["What do you want?", "Where are you?", "Who are you?"]], ["What does this mean?", "وين رايح؟", "Where are you going?", ["Where are you from?", "Where is it?", "What are you doing?"]], ["What does this mean?", "أبغاك في شي", "I need you for something", ["I don’t want anything", "I want to go", "I am looking for a shop"]], ["What does this mean?", "يالله", "Come on, let’s go", ["Be careful", "I am sorry", "Wait"]], ["What does this mean?", "الله يحييك", "God keep you well (a warm thanks)", ["Sorry", "Goodbye", "I am joking"]], ["What does this mean?", "كثر الله خيرك", "A strong thank you", ["I am sorry", "Welcome", "No problem"]], ["What does this mean?", "إذا تأمر", "As you wish", ["I disagree", "I am busy", "I will see"]]],
"c2":[["What does this mean?", "اللي ما يعرف الصقر يشويه", "People who don’t know a thing’s value waste it", ["Be patient", "Friends matter", "Work hard"]], ["What does this mean?", "القرد في عين أمه غزال", "A mother sees her child as the most beautiful", ["Animals are kind", "Do not judge", "Be careful with money"]], ["What does this mean?", "الصاحب ساحب", "Your friends shape you", ["Money buys friends", "Be patient", "Work hard"]], ["What does this mean?", "الجار قبل الدار", "Choose your neighbour before the house", ["Buy a house first", "Neighbours are loud", "Visit every day"]], ["What does this mean?", "العجلة من الشيطان", "Haste is bad, be patient", ["Run fast", "Work hard", "Friends matter"]], ["What does this mean?", "من جد وجد", "Whoever works hard, succeeds", ["Whoever is late, loses", "Whoever sleeps, dreams", "Whoever asks, learns"]], ["Which welcome is more formal?", "", "أهلاً وسهلاً", ["هلا", "يالله", "طفشت"]], ["How is “كيف حالك؟” different from “شلونك؟”", "", "It is more formal", ["It is more rude", "It is more casual", "It is a goodbye"]], ["What does this mean?", "بإذن الله", "God willing (formal)", ["Excuse me", "Thank you", "Goodbye"]], ["What does this mean?", "نشكر لكم حسن الضيافة", "We thank you for your kind hospitality", ["We want more food", "Please sit down", "See you soon"]], ["What does this mean?", "يا رجال!", "Come on, man!", ["Good morning", "Thank you", "Sorry"]], ["What does this mean?", "خلها على الله", "Leave it to God (let it go)", ["Be quick", "Call me", "Don’t go"]], ["What does this mean?", "أنت تمزح؟", "Are you joking?", ["Are you angry?", "Are you hungry?", "Are you coming?"]], ["What does this mean?", "طفشت", "I am bored, fed up", ["I am hungry", "I am late", "I am happy"]], ["What does this mean?", "ما صدقت", "I couldn’t believe it", ["I didn’t see it", "I didn’t come", "I don’t know"]], ["What does this mean?", "من وجهة نظري ...", "From my point of view ...", ["In my house ...", "After you ...", "Every day ..."]], ["What does this mean?", "أختلف معك في هذه النقطة", "I disagree with you on this point", ["I agree with you on this point", "I forgot this point", "I can’t hear you"]], ["What does this mean?", "خلنا واقعيين", "Let’s be realistic", ["Let’s go home", "Let’s eat", "Let’s wait"]], ["What does this mean?", "الشعر النبطي", "Nabati poetry", ["A Saudi food", "A kind of coffee", "A football team"]], ["What does this mean?", "قصيدة", "A poem", ["A poet", "A line of poetry", "A song"]]]
};

/* ---- A1 lesson words (the other levels are written in their HTML) ---- */
var D={
greet:[
["السلام عليكم","as-sa-LAA-mu a-LAY-kum","Hello (peace be with you)"],
["وعليكم السلام","wa a-LAY-kum as-sa-LAAM","Hello (the reply)"],
["هلا والله","HA-la wal-LAH","Welcome, hello"],
["صباح الخير","sa-BAAH il-KHAIR","Good morning"],
["صباح النور","sa-BAAH in-NOOR","Good morning (the reply)"],
["مساء الخير","ma-SAA il-KHAIR","Good evening"],
["شلونك؟ / شلونج؟","shlo-NAK / shlo-NICH","How are you? (to a man / a woman)"],
["الحمد لله، طيب","al-HAM-du lil-LAH, TAY-yib","Fine, thank God"],
["مع السلامة","ma-as-sa-LAA-ma","Goodbye"]],
me:[
["اسمي ...","IS-mi ...","My name is ..."],
["وش اسمك؟","wesh IS-mak","What is your name?"],
["أنا من ...","a-NA min ...","I am from ..."],
["تشرفنا","ta-shar-RAF-na","Nice to meet you"],
["أتكلم عربي شوي","a-ta-KAL-lam A-ra-bi SHWAI","I speak a little Arabic"],
["ما فهمت","ma fa-HIMT","I didn’t understand"],
["عيد لو سمحت","AY-yid law sa-MAHT","Please say it again"]],
polite:[
["لو سمحت","law sa-MAHT","Please, excuse me"],
["شكراً","SHUK-ran","Thank you"],
["عفواً","AF-wan","You’re welcome"],
["تفضل","tfad-DAL","Please, here you are"],
["أبشر","ab-SHIR","With pleasure, will do"],
["إن شاء الله","in sha-LLAH","God willing"],
["آسف","AA-sif","Sorry"],
["يلا","YAL-la","Let’s go"]]};
var N=[["١","واحد","WAA-hid"],["٢","اثنين","ith-NEEN"],["٣","ثلاثة","tha-LAA-tha"],["٤","أربعة","AR-ba-a"],["٥","خمسة","KHAM-sa"],["٦","ستة","SIT-ta"],["٧","سبعة","SAB-a"],["٨","ثمانية","tha-MAA-ni-ya"],["٩","تسعة","TIS-a"],["١٠","عشرة","ASH-ra"]];

/* ---- Sound: tap a phrase to hear it ---- */
function pick(){var vs=speechSynthesis.getVoices();V=vs.find(function(v){return /^ar[-_]SA/i.test(v.lang)})||vs.find(function(v){return /^ar/i.test(v.lang)})||null}
if(S){pick();speechSynthesis.onvoiceschanged=pick}
var vm=document.getElementById('vmsg');
function note(s){if(vm)vm.textContent=s}
function say(t){
  if(!S){note('Your browser cannot play sound.');return}
  t=t.replace(/الحمد\s?لله/g,'\u0627\u0644\u0652\u062D\u064E\u0645\u0652\u062F\u064F \u0644\u0650\u0644\u0651\u064E\u0647').replace(/[\u0660-\u0669]/g,'').replace(/\.\.\./g,'').replace(/\s*\/\s*/g,'. ').trim();
  if(!t)return;
  speechSynthesis.cancel();
  var u=new SpeechSynthesisUtterance(t);u.lang=V?V.lang:'ar-SA';if(V)u.voice=V;u.rate=.8;
  speechSynthesis.speak(u);
  note(!V&&speechSynthesis.getVoices().length?'No Arabic voice found. Add one in your device\u2019s text-to-speech settings.':'');
}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}

/* ---- Home page: show or hide English in the sample chat ---- */
var chat=document.getElementById('chat'),tog=document.getElementById('tog');
if(chat&&tog){
  tog.addEventListener('click',function(){
    var on=chat.classList.toggle('show');
    tog.setAttribute('aria-pressed',on);
    tog.textContent=on?'Hide English':'Show English';
  });
}

if(page==='index')return;

/* ---- Level pages: build A1 lists and numbers ---- */
if(typeof D!=='undefined'){
  document.querySelectorAll('.list[data-set]').forEach(function(el){
    el.innerHTML=D[el.dataset.set].map(function(r){
      return '<div class="row" tabindex="0" role="button"><span class="ar" lang="ar">'+esc(r[0])+'</span><span><span class="tr">'+esc(r[1])+'</span><span class="en">'+esc(r[2])+'</span></span></div>';
    }).join('');
  });
  var ng=document.getElementById('numgrid');
  if(ng)ng.innerHTML=N.map(function(n,i){
    return '<div class="num" tabindex="0" role="button"><span class="d">'+(i+1)+'</span><span class="ar" lang="ar">'+n[0]+' '+n[1]+'</span><span class="tr">'+n[2]+'</span></div>';
  }).join('');
}
document.querySelectorAll('.msg').forEach(function(m){m.tabIndex=0;m.setAttribute('role','button')});

/* ---- Tap a row, number or chat line: play sound (rows also show the answer) ---- */
function flip(e){
  var t=e.target.closest('.row,.num,.msg');if(!t)return;
  var a=t.querySelector('.ar');if(a)say(a.textContent);
  if(t.classList.contains('row'))t.classList.toggle('open');
}
document.addEventListener('click',flip);
document.addEventListener('keydown',function(e){
  if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.row,.num,.msg')){e.preventDefault();flip(e)}
});

/* ---- Practice mode ---- */
var pb=document.getElementById('prac');
if(pb)pb.addEventListener('click',function(){
  var on=document.body.classList.toggle('practice');
  document.querySelectorAll('.row.open').forEach(function(r){r.classList.remove('open')});
  pb.setAttribute('aria-pressed',on);
  pb.textContent=on?'Stop practice mode':'Start practice mode';
});

/* ---- Quiz ---- */
var Q=QUIZ[page],qb=document.getElementById('qbox');
if(qb&&Q){
  var qi=0,sc=0,ans=false;
  var shuf=function(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a};
  var rq=function(){
    if(qi>=Q.length){
      var m=sc>=Q.length*.9?'Excellent! You are ready for the next level.':sc>=Q.length*.7?'Good work. Review the phrases you missed, then try again.':'Keep practising. Go through the lessons again, then try the quiz.';
      qb.innerHTML='<div class="qend"><b>'+sc+' / '+Q.length+'</b><p>'+m+'</p><button type="button" class="qgo" id="qrestart">Try again</button></div>';return;
    }
    var q=Q[qi],o=shuf([q[2]].concat(q[3]));ans=false;
    qb.innerHTML='<div class="qprog">Question '+(qi+1)+' of '+Q.length+'</div><div class="qbar"><i style="width:'+(qi/Q.length*100)+'%"></i></div><p class="qq">'+q[0]+'</p>'+(q[1]?'<div class="qar"><span class="ar" lang="ar">'+q[1]+'</span><button type="button" class="qhear" id="qhear">\uD83D\uDD0A Hear it</button></div>':'')+'<div class="opts">'+o.map(function(x){var a=AR.test(x);return '<button type="button" class="opt'+(a?' ar':'')+'"'+(a?' lang="ar"':'')+'>'+x+'</button>'}).join('')+'</div><div class="qfb" role="status"></div><button type="button" class="qgo" id="qnext" hidden>'+(qi===Q.length-1?'See my score':'Next question')+'</button>';
  };
  qb.addEventListener('click',function(e){
    var t=e.target;
    if(t.id==='qhear'){say(Q[qi][1]);return}
    if(t.id==='qnext'){qi++;rq();return}
    if(t.id==='qrestart'){qi=0;sc=0;rq();return}
    if(t.classList.contains('opt')&&!ans){
      ans=true;var q=Q[qi],ok=t.textContent===q[2];if(ok)sc++;
      qb.querySelectorAll('.opt').forEach(function(x){x.disabled=true;if(x.textContent===q[2])x.classList.add('good')});
      if(!ok)t.classList.add('bad');
      qb.querySelector('.qfb').textContent=ok?'Correct!':'Not quite. The answer is: '+q[2];
      var n=document.getElementById('qnext');n.hidden=false;n.focus();
      say(AR.test(q[2])?q[2]:q[1]);
    }
  });
  rq();
}
})();
