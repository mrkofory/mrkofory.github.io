{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],R=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
const save=(k,v)=>{try{localStorage[k]=v}catch(e){}};
const two=(w,i)=>`<span class="ar">${w.ar[i]}</span><span class="en">${w.en[i]}</span>`;
/* designs added or removed from the admin panel live in #data in index.html; everything in it is escaped here */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),aid=s=>/^([\w-]{8,64}|up\/[\w-]+\.(webp|jpg))$/.test(s)?s:'';
const plain=h=>{const t=document.createElement('textarea');t.innerHTML=h;return t.value};
let D0={add:[],hide:[]};try{D0={...D0,...JSON.parse($('#data').textContent)}}catch(e){}
const norm=a=>({id:+a.id,kind:['yt','memo','brand'].includes(a.kind)?a.kind:'post',ar:a.ar.map(esc),en:a.en.map(esc),r:+a.r||1,stage:!!a.stage,big:aid(a.big),sm:aid(a.sm),blur:/^data:image\/(webp|jpeg|png);base64,[\w+/=]+$/.test(a.blur)?a.blur:'',f:aid(a.f),b:aid(a.b)});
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
const TITLE={ar:document.title,en:'Mr Kofory | Graphic Designer — Social Media & Visual Identity'};
const setLang=()=>{$$('option[data-ar]').forEach(o=>o.textContent=o.dataset[R.lang]);document.title=TITLE[R.lang];relabel();link();splitQuote();measure()};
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

/* hero: the portrait seen through moving reeded glass */
const me=$('.me'),hero=$('#hero'),face=me.querySelector('img'),reed=$('#reed'),src=document.createElement('canvas'),sx2=src.getContext('2d');
const gl=reed.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'}),U={};
const FRAG=`precision highp float;
uniform sampler2D img;uniform vec2 res,face,fr,ptr;uniform float dpr,S,t,intro,fh;
float hash(float n){return fract(sin(n*91.345+4.2)*47453.5453);}
vec3 glass(vec2 p){
  float x=p.x+S*.42*sin(p.x*.061)+S*.3*sin(p.x*.0217+1.7);
  float n=floor(x/S),l=fract(x/S)-.5,r=hash(n),r2=hash(n+37.);
  float d=length((p-face)/fr);
  float sweep=pow(max(0.,sin(p.x/260.-t*.55)),8.)*.22*smoothstep(.45,1.1,d);
  float near=1.-smoothstep(0.,170.,distance(p,ptr));
  float k=clamp(.42+.4*smoothstep(.7,1.8,d)+sweep,0.,1.)*(1.-near*.8);
  k=max(max(k,.045),intro);
  float tip=pow(max(0.,1.-abs(l)*2.),1.35);
  float breathe=.78+.22*sin(t*.7+n*.83+r*6.283);
  float dy=(.03+.105*r2)*fh*k*tip*breathe;
  float dx=k*S*(l*1.4+.4*sin(t*.42+n*.47));
  vec3 c=texture2D(img,(p+vec2(dx,dy))/res).rgb;
  float edge=smoothstep(.5-1.6/S,.5,abs(l));
  c=mix(c,vec3(.93,.98,1.),edge*(.07+.24*k)*step(0.,l));
  c*=1.-edge*(.03+.15*k)*step(l,0.);
  c+=(.018+.03*k)*smoothstep(.3,0.,abs(l+.18));
  return c;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,res.y*dpr-gl_FragCoord.y)/dpr,o=vec2(.25/dpr,0.);
  gl_FragColor=vec4((glass(p-o)+glass(p+o))*.5,1.);
}`;
let heroOn=true,key='',ready=false,lost=false,fx=0,fy=0,rw=1,rh=1,fh=1,W0=1,H0=1,dpr=1,born=0,lastT=0,px=0,py=0,mx=-1,my=-1,near=false;
function setup(){
  const pr=gl.createProgram();
  for(const[type,code]of[[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,FRAG]]){const sh=gl.createShader(type);gl.shaderSource(sh,code);gl.compileShader(sh);gl.attachShader(pr,sh)}
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return false;gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(const[n,v]of[['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+n],gl[v]);
  for(const n of['res','face','fr','ptr','dpr','S','t','intro','fh'])U[n]=gl.getUniformLocation(pr,n);
  return true}
ready=!!gl&&setup();
reed.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;hero.classList.remove('reeded')});
reed.addEventListener('webglcontextrestored',()=>{lost=false;ready=setup();key=''});
hero.addEventListener('pointermove',e=>{if(e.pointerType=='touch')return;const r=hero.getBoundingClientRect();mx=e.clientX-r.x;my=e.clientY-r.y;if(!near){px=mx;py=my+400;near=true}});
hero.addEventListener('pointerleave',()=>{near=false});
function compose(h,m){
  dpr=Math.min(devicePixelRatio||1,1);W0=h.width;H0=h.height;
  reed.width=src.width=Math.round(W0*dpr);reed.height=src.height=Math.round(H0*dpr);sx2.setTransform(dpr,0,0,dpr,0,0);
  const x=m.left-h.left,y=m.top-h.top;fx=x+m.width*.47;fy=y+m.height*.32;rw=m.width*.27;rh=m.height*.36;fh=m.height;
  let g=sx2.createLinearGradient(0,0,W0,H0*.35);g.addColorStop(0,'#55bdec');g.addColorStop(.45,'#bfeeff');g.addColorStop(1,'#f6fcff');sx2.fillStyle=g;sx2.fillRect(0,0,W0,H0);
  g=sx2.createRadialGradient(fx,fy,0,fx,fy,m.width*.75);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');sx2.fillStyle=g;sx2.fillRect(0,0,W0,H0);
  /* only an echo of the silhouette goes behind the glass; the photo itself stays untouched on top */
  const c2=document.createElement('canvas');c2.width=Math.round(m.width*dpr);c2.height=Math.round(m.height*dpr);const c=c2.getContext('2d');c.drawImage(face,0,0,c2.width,c2.height);
  c.globalCompositeOperation='source-in';g=c.createLinearGradient(0,0,0,c2.height);g.addColorStop(0,'rgba(6,24,76,.8)');g.addColorStop(.6,'rgba(14,68,158,.6)');g.addColorStop(.9,'rgba(12,58,140,0)');c.fillStyle=g;c.fillRect(0,0,c2.width,c2.height);
  const z=1.05;sx2.drawImage(c2,x-m.width*(z-1)/2,y-m.height*(z-1),m.width*z,m.height*z);
  gl.viewport(0,0,reed.width,reed.height);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src)}
