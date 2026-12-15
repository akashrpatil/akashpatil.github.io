/* akashpatil.me · shared script for the inner pages (about, trophy wall, intel + posts) */
(function(){
'use strict';
const H=document.documentElement;
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>Array.from(c.querySelectorAll(s));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const IO='IntersectionObserver' in window;
const safe=fn=>{try{fn();}catch(e){if(window.console)console.warn('[akashpatil.me]',e);}};
const store=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
const read=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};

/* ---------- accent colour + light/dark mode (same storage keys as the homepage) ---------- */
const THEMES={green:['#00ff9c','#007a50'],cyan:['#00e5ff','#00708a'],magenta:['#ff2bd6','#b0128f'],amber:['#ffb000','#9a5b00'],red:['#ff3b3b','#c01f1f'],white:['#eaeaea','#1a1f1c']};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
let THEME='green',ACC='#00ff9c',HEAD='#ffffff',FADE='rgba(3,5,4,.14)';
const isLight=()=>H.classList.contains('light');
function refresh(){const L=isLight();ACC=THEMES[THEME][L?1:0];HEAD=L?'#0b1610':'#ffffff';FADE=L?'rgba(238,243,239,.14)':'rgba(3,5,4,.14)';}
function setTheme(n){const t=THEMES[n];if(!t)return;THEME=n;const s=H.style;s.setProperty('--acc-d',t[0]);s.setProperty('--acc-d-rgb',rgb(t[0]).join(','));s.setProperty('--acc-l',t[1]);s.setProperty('--acc-l-rgb',rgb(t[1]).join(','));refresh();}
function applyMode(L){H.classList.toggle('light',L);const tc=$('meta[name="theme-color"]');if(tc)tc.setAttribute('content',L?'#eef3ef':'#030504');$$('.mode').forEach(b=>{b.setAttribute('aria-label',L?'Switch to dark mode':'Switch to light mode');b.title=L?'Dark mode':'Light mode';});refresh();}
function setMode(m){const L=m==='light';applyMode(L);store('ap-mode',L?'light':'dark');}
function glitch(){const m=$('main');if(!m||RM)return;m.classList.remove('gl');void m.offsetWidth;m.classList.add('gl');setTimeout(()=>m.classList.remove('gl'),230);}
function toggleMode(e){
  const next=isLight()?'dark':'light';
  if(RM||typeof document.startViewTransition!=='function'){setMode(next);glitch();return;}
  const r=e&&e.currentTarget&&e.currentTarget.getBoundingClientRect?e.currentTarget.getBoundingClientRect():null;
  const x=r?r.left+r.width/2:innerWidth-40,y=r?r.top+r.height/2:28,rad=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  try{const vt=document.startViewTransition(()=>setMode(next));vt.ready.then(()=>{H.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+rad+'px at '+x+'px '+y+'px)']},{duration:650,easing:'cubic-bezier(.2,.7,.2,1)',pseudoElement:'::view-transition-new(root)'});}).catch(()=>{});}catch(err){setMode(next);}
}
safe(()=>{const t=read('ap-theme');if(t&&THEMES[t])setTheme(t);applyMode(isLight());$$('.mode').forEach(b=>b.addEventListener('click',toggleMode));});

/* ---------- matrix rain (quieter than the homepage) ---------- */
safe(()=>{
  const cv=$('#matrix'),ctx=cv&&cv.getContext&&cv.getContext('2d');if(!ctx||RM)return;
  const FS=15,CH='アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789ABCDEF<>/\\{}[]#$%&*=+-';
  let cols=0,drops=[],last=0,lw=0,lh=0;
  function size(){if(innerWidth===lw&&Math.abs(innerHeight-lh)<120)return;lw=innerWidth;lh=innerHeight;cv.width=lw;cv.height=lh;cols=Math.ceil(lw/FS);drops=Array.from({length:cols},()=>(Math.random()*-60)|0);}
  size();addEventListener('resize',size);
  (function frame(t){requestAnimationFrame(frame);if(document.hidden||t-last<55)return;last=t;ctx.fillStyle=FADE;ctx.fillRect(0,0,cv.width,cv.height);ctx.font=FS+'px "Share Tech Mono",monospace';for(let i=0;i<cols;i++){const y=drops[i]*FS;if(y>0){ctx.fillStyle=Math.random()<.06?HEAD:ACC;ctx.fillText(CH[(Math.random()*CH.length)|0],i*FS,y);}if(y>cv.height&&Math.random()>.972)drops[i]=0;else drops[i]++;}})(0);
});

