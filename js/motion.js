/* scroll motion: squares, rolling portrait, text lines. Without motion everything is placed in its final state */
{
const {clamp,ease,rnd,calm}=self.KMO,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],small=()=>innerWidth<=820;
const view=(els,fn,o={rootMargin:'0px 0px -12% 0px'})=>{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);fn(e.target)}}),o);els.forEach(e=>io.observe(e))};

/* a field of squares; some keep changing shade */
function tiles(host,{c,rows,shades,lo=0,hi=1,cls='live'}){
  const d=document.createElement('div');d.className='tiles '+cls;d.style.setProperty('--c',c);d.setAttribute('aria-hidden','true');
  d.innerHTML=Array.from({length:c*rows},(_,i)=>{const a=rnd(i+3),o=lo+(hi-lo)*rnd(i+9),o2=lo+(hi-lo)*rnd(i+77);return`<i class="${a<.4?'tw':''}" style="--t:${shades[Math.floor(rnd(i+31)*shades.length)]};--o:${o.toFixed(2)};--o2:${o2.toFixed(2)};--d:${(1.6+a*5).toFixed(1)}s;--w:${(-rnd(i)*4).toFixed(1)}s;--w2:${(rnd(i+5)*.7).toFixed(2)}s"></i>`}).join('');
  host.prepend(d);return d}

/* intro: squares fill the screen, the name pops, then they scatter */
const intro=$('#intro');
if(calm)intro.remove();else{
  const c=small()?5:10,d=tiles(intro,{c,rows:Math.ceil(innerHeight/(innerWidth/c)),shades:['#1951fc','#0b2cb1','#3781fc','#1240d6','#2a62e8'],lo:1,cls:''}),E='cubic-bezier(.3,1,.4,1)',sq=[...d.children];
  sq.forEach((t,i)=>t.animate([{scale:0},{scale:1.01}],{duration:520,delay:rnd(i)*380,easing:E,fill:'both'}));
  intro.querySelector('b').animate([{transform:'scale(.2) rotate(-14deg)',opacity:0},{transform:'none',opacity:1}],{duration:650,delay:420,easing:'cubic-bezier(.2,1.7,.4,1)',fill:'both'});
  setTimeout(()=>{intro.style.background='none';intro.querySelector('b').animate([{transform:'none',opacity:1},{transform:'scale(1.3)',opacity:0}],{duration:320,fill:'both'});
    sq.forEach((t,i)=>t.animate([{scale:1.01},{scale:0}],{duration:480,delay:rnd(i+40)*420,easing:'cubic-bezier(.6,0,.8,.4)',fill:'both'}));setTimeout(()=>intro.remove(),950)},1450)}

const hero=$('#hero'),contact=$('#contact'),por=$('.portrait');
const field=[];
{const c=small()?5:10,h=tiles(hero,{c,rows:small()?12:8,shades:['#fff','#6cbcff','#3781fc','#cbe9fd'],lo:.02,hi:.26});$('#reed').after(h);field.push(h);
 field.push(tiles(contact,{c,rows:small()?20:12,shades:['#3781fc','#0b2cb1','#1240d6','#1951fc'],lo:.15,hi:.85,cls:'grow'}));
 field.push(tiles(por,{c:6,rows:6,shades:['#3781fc','#0b2cb1','#6cbcff','#1240d6'],lo:.1,hi:.7,cls:'grow'}))}
if(!calm){const io=new IntersectionObserver(es=>es.forEach(e=>{e.target.classList.toggle('live',e.isIntersecting);if(e.isIntersecting)e.target.classList.add('in')}));field.forEach(f=>io.observe(f))}

/* stepped edges */
const edges=[[hero,'var(--bg)',1],[$('#memos'),'var(--band)'],[$('#packs'),'var(--band)'],[$('#process'),'#0b2cb1'],[contact,'#1951fc']].map(([s,col,foot],k)=>{
  const e=document.createElement('div');e.className='edge-px';e.setAttribute('aria-hidden','true');e.style.setProperty('--e',col);const n=small()?9:17;
  e.innerHTML=Array.from({length:n},(_,i)=>`<i style="flex:${(.5+rnd(i+k*20)*1.6).toFixed(2)}"></i>`).join('');s.append(e);return{e,b:[...e.children],k}});
function drawEdges(h){edges.forEach(({e,b,k})=>{const r=e.getBoundingClientRect();if(r.top>h+50||r.bottom<-50||!r.height)return;const p=(h-r.bottom)/h;
  b.forEach((x,i)=>{const a=rnd(i+k*13),v=.5+.5*Math.sin(a*6.28+p*(2+a*5));x.style.transform=`scaleY(${(.06+.94*v*clamp(p*1.6+.35)).toFixed(3)})`})})}

