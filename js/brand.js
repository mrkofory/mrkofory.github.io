/* identity project: turn the mug, stamp the paper */
{
const {clamp,calm}=self.KMO,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const sp=$('#spin'),cv=sp.querySelector('canvas'),cx=cv.getContext('2d'),N=36,fr=[];let a=0,v=0,down=null,seen=false,last=-1,idle=0;
const draw=()=>{let i=((Math.round(a)%N)+N)%N;if(i==last)return;const im=fr[i];if(!im?.complete||!im.naturalWidth)return;last=i;cx.clearRect(0,0,640,600);cx.drawImage(im,0,0);sp.setAttribute('aria-valuenow',i)};
const load=()=>{if(fr.length)return;for(let i=0;i<N;i++){const im=new Image;im.onload=()=>{last=-1;draw()};im.src=`img/id/spin/${String(i).padStart(2,'0')}.webp`;fr.push(im)}};
new IntersectionObserver((es,io)=>{if(es[0].isIntersecting){io.disconnect();load()}},{rootMargin:'900px'}).observe(sp);
new IntersectionObserver(es=>{seen=es[0].isIntersecting;if(seen)requestAnimationFrame(tick)}).observe(sp);
let t0=0;function tick(n){if(!seen)return;const d=Math.min(50,n-t0);t0=n;if(down==null){a+=v*d;v*=Math.exp(-d/380);if(!calm&&n>idle)a+=d*.0065}draw();requestAnimationFrame(tick)}
sp.onpointerdown=e=>{down=e.clientX;v=0;sp.setPointerCapture(e.pointerId)};
sp.onpointermove=e=>{if(down==null)return;const d=(e.clientX-down)/sp.clientWidth*N*1.1;down=e.clientX;a-=d;v=-d/16;draw()};
sp.onpointerup=sp.onpointercancel=()=>{down=null;idle=performance.now()+2500};
sp.onkeydown=e=>{const d=e.key=='ArrowRight'?-1:e.key=='ArrowLeft'?1:0;if(d){e.preventDefault();a=Math.round(a)+d;idle=performance.now()+2500;draw()}};

const sheet=$('#sheet'),tool=$('#tool'),desk=$('#desk'),btns=$$('[data-st]');let pick=btns[0],busy=false;
const at=(x,y,up)=>{const w=tool.offsetWidth,h=tool.offsetHeight;return`translate(${x-w*.5}px,${y-h*.674-up}px)`};
const rest=()=>at(desk.clientWidth*.8,desk.clientHeight*.3,0);
const settle=()=>{tool.style.transform=rest()};
function press(px,py){if(busy)return;const im=new Image,big=pick.dataset.tool=='round';im.src=`img/id/${pick.dataset.st}.webp`;im.alt='';im.style.cssText=`left:${px*100}%;top:${py*100}%;width:${big?33:30}%;rotate:${(Math.random()*24-12).toFixed(1)}deg;opacity:0`;sheet.append(im);while(sheet.children.length>14)sheet.firstChild.remove();
  const r=im.getBoundingClientRect(),d=desk.getBoundingClientRect(),x=r.x+r.width/2-d.x,y=r.y+r.height/2-d.y;
  if(calm){im.style.opacity=.94;return}
  busy=true;const m=tool.animate([{transform:rest()},{transform:at(x,y,70),offset:.42},{transform:at(x,y,0),offset:.58,easing:'linear'},{transform:at(x,y,0),offset:.68},{transform:at(x,y,80),offset:.82},{transform:rest()}],{duration:1150,easing:'cubic-bezier(.5,0,.3,1)'});
  setTimeout(()=>im.style.opacity=.94,690);m.onfinish=m.oncancel=()=>busy=false}
sheet.onclick=e=>{const k=e.detail?[e.offsetX/sheet.clientWidth,e.offsetY/sheet.clientHeight]:[.2+Math.random()*.6,.25+Math.random()*.5];press(clamp(k[0],.12,.88),clamp(k[1],.16,.84))};
btns.forEach(b=>b.onclick=()=>{btns.forEach(x=>x.setAttribute('aria-pressed',x==b));pick=b;tool.src=`img/id/${b.dataset.tool}.webp`});
$('#wipe').onclick=()=>{sheet.replaceChildren()};
new ResizeObserver(settle).observe(desk);tool.addEventListener('load',settle);settle();
if(!calm)new IntersectionObserver((es,io)=>{if(!es[0].isIntersecting)return;io.disconnect();setTimeout(()=>press(.3,.42),900)},{threshold:.6}).observe(desk);
}
/* logo animation */
{
const {calm}=self.KMO,box=document.querySelector('#lgo'),inn=box.querySelector('.in'),btn=document.querySelector('#lgr');let an=[],svg;
const OUT='cubic-bezier(.2,.8,.2,1)',POP='cubic-bezier(.3,1.7,.5,1)',IO='cubic-bezier(.6,0,.3,1)';
const go=(e,k,delay,duration,easing=OUT,o={})=>an.push(e.animate(k,{delay,duration,easing,fill:'both',...o}));
const all=i=>svg.querySelectorAll(`[data-i="${i}"]`),mid=e=>{const r=e.getBBox();return`${r.x+r.width/2}px ${r.y+r.height/2}px`};
const pop=(i,at,d=520,from='scale(0)')=>all(i).forEach(e=>{e.style.transformOrigin=mid(e);go(e,[{transform:from},{transform:'none'}],at,d,POP)});
const write=(i,at,d)=>{const p=svg.querySelector(`#lm${i} path`);p.style.strokeDasharray='1 1.2';all(i).forEach(e=>{e.setAttribute('mask',`url(#lm${i})`)});go(p,[{strokeDashoffset:1.1},{strokeDashoffset:0}],at,d,IO);an.at(-1).onfinish=()=>all(i).forEach(e=>e.removeAttribute('mask'))};
const line=(i,at,d=380)=>all(i).forEach(e=>{e.setAttribute('pathLength',1);e.style.strokeDasharray='1 1.2';go(e,[{strokeDashoffset:1.1,visibility:'hidden'},{strokeDashoffset:1.05,visibility:'visible',offset:.02},{strokeDashoffset:0,visibility:'visible'}],at,d)});
function play(){an.forEach(a=>{a.onfinish=null;a.cancel()});an=[];
  const sy=svg.querySelector('.sy'),k=[...sy.firstElementChild.children],C='100px 100px';
  sy.style.transformOrigin='420px 340px';
  go(sy,[{opacity:1,transform:'none'},{opacity:1,transform:'rotate(-25deg) scale(1.06)',offset:.25},{opacity:1,transform:'translate(175.2px,-241.7px) rotate(360deg) scale(.146)',offset:.97},{opacity:0,transform:'translate(175.2px,-241.7px) rotate(360deg) scale(.146)'}],1750,900,IO);
  [0,1,2,3,4,5,6].forEach((i,n)=>{k[i].style.transformOrigin=C;const L=[0,1,6].includes(i);go(k[i],[{transform:`rotate(${L?180:-180}deg) scale(0)`},{transform:'none'}],[620,540,620,540,420,300,300][i],820)});
  k[7].style.transformOrigin=C;go(k[7],[{transform:'translateY(-190px) scale(.5)'},{transform:'translateY(0) scale(1.2,.78)',offset:.55,easing:'ease-out'},{transform:'scale(.92,1.1)',offset:.75},{transform:'none'}],0,620,'cubic-bezier(.5,0,.9,.6)');
  k.slice(8).forEach((e,n)=>{e.style.transformOrigin='0 0';const r=e.getBBox();if(e.tagName=='g')go(e,[{opacity:0},{opacity:1}],1150+n*70,200);else{e.style.transformOrigin=`${r.x+r.width/2}px ${r.y+r.height/2}px`;go(e,[{transform:'scale(0)'},{transform:'none'}],1150+n*70,380,POP)}});
  for(const i of[1,2,3,4,5,6])all(i).forEach(e=>{e.style.transformOrigin='595.2px 98.3px';go(e,[{transform:'scale(1.5)',opacity:0},{transform:'scale(1.35)',opacity:1,offset:.15},{transform:'none',opacity:1}],2600,450,POP)});
  write(9,2450,430);pop(13,2780);write(8,2700,1250);line(10,3050);line(7,3650);write(11,3700,720);pop(12,4150);
  all(0).forEach(e=>{e.style.transformOrigin='609.9px 66px';go(e,[{transform:'translateY(-120px)',opacity:0},{opacity:1,offset:.2},{transform:'scale(1.25,.7)',offset:.6},{transform:'translateY(-14px)',offset:.8},{transform:'none',opacity:1}],2750,620,'ease-in')});
  write(16,3250,430);write(14,3450,1350);line(15,4250);write(22,4550,560);pop(17,4950);line(23,4700);
  [18,19,20,21].forEach((i,n)=>pop(i,4800+n*90,460));
  [25,29,28,30,33,32,35,34,31,27,26,24].forEach((i,n)=>pop(i,5050+n*55,420,'translateY(30px) scale(0)'));
  go(svg.querySelector('.ft').parentNode,[{transform:'none'},{transform:'scale(1.035)',offset:.4},{transform:'none'}],5900,600)}
self.KLOGO={play:()=>play(),all:()=>an};
fetch('img/id/logo.svg').then(r=>r.ok?r.text():Promise.reject()).then(x=>{const d=new DOMParser().parseFromString(x,'image/svg+xml').documentElement;inn.replaceChildren(document.importNode(d,true));svg=inn.firstElementChild;btn.onclick=play;
  if(calm)return;play();an.forEach(a=>a.pause());
  new IntersectionObserver((e,io)=>{if(e[0].isIntersecting){io.disconnect();an.forEach(a=>a.play())}},{threshold:.45}).observe(box);
  if(matchMedia('(hover:hover)').matches){box.onpointermove=e=>{const r=box.getBoundingClientRect();inn.style.transform=`rotateY(${((e.clientX-r.x)/r.width-.5)*18}deg) rotateX(${(.5-(e.clientY-r.y)/r.height)*14}deg)`};box.onpointerleave=()=>inn.style.transform=''}
}).catch(()=>btn.hidden=true);
}