function drawReed(n){
  if(!ready||lost||!face.complete||!face.naturalWidth)return;
  const h=hero.getBoundingClientRect(),m=me.getBoundingClientRect();if(!h.width||!m.width)return;
  const k=[h.width,h.height,m.width,m.height,m.left-h.left,m.top-h.top].map(Math.round).join();
  if(k!=key){key=k;try{compose(h,m)}catch(e){ready=false;return}hero.classList.add('reeded')}else if(calm)return;
  born=born||n;const dt=Math.min(64,n-lastT||16);lastT=n;
  const q=Math.max(0,Math.min(1,(n-born)/2400)),intro=calm?0:Math.pow(1-q,3);
  /* frame-rate independent easing, so the clear patch glides after the cursor */
  const e=1-Math.exp(-dt/220);px+=((near?mx:-600)-px)*e;py+=((near?my:-600)-py)*e;
  gl.uniform2f(U.res,W0,H0);gl.uniform2f(U.face,fx,fy);gl.uniform2f(U.fr,rw,rh);gl.uniform2f(U.ptr,calm?-600:px,calm?-600:py);
  gl.uniform1f(U.dpr,reed.width/W0);gl.uniform1f(U.S,innerWidth<=820?21:38);gl.uniform1f(U.t,calm?2:n/1000%3600);gl.uniform1f(U.intro,intro);gl.uniform1f(U.fh,fh);
  gl.drawArrays(gl.TRIANGLES,0,3)}

