{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],R=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
const save=(k,v)=>{try{localStorage[k]=v}catch(e){}};
const two=(w,i)=>`<span class="ar">${w.ar[i]}</span><span class="en">${w.en[i]}</span>`;
/* designs added or removed from the admin panel live in #data in index.html; everything in it is escaped here */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),aid=s=>/^([\w-]{8,64}|up\/[\w-]+\.(webp|jpg))$/.test(s)?s:'';
const plain=h=>{const t=document.createElement('textarea');t.innerHTML=h;return t.value};
let D0={add:[],hide:[]};try{D0={...D0,...JSON.parse($('#data').textContent)}}catch(e){}
const norm=a=>({id:+a.id,kind:['yt','memo'].includes(a.kind)?a.kind:'post',ar:a.ar.map(esc),en:a.en.map(esc),r:+a.r||1,stage:!!a.stage,big:aid(a.big),sm:aid(a.sm),blur:/^data:image\/(webp|jpeg|png);base64,[\w+/=]+$/.test(a.blur)?a.blur:'',f:aid(a.f),b:aid(a.b)});
/* names edited from the panel */
const ED=D0.edit||{},renamed=w=>{const e=ED[w.id];return e?{...w,ren:1,ar:[0,1].map(i=>esc(e.ar?.[i])),en:[0,1].map(i=>esc(e.en?.[i]))}:w};
/* site texts, numbers and WhatsApp edited from the panel; the page's own text is the default */
const SITE=D0.site||{},TXT={};
$$('[data-t]').forEach(e=>{const k=e.dataset.t;TXT[k]={};for(const l of['ar','en']){const s=e.querySelector('.'+l);TXT[k][l]=s.textContent;if(SITE[k]?.[l])s.textContent=SITE[k][l]}});
$$('[data-s]').forEach(e=>{const v=parseInt(SITE[e.dataset.s]);if(v>0)e.textContent=e.dataset.n=v});
const WA=/^[\w.]{3,40}$/.test(SITE.wa||'')?SITE.wa:'darsh2000',waUrl=t=>{const q=[/^\d+$/.test(WA)?'':'s=t',t?'text='+encodeURIComponent(t):''].filter(Boolean).join('&');return`https://wa.me/${WA}${q&&'?'+q}`};
$('#wa2').href=waUrl();$('#wa2 bdi').textContent=WA;
const ALL=[...D0.add.map(norm).reverse(),...W].map(renamed),gone=new Set(D0.hide.map(Number));
W.splice(0,W.length,...ALL.filter(w=>!gone.has(w.id)));
const blob=i=>i.startsWith('up/')?'img/'+i:'/_blob/'+i,big=w=>w.big?blob(w.big):`img/w${w.id}.webp`,sm=w=>w.sm?blob(w.sm):`img/w${w.id}s.webp`,blur=w=>w.big?w.blur:`img/w${w.id}b.webp`;
const by=id=>W.find(w=>w.id==id);
R.classList.add('js');

/* logo inline so it follows the text colour */
fetch('img/logo.svg').then(r=>r.text()).then(t=>$$('.logo').forEach(l=>l.innerHTML=t)).catch(()=>$$('.logo').forEach(l=>l.textContent='Mr Kofory'));