/* ---------- reading progress + mobile menu + external links ---------- */
safe(()=>{
  const prog=$('#progress');
  const upd=()=>{const max=(H.scrollHeight-H.clientHeight)||1;if(prog)prog.style.width=Math.min(100,(window.scrollY/max)*100).toFixed(2)+'%';};
  addEventListener('scroll',upd,{passive:true});upd();
  const nav=$('#nav'),burger=$('.burger');
  if(nav&&burger){burger.addEventListener('click',()=>{const o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o?'true':'false');});$$('#nav ul a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');burger.setAttribute('aria-expanded','false');}));}
  $$('a[href^="http"]').forEach(a=>{if(a.hostname&&a.hostname!==location.hostname){a.target='_blank';a.rel='noopener';}});
});

/* ---------- tilt cards + text scramble ---------- */
safe(()=>{
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  $$('.tilt').forEach(el=>{
    el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform='perspective(900px) rotateX('+(-y*8).toFixed(2)+'deg) rotateY('+(x*10).toFixed(2)+'deg)';el.style.setProperty('--gx',((x+.5)*100).toFixed(1)+'%');el.style.setProperty('--gy',((y+.5)*100).toFixed(1)+'%');});
    el.addEventListener('mouseleave',()=>{el.style.transform='';});
  });
});
function scramble(el,final,dur){const CH='!<>-_\\/[]{}=+*^?#%&01',t0=performance.now(),n=final.length;(function f(now){const p=Math.min(1,(now-t0)/dur);let s='';for(let i=0;i<n;i++){const ch=final[i];s+=(ch===' '||i/n<p)?ch:CH[(Math.random()*CH.length)|0];}el.textContent=s;if(p<1)requestAnimationFrame(f);})(t0);}
safe(()=>{$$('.scr').forEach(el=>{const t=el.textContent;el.addEventListener('mouseenter',()=>scramble(el,t,600));});});

/* ---------- posts: read time, table of contents, copy buttons ---------- */
safe(()=>{const el=$('[data-readtime]'),art=$('.prose');if(!el||!art)return;const w=(art.textContent||'').trim().split(/\s+/).length;el.textContent=Math.max(1,Math.round(w/220))+' min read';});
safe(()=>{
  const art=$('.prose[data-toc]'),box=$('#toc');if(!art||!box)return;
  const aside=box.closest('.toc'),hs=$$('h2,h3',art);
  if(hs.length<3){if(aside)aside.classList.add('none');return;}
  const seen={};
  hs.forEach(h=>{
    const base=h.id||(h.textContent||'').trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60)||'section';
    let id=base,n=2;while(seen[id]||(document.getElementById(id)&&document.getElementById(id)!==h))id=base+'-'+(n++);
    seen[id]=1;h.id=id;
    const li=document.createElement('li'),a=document.createElement('a');li.className=h.tagName==='H3'?'l3':'l2';a.href='#'+id;a.textContent=(h.textContent||'').trim();li.appendChild(a);box.appendChild(li);
  });
  if(!IO)return;
  const links=$$('a',box);
  const so=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id));});},{rootMargin:'-15% 0px -75% 0px'});
  hs.forEach(h=>so.observe(h));
});
safe(()=>{
  $$('.prose pre').forEach(pre=>{
    const b=document.createElement('button');b.type='button';b.className='copy';b.textContent='COPY';
    b.addEventListener('click',()=>{
      const c=pre.cloneNode(true);c.querySelectorAll('.copy').forEach(x=>x.remove());
      const txt=(c.textContent||'').replace(/^\n+/,'').replace(/\s+$/,'');
      const ok=()=>{b.textContent='COPIED';setTimeout(()=>{b.textContent='COPY';},1500);};
      const sel=()=>{const r=document.createRange();r.selectNodeContents(pre);const s=getSelection();s.removeAllRanges();s.addRange(r);};
      if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(txt).then(ok,sel);else sel();
    });
    pre.appendChild(b);
  });
});

