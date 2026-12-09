/* Spoken Saudi Arabic: star reviews for the home page. Shared through Firebase Realtime Database. */
(function(){
var main=document.querySelector('body.pg-home main');if(!main)return;
var KEY='sa-reviews',rating=0;
var API='/api/reviews'; // served by your Cloudflare Worker (see worker.js)

var css=document.createElement('style');
css.textContent=
'#reviews .rv-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1.5rem;align-items:start}'+
'#reviews .rv-box{min-width:0;max-width:100%}'+
'#reviews .rv-box{background:var(--glass);-webkit-backdrop-filter:blur(16px) saturate(1.5);backdrop-filter:blur(16px) saturate(1.5);border:1px solid var(--glass-line);box-shadow:var(--glass-shadow);border-radius:1rem;padding:1.25rem 1.5rem}'+
'#reviews label{display:block;font-weight:700;margin:.9rem 0 0}'+
'#reviews input,#reviews textarea{display:block;width:100%;min-width:0;max-width:100%;margin-top:.3rem;font:inherit;font-weight:400;padding:.65rem .9rem;border:2px solid var(--line);border-radius:.6rem;background:var(--glass-strong);color:var(--ink)}'+
'#reviews textarea{min-height:7rem;resize:vertical}'+
'#reviews input:focus,#reviews textarea:focus{outline:3px solid var(--saffron);outline-offset:2px}'+
'#reviews .stars{display:flex;flex-wrap:wrap;gap:.15rem;margin:.4rem 0 0}'+
'#reviews .stars button{font-size:2.2rem;line-height:1;background:none;border:0;padding:.1rem;cursor:pointer;color:var(--line);transition:transform .15s,color .15s}'+
'#reviews .stars button.on{color:var(--saffron)}'+
'#reviews .stars button:hover{transform:scale(1.2)}'+
'#reviews .rv-hint{color:var(--muted);font-size:.92rem;min-height:1.4rem;margin:.2rem 0 0}'+
'#reviews .rv-err{color:#c0392b;font-weight:700;min-height:1.4rem;margin:.6rem 0 .2rem}'+
'#reviews .rv-send{font:inherit;font-weight:700;background:var(--green);color:var(--bg);border:0;border-radius:.6rem;padding:.75rem 1.4rem;cursor:pointer}'+
'#reviews .rv-send:hover{filter:brightness(1.1)}'+
'#reviews .rv-sum{display:flex;align-items:baseline;gap:.6rem;margin-bottom:.8rem}'+
'#reviews .rv-sum b{font-size:2.4rem;color:var(--green);line-height:1}'+
'#reviews .rv-sum .s{color:var(--saffron);font-size:1.2rem;letter-spacing:.1em}'+
'#reviews .rv-list{display:grid;gap:.7rem;max-height:30rem;overflow:auto}'+
'#reviews .rv-item{background:var(--glass-strong);border:1px solid var(--glass-line);border-radius:.8rem;padding:.8rem 1rem}'+
'#reviews .rv-item .s{color:var(--saffron);letter-spacing:.1em}'+
'#reviews .rv-item p{margin:.3rem 0;overflow-wrap:anywhere;white-space:pre-wrap}'+
'#reviews .rv-item small{color:var(--muted);overflow-wrap:anywhere}'+
'#reviews .rv-empty{color:var(--muted)}'+
'@media (max-width:820px){#reviews .rv-grid{grid-template-columns:minmax(0,1fr)}}';
document.head.appendChild(css);

var sec=document.createElement('section');sec.id='reviews';
sec.innerHTML=
'<h2>Rate this course</h2>'+
'<p class="sub">Tell us how it is going. Choose stars out of 5 and write a few words.</p>'+
'<div class="rv-grid">'+
 '<form class="rv-box" id="rvform" novalidate>'+
  '<div id="rvlab" style="font-weight:700">Your rating</div>'+
  '<div class="stars" id="rvstars" role="radiogroup" aria-labelledby="rvlab"></div>'+
  '<p class="rv-hint" id="rvhint">Tap a star</p>'+
  '<label>Email address<input id="rvmail" type="email" autocomplete="email" placeholder="you@example.com"></label>'+
  '<label>Your feedback<textarea id="rvtext" maxlength="500" placeholder="What did you like? What can we do better?"></textarea></label>'+
  '<p class="rv-err" id="rverr" role="alert"></p>'+
  '<button class="rv-send" type="submit">Send review</button>'+
 '</form>'+
 '<div class="rv-box"><div class="rv-sum" id="rvsum"></div><div class="rv-list" id="rvlist"></div></div>'+
'</div>';
main.appendChild(sec);

var HINT=['Tap a star','Poor','Fair','Good','Very good','Excellent'];
var starsEl=document.getElementById('rvstars'),hint=document.getElementById('rvhint'),err=document.getElementById('rverr');
function stars(n){return '★★★★★'.slice(0,n)+'☆☆☆☆☆'.slice(0,5-n)}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function mask(m){var p=m.split('@');return p[0].slice(0,2)+'***@'+p[1]}

function loadLocal(){try{var v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v:[]}catch(e){return []}}
function saveLocal(a){try{localStorage.setItem(KEY,JSON.stringify(a.slice(-100)));return true}catch(e){return false}}

function getAll(){
  return fetch(API,{cache:'no-store'})
    .then(function(r){if(!r.ok)throw new Error('load failed');return r.json()})
    .then(function(a){return Array.isArray(a)?a:[]})
    .catch(function(){return loadLocal()});
}
function postReview(rev){
  return fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(rev)})
    .then(function(r){if(!r.ok)throw new Error('save failed')});
}