/* stage: each poster has its own entrance, taken from its own picture */
const F=[...W.filter(w=>w.fx&&!w.big),...W.filter(w=>w.fx&&w.big)],stage=$('#stage'),N=F.length;stage.style.height=(N*60+60)+'svh';stage.hidden=!N;
$('#amb').innerHTML=F.map(w=>`<div style="background-image:url(${blur(w)})"></div>`).join('');
$('#frames').innerHTML=F.map((w,i)=>`<button class="fr" data-open="${w.id}" style="z-index:${i}"><img src="${big(w)}" alt="${w.ar.join('، ')}" ${i?'loading="lazy"':''}></button>`).join('');
$('#caps').innerHTML=F.map(w=>`<div><h3>${two(w,0)}</h3><p>${two(w,1)}</p></div>`).join('');
$('#rail').innerHTML=F.map((w,i)=>`<button data-go="${i}" aria-label="${w.ar[0]}"><img src="${sm(w)}" alt="" loading="lazy"></button>`).join('');
const fr=$$('.fr'),amb=$$('#amb div'),caps=$$('#caps div'),rail=$$('#rail button');
const rnd=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
/* reeded glass: the picture arrives as bent vertical strips that straighten until it is clear */
function glass(e,src,n,back=''){const g=document.createElement('span');g.className='rg';g.setAttribute('aria-hidden','true');g.innerHTML=Array.from({length:n},(_,i)=>`<i style="left:${i/n*100}%;width:${100/n+.15}%"></i>`).join('');e.append(g);const S=[...g.children];S.forEach(x=>x.style.backgroundImage=`url("${src}")${back?`,url("${back}")`:''}`);
  return p=>{g.style.visibility=p>0&&p<1?'visible':'hidden';e.classList.toggle('rgon',p<1);if(p<=0||p>=1)return;const rtl=R.dir=='rtl';S.forEach((x,i)=>{const d=rtl?n-1-i:i,q=clamp(p*1.9-d/n*.9),k=(1-q)**2,z=1-.74*k,c=(i+.5)/n;x.style.opacity=clamp(q*3.5);x.style.setProperty('--k',k.toFixed(3));x.style.backgroundSize=`${(n*100*z).toFixed(1)}% 100%`;
    /* keep the strip's own centre fixed while it takes in more of the picture around it */
    const u=clamp(c,.5/(n*z),1-.5/(n*z)),w=n*z;x.style.backgroundPosition=`${w==1?0:((u*w-.5)/(w-1)*100).toFixed(2)}% 0`})}}
const pane=fr.map((e,i)=>calm||!i?null:glass(e,big(F[i]),innerWidth<=820?11:18,blur(F[i])));
function build(e,seed){const w=by(+e.dataset.open);if(!w)return;const set=glass(e,sm(w),7,blur(w)),t0=performance.now()+(seed%4)*70;set(0);(function f(n){const t=clamp((n-t0)/1150);set(t);if(t<1)requestAnimationFrame(f);else e.querySelector('.rg').remove()})(t0)}
let last=-1;
function drawStage(){
  const r=stage.getBoundingClientRect(),h=innerHeight;if(!N||r.top>h||r.bottom<0)return;
  const g=clamp(-r.top/(r.height-h))*(N-.4);
  let cur=0;
  fr.forEach((e,i)=>{const raw=i?clamp((g-i+.45)/.75):1,p=calm?+(raw>.5):ease(raw),nx=i<N-1?clamp((g-i-.55)/.75):0;
    if(raw>.5)cur=i;
    e.style.visibility=p>0&&nx<1?'visible':'hidden';e.classList.toggle('p1',p==1);
    e.style.opacity=calm?p:1;
    pane[i]?.(p);
    e.style.transform=calm?'':`scale(${1-nx*.04})`;e.firstChild.style.filter=nx?`brightness(${1-nx*.5})`:''
    e.style.pointerEvents=p==1&&nx<.5?'auto':'none';e.tabIndex=p==1&&nx<.5?0:-1;
    amb[i].style.opacity=p;
    const c=clamp(1.700-Math.abs(g-i-.12)*3.200);caps[i].style.opacity=i==N-1&&g>i?1:i==0&&g<=0?1:c;caps[i].style.transform=`translateY(calc(-50% + ${clamp(i-g,-1,1)*30}px))`;if(innerWidth<=820)caps[i].style.transform=`translateX(${clamp(i-g,i==N-1?0:-1,1)*(R.dir=='rtl'?-24:24)}px)`});
  if(cur!=last){rail.forEach((b,i)=>b.classList.toggle('cur',i==cur));last=cur}
}
$('#rail').onclick=e=>{const b=e.target.closest('[data-go]');if(b){const r=stage.getBoundingClientRect();scrollTo({top:scrollY+r.top+(r.height-innerHeight)*(+b.dataset.go+(+b.dataset.go?.35:0))/(N-.4),behavior:calm?'auto':'smooth'})}};