/* language, theme, menu */
const setLang=()=>{$$('#f-type option').forEach(o=>o.textContent=o.dataset[R.lang]);link();splitQuote();measure()};
$('#lang').onclick=()=>{R.lang=R.lang=='ar'?'en':'ar';R.dir=R.lang=='ar'?'rtl':'ltr';save('kLang',R.lang);setLang()};
$('#theme').onclick=e=>{const go=()=>{R.dataset.theme=R.dataset.theme=='dark'?'light':'dark';save('kTheme',R.dataset.theme)};
  if(calm||!document.startViewTransition)return go();
  const b=e.currentTarget.getBoundingClientRect(),x=b.x+22,y=b.y+22;
  document.startViewTransition(go).ready.then(()=>R.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${Math.hypot(innerWidth,innerHeight)}px at ${x}px ${y}px)`]},{duration:800,easing:'cubic-bezier(.7,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{})};
const menu=o=>{$('#links').classList.toggle('on',o);$('#menu').setAttribute('aria-expanded',o)};
$('#menu').onclick=()=>menu(!$('#links').classList.contains('on'));
$('#links').onclick=()=>menu(false);

/* kashida: letters stretch the way they do in the posters */
const kio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;kio.unobserve(e.target);stretch(e.target)}),{threshold:.4});
function stretch(el){const max=+el.dataset.k||0,t0=performance.now()+(el.closest('h1')?1350:80);
  const f=n=>{const t=clamp((n-t0)/1300),q=t==1?1:1-2**(-9*t)*Math.cos(t*9);el.style.setProperty('--k',max*q);el.style.setProperty('--hl',clamp(q));if(t<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
$$('.k').forEach(k=>{if(calm)k.style.setProperty('--k',k.dataset.k);else{k.style.setProperty('--hl',0);kio.observe(k)}});

/* hero: posters orbiting the portrait */
const orb=$('#orbit'),me=$('.me'),lit=$('.lit'),hero=$('#hero');
const sqs=W.filter(w=>w.kind=='post'),O=[...new Set([...sqs.filter(w=>w.big).slice(0,3),...[16,22,12,30,24,20,28,8,14,26].map(by).filter(Boolean),...sqs])].slice(0,10).map((w,i,a)=>{const id=w.id;const b=document.createElement('button');b.dataset.open=id;b.setAttribute('aria-label',plain(w.ar[0]));b.innerHTML=`<img src="${sm(w)}" alt="" draggable="false">`;orb.append(b);return{b,a:i/a.length*Math.PI*2}});
let spin=0,vel=.0032,mx=0,my=0,sx=0,sy=0,touched=0,heroOn=true,sw=0,sh=0;
hero.addEventListener('pointermove',e=>{const r=me.getBoundingClientRect();touched=performance.now();mx=(e.clientX-r.x)/r.width;my=(e.clientY-r.y)/r.height});
function drawOrbit(n){
  const idle=n-touched>2500;const tx=idle?.5+.42*Math.cos(n/1500):mx,ty=idle?.3+.18*Math.sin(n/1100):my;
  sx+=(tx-sx)*.07;sy+=(ty-sy)*.07;
  lit.style.setProperty('--lx',sx*100+'%');lit.style.setProperty('--ly',sy*100+'%');
  me.style.setProperty('--px',(.5-sx)*14+'px');me.style.setProperty('--py',Math.max(0,(.5-sy)*8)+'px');
  spin+=vel;vel+=(.0032-vel)*.03;
  const m=innerWidth<=820,rx=sw*(m?.42:.4),ry=sh*(m?.24:.2),cy=sh*(m?.2:.12);
  for(const o of O){const a=o.a+spin,z=Math.sin(a),s=.62+.38*(z+1)/2;
    o.b.style.transform=`translate(${Math.cos(a)*rx}px,${cy+z*ry+Math.sin(n/900+o.a*3)*6}px) scale(${s}) rotate(${Math.cos(a)*8}deg)`;
    o.b.style.zIndex=z>0?60+Math.round(z*30):20+Math.round(z*10);o.b.style.filter=z>0?'':`brightness(${1+z*.45})`}
}
/* light dust */
const cv=$('#dust'),cx=cv.getContext('2d'),D=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),r:.6+Math.random()*2.4,v:.0003+Math.random()*.0009,p:Math.random()*6}));
function drawDust(n){cx.clearRect(0,0,cv.width,cv.height);cx.fillStyle='#cbe9fd';for(const d of D){d.y-=d.v;if(d.y<0){d.y=1;d.x=Math.random()}cx.globalAlpha=.25+.45*Math.abs(Math.sin(n/1400+d.p));cx.beginPath();cx.arc((d.x+Math.sin(n/3000+d.p)*.012)*cv.width,d.y*cv.height,d.r,0,7);cx.fill()}}

/* stage: each poster has its own entrance, taken from its own picture */
const FXN=['door','star','scroll','eye','burst','blinds','notes','snow'];W.filter(w=>w.stage&&!w.fx&&w.kind=='post').forEach((w,i)=>w.fx=FXN[i%8]);
const F=[...W.filter(w=>w.fx&&!w.big),...W.filter(w=>w.fx&&w.big)],stage=$('#stage'),N=F.length;stage.style.height=(N*95+60)+'svh';stage.hidden=!N;
$('#amb').innerHTML=F.map(w=>`<div style="background-image:url(${blur(w)})"></div>`).join('');
const extra=w=>w.fx=='burst'?'<u></u>':w.fx=='scroll'?'<u></u><u></u>':w.fx=='snow'?Array.from({length:26},(_,i)=>`<u style="left:${i*37%97}%;top:0;animation-delay:${-i*.41}s;animation-duration:${3+i%4}s"></u>`).join(''):w.fx=='notes'?Array.from({length:16},(_,i)=>`<u style="left:${i%4*25}%;top:${(i>>2)*25}%;background-image:url(${big(w)});background-position:${i%4*33.334}% ${(i>>2)*33.334}%"></u>`).join(''):'';
$('#frames').innerHTML=F.map((w,i)=>`<button class="fr ${w.fx}" data-open="${w.id}" style="z-index:${i}"><img src="${big(w)}" alt="${w.ar.join('، ')}" ${i?'loading="lazy"':''}>${extra(w)}</button>`).join('');
$('#caps').innerHTML=F.map(w=>`<div><h3>${two(w,0)}</h3><p>${two(w,1)}</p></div>`).join('');
$('#rail').innerHTML=F.map((w,i)=>`<button data-go="${i}" aria-label="${w.ar[0]}"><img src="${sm(w)}" alt="" loading="lazy"></button>`).join('');
const fr=$$('.fr'),amb=$$('#amb div'),caps=$$('#caps div'),rail=$$('#rail button');
const poly=(pts,s)=>`polygon(${pts.map(([x,y])=>`${50+x*s}% ${50+y*s}%`).join()})`;
const STAR=Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,r=i%2?.3:1;return[Math.sin(a)*r,-Math.cos(a)*r]});
const order=[5,2,8,15,0,11,6,13,3,9,12,1,14,7,4,10];
const FX={
 burst(e,im,p){im.style.clipPath=`circle(${p*110}% at 40% 64%)`;e.style.setProperty('--o',Math.sin(p*Math.PI))},
 blinds(e,im,p){im.style.setProperty('--p',p)},
 notes(e,im,p){e.querySelectorAll('u').forEach((u,i)=>{const t=clamp(p*2.200-order[i]/16*1.200);u.style.opacity=clamp(t*3);u.style.transform=`translateY(${(1-t)*-70}%) rotate(${(1-t)*(i%2?34:-28)}deg) scale(${1.600-.600*t})`})},
 door(e,im,p){e.style.transformOrigin='0 50%';e.style.transform=`rotateY(${(1-p)*96}deg)`;im.style.filter=`brightness(${.3+.7*p})`},
 scroll(e,im,p){const x=(1-p)*50;im.style.clipPath=`inset(0 ${x}%)`;const u=e.querySelectorAll('u');u[0].style.left=x+'%';u[1].style.left=100-x+'%';e.style.setProperty('--o',clamp(p*8)*clamp((1-p)*12))},
 eye(e,im,p){im.style.clipPath=`ellipse(${60+p*60}% ${p*80}% at 50% 50%)`},
 star(e,im,p){im.style.clipPath=poly(STAR,p*250);e.style.transform=`rotate(${(1-p)*-40}deg)`},
 snow(e,im,p){e.style.opacity=clamp(p*2);e.style.transform=`scale(${1.350-.350*p})`;e.style.setProperty('--o',.8)}
};
let last=-1;
function drawStage(){
  const r=stage.getBoundingClientRect(),h=innerHeight;if(!N||r.top>h||r.bottom<0)return;
  const g=clamp(-r.top/(r.height-h))*(N-.4);
  let cur=0;
  fr.forEach((e,i)=>{const raw=i?clamp((g-i+.45)/.75):1,p=calm?+(raw>.5):ease(raw),nx=i<N-1?clamp((g-i-.55)/.75):0;
    if(raw>.5)cur=i;
    e.style.visibility=p>0&&nx<1?'visible':'hidden';e.classList.toggle('p1',p==1);
    if(i)FX[F[i].fx](e,e.firstChild,p);
    if(p==1){e.style.transform=nx?`scale(${1-nx*.08})`:'';e.firstChild.style.filter=nx?`brightness(${1-nx*.6})`:''}
    e.style.pointerEvents=p==1&&nx<.5?'auto':'none';e.tabIndex=p==1&&nx<.5?0:-1;
    amb[i].style.opacity=p;
    const c=clamp(1.700-Math.abs(g-i-.12)*3.200);caps[i].style.opacity=i==N-1&&g>i?1:i==0&&g<=0?1:c;caps[i].style.transform=`translateY(calc(-50% + ${clamp(i-g,-1,1)*90}px))`;if(innerWidth<=820)caps[i].style.transform=`translateX(${clamp(i-g,i==N-1?0:-1,1)*(R.dir=='rtl'?-60:60)}px)`});
  if(cur!=last){rail.forEach((b,i)=>b.classList.toggle('cur',i==cur));last=cur}
}
$('#rail').onclick=e=>{const b=e.target.closest('[data-go]');if(b){const r=stage.getBoundingClientRect();scrollTo({top:scrollY+r.top+(r.height-innerHeight)*(+b.dataset.go+(+b.dataset.go?.35:0))/(N-.4),behavior:calm?'auto':'smooth'})}};

/* gallery: every image unveils on its own */
const FROM=['inset(0 0 100% 0)','inset(0 100% 0 0)','circle(0 at 50% 50%)','polygon(50% 50%,50% 50%,50% 50%,50% 50%)','inset(50% 0)','inset(100% 0 0 0)','inset(0 0 0 100%)','inset(0 50%)'];
const tile=(w,i)=>`<button class="w pre" data-open="${w.id}" style="--from:${FROM[i%8]};--to:${/circle/.test(FROM[i%8])?'circle(75% at 50% 50%)':/poly/.test(FROM[i%8])?'polygon(0 0,100% 0,100% 100%,0 100%)':'inset(0)'}"><img src="${sm(w)}" alt="${w.ar.join('، ')}" loading="lazy" width="560" height="${w.big?Math.round(560/w.r):w.kind=='yt'?315:w.id==11?700:560}"><span class="c">${two(w,0)}<small>${two(w,1)}</small></span></button>`;
const P=W.filter(w=>w.kind=='post'&&!w.fx),Y=W.filter(w=>w.kind=='yt');
$('#posts').innerHTML=[0,1,2].map(c=>'<div>'+P.map((w,i)=>i%3==c?tile(w,i):'').join('')+'</div>').join('');
$('#yt').innerHTML=Y.map((w,i)=>tile(w,i+3)).join('');
/* observe the button's own box: clip-path does not change it, but zero-size clips count as hidden, so watch the parent offset by rect */
let pre=$$('.w');if(calm){pre.forEach(t=>t.classList.remove('pre'));pre=[]}
function unveil(){pre=pre.filter(t=>{const r=t.getBoundingClientRect();if(!r.height||r.top>innerHeight*.88)return true;if(r.bottom<0){t.classList.remove('pre');return false}
  t.style.clipPath='var(--to)';t.classList.remove('pre');setTimeout(()=>t.style.clipPath='',1200);return false})}
$$('.w').forEach(t=>{t.onpointermove=e=>{if(e.pointerType!='mouse'||calm)return;const r=t.getBoundingClientRect();t.style.setProperty('--ry',((e.clientX-r.x)/r.width-.5)*10+'deg');t.style.setProperty('--rx',(.5-(e.clientY-r.y)/r.height)*10+'deg')};t.onpointerleave=()=>{t.style.setProperty('--rx','0deg');t.style.setProperty('--ry','0deg')}});
$('.tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('#social .tabs button').forEach(x=>x.setAttribute('aria-pressed',x==b));$('#posts').hidden=b.dataset.f=='yt';$('#yt').hidden=b.dataset.f=='post';kick()};

/* moving wall of work */
const wall=$('#wall'),sq=W.filter(w=>w.kind!='yt'),row=a=>'<div>'+[...a,...a].map(w=>`<img src="${sm(w)}" alt="" loading="lazy">`).join('')+'</div>';
const half=Math.min(12,Math.ceil(sq.length/2));wall.innerHTML=[sq.slice(0,half),Y,sq.slice(half,half*2)].filter(a=>a.length).map(row).join('');const rows=[...wall.children];
function drawWall(n){const r=wall.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;rows.forEach((d,i)=>{const h=d.scrollWidth/2,v=((calm?0:n*.028)+(innerHeight-r.top)*.35)%h;d.style.transform=`translateX(${i%2?v-h:-v}px)`})}

/* before / after */
const rg=$('#ba-o'),ba=$('.ba');let seen=false;const cut=v=>ba.style.setProperty('--x',v+'%');cut(50);rg.oninput=()=>{seen=true;cut(rg.value)};
new IntersectionObserver((es,io)=>{if(!es[0].isIntersecting)return;io.disconnect();if(calm)return;const t0=performance.now();(function f(n){if(seen)return;const t=clamp((n-t0)/2200),v=50+42*Math.sin(t*Math.PI*2)*(1-t*.4);cut(t==1?50:v);if(t<1)requestAnimationFrame(f)})(t0)},{threshold:.5}).observe(ba);

/* booklet */
const book=$('#book');let br=-28,bt=-28,drag=null,moved=0,open=false;
const turn=()=>Math.round(bt/360)*360;
const setOpen=o=>{open=o;book.classList.toggle('open',o);book.style.setProperty('--open',o?'158deg':'0deg');bt=turn()+(o?-8:-28)};
const flip=()=>{if(Math.cos(br*Math.PI/180)<0)return bt=turn()-28;setOpen(!open)}; /* a tap on the back turns it to the front */
const BK=[
 {id:41,f:'atlas-front',b:'atlas-back',s:'#262e33',ar:'مذكرة «أطلس رسومات» في الأحياء: بردية، وهيكل عظمي، وشباك على المدينة بالليل. الوش والضهر مشهد واحد متكمّل.',en:'“Drawing atlas”, a biology booklet: a papyrus, a skeleton and a window over the city at night. Front and back are one continuous scene.'},
 {id:9,f:'book',b:'',s:'#075074',ar:'مذكرة «1000 سؤال» في الكيمياء العضوية لمستر أحمد الحناوي: الغلاف والبوست بنفس الهوية.',en:'“1000 Questions”, an organic chemistry booklet for Mr Ahmed Elhenawy. The cover and the post share one identity.'}];
const B=W.filter(w=>w.kind=='memo').map(w=>{const k=BK.find(k=>k.id==w.id);return k&&!w.ren?{...k,w,f:`img/${k.f}.webp`,b:k.b&&`img/${k.b}.webp`}:{id:w.id,w,f:k?`img/${k.f}.webp`:blob(w.f||w.big),b:k?k.b&&`img/${k.b}.webp`:w.b?blob(w.b):'',s:k?k.s:'#06305a',ar:`مذكرة «${w.ar[0]}»${w.ar[1]?'، '+w.ar[1]:''}.`,en:`“${w.en[0]}”${w.en[1]?', '+w.en[1]:''}.`}});
$('.picks').innerHTML=B.map((k,i)=>`<button class="mini" data-book="${i}"><img src="${k.f}" alt="" loading="lazy"><span>${two(k.w,0)}</span></button>`).join('');
function pick(i,spin){const k=B[i],go=()=>{$('#bk-f').src=k.f;$('#book .back').style.backgroundImage=k.b?`url(${k.b})`:'none';book.style.setProperty('--sp',k.s)};
  $('#bk-t').innerHTML=`<span class="ar">${k.ar}</span><span class="en">${k.en}</span>`;$('#bk-full').dataset.open=k.id;
  $$('[data-book]').forEach((b,j)=>b.setAttribute('aria-pressed',i==j));if(spin&&!calm){setOpen(false);bt+=360;setTimeout(go,190)}else go()}
$$('[data-book]').forEach((b,i)=>b.onclick=()=>b.getAttribute('aria-pressed')=='true'||pick(i,true));if(B.length)pick(0);else{$('#memos').hidden=true;$('#links a[href="#memos"]').hidden=true}
/* numbers count up once the intro lifts */
if(!calm)$$('[data-n]').forEach(e=>{const N=+e.dataset.n,t0=performance.now()+1700;(function f(n){const t=clamp((n-t0)/1600);e.textContent=Math.round(N*(1-(1-t)**4));if(t<1)requestAnimationFrame(f)})(0)});
book.onpointerdown=e=>{drag=e.clientX;moved=0;book.setPointerCapture(e.pointerId)};
book.onpointermove=e=>{if(drag==null)return;const d=e.clientX-drag;drag=e.clientX;moved+=Math.abs(d);bt+=d*.6};
book.onpointerup=()=>{if(drag!=null&&moved<6)flip();drag=null};book.onpointercancel=()=>drag=null;
book.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();flip()}};

/* quote lights up word by word; pills fan out */
function splitQuote(){$$('#quote>span').forEach(s=>{if(!s.dataset.t){s.dataset.t=1;s.innerHTML=s.textContent.split(/\s+/).filter(Boolean).map(x=>`<b>${esc(x)}</b>`).join(' ')}})}
function drawAbout(){
  const q=$('#quote').getBoundingClientRect(),h=innerHeight;
  if(q.top<h&&q.bottom>0){const p=clamp((h*.92-q.top)/(h*.45+q.height*.4)),b=$$(`#quote .${R.lang} b`);b.forEach((x,i)=>x.style.setProperty('--q',.35+.65*clamp(p*b.length*1.150-i)))}
  const l=$('#pills').getBoundingClientRect();if(l.top<h&&l.bottom>0)$('#pills').style.setProperty('--sp',ease(clamp((h-l.top)/(h*.6))))}