/* the portrait leaves the phone in the hero and rolls down to the work */
const ball=document.createElement('div');ball.id='ball';ball.setAttribute('aria-hidden','true');ball.innerHTML='<img src="img/ball.webp" alt="" width="420" height="420">';document.body.append(ball);
const land=$('#land'),me=$('.me');let P=null;$$('#land path').forEach(p=>p.setAttribute('pathLength',1));
function place(){const m=me.getBoundingClientRect(),l=land.getBoundingClientRect(),y=scrollY;P={x0:m.left+m.width*.365-l.width/2,y0:m.top+y+m.height*.47-l.height/2,x1:l.left,y1:l.top+y};P.end=Math.max(200,P.y1-innerHeight*.45)}
function drawBall(){if(!P)return;const t=calm?1:clamp(scrollY/P.end),x=P.x0+(P.x1-P.x0)*t+Math.sin(t*Math.PI)*(small()?innerWidth*.16:innerWidth*.2)*(P.x1>innerWidth/2?-1:1),y=P.y0+(P.y1-P.y0)*t,s=clamp(t*9);
  ball.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${((1-t)*-720).toFixed(1)}deg) scale(${s.toFixed(3)})`;ball.style.visibility=s?'visible':'hidden';land.classList.toggle('on',t>.97)}

/* headings, divider lines, text */
const SH=['#1951fc','#6cbcff','#3781fc','#cbe9fd','#0b2cb1'];
$$('.pad h2').forEach((h,k)=>{const d=document.createElement('div');d.className='hd'+(calm?' still':'');h.before(d);d.append(h);d.insertAdjacentHTML('beforeend','<span class="dots" aria-hidden="true">'+Array.from({length:21},(_,i)=>`<i style="background:${SH[Math.floor(rnd(i+k)*5)]};--w:${(-rnd(i+k*7)*2.8).toFixed(2)}s"></i>`).join('')+'</span>')});
const chip='M4 23a10 10 0 0 1 10-10h8a8 8 0 0 1 0 16h-6a5 5 0 0 1 0-10M42 23a10 10 0 0 1-10 10h-8';
const rules=['#cases','#words'].map(s=>{const r=document.createElement('div');r.className='rule';r.setAttribute('aria-hidden','true');r.innerHTML=`<svg viewBox="0 0 184 46">${[0,46,92,138].map((x,i)=>`<path transform="translate(${x}) rotate(${i%2*180} 23 23)" d="${chip}"/>`).join('')}</svg><u></u>`;$(s).prepend(r);return r});
if(!calm){
  const rv=$$('.hd,#social .head h2,#social .head p,.lead,#memos .two>div:first-child>:is(h2,.big,p),.svc,.sh,.idrow>div,.pk,.pkx>div,.why,#about h2,#about p,.trio>div,.steps li,#tempty,#light h3,#contact h2,#contact .two>div>p,#brief');
  rv.forEach(e=>{const sib=e.matches('.svc,.pk,.trio>div,.steps li')?[...e.parentNode.children].indexOf(e):0;e.style.setProperty('--rd',sib*.09+'s');e.classList.add('rv')});
  view(rv,e=>{e.classList.add('in');setTimeout(()=>e.classList.add('done'),1900)});
  const fo=$$('.fold');fo.forEach((e,i)=>{e.style.setProperty('--rd',i%(small()?2:4)*.1+'s');e.classList.add('pre')});view(fo,e=>e.classList.remove('pre'),{rootMargin:'0px 0px 60px 0px'});
  view([$('#peek')],e=>e.classList.add('in'));
  /* touch screens have no hover: what sits mid-screen opens by itself */
  if(matchMedia('(hover:none)').matches){const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('mid',e.isIntersecting)),{rootMargin:'-42% 0px -42% 0px'});$$('.fold,.svc').forEach(e=>io.observe(e))}
}

let due=true,size=true;
function frame(){if(size){size=false;place();due=true}
  if(due){due=false;const h=innerHeight;drawEdges(h);drawBall();
    if(!calm){rules.forEach(r=>{const b=r.getBoundingClientRect();if(b.top<h*1.1&&b.bottom>-50)r.style.setProperty('--l',ease(clamp((h-b.top)/(h*.55))).toFixed(3))});
      const b=por.getBoundingClientRect();if(b.top<h&&b.bottom>0)por.style.setProperty('--up',(1-(1-clamp((h-b.top)/(h*.6)))**3).toFixed(3))}}
  requestAnimationFrame(frame)}
addEventListener('scroll',()=>due=true,{passive:true});addEventListener('resize',()=>size=true);
new ResizeObserver(()=>size=true).observe($('#top'));new MutationObserver(()=>size=true).observe(document.documentElement,{attributeFilter:['dir','lang']});
document.fonts?.ready.then(()=>size=true);requestAnimationFrame(frame);
}
