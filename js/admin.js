/* لوحة الإدارة، بتظهر لصاحب الموقع بس. القايمة بتتحفظ جوه index.html نفسه عشان أي زائر يشوفها.
   على claude.ai: الصور assets، والحفظ نسخة جديدة من الصفحة.
   على الاستضافة المستقلة: افتح الموقع وفي آخره #admin، والحفظ commit واحد على مستودع GitHub بمفتاح صاحب الموقع. */
(async()=>{
const $=(s,r=document)=>r.querySelector(s),{ALL,D0,sm}=self.KADM,btn=$('#admb'),dlg=$('#adm');
const store=self.claude?.use?await onClaude():await onGithub();if(!store)return;

async function onClaude(){
  const [assets,art]=await Promise.all([claude.use('assets'),claude.use('artifact')]).catch(()=>[]);if(!assets||!art)return;
  return{upload:async b=>(await assets.upload(b)).id,save:async edit=>{
    const res=await fetch('page.txt',{cache:'no-store'}),t=res.ok?await res.text():'';if(t.split('__DATA__').length!=2)throw Error('page');
    await art.publish(t.replace('__DATA__',()=>pack(edit(D0))))}}}

async function onGithub(){
  const mem=(k,v)=>{try{if(v===undefined)return localStorage[k]||'';v?localStorage[k]=v:delete localStorage[k]}catch(e){return''}};
  let tok=mem('kGhToken'),repo=mem('kGhRepo');
  if(!tok&&location.hash!='#admin'){addEventListener('hashchange',()=>location.hash=='#admin'&&location.reload(),{once:true});return}
  const api=async(p,body,method)=>{const r=await fetch(`https://api.github.com/repos/${repo}${p}`,{method:method||(body?'POST':'GET'),cache:'no-store',headers:{Authorization:'Bearer '+tok,Accept:'application/vnd.github+json'},body:body&&JSON.stringify(body)});
    if(!r.ok){const e=Error('github');e.code={401:'gh_token',403:'gh_token',404:'gh_token',409:'conflict',422:'conflict'}[r.status]||'gh';throw e}return r.json()};
  if(!tok){
    const m=location.hostname.match(/^(.+)\.github\.io$/),seg=location.pathname.split('/')[1],guess=repo||(m?`${m[1]}/${seg&&!seg.includes('.')?seg:location.hostname}`:$('meta[name=repo]')?.content||'');
    dlg.innerHTML=`<form class="in" id="ghf"><button type="button" class="x" aria-label="إغلاق">×</button><h2>دخول الإدارة</h2><p>المفتاح بيتحفظ على الجهاز ده بس.</p><div class="new"><div class="fl one"><label>المستودع على GitHub<input id="gh-repo" dir="ltr" placeholder="username/repo" autocomplete="off" required></label><label>المفتاح (token)<input id="gh-pass" type="password" dir="ltr" autocomplete="off" required></label></div></div><div class="bar"><p role="status"></p><button class="btn">دخول</button></div></form>`;
    $('#gh-repo').value=guess;dlg.showModal();$('.x',dlg).onclick=()=>dlg.close();
    await new Promise(ok=>$('#ghf').onsubmit=async e=>{e.preventDefault();const p=$('.bar p',dlg);p.textContent='بتأكد من المفتاح…';repo=$('#gh-repo').value.trim().replace(/^https:\/\/github\.com\//,'').replace(/(\.git)?\/?$/,'');tok=$('#gh-pass').value.trim();
      try{const r=/^[\w.-]+\/[\w.-]+$/.test(repo)?await api(''):null;if(!r?.permissions?.push)throw 0;mem('kGhToken',tok);mem('kGhRepo',repo);dlg.close();ok()}catch(x){p.textContent='المفتاح أو اسم المستودع مش مظبوط، أو المفتاح مالوش صلاحية تعديل.'}});
    history.replaceState(null,'',location.pathname);setTimeout(()=>btn.click())}
  const files=[];const b64=b=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(b)});
  return{logout(){mem('kGhToken','');location.reload()},
    upload:async b=>{const {sha}=await api('/git/blobs',{content:await b64(b),encoding:'base64'}),id=`up/${sha.slice(0,16)}.${b.type=='image/webp'?'webp':'jpg'}`;files.push({path:'img/'+id,mode:'100644',type:'blob',sha});return id},
    save:async edit=>{
      const br=(await api('')).default_branch,head=(await api('/git/ref/heads/'+br)).object.sha,base=(await api('/git/commits/'+head)).tree.sha;
      const raw=(await api('/contents/index.html?ref='+head)).content,old=new TextDecoder().decode(Uint8Array.from(atob(raw.replace(/\s/g,'')),c=>c.charCodeAt(0)));
      const re=/(<script type="application\/json" id="data">)([\s\S]*?)(<\/script>)/,m=old.match(re);if(!m)throw Error('page');
      const data=pack(edit({add:[],hide:[],...JSON.parse(m[2])})),html=old.replace(re,(_,a,x,z)=>a+data+z);
      const tree=await api('/git/trees',{base_tree:base,tree:[...files,{path:'index.html',mode:'100644',type:'blob',content:html}]});
      const cm=await api('/git/commits',{message:'تحديث التصميمات من لوحة الإدارة',tree:tree.sha,parents:[head]});
      await api('/git/refs/heads/'+br,{sha:cm.sha},'PATCH');
      say('اتحفظ. الموقع بيتحدّث، وده بياخد حوالي دقيقة…');
      for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,5000));const t=await fetch('index.html?t='+Date.now(),{cache:'no-store'}).then(r=>r.text()).catch(()=>'');if(t.includes(data))break}
      location.reload()}}}