/* loop */
const measure=()=>{const s=$('.scene');sw=s.clientWidth;sh=s.clientHeight;cv.width=hero.clientWidth;cv.height=hero.clientHeight;kick()};
let dirty=true;const kick=()=>dirty=true;let ls=scrollY;
addEventListener('scroll',()=>{vel=clamp(vel+(scrollY-ls)*.00006,-.03,.03);ls=scrollY;kick()},{passive:true});addEventListener('resize',measure);
const secs=['social','memos','about','contact'].map(i=>$('#'+i)),la=$$('#links a');
function onScroll(){if(calm)drawWall(0);drawStage();unveil();if(!calm)drawAbout();$('#nav').classList.toggle('on',scrollY>40);if(scrollY>innerHeight*.6)$('#bub').classList.add('quiet');let c=-1;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.4)c=i});la.forEach((a,i)=>a.classList.toggle('cur',i==c));heroOn=scrollY<innerHeight*1.100}
function loop(n){if(dirty){dirty=false;onScroll()}if(!calm||dirty)drawWall(n);if(heroOn&&!calm){drawOrbit(n);drawDust(n)}
  if(!calm||drag!=null||bt!=br){br+=(bt+(drag==null&&!open&&!calm?Math.sin(n/1600)*9:0)-br)*.08;book.style.setProperty('--r',br+'deg')}
  requestAnimationFrame(loop)}