/* gallery: one masonry grid, filtered. Every post is an education promo, so it sits under social, educational and ads */
const CATS={post:['social','edu','ads'],yt:['yt','edu'],memo:['edu'],brand:['brand']},KIND={post:['سوشيال ميديا','Social media'],yt:['غلاف يوتيوب','YouTube cover'],memo:['غلاف مذكرة','Booklet cover'],brand:['هوية بصرية','Brand identity']};
const BEST=[77,72,70,79,76,42,71,75,67,61,74,69,73,66,68,57,44,16,56,47,52,59,62,49,50,46,45,58,48,51,43,55,63,12,36,20,26,39,22,30,32,15,41],rank=w=>{if(w.big)return-1;const i=BEST.indexOf(w.id);return i<0?99:i};
const G=[...W].sort((a,b)=>rank(a)-rank(b)),grid=$('#grid'),PAGE=12;let filter='all',limit=PAGE,pre=[];
const RATIO={77: 1.5, 78: 1.5, 79: 1.5, 80: 1.5, 81: 1.5, 82: 1.5, 83: 1.5, 84: 1.5, 85: 1.5, 86: 0.8, 87: 0.8, 88: 0.8, 71: 1.448, 46: 1.522, 47: 1.433, 48: 1.448, 49: 1.423, 53: 0.707, 54: 0.707, 55: 1.433, 56: 1.433, 57: 1.433, 58: 1.433, 59: 1.433, 60: 1.778, 61: 1.778, 62: 1.778, 63: 1.778, 64: 0.707, 65: 0.707};
const dims=w=>RATIO[w.id]?[560,Math.round(560/RATIO[w.id])]:[560,w.big?Math.round(560/w.r):w.kind=='yt'?315:w.kind=='memo'?391:w.id==11?700:560];
const tile=w=>`<button class="w${calm?'':' pre'}" data-open="${w.id}"><img src="${sm(w)}" alt="${w.ar.join('، ')}" loading="lazy" width="${dims(w)[0]}" height="${dims(w)[1]}"><span class="c"><em><span class="ar">${KIND[w.kind][0]}</span><span class="en">${KIND[w.kind][1]}</span></em>${two(w,0)}<small>${two(w,1)}</small></span></button>`;
const matches=()=>G.filter(w=>filter=='all'||(CATS[w.kind]||[]).includes(filter));
function renderGrid(){const list=matches();grid.innerHTML=list.slice(0,limit).map(tile).join('');$('#none').hidden=!!list.length;$('#more').hidden=list.length<=limit;pre=$$('#grid .w.pre');kick()}
function unveil(){pre=pre.filter(t=>{const r=t.getBoundingClientRect();if(r.top>innerHeight*.95)return true;t.classList.remove('pre');build(t,pre.indexOf(t)+1);return false})}
$('#social .tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('#social .tabs button').forEach(x=>x.setAttribute('aria-pressed',x==b));filter=b.dataset.f;limit=PAGE;renderGrid()};
$('#more').onclick=()=>{limit+=PAGE;renderGrid()};
const Y=W.filter(w=>w.kind=='yt');

/* moving wall of work */
const wall=$('#wall'),sq=W.filter(w=>w.kind!='yt'),row=a=>'<div>'+[...a,...a].map(w=>`<img src="${sm(w)}" alt="" loading="lazy">`).join('')+'</div>';
const half=Math.min(12,Math.ceil(sq.length/2));wall.innerHTML=[sq.slice(0,half),Y,sq.slice(half,half*2)].filter(a=>a.length).map(row).join('');const rows=[...wall.children];
function drawWall(n){const r=wall.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;rows.forEach((d,i)=>{const h=d.scrollWidth/2,v=((calm?0:n*.012)+(innerHeight-r.top)*.12)%h;d.style.transform=`translateX(${i%2?v-h:-v}px)`})}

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
 {id:47,f:'dragon-front',b:'dragon-back',s:'#0a1a2e',ar:'مذكرة «The Programming Dragon» في البرمجة لمستر أيمن أبو العلا: روبوتات وكابلات ومدينة بالليل.',en:'“The Programming Dragon”, a programming booklet for Mr Ayman Abu El-Ela: robots, cables and a city at night.'},
 {id:48,f:'biology-front',b:'biology-back',s:'#1c9e74',ar:'مذكرة الأحياء ليوسف حاتم: جمجمة ذهبية مرسومة ويد تشريحية على خلفية خضرا.',en:'A biology booklet for Youssef Hatem: a painted golden skull and an anatomical hand on green.'},
 {id:49,f:'geology-front',b:'geology-back',s:'#4a2412',ar:'مذكرة الجيولوجيا ليوسف حاتم: الكرة الأرضية وطبقات الصخور تحت سما الغروب.',en:'A geology booklet for Youssef Hatem: the globe and rock strata under a sunset sky.'},
 {id:53,f:'youssef-h2-front',b:'',s:'#241d3f',ar:'مذكرة «التنسيق الهرموني، الدرس الثاني»، يوسف حاتم، أحياء.',en:'“Hormonal coordination, lesson 2”, Youssef Hatem, biology.'},
 {id:54,f:'youssef-h1-front',b:'',s:'#6b4a7d',ar:'مذكرة «التنسيق الهرموني، الدرس الأول»، يوسف حاتم، أحياء.',en:'“Hormonal coordination, lesson 1”, Youssef Hatem, biology.'},
 {id:55,f:'dynamo-front',b:'dynamo-back',s:'#151c3c',ar:'مذكرة «الدينامو»، إسلام أمين، فيزياء.',en:'“The Dynamo”, Eslam Amin, physics.'},
 {id:56,f:'omda-front',b:'omda-back',s:'#14505a',ar:'مذكرة «العمدة في العلوم»، عماد مخلص، علوم.',en:'“Al-Omda in Science”, Emad Mokhlis, science.'},
 {id:57,f:'dimension-front',b:'dimension-back',s:'#0b2133',ar:'مذكرة «البعد الرابع»، محمد جمال، فيزياء.',en:'“The Fourth Dimension”, Mohamed Gamal, physics.'},
 {id:58,f:'karasa-front',b:'karasa-back',s:'#0b2a6b',ar:'مذكرة «كراسة المتفوقين»، أشرف البحيري، فيزياء.',en:'“The high achievers’ notebook”, Ashraf Elbehairy, physics.'},
 {id:59,f:'sciences-front',b:'sciences-back',s:'#123845',ar:'مذكرة «العلوم المتكاملة»، يوسف حاتم.',en:'“Integrated sciences”, Youssef Hatem.'},
 {id:64,f:'kelvin-front',b:'',s:'#2d6774',ar:'مذكرة «كلفن»، علوم وفيزياء.',en:'“Kelvin”, Science and physics.'},
 {id:65,f:'chemistry-front',b:'',s:'#3a140a',ar:'مذكرة «أساسيات كيميا»، مستر كفوري.',en:'“Chemistry basics”, Mr Kofory.'},
 {id:70,f:'tafra-front',b:'tafra-back',s:'#0b1a30',ar:'مذكرة «طفرة» في الأحياء وعلوم الأرض لمستر إسلام رمضان: وش من زجاج ملوّن بيخرج منه الصخر، والمدرس على الضهر.',en:'“Tafra”, a biology and earth sciences booklet for Mr Islam Ramadan: a coloured glass face breaking into rock, with the teacher on the back.'},
 {id:66,f:'kareem1-front',b:'kareem1-back',s:'#e9a9b8',ar:'مذكرة التكاثر لمستر كريم صابر: جنين جوه بالونة، وساعة رملية على شكل الرحم في الضهر.',en:'The reproduction booklet for Mr Kareem Saber: a baby inside a balloon, and an hourglass shaped like a womb on the back.'},
 {id:67,f:'kareem2-front',b:'kareem2-back',s:'#0b1733',ar:'مذكرة الدعامة والحركة والهرمونات لمستر كريم صابر: جمجمة آلية شفافة ويد آلية على خلفية كحلي.',en:'The support, movement and hormones booklet for Mr Kareem Saber: a transparent mechanical skull and hand on navy.'},
 {id:68,f:'novel-front',b:'novel-back',s:'#3cc4e4',ar:'مذكرة «رواية التكاثر» لمستر عبد الرحمن عبد الجواد: جنين منوّر وسط ورد فيروزي.',en:'“Reproduction Novel”, a biology booklet for Mr Abdulrahman Abdelgwad: a glowing baby among turquoise flowers.'},
 {id:69,f:'organic-front',b:'organic-back',s:'#4a0814',ar:'مذكرة «العضوية» لمستر ياسر مبروك، كيمياء: المدرس ماسك الدورق وحواليه رموز المركبات.',en:'“Organic chemistry” for Mr Yasser Mabrouk: the teacher holds a flask, circled by compound symbols.'},
 {id:71,f:'modern-front',b:'modern-back',s:'#e53935',ar:'مذكرة «الفيزياء الحديثة» لمستر أشرف البحيري: وش آلي بعيون حمرا، والمدرس على الضهر.',en:'“Modern Physics” for Mr Ashraf Elbehairy: a mechanical face with red eyes, and the teacher on the back.'}];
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
const measure=()=>{key='';kick()};
let dirty=true;const kick=()=>dirty=true;
addEventListener('scroll',kick,{passive:true});addEventListener('resize',measure);
const secs=['social','cases','brand','services','packs','about','contact'].map(i=>$('#'+i)),la=$$('#links a');
function onScroll(){if(calm)drawWall(0);drawStage();unveil();drawDock();if(!calm)drawAbout();$('#nav').classList.toggle('on',scrollY>40);$('#bub').classList.toggle('away',scrollY<200);if(scrollY>innerHeight*.6)$('#bub').classList.add('quiet');let c=-1;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.4)c=i});la.forEach((a,i)=>a.classList.toggle('cur',i==c));heroOn=scrollY<innerHeight*1.100}
function loop(n){if(dirty){dirty=false;onScroll()}if(!calm||dirty)drawWall(n);if(heroOn)drawReed(n);
  if(!calm||drag!=null||bt!=br){br+=(bt+(drag==null&&!open&&!calm?Math.sin(n/1600)*9:0)-br)*.08;book.style.setProperty('--r',br+'deg')}
  requestAnimationFrame(loop)}