function pack(d){return JSON.stringify(d).replace(/</g,'\\u003c')}
const hide=new Set(D0.hide.map(Number)),was=[...hide].sort().join();let news=[],busy=false;
btn.hidden=false;
dlg.innerHTML=`<div class="in"><button class="x" aria-label="إغلاق">×</button><h2 id="admt">إدارة التصميمات</h2>
<label class="drop"><b>ضيف تصميمات جديدة</b><span>دوس هنا أو اسحب الصور. ينفع أكتر من صورة مرة واحدة.</span><input type="file" id="file-new" accept="image/*" multiple></label>
<div id="news"></div><h3>التصميمات الموجودة</h3><div class="lst"></div>
<div class="bar"><p role="status"></p><button class="btn" id="adms">احفظ التعديلات</button></div></div>`;
const say=t=>$('.bar p',dlg).textContent=t,save=$('#adms');
const dirty=()=>news.length>0||[...hide].sort().join()!=was;
function state(){const n=news.length;save.disabled=busy||!dirty();if(!busy)say(!dirty()?'مافيش تعديلات لسه.':n?`${n} تصميم جديد مستني الحفظ.`:'في تعديلات مستنية الحفظ.')}
$('.lst',dlg).innerHTML=ALL.map(w=>`<div class="it" data-id="${w.id}"><img src="${sm(w)}" alt="" loading="lazy"><span>${w.ar[0]}</span><button></button></div>`).join('');
function paint(){dlg.querySelectorAll('.it').forEach(e=>{const o=hide.has(+e.dataset.id);e.classList.toggle('off',o);$('button',e).textContent=o?'رجّعه':'شيله'});state()}
$('.lst',dlg).onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;const i=+b.parentNode.dataset.id;hide.has(i)?hide.delete(i):hide.add(i);paint()};
btn.onclick=()=>{dlg.showModal();paint()};
if(store.logout){const o=document.createElement('button');o.className='rm out';o.textContent='خروج من الإدارة';o.onclick=store.logout;$('.lst',dlg).after(o)}
$('.x',dlg).onclick=()=>dlg.close();dlg.oncancel=e=>{if(busy)e.preventDefault()};

async function add(files){for(const f of files){const u=URL.createObjectURL(f),im=new Image;im.src=u;
  try{await im.decode()}catch(e){say(`«${f.name}» مش صورة أقدر أفتحها. جرّب JPG أو PNG.`);continue}
  const r=im.naturalWidth/im.naturalHeight,k=r>1.6?'yt':r>1.25?'memo':'post',n=news.length?Math.max(...news.map(x=>x.n))+1:1,el=document.createElement('div');el.className='new';
  el.innerHTML=`<img alt=""><div class="fl"><label>النوع<select id="n-k${n}"><option value="post">سوشيال ميديا</option><option value="yt">غلاف يوتيوب</option><option value="memo">مذكرة</option></select></label><label>اسم التصميم<input id="n-t${n}" maxlength="80"></label><label>العميل أو المادة<input id="n-c${n}" maxlength="80"></label><label>الاسم بالإنجليزي (اختياري)<input id="n-e${n}" maxlength="80" dir="ltr"></label><label>العميل بالإنجليزي (اختياري)<input id="n-d${n}" maxlength="80" dir="ltr"></label><label class="ck"><input type="checkbox" id="n-s${n}">اعرضه في العرض الكبير</label><button class="rm">إلغاء الصورة دي</button></div>`;
  $('img',el).src=u;const it={n,el,im,r};news.push(it);const q=p=>$(`#n-${p}${n}`,el);it.q=q;q('k').value=k;
  const ck=()=>q('s').closest('label').hidden=q('k').value!='post';ck();q('k').onchange=ck;
  $('.rm',el).onclick=()=>{if(busy)return;news=news.filter(x=>x!=it);el.remove();URL.revokeObjectURL(u);state()};
  $('#news').append(el);state()}}