/* lightbox */
const lb=$('#lb'),li=$('#lbi');let at=0;
function show(i,from){at=(i+W.length)%W.length;const w=W[at];li.src=big(w);li.alt=plain(w.ar.join('، '));$('.lbg').style.backgroundImage=`url(${blur(w)})`;$('#lbt').innerHTML=two(w,0);$('#lbc').innerHTML=two(w,1);
  if(calm)return;const z=()=>{const b=li.getBoundingClientRect();if(!b.width)return;
   if(from&&from.width)li.animate([{transform:`translate(${from.x+from.width/2-b.x-b.width/2}px,${from.y+from.height/2-b.y-b.height/2}px) scale(${from.width/b.width})`},{transform:'none'}],{duration:650,easing:'cubic-bezier(.2,.9,.2,1)'});
   else li.animate([{transform:`perspective(1200px) translateX(${dir*120}px) rotateY(${dir*-35}deg)`,opacity:0},{transform:'none',opacity:1}],{duration:550,easing:'cubic-bezier(.2,.9,.2,1)'})};
  li.complete?z():li.onload=()=>{li.onload=null;z()}}
let dir=1;const step=d=>{dir=d;show(at+d)};
document.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o){const r=o.getBoundingClientRect();lb.showModal();show(W.findIndex(w=>w.id==o.dataset.open),r)}
  const a=e.target.closest('[data-wa]');if(a){if(a.dataset.wa)$('#f-type').value=a.dataset.wa;pop(true)}});