/* lightbox */
const lb=$('#lb'),li=$('#lbi');let at=0,set=W;
function show(i,from){at=(i+set.length)%set.length;const w=set[at];li.src=big(w);li.alt=plain(w.ar.join('، '));$('.lbg').style.backgroundImage=`url(${blur(w)})`;$('#lbt').innerHTML=two(w,0);$('#lbc').innerHTML=two(w,1);
  if(calm)return;const z=()=>{const b=li.getBoundingClientRect();if(!b.width)return;
   if(from&&from.width)li.animate([{transform:`translate(${from.x+from.width/2-b.x-b.width/2}px,${from.y+from.height/2-b.y-b.height/2}px) scale(${from.width/b.width})`},{transform:'none'}],{duration:650,easing:'cubic-bezier(.2,.9,.2,1)'});
   else li.animate([{transform:`perspective(1200px) translateX(${dir*120}px) rotateY(${dir*-35}deg)`,opacity:0},{transform:'none',opacity:1}],{duration:550,easing:'cubic-bezier(.2,.9,.2,1)'})};
  li.complete?z():li.onload=()=>{li.onload=null;z()}}
let dir=1;const step=d=>{dir=d;show(at+d)};
document.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o){const r=o.getBoundingClientRect();set=o.closest('#grid')?matches():o.closest('#case')?caseSet:W;lb.showModal();show(set.findIndex(w=>w.id==o.dataset.open),r)}
  const a=e.target.closest('[data-wa]');if(a)start(a.dataset.wa)});