/* ---------- image viewer (post images + trophy proofs) ---------- */
safe(()=>{
  let lb=null;
  const hide=()=>{if(lb)lb.classList.remove('on');};
  function show(src,cap){
    if(!lb){lb=document.createElement('div');lb.id='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-label','Image viewer');lb.innerHTML='<span class="x">ESC / CLICK TO CLOSE</span><img alt=""><div class="cap"></div>';lb.addEventListener('click',hide);document.body.appendChild(lb);}
    const im=lb.querySelector('img');im.src=src;im.alt=cap||'';lb.querySelector('.cap').textContent=cap||'';lb.classList.add('on');
  }
  addEventListener('keydown',e=>{if(e.key==='Escape')hide();});
  document.addEventListener('click',e=>{
    const t=e.target;if(!t||!t.closest)return;
    const a=t.closest('a.zoom');
    if(a){e.preventDefault();const card=a.closest('.tr'),h=card&&card.querySelector('h3'),ty=card&&card.querySelector('.tr-type');show(a.getAttribute('href'),h?h.textContent+(ty?' — '+ty.textContent:''):'');return;}
    const im=t.closest('.prose img');
    if(im&&!im.closest('a'))show(im.currentSrc||im.src,im.alt||'');
  });
});
safe(()=>{
  const mark=img=>{const w=img.closest&&img.closest('.tr-img,.pc-img');if(w)w.classList.add('noimg');};
  document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG')mark(t);},true);
  $$('.tr-img img,.pc-img img').forEach(img=>{if(img.complete&&img.naturalWidth===0)mark(img);});
});

/* ---------- trophy wall: counts, filter chips, grep search ---------- */
safe(()=>{
  const grid=$('#trophies');if(!grid)return;
  const cards=$$('.tr',grid),q=$('#q'),chips=$$('.chip[data-f]'),cnt=$('#trc'),empty=$('#tr-empty');
  const counts={all:cards.length};
  cards.forEach(c=>(c.dataset.t||'').split(/\s+/).forEach(k=>{if(k)counts[k]=(counts[k]||0)+1;}));
  chips.forEach(ch=>{const b=ch.querySelector('b');if(b)b.textContent=counts[ch.dataset.f]||0;});
  $$('[data-stat]').forEach(el=>{const n=counts[el.dataset.stat]||0;el.dataset.count=n;el.textContent=String(n).padStart(2,'0');});
  let f='all';
  function apply(){
    const term=(q&&q.value||'').trim().toLowerCase();let n=0;
    cards.forEach(c=>{const okT=f==='all'||(' '+(c.dataset.t||'')+' ').indexOf(' '+f+' ')>-1,okQ=!term||(c.textContent||'').toLowerCase().indexOf(term)>-1,show=okT&&okQ;c.hidden=!show;if(show)n++;});
    if(cnt)cnt.textContent=n+(n===1?' result':' results');
    if(empty)empty.classList.toggle('on',n===0);
  }
  chips.forEach(ch=>ch.addEventListener('click',()=>{f=ch.dataset.f||'all';chips.forEach(x=>{const on=x===ch;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on?'true':'false');});apply();}));
  if(q)q.addEventListener('input',apply);
  apply();
});

/* ---------- counters, skill bars, scroll reveal ---------- */
function counters(){
  if(!IO||RM)return;
  const co=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting)return;co.unobserve(e.target);const el=e.target,end=+el.dataset.count||0,suf=el.dataset.suffix||'',t0=performance.now();(function tk(now){const p=Math.min(1,(now-t0)/1400),v=Math.round(end*(1-Math.pow(1-p,3)));el.innerHTML=String(v).padStart(2,'0')+(suf?'<i>'+suf+'</i>':'');if(p<1)requestAnimationFrame(tk);})(t0);});},{threshold:.5});
  $$('[data-count]').forEach(el=>co.observe(el));
}
function bars(){
  const bs=$$('.bar');bs.forEach(b=>{b.dataset.v=parseFloat(b.style.getPropertyValue('--v'))||0;});
  if(!IO||RM)return;
  bs.forEach(b=>b.style.setProperty('--p','0'));
  const bo=new IntersectionObserver(es=>{es.forEach(e=>{if(!e.isIntersecting)return;bo.unobserve(e.target);const b=e.target,v=+b.dataset.v||0,t0=performance.now(),dur=900+v*8;(function tk(now){const p=Math.min(1,(now-t0)/dur);b.style.setProperty('--p',(v*(1-Math.pow(1-p,3))).toFixed(2));if(p<1)requestAnimationFrame(tk);})(t0);});},{threshold:.4});
  bs.forEach(b=>bo.observe(b));
}
function init(){
  H.classList.add('ready');
  safe(()=>{
    if(!IO){$$('.reveal').forEach(el=>el.classList.add('in'));return;}
    const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.08});
    $$('.reveal').forEach(el=>{const p=el.parentElement;if(p&&p.classList.contains('stagger')){const i=Array.from(p.children).indexOf(el);el.style.setProperty('--d',((i%6)*.07)+'s');}io.observe(el);});
  });
  safe(counters);safe(bars);
}
try{init();}catch(e){H.classList.remove('js');H.classList.add('ready');}
})();