const inp=$('#file-new'),drop=$('.drop',dlg);inp.onchange=()=>{const f=[...inp.files];inp.value='';add(f)};
drop.ondragover=e=>{e.preventDefault();drop.classList.add('on')};drop.ondragleave=()=>drop.classList.remove('on');drop.ondrop=e=>{e.preventDefault();drop.classList.remove('on');add(e.dataTransfer.files)};

/* crop is [x,y,w,h] as fractions; Safari cannot write webp, so fall back to jpeg */
function canvas(im,max,[x,y,w,h]=[0,0,1,1]){const W=im.naturalWidth*w,H=im.naturalHeight*h,s=Math.min(1,max/Math.max(W,H)),k=document.createElement('canvas');k.width=Math.max(1,Math.round(W*s));k.height=Math.max(1,Math.round(H*s));const g=k.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,k.width,k.height);g.imageSmoothingQuality='high';g.drawImage(im,im.naturalWidth*x,im.naturalHeight*y,W,H,0,0,k.width,k.height);return k}
const toBlob=(k,t,q)=>new Promise(r=>k.toBlob(r,t,q));
async function up(k,q=.86){let b=await toBlob(k,'image/webp',q);if(!b||b.type!='image/webp')b=await toBlob(k,'image/jpeg',q);
  try{return await store.upload(b)}catch(e){if(e.code!='store_unavailable')throw e;await new Promise(r=>setTimeout(r,1500));return store.upload(b)}}
const why={gh_token:'المفتاح انتهى أو مالوش صلاحية تعديل. اخرج وادخل بمفتاح جديد.',not_writer:'الحساب ده مش مسموحله يعدّل الموقع.',not_granted:'الحساب ده مش مسموحله يعدّل الموقع.',conflict:'الموقع اتعدّل من مكان تاني. الصفحة هتتحدّث، وبعدها جرّب تاني.',rate_limited:'حفظت كتير ورا بعض. استنى دقيقة وجرّب تاني.',quota_or_state:'مساحة الصور خلصت.'};
save.onclick=async()=>{if(busy||!dirty())return;
  for(const x of news)if(!x.q('t').value.trim()){say('اكتب اسم التصميم الأول.');x.q('t').focus();return}
  busy=true;save.disabled=true;news.forEach(x=>x.el.inert=true);
  try{const list=[];
    for(const [i,x] of news.entries()){say(`برفع ${i+1} من ${news.length}…`);
      if(!x.done){const kind=x.q('k').value,v=p=>x.q(p).value.trim(),t=v('t'),cl=v('c');
        const o={id:0,kind,ar:[t,cl],en:[v('e')||t,v('d')||cl],r:+x.r.toFixed(3),stage:kind=='post'&&x.q('s').checked};
        o.big=await up(canvas(x.im,kind=='memo'?1700:1400));o.sm=await up(canvas(x.im,720),.8);
        const tiny=document.createElement('canvas');tiny.width=tiny.height=20;tiny.getContext('2d').drawImage(canvas(x.im,200),0,0,20,20);o.blur=tiny.toDataURL('image/jpeg',.6);
        if(kind=='memo'&&x.r>1.15){o.f=await up(canvas(x.im,1200,[0,0,.5,1]));o.b=await up(canvas(x.im,1200,[.5,0,.5,1]))}
        x.done=o}
      list.push(x.done)}
    say('بحفظ…');
    /* applied to the stored list, so a save from another device is kept */
    const h0=new Set(D0.hide.map(Number));
    await store.save(d=>{let id=Math.max(1000,...ALL.map(w=>w.id),...d.add.map(a=>+a.id));const h=new Set(d.hide.map(Number));ALL.forEach(({id:i})=>{if(hide.has(i)!=h0.has(i))hide.has(i)?h.add(i):h.delete(i)});return{add:[...d.add,...list.map(o=>({...o,id:++id}))],hide:[...h]}});
    say('اتحفظ. الصفحة بتتحدّث دلوقتي.');news=[];
  }catch(e){busy=false;news.forEach(x=>x.el.inert=false);save.disabled=false;say(why[e.code]||'الحفظ ماتمّش. اتأكد من النت وجرّب تاني.')}
};
})();