$('#lbx').onclick=()=>lb.close();$('#lbp').onclick=()=>step(-1);$('#lbn').onclick=()=>step(1);
lb.onclick=e=>{if(e.target==lb||e.target.tagName=='FIGURE')lb.close()};
lb.onkeydown=e=>{const d=R.dir=='rtl'?-1:1;if(e.key=='ArrowRight')step(d);if(e.key=='ArrowLeft')step(-d)};
let tx=null;lb.addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});lb.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>60)step(d<0?1:-1)});
$('#lbw').onclick=()=>{const w=set[at];lb.close();$('#case').close();if(!$('#c-desc').value)$('#c-desc').value=(R.lang=='ar'?'عايز تصميم زي: ':'I want a design like: ')+plain(w[R.lang][0]);start(w.kind=='yt'?'yt':w.kind=='memo'?'edu':w.kind=='brand'?'identity':'social')};


/* case studies */
let caseSet=W;const cd=$('#case'),C=CONTENT.cases.map(c=>({...c,list:c.works.map(by).filter(Boolean)})).filter(c=>c.list.length);
const t2=a=>`<span class="ar">${a[0]}</span><span class="en">${a[1]}</span>`;
const pics=c=>[...(c.extra||[]).map(x=>({s:x})),...c.list.map(w=>({s:sm(w),id:w.id,w}))];
const cnt=n=>t2([n==2?'تصميمين':n+(n<11?' تصميمات':' تصميم'),n+' designs']);
const fold=c=>{const i=C.indexOf(c),p=pics(c);return`<button class="fold f${i%4}" data-case="${i}"><i class="bk"></i>${[2,1,0].map(j=>p[j]?`<img class="c${j}" src="${p[j].s}" alt="" loading="lazy">`:'').join('')}<span class="ft"><b>${t2(c.t)}</b><span class="n">${cnt(c.list.length)}</span><u>${t2(['شوف المشروع','View project'])}</u></span></button>`};
$('#caselist').innerHTML=CONTENT.groups.map(g=>{const l=C.filter(c=>c.group==g.id);return l.length?`<div class="cg"><div class="ch"><h3>${t2(g.t)}</h3><p>${t2(g.d)}</p></div><div class="cf">${l.map(fold).join('')}</div></div>`:''}).join('');
if(!C.length){$('#cases').hidden=true;$('#links a[href="#cases"]').hidden=true}
function openCase(i,from){const c=C[i];caseSet=c.list;
  const F=[['goal','هدف المشروع','Objective'],['idea','الفكرة','Creative concept'],['exec','التنفيذ','Design execution'],['result','النتيجة البصرية','Final visual result'],['more','تطبيقات إضافية','Additional applications']];
  const fan=pics(c).slice(0,7),m=(fan.length-1)/2;cd.className='f'+i%4;
  cd.innerHTML=`<div class="cin"><button class="cx" aria-label="إغلاق / Close">×</button><em>${t2(c.cat)}</em><h2 id="case-t">${t2(c.t)}</h2><div class="fan" style="--n:${fan.length}">${fan.map((x,j)=>`<${x.id?'button data-open="'+x.id+'"':'span'} style="--a:${j-m};--j:${j}"><img src="${x.s}" alt="${x.w?x.w.ar.join('، '):''}"></${x.id?'button':'span'}>`).join('')}</div><dl>${F.map(([k,a,e])=>`<div><dt>${t2([a,e])}</dt><dd>${t2(c[k])}</dd></div>`).join('')}</dl>${c.extra?`<div class="cimg">${c.extra.map(x=>`<img src="${x}" alt="" loading="lazy">`).join('')}</div>`:''}<div class="cimg">${c.list.map(w=>`<button data-open="${w.id}"><img src="${sm(w)}" alt="${w.ar.join('، ')}" loading="lazy"></button>`).join('')}</div><button class="btn" id="cgo">${t2(['عايز مشروع زي ده','Start a project like this'])}</button></div>`;
  cd.showModal();cd.scrollTop=0;
  if(!calm&&from){const b=cd.getBoundingClientRect();cd.animate([{clipPath:`inset(${Math.max(0,from.top-b.top)}px ${Math.max(0,b.right-from.right)}px ${Math.max(0,b.bottom-from.bottom)}px ${Math.max(0,from.left-b.left)}px round 24px)`},{clipPath:'inset(0 0 0 0 round 0)'}],{duration:650,easing:'cubic-bezier(.75,0,.15,1)'})}
  $('.cx').onclick=()=>cd.close();$('#cgo').onclick=()=>{cd.close();start(c.id=='islamid'?'identity':'edu')}}