$('#lbx').onclick=()=>lb.close();$('#lbp').onclick=()=>step(-1);$('#lbn').onclick=()=>step(1);
lb.onclick=e=>{if(e.target==lb||e.target.tagName=='FIGURE')lb.close()};
lb.onkeydown=e=>{if(e.key=='ArrowRight')step(1);if(e.key=='ArrowLeft')step(-1)};
let tx=null;lb.addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});lb.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>60)step(d<0?1:-1)});
$('#lbw').onclick=()=>{const w=W[at];lb.close();$('#f-type').value=w.kind=='memo'?'memo':'social';if(!$('#f-msg').value)$('#f-msg').value=(R.lang=='ar'?'عايز تصميم زي: ':'I want a design like: ')+plain(w[R.lang][0]);pop(true)};

/* whatsapp popup */
function pop(o){$('#pop').classList.toggle('on',o);$('#pop').inert=!o;$('#bub').setAttribute('aria-expanded',o);$('#bub').classList.add('quiet');link();if(o)setTimeout(()=>$('#f-name').focus({preventScroll:true}),350);else $('#bub').focus({preventScroll:true})}
const text=()=>{const o=$('#f-type').selectedOptions[0],a=R.lang=='ar',m=$('#f-msg').value.trim();return a?`أهلاً مستر كفوري، أنا ${$('#f-name').value.trim()}.\nمحتاج: ${o.dataset.ar}${m?'\n'+m:''}`:`Hi Mr Kofory, I'm ${$('#f-name').value.trim()}.\nI need: ${o.dataset.en}${m?'\n'+m:''}`};
function link(){$('#send').href=waUrl(text());if($('#f-name').value.trim())$('#err').hidden=true}
$('#form').addEventListener('input',link);$('#form').onsubmit=e=>{e.preventDefault();$('#send').click()};
$('#send').onclick=e=>{link();if(!$('#f-name').value.trim()){e.preventDefault();$('#err').hidden=false;$('#f-name').focus();return}navigator.clipboard?.writeText(text()).catch(()=>{})};
$('#bub').onclick=()=>pop(!$('#pop').classList.contains('on'));$('#popx').onclick=()=>pop(false);
addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#pop').classList.contains('on')&&!lb.open)pop(false)});

setLang();if(calm){measure();drawOrbit(3000)}requestAnimationFrame(loop);
self.KADM={ALL,D0,sm,plain,TXT,SITE,WA};
}