for(var i=1;i<=5;i++){
  var b=document.createElement('button');b.type='button';b.dataset.v=i;b.textContent='★';
  b.setAttribute('role','radio');b.setAttribute('aria-checked','false');b.setAttribute('aria-label',i+' out of 5');
  starsEl.appendChild(b);
}
function paint(n){
  Array.prototype.forEach.call(starsEl.children,function(b){b.classList.toggle('on',+b.dataset.v<=n);b.setAttribute('aria-checked',+b.dataset.v===rating)});
  hint.textContent=n?n+' out of 5 · '+HINT[n]:HINT[0];
}
starsEl.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;rating=+b.dataset.v;paint(rating)});
starsEl.addEventListener('mouseover',function(e){var b=e.target.closest('button');if(b)paint(+b.dataset.v)});
starsEl.addEventListener('mouseleave',function(){paint(rating)});

function render(a){
  var sum=document.getElementById('rvsum'),list=document.getElementById('rvlist');
  if(!a.length){sum.innerHTML='<span class="rv-empty">No reviews yet. Be the first.</span>';list.innerHTML='';return}
  var avg=a.reduce(function(t,r){return t+r.r},0)/a.length;
  sum.innerHTML='<b>'+avg.toFixed(1)+'</b><span class="s" aria-hidden="true">'+stars(Math.round(avg))+'</span><span>'+a.length+' review'+(a.length>1?'s':'')+'</span>';
  list.innerHTML=a.slice().reverse().map(function(r){
    return '<div class="rv-item"><span class="s" aria-label="'+r.r+' out of 5">'+stars(r.r)+'</span><p>'+esc(r.t)+'</p><small>'+esc(r.e)+' · '+esc(r.d)+'</small></div>';
  }).join('');
}

/* Prefill the email when the learner is logged in */
try{var em=localStorage.getItem('sa-session');if(em)document.getElementById('rvmail').value=em}catch(e){}

document.getElementById('rvform').addEventListener('submit',function(e){
  e.preventDefault();err.textContent='';
  var mail=document.getElementById('rvmail').value.trim(),text=document.getElementById('rvtext').value.trim();
  if(!rating){err.textContent='Please choose a star rating.';return}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)){err.textContent='Please type a valid email address.';return}
  if(text.length<3){err.textContent='Please write a few words of feedback.';return}
  var rev={r:rating,e:mask(mail),t:text,d:new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})};
  postReview(rev).then(function(){
    rating=0;paint(0);document.getElementById('rvtext').value='';
    err.style.color='var(--green)';err.textContent='Thank you! Your review is added.';
    setTimeout(function(){err.textContent='';err.style.color=''},3500);
    getAll().then(render);
  }).catch(function(){err.textContent='Your review could not be saved. Try again.'});
});
paint(0);getAll().then(render);
})();