$('#idmore').dataset.case=C.findIndex(c=>c.id=='islamid');$('#idmore').hidden=$('#idmore').dataset.case<0;
document.addEventListener('click',e=>{const b=e.target.closest('[data-case]');if(b)openCase(+b.dataset.case,b.getBoundingClientRect())});

/* testimonials and logos come from content.js; nothing is shown that was not added there */
const T=CONTENT.testimonials;
$('#tlist').innerHTML=T.map(t=>`<blockquote>${t.photo?`<img src="${esc(t.photo)}" alt="" loading="lazy">`:''}<p>${t2([esc(t.ar||t.en),esc(t.en||t.ar)])}</p><footer><b>${esc(t.name)}</b> <span>${esc(t.role)}</span>${by(t.work)?`<button data-open="${+t.work}">${t2(['شوف الشغل','See the work'])}</button>`:''}</footer></blockquote>`).join('');
$('#tempty').hidden=!!T.length;$('#review').href=waUrl();$('#wa3').href=waUrl();
$('#logos').innerHTML=CONTENT.logos.map(l=>`<li><img src="${esc(l.src)}" alt="${esc(l.name)}" loading="lazy"></li>`).join('');$('#logos').hidden=!CONTENT.logos.length;

/* project brief -> WhatsApp */
if(CONTENT.budgets.length)$('#c-budget').outerHTML=`<select id="c-budget"><option value="" data-ar="من غير تحديد" data-en="Not specified"></option>${CONTENT.budgets.map((b,i)=>`<option value="${i}" data-ar="${esc(b.ar)}" data-en="${esc(b.en)}"></option>`).join('')}</select>`;
const REQ={'c-name':['اكتب اسمك.','Please enter your name.'],'c-country':['اكتب اسم دولتك.','Please enter your country.'],'c-service':['اختار الخدمة.','Please choose a service.'],'c-desc':['اكتب وصف مختصر للمشروع.','Please describe your project.']};
const v=id=>{const e=$('#'+id);return e.tagName=='SELECT'?(e.value?e.selectedOptions[0].dataset[R.lang]:''):e.value.trim()};
let sent=null;
function relabel(){for(const id in REQ){const p=$('#'+id+'-e');if(p&&!p.hidden)p.textContent=REQ[id][R.lang=='ar'?0:1]}say()}
function say(){const s=$('#status');if(!s||!sent)return;const a=R.lang=='ar';s.className=sent.ok?'ok':'bad';
  s.innerHTML=sent.ok?`${a?'رسالتك جاهزة واتفتح واتساب. لو ما فتحش،':'Your message is ready and WhatsApp is opening. If it didn’t,'} <a href="${esc(sent.url)}" target="_blank" rel="noopener">${a?'اضغط هنا':'tap here'}</a>. ${a?'لو الشات فاضي، الصق الرسالة.':'If the chat is empty, paste the message.'}`:(a?'راجع الخانات المطلوبة.':'Please check the required fields.')}
function check(id){const bad=!v(id),p=$('#'+id+'-e');p.hidden=!bad;p.textContent=bad?REQ[id][R.lang=='ar'?0:1]:'';$('#'+id).setAttribute('aria-invalid',bad);$('#'+id).setAttribute('aria-describedby',id+'-e');return!bad}
$('#brief').onsubmit=e=>{e.preventDefault();const bad=Object.keys(REQ).filter(id=>!check(id));
  if(bad.length){sent={ok:false};say();$('#'+bad[0]).focus();return}
  const a=R.lang=='ar',rows=[['c-name','الاسم','Name'],['c-biz','النشاط','Business'],['c-country','الدولة','Country'],['c-service','الخدمة','Service'],['c-budget','الميزانية','Budget'],['c-desc','تفاصيل المشروع','Project details']];
  const msg=(a?'أهلاً مستر كفوري، عندي مشروع جديد:':'Hi Mr Kofory, I have a new project:')+'\n\n'+rows.filter(r=>v(r[0])).map(r=>`*${a?r[1]:r[2]}:* ${v(r[0])}`).join('\n');
  const url=waUrl(msg);navigator.clipboard?.writeText(msg).catch(()=>{});window.open(url,'_blank','noopener');sent={ok:true,url};say()};
$('#brief').addEventListener('input',e=>{const id=e.target.id;if(REQ[id]&&!$('#'+id+'-e').hidden)check(id)});
function start(s){if(s)$('#c-service').value=s;pop(false,true);$('#contact').scrollIntoView({behavior:calm?'auto':'smooth'});setTimeout(()=>$('#c-name').focus({preventScroll:true}),calm?0:700)}
$('#bk-turn').onclick=()=>{setOpen(false);bt+=180};$('#bk-open').onclick=()=>{bt=turn()-28;setOpen(!open)};

/* glass bar: where you are, and how far */
const dock=$('#dock'),dl=$$('#dock a');
function drawDock(){const max=document.documentElement.scrollHeight-innerHeight;dock.style.setProperty('--p',max>0?clamp(scrollY/max):0);dock.classList.toggle('on',scrollY>innerHeight*.6);
  let c=-1;dl.forEach((a,i)=>{const s=$(a.getAttribute('href'));if(s&&!s.hidden&&s.getBoundingClientRect().top<innerHeight*.5)c=i});dl.forEach((a,i)=>a.classList.toggle('cur',i==c))}

/* whatsapp popup */
function pop(o,quiet){$('#pop').classList.toggle('on',o);$('#pop').inert=!o;$('#bub').setAttribute('aria-expanded',o);$('#bub').classList.add('quiet');link();if(o)setTimeout(()=>$('#f-name').focus({preventScroll:true}),350);else if(!quiet)$('#bub').focus({preventScroll:true})}
const text=()=>{const o=$('#f-type').selectedOptions[0],a=R.lang=='ar',m=$('#f-msg').value.trim();return a?`أهلاً مستر كفوري، أنا ${$('#f-name').value.trim()}.\nمحتاج: ${o.dataset.ar}${m?'\n'+m:''}`:`Hi Mr Kofory, I'm ${$('#f-name').value.trim()}.\nI need: ${o.dataset.en}${m?'\n'+m:''}`};
function link(){$('#send').href=waUrl(text());if($('#f-name').value.trim())$('#err').hidden=true}
$('#form').addEventListener('input',link);$('#form').onsubmit=e=>{e.preventDefault();$('#send').click()};
$('#send').onclick=e=>{link();if(!$('#f-name').value.trim()){e.preventDefault();$('#err').hidden=false;$('#f-name').focus();return}navigator.clipboard?.writeText(text()).catch(()=>{})};
$('#bub').onclick=()=>pop(!$('#pop').classList.contains('on'));$('#popx').onclick=()=>pop(false);
addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#pop').classList.contains('on')&&!lb.open)pop(false)});

renderGrid();setLang();if(calm)measure();requestAnimationFrame(loop);
self.KADM={ALL,D0,sm,plain,TXT,SITE,WA};self.KMO={clamp,ease,rnd,calm};
}
