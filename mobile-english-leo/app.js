'use strict';
const STATIC=true;
let familyStore='';
const $=id=>document.getElementById(id);

// Google Analytics 4: event tracking (safe if GA4 is unavailable or blocked)
function trackEvent(name, params={}) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', name, params);
  }
}
const books=[
 {id:'shopping',scene:'超市',badge:'暖心帮手',title:'超市大采购',en:'Let’s Go Shopping!',sub:'购物篇 · 超市大采购',desc:'推上购物车，找到牛奶、香蕉和面包！',cover:2},
 {id:'cooking',scene:'厨房',badge:'分享小厨师',title:'一起做松饼',en:'Let’s Make Pancakes!',sub:'厨房篇 · 一起做松饼',desc:'跟着爸爸妈妈，做一份香喷喷的松饼！',cover:0},
 {id:'animals',scene:'农场',badge:'倾听小伙伴',title:'农场奇遇',en:'On the Farm',sub:'动物篇 · 农场奇遇',desc:'和小动物交朋友，听听它们的英文名字！',cover:5},
 {id:'school',scene:'校园',badge:'友爱小伙伴',title:'新同学，一起画吧！',en:'Let\'s Draw Together!',sub:'校园篇 · 新同学，一起画吧！',desc:'借出一支小铅笔，交到一个新朋友。',cover:5,fresh:true,headline:'新同学，<wbr>一起画吧！'},
 {id:'tomato',scene:'厨房',badge:'贴心小帮厨',title:'西红柿炒鸡蛋上桌啦！',en:'Tomatoes and Eggs',sub:'厨房篇 · 西红柿炒鸡蛋上桌啦！',desc:'我洗番茄，爸爸掌勺，晚饭开动啦！',cover:4,fresh:true,headline:'西红柿炒鸡蛋<wbr>上桌啦！'}
];
// Only public books have 6-page card blocks. The private book always comes last.
const VIP=books.length,order=[3,4,2,1,0],slides=order.slice(),views=['','games','favorites','growth','shop','review'];
let scene='全部',review=null;
const themes=['全部','校园','厨房','农场','超市'];

const navbar=['绘本馆','游戏屋','收藏','成长','星星商店'];
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const img=c=>c.picture||'./media/'+c.key+'.jpg';
const getCard=(i,j)=>i===VIP?books[i].scenes[j]:cards[i*6+j];

const icons=['home','wand','heart','paw','shop'];
const init=()=>({bookIds:books.map(b=>b.id),log:{days:[],words:{}},progress:books.map(b=>({page:0,score:0,played:0,heard:Array(b.id==='family'?7:6).fill(0),fav:false})),last:3,started:false,owned:[],wearing:null,kid:null});
function localGet(k){try{return localStorage.getItem(k)}catch{return null}}
function localPut(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch{toast('浏览器未开启本地储存，关闭后进度会丢失。')}}
// Keep progress by stable book id. Import the previous three titles and the
// fourth (VIP) slot without moving private progress into the new campus story.
function migrate(old,family=false){
 const fresh=init();
 if(!Array.isArray(old?.progress))return fresh;
 const ids=Array.isArray(old.bookIds)?old.bookIds:['shopping','cooking','animals',...(family&&old.progress.length===4?['family']:['school','tomato','family'])];
 const d={...fresh,...old,bookIds:fresh.bookIds,kid:null};
 d.progress=books.map((b,i)=>{
  const p=old.progress[ids.indexOf(b.id)],empty=fresh.progress[i];
  if(!Array.isArray(p?.heard))return empty;
  return {...empty,...p,heard:empty.heard.map((_,j)=>(p.heard[j]||0)&3),page:Math.min(empty.heard.length-1,Math.max(0,p.page|0))};
 });
 const last=books.findIndex(b=>b.id===ids[old.last]);
 d.last=last<0?3:last;
 d.log={days:Array.isArray(old.log?.days)?old.log.days:[],words:old.log?.words||{}};
 return d
}
function guest(){
 const state=init();
 try{
  const old=JSON.parse(localGet('yaya-guest'));
  if(old?.progress)return migrate(old);
  books.forEach((b,i)=>{state.progress[i].page=Math.max(0,Math.min(5,Number(localGet('mobile-english-'+b.id+'-progress-six')??(i===0?[0,1,1,2,3,4,5][+localGet('mobile-english-shopping-progress')]:0))||0))});
 }catch{}
 return state;
}

let data=guest(),signed=false,version=0,pending=false,saving=false,filter=0,slide=0,ready=false;
let homeMascot='',active='',book=2,page=0,slow=localGet('slow')==='1',zh=localGet('zh')==='1',timer,installPrompt,quizSet,quizBusy=false;
let player,seq=0,automatic=false,rec,recordings={},recTimer,recRequest=0;
const pages=p=>p.heard.filter(v=>v===3).length;
const finished=p=>p.score===3;
const touched=p=>p.heard.some(Boolean);
const coins=()=>income(data)-data.owned.length*5;
const name=()=>signed?'小主角':'小探险家';
const avatar=()=>ico('user',21);
const lengthOf=i=>i===VIP?7:6;
const allPages=()=>Array.from({length:lengthOf(book)},(_,j)=>j);
const sound=(c,k)=>c.audio?c.audio[k]:'./media/'+c.key+'-'+k+'.mp3';
const sticker=()=>data.wearing==null?'':'<span class="sticker">'+stickers[data.wearing]+'</span>';
function toast(s){clearTimeout(timer);$('notice').textContent=s;$('notice').classList.add('on');timer=setTimeout(()=>$('notice').classList.remove('on'),3100)}
function mix(to,from,carry){
  mergeLog(to,from);
  for(let i=0;i<Math.min(to.progress.length,from.progress.length);i++){
    const a=to.progress[i],b=from.progress[i];
    a.heard=a.heard.map((v,j)=>v|b.heard[j]);a.score=Math.max(a.score,b.score);a.played=(a.played|b.played)&15;
    if(carry){a.fav=a.fav||b.fav;if(touched(b))a.page=b.page}
  }
  const budget=Math.floor(income(to)/5);
  to.owned=[...new Set([...to.owned,...from.owned])].slice(0,budget);
  if(carry&&from.started){to.started=true;to.last=from.last}
  if(!to.owned.includes(to.wearing))to.wearing=carry?from.wearing:null;
  if(!to.owned.includes(to.wearing))to.wearing=null;
}
function save(){
  if(!signed){localPut('yaya-guest',JSON.stringify(data));return}
  if(STATIC){localPut(familyStore,JSON.stringify({data,version:++version}));return}
  pending=true;sync();
}
async function sync(){
  if(STATIC||saving||!pending||!signed)return;
  saving=true;
  try {
    while(pending){
      pending=false;
      const r=await fetch('/api/me',{method:'POST',headers:{'Content-Type':'application/json','X-Yaya':'1','X-Album-Key':ticket},keepalive:true,body:JSON.stringify({version,data})});
      if(r.status===409){
        const other=await r.json();version=other.version;mix(data,other.data,false);pending=true;continue
      }
      if(!r.ok)throw Error();
      version=(await r.json()).version;
    }
  }catch{pending=true;toast('进度暂未同步，请检查网络后重试。')}
  finally{saving=false}
}
window.addEventListener('online',sync);
function head(){
  $('head').innerHTML=`<div class="wrap bar"><a href="#" class="brand"><img alt="" src="./img/book.svg"><span class="wordmark">leo<sup>™</sup></span><span class="brand-name">小狮星绘本馆</span></a>
   <nav class="nav">${views.slice(0,navbar.length).map((k,i)=>`<a href="#${k}" class="${(active==='reader'||active==='quiz'?'':active)===k||(active==='review'&&k==='growth')?'selected':''}">${ico(icons[i],21,active===k&&i!==1&&i!==4)}${navbar[i]}</a>`).join('')}</nav>
   <div class="userzone"><button class="money" data-do="wallet" aria-label="星星币余额 ${coins()}">${coin}<b>${coins()}</b></button>
   ${signed?`<button class="vipbtn" data-do="vip">${ico('crown',19,true)} VIP<span> 绘本</span></button><button class="round account" data-do="account" aria-label="我的账号">${avatar()}</button>`:`<button class="login" data-do="login">${ico('user',19)}登录</button>`}</div>
  </div>`;
  $('foot').innerHTML=`<span class="signature"><b>leo™ 领导力学院 · 小狮星绘本馆</b><small>© 2026 Zhiyun Jenny Guan. All rights reserved.</small></span><div><button data-do="sharebook">${ico('share',17)}分享绘本</button><button data-do="install">${ico('phone',17)}添加至主屏幕</button></div>`;
}
function openBook(i,reset=false){
  if(!Number.isInteger(i)||i<0||i>=books.length)return;
  trackEvent('storybook_open', {book_id:books[i].id, book_title:books[i].title});
  go(i,reset?0:data.progress[i].page)
}
function go(i,n){
  const target=books[i].id+'/'+(n+1);
  trackEvent('storybook_page_open', {
    book_id:books[i].id,
    book_title:books[i].title,
    page_number:n+1
  });
  if(location.hash==='#'+target)render();else location.hash=target
}
function hero(){
 const i=slides[slide],b=books[i],p=data.progress[i];
 return `<section class="hero tone${i}${b.fresh?' new-hero':''}" aria-label="推荐绘本">
 <div class="hero-photo"><img src="${img(getCard(i,b.cover))}" alt="${b.title}" fetchpriority="high"></div>
 <div class="hero-info"><div class="badge">${ico('star',16,true)}${b.fresh?'新书':'今日推荐'} · ${b.scene}篇</div>
 <h1>${b.headline||b.title}${rays}</h1><p>${b.desc}</p>
 <button class="primary jumbo" data-do="open" data-v="${i}"><span class="playicon">${ico('play',20)}</span>${finished(p)?'再读一遍':touched(p)?'继续点读':'开始点读'}</button></div>
 <div class="dots">${slides.map((s,n)=>`<button data-do="slide" data-v="${n}" aria-label="推荐 ${books[s].title}" aria-pressed="${n===slide}"></button>`).join('')}</div></section>`;
}
function card(i){
 const b=books[i],p=data.progress[i],done=pages(p);
 return `<article class="bookcard">
  <button class="card-main" data-do="open" data-v="${i}" aria-label="${b.en} ${b.sub}">
  <div class="cover"><img alt="${b.title}" src="${i===VIP?b.scenes[b.cover].picture:'./img/'+b.id+'.jpg'}"><span class="count">${ico('book',15)} ${lengthOf(i)} 页 · ${lengthOf(i)} 词</span>${b.fresh?'<span class="fresh">新书</span>':''}</div>
  <div class="cardtext"><div class="row"><h3>${b.title}</h3><span class="pay ${finished(p)?'paid':''}">${finished(p)?ico('check',17)+' 通关':coin+' +10'}</span></div>
  <div class="row sub"><span lang="en">${b.en}</span><span>${finished(p)?'再读一遍':done===lengthOf(i)?'听音挑战':touched(p)?'继续学习':'开始学习'}</span></div>
  <div class="prog"><i style="width:${done/lengthOf(i)*100}%"></i></div></div></button>
  <button class="round fav ${p.fav?'liked':''}" data-do="fav" data-v="${i}" aria-label="${p.fav?'取消收藏':'收藏'}${b.title}" aria-pressed="${p.fav}">${ico('heart',21,p.fav)}</button></article>`;
}
function bookshelf(){
 const fav=active==='favorites';
 const list=order.filter(i=>{
   const p=data.progress[i];
   if(fav)return p.fav;
   if(scene!=='全部'&&books[i].scene!==scene)return false;
   return filter===0?i!==VIP:(filter===1?touched(p)&&!finished(p):finished(p))
 });
 $('app').innerHTML=`${fav?'':(signed&&filter===0?vipPanel():hero())+weekBar()}<div class="section-title"><h2>${fav?ico('heart',30,true):littleBook}${fav?'我的收藏':'场景绘本'}</h2>
 ${fav?'':`<div class="tabs">${['全部','学习中','已完成'].map((t,i)=>`<button data-do="filter" aria-pressed="${filter===i}" data-v="${i}">${t}</button>`).join('')}</div>`}</div>
 ${fav?'':`<div class="themerow"><div class="themes" role="group" aria-label="按场景筛选">${themes.map(t=>`<button data-do="theme" data-v="${t}" aria-pressed="${scene===t}">${t==='全部'?'所有场景':t}</button>`).join('')}</div><button class="level" data-do="level">L1 · 英语启蒙 ${ico('right',14)}</button></div>`}
 ${list.length?`<div class="grid shelf">${list.map(card).join('')}</div>`:empty(fav?'点一下封面上的爱心，把喜欢的绘本放进来吧！':filter===2?'这里还没有通关的绘本。听完每页，再来挑战听音找图吧。':'这里还没有正在学习的绘本，来挑一本吧！')}`;
}

function empty(s){return `<div class="empty"><img src="./img/book.svg" alt=""><p>${s}</p><button class="primary" data-do="all">去选绘本</button></div>`}
function render(){
 stopEverything();game=null;review=null;
 const bits=location.hash.slice(1).split('/'),i=books.findIndex(b=>b.id===bits[0]);
 active=views.includes(bits[0])?bits[0]:'';
 if(i!==-1){active=bits[1]==='listen'?'quiz':'reader';book=i;
  page=/^[1-7]$/.test(bits[1])&&Number(bits[1])<=lengthOf(i)?Number(bits[1])-1:data.progress[i].page;
  if(active==='quiz'&&pages(data.progress[i])<lengthOf(i)){active='reader';page=data.progress[i].heard.findIndex(n=>n!==3);history.replaceState(null,'','#'+books[i].id+'/'+(page+1))}
 }
 if($('modal').open)$('modal').close();
 head();
 document.body.dataset.view=active;
 companion();homeMascot=$('buddy').innerHTML;$('buddy').replaceChildren();
 if(active==='review')beginReview();else if(active==='games')gameRoute(bits);else if(active==='reader')reader();else if(active==='quiz')challenge();else if(active==='growth')growth();else if(active==='shop')storePage();else bookshelf();
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',render);
function popup(title,body,cl=''){
 const el=$('modal');el.className=cl;
 el.innerHTML=`<button class="round close" data-do="close" aria-label="关闭">${ico('x')}</button><h2 id="dialog-title">${title}</h2>${body}`;
 if(!el.open)el.showModal();
}
let ticket='',attempt=0,hiddenAt=0;
const bytes=base64=>{const b=atob(base64),a=new Uint8Array(b.length);for(let j=0;j<b.length;j++)a[j]=b.charCodeAt(j);return a};
async function access(password){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
 const material=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes(albumSalt),iterations:600000},key,512);
 return {
   code:Array.from(new Uint8Array(material,32),v=>v.toString(16).padStart(2,'0')).join(''),
   key:await crypto.subtle.importKey('raw',material.slice(0,32),'AES-GCM',false,['decrypt'])
 }
}
async function unlock(pack,key){
 const gz=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(pack.iv)},key,bytes(pack.blob));
 const album=await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
 const zh=[cards[0].zh,['购物车','爸爸推着购物车。'],...cards.slice(1,6).map(v=>v.zh)];
 if(album.scenes.length!==7)throw Error();
 album.scenes.forEach((c,j)=>{c.key='vip-'+j;c.zh=zh[j]});
 return album;
}
function login(){
 popup('家庭登录',`<p>输入原来的家庭密码，打开孩子和卡通家人一起出场的 VIP 购物篇。</p>
 <form id="entry"><label for="pass">家庭密码</label>
 <div class="passwrap"><input id="pass" name="family" type="password" autocomplete="current-password" required maxlength="128" spellcheck="false" autocapitalize="none" placeholder="请输入家庭密码"><button type="button" aria-label="显示密码" data-do="see">${ico('eye')}</button></div>
 <div id="error" role="status"></div>
 <button type="submit" class="primary wide" id="enter">登录并打开绘本</button></form><button class="quiet" data-do="close">继续看卡通版</button>`);
 $('entry').onsubmit=signIn;
 $('pass').focus()
}
async function signIn(e){
 e.preventDefault();
 const pass=$('pass'),btn=$('enter'),status=$('error'),n=++attempt;
 const pwd=pass.value.trim();
 if(btn.disabled||!pwd)return;
 btn.disabled=true;btn.textContent='正在打开家庭绘本…';status.textContent='';
 try{
   if(!crypto.subtle||!window.DecompressionStream){status.textContent='请用最新版 Safari 或 Chrome 浏览器打开。';return}
   const {key,code}=await access(pwd);
   const opts={method:'POST',headers:{'X-Album-Key':code},cache:'no-store'};
   const digest=STATIC?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code))),v=>v.toString(16).padStart(2,'0')).join(''):'';
   const res=STATIC?await fetch('./editions/'+digest+'.json',{cache:'no-store',referrerPolicy:'no-referrer'}):await fetch('/api/album',opts);
   if(n!==attempt)return;
   if(res.status===401||res.status===404){status.textContent='家庭密码不正确，请核对后再试。';pass.select();return}
   if(!res.ok)throw Error();
   const localKey='leo-vip-'+digest;
   const [album,me]=await Promise.all([res.json().then(p=>unlock(p,key)),STATIC?JSON.parse(localGet(localKey)||'null'):fetch('/api/load',opts).then(r=>r.ok?r.json():null).catch(()=>null)]);
   if(n!==attempt||!$('modal').open)return;
   pass.value='';
   const old=data;
   books.push({id:'family',en:'Let’s Go Shopping!',title:'我的购物篇',sub:'VIP · 家庭专属购物篇',badge:'家庭好搭档',scene:'超市',...album});
   order.push(VIP);
   signed=true;familyStore=localKey;ticket=STATIC?'':code;version=me?.version||0;
   data=migrate(me?.data,true);mix(data,old,!version);inheritPages();
   if(!version||old.started||old.progress.some(v=>v.fav||v.played))save();
   $('modal').close();filter=0;history.replaceState(null,'',location.pathname);render();
   toast('家庭绘本已解锁，欢迎回来！')
 }catch(err){status.textContent=navigator.onLine?'暂时无法打开，请检查网络并重试。':'需要联网打开家庭绘本。'}
 finally{btn.disabled=false;btn.textContent='登录并打开绘本'}
}
$('modal').addEventListener('close',()=>{attempt++;if($('modal').open)return;if($('reply'))stopAudio();$('modal').replaceChildren()});
function account(){
 popup('我的家庭',`<p>已解锁孩子专属的购物篇，共 7 页。</p>
 <button class="primary wide" data-do="vip">${ico('crown',20,true)} 我的专属绘本</button>
 <button class="soft wide" data-do="lock">锁定绘本并退出</button>
 ${pending?'<button class="quiet" data-do="retry">重新同步进度</button>':''}
 <p class="privacy">刷新页面或离开超过 5 分钟会自动锁定。专属照片和录音不会写入本地缓存。${STATIC?'家庭进度只保存在当前浏览器。':'登录后的家庭进度会同步。'}</p>`)
}
function lock(){
 if(!signed)return;
 stopEverything();signed=false;ticket='';document.body.style.visibility='hidden';
 for(const v of Object.values(recordings))URL.revokeObjectURL(v);
 $('app').replaceChildren();$('modal').replaceChildren();
 location.replace(location.pathname+'?locked=1')
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){hiddenAt=Date.now();if(signed)document.documentElement.classList.add('conceal')}
 else{if(signed&&hiddenAt&&Date.now()-hiddenAt>300000)lock();else document.documentElement.classList.remove('conceal')}
});
window.addEventListener('pageshow',e=>{if(e.persisted&&signed)lock()});
function vipPanel(){
 const p=data.progress[VIP];
 return `<section class="personal"><img alt="我的专属购物篇" src="${books[VIP].scenes[books[VIP].cover].picture}"><div><span class="vlabel">${ico('crown',20,true)} VIP · 家庭专属</span><h2>我的购物篇</h2><p>Let’s Go Shopping! · ${pages(p)} / 7 页</p></div>
 <button class="primary" data-do="open" data-v="${VIP}">${ico('play',19)}${touched(p)&&!finished(p)?'继续点读':'打开绘本'}</button>
 <button class="round ${p.fav?'liked':''}" aria-label="${p.fav?'取消收藏':'收藏'}家庭绘本" data-do="fav" data-v="${VIP}">${ico('heart',19,p.fav)}</button></section>`
}
function wallet(){
 popup('我的星星币',`<div class="balance">${coin}${coins()}</div><p>听完每页的单词和句子，再答对 3 道听音题，首次通关获得 10 枚。每本绘本的每种游戏首次完成再得 2 枚。</p>
 <div class="ledger">${order.map(i=>`<div class="row"><span>${books[i].title}</span><b>${finished(data.progress[i])?'+10':pages(data.progress[i])+' / '+lengthOf(i)+' 页'}</b></div>`).join('')}<div class="row"><span>游戏奖励</span><b>+${data.progress.reduce((n,p)=>n+wins(p)*2,0)}</b></div><div class="row"><span>装扮兑换</span><b>${data.owned.length?-data.owned.length*5:0}</b></div></div>
 <button class="primary wide" data-do="shop">去星星商店</button>`)
}
function stopAudio(){
 seq++;if(player){player.pause();player=null}
 for(const el of document.querySelectorAll('.playing'))el.classList.remove('playing')
}
function stopRec(discard=false){
 recRequest++;clearTimeout(recTimer);
 if(rec&&rec.state!=='inactive'){
  if(discard)rec.onstop=null;
  rec.stop();rec.stream.getTracks().forEach(t=>t.stop())
 }
 rec=null;
}
function stopEverything(){
 automatic=false;stopAudio();stopRec(true);quizBusy=false;
}
function toggleAutoplay(on){
 automatic=on;
 if($('auto')){$('auto').innerHTML=ico(on?'pause':'play',18)+(on?'停止连播':'自动连播');$('auto').classList.toggle('on',on)}
}
function speak(src,el,then,voice=false,onStarted){
 stopAudio();const id=seq;
 const fail=()=>{if(seq!==id)return;stopAudio();toggleAutoplay(false);toast('请再点一次播放，或使用下方播放器。');if($('fallback')){$('fallback').src=src;$('fallback').hidden=false}};
 const audio=player=new Audio(src);
 if(!voice)audio.playbackRate=slow?.85:1;
 if(el)el.classList.add('playing');
 audio.onended=()=>{if(id!==seq)return;player=null;el?.classList.remove('playing');then?.()};
 audio.onerror=fail;
 const playback=audio.play();
 if(playback&&typeof playback.then==='function')playback.then(()=>{if(id===seq)onStarted?.()}).catch(fail);
 else onStarted?.();
}
function hear(k,done){
 const i=book,j=page,c=getCard(i,j);
 if(rec)endRecording();
 speak(sound(c,k),$('listen'+k),()=>{
  const p=data.progress[i],was=p.heard[j];p.heard[j]|=1<<k;
  if(p.heard[j]===3){schedule(i,j);visitDay();save()}
  if(was!==p.heard[j]){
    if(p.heard[j]!==3)save();updateReader();
    if(p.heard[j]===3&&!automatic)toast(pages(p)===lengthOf(i)?'星星全部点亮，来听音挑战吧！':'点亮一颗星！')
  }
  if(done)done()
 },false,()=>trackEvent('english_audio_play',{book_id:books[i].id,book_title:books[i].title,page_number:j+1,content_type:k===0?'word':'sentence',content_text:k===0?c.word:c.line}));
}
function delayed(fn,ms){const stamp=seq;setTimeout(()=>{if(stamp===seq&&automatic)fn()},ms)}
function playSequence(){
 const c=getCard(book,page);
 const next=()=>delayed(()=>{
   if(page===lengthOf(book)-1){toggleAutoplay(false);toast('连播结束啦！');return}
   page++;history.replaceState(null,'','#'+books[book].id+'/'+(page+1));reader();toggleAutoplay(true);playSequence()
 },850);
 hear(0,()=>delayed(()=>hear(1,()=>{
   if(recordings[c.key])delayed(()=>speak(recordings[c.key],$('mine'),next,true),400);
   else next()
 }),480))
}
function updateReader(){
 const p=data.progress[book],lit=p.heard[page],n=pages(p);
 if(!$('steps'))return;
 $('steps').innerHTML=p.heard.map((v,i)=>`<button data-do="page" data-v="${i}" class="${v===3?'lit':''} ${i===page?'current':''}" aria-label="第 ${i+1} 页${v===3?' 已点亮':''}">${v===3?ico('star',19,true):i+1}</button>`).join('');
 for(let k=0;k<2;k++)$('listen'+k).classList.toggle('heard',!!(lit&(1<<k)));
 $('page-tip').textContent=n===lengthOf(book)?finished(p)?'已通关 · 再听听你的配音吧！':'集齐星星，去听音找图吧！':lit===3?'已点亮 '+n+' / '+lengthOf(book)+' 颗星':lit===1?'再听一遍句子就能点亮本页。':lit===2?'再听一遍单词就能点亮本页。':'点图片听单词，再听句子点亮星星。';
 $('challenge').hidden=n!==lengthOf(book);
}
function reader(){
 const p=data.progress[book],b=books[book],c=getCard(book,page);
 p.page=page;data.started=true;data.last=book;save();
 if(!signed)localPut('mobile-english-'+b.id+'-progress-six',String(page));
 const [x,y,w,h]=c.spot;
 $('app').innerHTML=`<section class="reading">
 <div class="reader-top row"><button class="tool" data-do="all">${ico('left')}全部绘本</button><div class="actions">
 <button class="mini ${slow?'on':''}" data-do="slow" aria-pressed="${slow}">${ico('clock',17)}${slow?'慢速 0.85×':'慢速 Slow'}</button><button class="mini" data-do="auto" id="auto">${ico('play',18)}自动连播</button></div></div>
 <div class="readbox"><div class="visual">
 <button class="photo" data-do="hear" data-v="0" aria-label="听单词 ${c.word}"><img src="${img(c)}" alt="${c.word}">${x?`<span class="hotspot" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></span>`:''}</button>
 <div class="reader-actions"><button data-do="sharepic" class="tool">${ico('share',17)}分享图片</button><button data-do="savepic" class="tool">${ico('download',17)}保存图片</button><button class="tool" data-do="install">${ico('phone',17)}添加至主屏幕</button></div>
 </div><div class="panel"><div class="row"><div class="btitle"><h2>${b.en}</h2><span>${b.sub} · ${page+1} / ${lengthOf(book)}</span></div>${sticker()}</div>
 <div class="stepbar" id="steps"></div>
 <button id="listen0" data-do="hear" data-v="0" class="speak word">${ico('sound',27)}<span lang="en">${c.word}</span>${ico('check',18)}</button>
 <button id="listen1" data-do="hear" data-v="1" class="speak sentence">${ico('sound',23)}<span lang="en">${c.line}</span>${ico('check',18)}</button>
 <audio hidden id="fallback" controls></audio>
 <div class="translate">${zh?'<span>'+c.zh[0]+' · '+c.zh[1]+'</span>':''}<button class="tool" data-do="zh">${ico('eye',17)}${zh?'收起中文':'看看中文'}</button></div>
 <div class="dial" id="dub"></div><div class="hint" id="page-tip" role="status"></div>
 <div class="row page-actions"><button class="soft" data-do="page" data-v="${page-1}" ${page===0?'disabled':''}>上一页</button>
 <button class="primary" data-do="page" data-v="${(page+1)%lengthOf(book)}">${page===lengthOf(book)-1?'再读一遍':'下一页'}</button></div>
 <button id="challenge" hidden class="primary wide green" data-do="challenge">${ico('star',19,true)} ${finished(p)?'再玩听音找图':'听音找图 · 赢 10 枚星星币'}</button>
 <div class="read-extra">${c.talk?'<button data-do="talk">'+ico('heart',18)+'亲子接一句</button>':''}<a href="#games/${book}">${ico('wand',18)}玩这本书</a><button data-do="ask">${ico('paw',18)}问问星宝</button></div>
 </div></div></section>`;
 updateReader();dubUI()
}
function dubUI(){
 const has=!!recordings[getCard(book,page).key];
 if(!$('dub'))return;
 $('dub').innerHTML=rec?`<button class="danger" data-do="record">${ico('mic')}正在录音 · 点我结束</button>`:`<button class="outline" data-do="record">${ico('mic',18)}${has?'重新配音':'我来配音'}</button>${has?`<button class="outline" data-do="mine" id="mine">${ico('play',17)}听我的</button><button class="tool" data-do="erase" aria-label="删除本页录音">${ico('x')}</button>`:`<button class="tool" data-do="dubhelp">怎么玩？</button>`}`
}
function endRecording(){stopRec();dubUI()}
async function record(){
 if(rec){endRecording();return}
 stopAudio();toggleAutoplay(false);
 const id=++recRequest,k=getCard(book,page).key;
 let stream;
 try{
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error();
  stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(id!==recRequest){stream.getTracks().forEach(t=>t.stop());return}
  rec=new MediaRecorder(stream);
  const parts=[];
  rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
  rec.onstop=()=>{
    if(!parts.length)return;
    if(recordings[k])URL.revokeObjectURL(recordings[k]);
    recordings[k]=URL.createObjectURL(new Blob(parts,{type:parts[0].type}));dubUI()
  };
  rec.onerror=()=>{endRecording();toast('录音没有成功，请再试一次。')};
  rec.start();dubUI();recTimer=setTimeout(endRecording,15000)
 }catch{stream?.getTracks().forEach(t=>t.stop());rec=null;dubUI();toast('请允许使用麦克风，或在手机系统浏览器中尝试配音。')}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&rec)endRecording()});
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let quizIndex=0;
function challenge(){
 trackEvent('listening_challenge_started',{book_id:books[book].id,book_title:books[book].title});
 quizSet=shuffle(allPages()).slice(0,3);
 quizIndex=data.progress[book].score%3;quizQuestion()
}
function quizQuestion(){
 quizBusy=false;
 const target=quizSet[quizIndex];
 const choices=shuffle([target,...shuffle(allPages().filter(n=>n!==target)).slice(0,2)]);
 $('app').innerHTML=`<div class="quiz"><div class="row"><button class="tool" data-do="backread">${ico('left')}返回绘本</button><b>${books[book].title} · ${quizIndex+1} / 3</b></div><h2>听一听，选出对应的图片</h2>
 <button class="primary" id="repeat" data-do="repeat">${ico('sound',25)}播放单词</button>
 <div class="grid">${choices.map((j,n)=>`<button class="answer" data-do="answer" data-v="${j}"><div class="focus-picture"><img src="${img(getCard(book,j))}" alt="选项 ${n+1}">${books[book].fresh?focusDot(getCard(book,j)):''}</div><span>${String.fromCharCode(65+n)}</span></button>`).join('')}</div><p class="tip" id="feedback" role="status">选错也没关系，可以多听几次。</p></div>`;
 repeatQuiz()
}
function repeatQuiz(){const c=getCard(book,quizSet[quizIndex]);speak(sound(c,0),$('repeat'),null,false,()=>trackEvent('challenge_audio_play',{book_id:books[book].id,content_text:c.word,question_number:quizIndex+1}))}
function answer(n,el){
 if(quizBusy)return;
 const p=data.progress[book],c=getCard(book,n),ok=n===quizSet[quizIndex];
 if(!ok){trackEvent('listening_challenge_answer',{book_id:books[book].id,question_number:quizIndex+1,correct:false});$('feedback').textContent='这是 '+c.word+'，再听听另一个词吧！';el.classList.add('wrong');repeatQuiz();return}
 trackEvent('listening_challenge_answer',{book_id:books[book].id,question_number:quizIndex+1,correct:true});
 quizBusy=true;stopAudio();el.classList.add('correct');$('feedback').textContent='答对了！ '+c.word+' · '+c.zh[0];
 const first=!finished(p);quizIndex++;if(first){p.score=quizIndex;save()}
 const current=location.hash;setTimeout(()=>{
 if(current!==location.hash||!quizBusy)return;
 if(quizIndex<3)quizQuestion();else{
  trackEvent('listening_challenge_completed',{book_id:books[book].id,book_title:books[book].title,questions_completed:3});
  head();$('app').innerHTML=`<div class="win"><div class="medal">${coin}</div><h2>${name()}，挑战成功！</h2>
  <p class="tip">${books[book].title} · ${lengthOf(book)} 颗星已点亮</p>
  <h3>${first?'+10 枚星星币':'再次通关，星星币已在首次通关时领取'}</h3>
  <p class="tip">隔天再来，听听还能认出哪些词。</p>
  <div class="actions"><button class="outline" data-do="all">全部绘本</button><button class="primary" data-do="cert" data-v="${book}">${ico('gift',18)}领取成长证书</button></div><button class="quiet" data-do="shop">给星宝换装</button></div>`
 }
 },820)
}
// Practice dates are local calendar days, independent of DST and UTC midnight.
function today(){
 const t=new Date();
 return Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/86400000
}
function visitDay(){
 const d=today();
 if(!data.log.days.includes(d))data.log.days.push(d)
}
function lemma(c){return ({eggs:'egg',bananas:'banana',pancakes:'pancake'})[c.word]||c.word}
function schedule(i,j){
 if(i===VIP)return;
 const c=getCard(i,j),key=lemma(c);
 if(!data.log.words[key])data.log.words[key]={key:c.key,due:today()+1,level:0,recognized:false}
}
function inheritPages(){
 let changed=false;
 for(let i=0;i<VIP;i++)data.progress[i].heard.forEach((v,j)=>{
  if(v===3&&!data.log.words[lemma(getCard(i,j))]){schedule(i,j);changed=true}
 });
 if(changed)save()
}
function mergeLog(to,from){
 to.log.days=Array.from(new Set([...to.log.days,...from.log.days])).sort((a,b)=>a-b);
 for(const [k,b] of Object.entries(from.log.words)){
   const a=to.log.words[k];
   if(!a){to.log.words[k]={...b};continue}
   const latest=(b.last||0)>(a.last||0)?b:a;
   to.log.words[k]={...latest,recognized:a.recognized||b.recognized}
 }
}
function dueCards(){
 const day=today();
 return Object.values(data.log.words).filter(r=>r.due<=day&&cards.some(c=>c.key===r.key))
  .sort((a,b)=>a.due-b.due||a.level-b.level).map(r=>cards.find(c=>c.key===r.key))
}
function weekBar(){
 const day=today(),mon=day-(day+3)%7;
 const days=Array.from({length:7},(_,k)=>mon+k),n=days.filter(d=>data.log.days.includes(d)).length;
 const due=dueCards().length;
 return `<section class="weekbar">${homeMascot}<a href="#growth" class="week-intro"><span><b>${n>=3?'本周已达标！':'这周读 3 天'}</b><small>已练 ${n} 天 · 不用连续</small></span></a>
 <div class="weekdays" aria-label="本周记录">${days.map((d,k)=>{
   const ok=data.log.days.includes(d);
   return `<div class="${day===d?'now ':''}${ok?'checked':''}" aria-label="周${'一二三四五六日'[k]}${ok?' 已练习':''}"><b>${ico('star',19,ok)}</b><small>${d===day?'今':'一二三四五六日'[k]}</small></div>`
 }).join('')}</div>
 <a class="trail-link" href="#${due?'review':'growth'}">${due?'复习 '+Math.min(3,due)+' 词':'成长护照'}${ico('right',16)}</a></section>`
}
function explainLevel(){
 popup('L1 · 英语启蒙',`<div class="letter"><p>适合刚开始接触英语的孩子。4–5 岁可以和家长看图听读，6–8 岁可以试着跟读、配音，再自己讲一遍。</p><p>每本公共绘本 6 页，每页 1 个重点词、1 个短句。听懂了，第二天再试试听音找图。</p><p>内容难度以剑桥少儿英语 Pre A1 Starters 常见情景为参考，也有少量拓展词。L1 是绘本馆自己的分级。</p></div><button class="primary wide" data-do="close">知道了</button>`)
}
function growth(){
 const count=data.progress.reduce((n,p)=>n+pages(p),0),earned=data.progress.filter(finished).length;
 const words=Object.values(data.log.words),later=words.filter(r=>r.recognized).length,due=dueCards().length;
 const total=new Set(cards.map(lemma)).size;
 const todo=order.find(i=>!finished(data.progress[i]))??data.last;
 $('app').innerHTML=`<div class="section-title"><h2>${ico('paw',28,true)}成长护照</h2><button class="level" data-do="level">L1 · 英语启蒙 ${ico('right',14)}</button></div>
 <div class="passport"><div class="pass-summary"><div class="pass-mascot">${lion()}</div><div class="pass-title"><small>LEO · READING PASSPORT</small><h3>${data.log.days.includes(today())?'今天的星星亮啦！':'今天也读一小页吧！'}</h3><p>累计练习 ${data.log.days.length} 天　·　点亮 ${count} 页</p></div></div>
 <div class="pass-stats"><span><b>${earned}<em> / ${books.length}</em></b>通关绘本</span><span><b>${words.length}<em> / ${total}</em></b>点读过的词</span><span><b>${later}</b>隔天认出过</span></div></div>
 <section class="later"><span class="flag">${ico('reset',24)}</span><div><h3>${due?'今天有 '+due+' 个词等你来认':'隔天再认一认'}</h3><p>${due?'听单词，找图片。一次最多 3 个词。':!words.length?'听完一页的词和句子，明天就有小挑战。':'今天没有待复习的词啦。到期后星宝会在这里等你。'}</p></div>
 ${due?'<a class="primary" href="#review">开始复习</a>':`<button class="soft" data-do="resume" data-v="${todo}">去读绘本</button>`}</section>
 <details class="explain"><summary>星星和单词怎么数？</summary>听完单词和句子点亮一页。公共绘本中重复的词、同一词的单复数只算一次。后续日期的听音找图首次选对，才计入「隔天认出过」。答错也能继续，明天再来试。每次答对后，依次间隔 3、7、14 天复习。<br>从本次升级起，每天听完一页中的单词和句子、完成一项游戏或回答复习题，任选一项就计一天。已有的阅读进度保留，过去的练习日期不补算。</details>
 <div class="section-title pass-head"><h2>${littleBook}我的绘本证书</h2><button class="level" data-do="samplecert">看样张 ${ico('right',15)}</button></div>
 <div class="grid book-pass">${order.map(i=>{
 const p=data.progress[i],b=books[i],done=finished(p);
 return `<section class="box passbook">
 <div class="pass-top"><img src="./img/${i===VIP?'shopping':b.id}.jpg" alt=""><div><h3>${b.title}</h3><p>点读 ${pages(p)}/${lengthOf(i)} 页 · 听音 ${p.score}/3</p></div></div>
 <div class="row stars">${p.heard.map((v,j)=>`<button data-do="jump" data-v="${i},${j}" class="${v===3?'lit':''}" aria-label="第 ${j+1} 页">${ico('star',26,true)}</button>`).join('')}</div>
 <a class="growth-game" href="#games/${i}">${wins(p)===4?ico('crown',20,true)+b.badge:'游戏印章 '+wins(p)+' / 4'}${ico('right',16)}</a>
 <div class="pass-actions">${done?`<button class="primary" data-do="cert" data-v="${i}">${ico('gift',18)} 领取证书</button>`:''}
 <button class="soft" data-do="resume" data-v="${i}">${done?'再读一遍':pages(p)===lengthOf(i)?'听音找图':touched(p)?'继续点读':'开始学习'}</button></div></section>`}).join('')}</div>
 <p class="tip center">进度保存在当前浏览器。证书记录绘本活动，不代表考试等级。</p>`
}
function beginReview(){
 const set=dueCards().slice(0,3);
 if(!set.length){$('app').innerHTML=`<section class="win"><h2>今天没有待复习的词</h2><p class="tip">听完一页的单词和句子，下一天再来试试。</p><a class="primary" href="#growth">回成长护照</a></section>`;return}
 review={set,n:0,right:[],later:[],locked:false};reviewQuestion()
}
function focusDot(c){
 const [x,y]=c.spot;
 return x?`<span class="targetspot" style="left:${x}%;top:${y}%"></span>`:''
}
function reviewQuestion(){
 const r=review,c=r.set[r.n];
 r.locked=false;r.heard=false;
 const others=shuffle(cards.filter(t=>t!==c&&t.key.split('-')[0]===c.key.split('-')[0])).slice(0,2);
 r.choices=shuffle([c,...others]);
 $('app').innerHTML=`<div class="quiz memory"><div class="row"><a class="tool" href="#growth">${ico('left')}成长护照</a><b>隔天复习 · ${r.n+1} / ${r.set.length}</b></div><h2>听到的是哪一张？</h2>
 <button class="primary" id="repeat" data-do="reviewaudio">${ico('sound',24)}播放单词</button>
 <div class="grid">${r.choices.map((t,n)=>`<button class="answer" disabled data-do="reviewpick" data-v="${n}"><div class="focus-picture"><img src="${img(t)}" alt="选项 ${n+1}">${focusDot(t)}</div><span>${String.fromCharCode(65+n)}</span></button>`).join('')}</div><p id="feedback" class="tip" role="status">先听单词，再看图里的小圆圈。</p><button class="primary" hidden id="review-next" data-do="reviewnext">${r.n===r.set.length-1?'看结果':'下一个词'}</button></div>`;
 reviewAudio()
}
function reviewAudio(){
 const r=review;if(!r||active!=='review')return;
 speak(sound(r.set[r.n],0),$('repeat'),()=>{if(!r.locked){r.heard=true;document.querySelectorAll('.memory .answer').forEach(el=>el.disabled=false)}})
}
function pickReview(n,el){
 const r=review;if(!r||r.locked||!r.heard)return;
 const c=r.set[r.n],ok=r.choices[n]===c,t=data.log.words[lemma(c)],day=today();
 r.locked=true;visitDay();t.last=day;t.level=ok?Math.min(3,t.level+1):0;
 t.due=day+[1,3,7,14][t.level];if(ok)t.recognized=true;save();
 r[ok?'right':'later'].push(c.word);
 document.querySelectorAll('.memory .answer').forEach((b,j)=>{b.disabled=true;if(r.choices[j]===c)b.classList.add('correct')});
 if(!ok)el.classList.add('wrong');
 $('feedback').textContent=(ok?'你认出来了！':'看看绿色的图，明天再试。')+' '+c.word+' · '+c.zh[0];
 $('review-next').hidden=false;
 speak(sound(c,1))
}
function nextReview(){
 const r=review;if(!r?.locked)return;
 stopAudio();
 if(++r.n<r.set.length){reviewQuestion();return}
 $('app').innerHTML=`<section class="win game-win">${lion()}<h2>又回来练习啦！</h2>
 <h3>这次听音，第一次就选对 ${r.right.length} / ${r.set.length} 个</h3>
 ${r.right.length?`<p class="tip">今天认出了　${r.right.join(' · ')}</p>`:''}
 ${r.later.length?`<p class="tip">明天再试试　${r.later.join(' · ')}</p>`:''}
 <div class="actions"><a class="outline" href="#growth">成长护照</a>${dueCards().length?'<button class="primary" data-do="morewords">再来一轮</button>':'<a class="primary" href="#">回绘本馆</a>'}</div></section>`;
 review=null;window.scrollTo(0,0)
}
function talk(){
 const [cue,q,a]=getCard(book,page).talk;
 popup('亲子接一句',`<div class="paired-talk">${lion()}<p>${cue}</p><div><small>家长先问</small><b lang="en">${q}</b></div><div><small>孩子可以说</small><b lang="en">${a}</b></div></div>
 <a href="#games/${book}/family" class="primary wide">再玩一张亲子行动卡</a>`)
}

// A local keepsake. Neither private illustrations nor nicknames leave the page.
async function certificate(i,sample=false){
 if(!books[i]||(!sample&&!finished(data.progress[i])))return;
 const b=books[i];
 popup(sample?'成长证书样张':'我的成长证书',`<canvas width="1080" height="1350" id="cert-paper" role="img" aria-label="${b.title}绘本成长证书"></canvas>
 ${sample?'<p class="local-info">听完一本书的每页单词和句子，再答对 3 道听音题，就能领取自己的证书。</p><button class="primary wide" data-do="close">知道了</button>':'<div class="cert-form"><input id="kidlabel" aria-label="证书昵称" maxlength="10" autocomplete="off" placeholder="昵称（可不填）"><button type="button" class="primary" disabled id="save-cert">'+ico('download',17)+'保存图片</button></div><p class="local-info">只用昵称就好，关闭后不会保留。请勿填写真实姓名。</p>'}`,'certificate');
 const canvas=$('cert-paper'),ctx=canvas.getContext('2d'),field=$('kidlabel'),download=$('save-cert');
 const pic=new Image(),cub=new Image();
 pic.src='./img/'+(i===VIP?'shopping':b.id)+'.jpg';
 const art=lion(5).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="248" height="310" ');
 cub.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art);
 await Promise.allSettled([document.fonts.ready,pic.decode(),cub.decode()]);
 if($('cert-paper')!==canvas)return;
 const dark='#432d25',rust='#a85024',gold='#ffb329',jade='#177a69',cream='#fff9e9',day=new Date();
 const caption=day.getFullYear()+' 年 '+(day.getMonth()+1)+' 月 '+day.getDate()+' 日';
 const list=Array.from({length:lengthOf(i)},(_,n)=>getCard(i,n).word);
 const box=(x,y,w,h,r,color,stroke,lw=1)=>{
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
  if(color){ctx.fillStyle=color;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
 };
 const type=(s,x,y,size,fill,weight=700,width=930)=>{
  ctx.fillStyle=fill;ctx.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,x,y,width)
 };
 function starAt(x,y,r,fill){
  ctx.save();ctx.translate(x,y);ctx.beginPath();
  for(let j=0;j<10;j++){
   const a=j*Math.PI/5-Math.PI/2;
   ctx.lineTo(Math.cos(a)*r*(j%2?.52:1),Math.sin(a)*r*(j%2?.52:1))
  }
  ctx.closePath();ctx.lineJoin='round';ctx.lineWidth=r/6;ctx.strokeStyle=fill;ctx.stroke();ctx.fillStyle=fill;ctx.fill();ctx.restore();
 }
 function draw(){
  ctx.fillStyle='#ffcf60';ctx.fillRect(0,0,1080,1350);
  box(26,26,1028,1298,54,cream);
  ctx.setLineDash([6,12]);box(48,48,984,1254,41,null,'#e8b75a',3);ctx.setLineDash([]);
  type('leo    小狮星绘本馆',540,119,38,jade,800);
  type('绘本成长证书',540,226,87,dark,900);
  type('S T O R Y B O O K     A C H I E V E M E N T',540,304,24,rust,800);
  for(const [x,y,r,c] of [[142,214,35,gold],[195,132,15,'#ee7443'],[910,145,21,'#66bdb5'],[952,224,30,gold],[138,588,19,'#68b7af'],[946,633,15,gold]])starAt(x,y,r,c);
  ctx.save();box(155,359,770,386,52,'#ffefd1','#fff',16);ctx.clip();
  if(pic.naturalWidth){const h=770*pic.naturalHeight/pic.naturalWidth;ctx.drawImage(pic,155,359-(h-386)*.37,770,h)}
  ctx.restore();box(155,359,770,386,52,null,'#ffcf82',4);
  if(cub.naturalWidth)ctx.drawImage(cub,759,525,238,284);
  if(sample){ctx.save();ctx.translate(172,392);ctx.rotate(-.14);box(-79,-35,165,70,15,'#ffecbc','#d66c36',3);type('样 张',4,0,36,rust,800);ctx.restore()}
  type(sample?'小星星':field.value.trim()||'小小探险家',540,830,63,jade,800,820);
  type('完成了《'+b.title+'》',540,925,45,dark,800,905);
  type('点亮 '+lengthOf(i)+' 页    ·    听音找图答对 3 题',540,996,35,rust,500);
  box(96,1055,888,91,36,'#ffedc2');
  type(list.join('   ·   '),540,1100,34,dark,700,820);
  for(let j=0;j<5;j++)starAt(435+52*j,1194,j===2?24:17,gold);
  type('leo 领导力学院    ·    '+(sample?'绘本馆活动纪念':'生成于 '+caption),540,1253,26,'#7b614c',500)
 }
 draw();
 if(sample)return;
 field.oninput=draw;
 download.disabled=false;
 download.onclick=()=>{
  draw();const a=document.createElement('a');
  a.href=canvas.toDataURL('image/png');a.download='leo-'+b.id+'-certificate.png';
  document.body.append(a);a.click();a.remove()
 }
}

const stickerNames=['彩虹桥','小火箭','甜草莓','小恐龙','蓝鲸','星光皇冠'];
function storePage(){
 $('app').innerHTML=`<div class="section-title"><h2>${ico('shop',30)}星星商店</h2><button class="tool" data-do="wallet">怎么赚星星币？</button></div>
 <p class="tip">每件装扮附送配套贴纸，点读页和成长足迹也能看到。</p>
 <div class="fitting"><button class="try-cub" data-do="ask" aria-label="问问星宝">${lion()}</button><div><h3>星宝的衣橱</h3><p>${data.wearing===null?'挑一件喜欢的装扮吧！':'正在穿戴 · '+outfits[data.wearing]}</p><a href="#games">去游戏屋赚星星币 ${ico('right',16)}</a></div></div>
 <div class="grid shopgrid">${stickers.map((s,i)=>`<div class="box"><span class="outfit">${lion(i)}</span><h3>${outfits[i]}</h3><span class="extra-sticker">${s} ${stickerNames[i]}贴纸</span><button class="${data.wearing===i?'primary':'soft'} wide" data-do="buy" data-v="${i}">${data.wearing===i?'取下装扮':data.owned.includes(i)?'穿上装扮':coin+' 5 枚兑换'}</button></div>`).join('')}</div>`
}
function buy(i){
 if(data.owned.includes(i)){data.wearing=data.wearing===i?null:i;save();storePage();return}
 if(coins()<5){popup('还差 '+(5-coins())+' 枚星星币','<p>点亮整本绘本的星星，再通过听音找图挑战，就能领到 10 枚星星币。还可以去游戏屋，每项首次完成得 2 枚。</p><button class="primary wide" data-do="game-menu">去游戏屋</button><button class="soft wide" data-do="all">去读绘本</button>');return}
 popup('给星宝换装',`<span class="outfit fitting-preview">${lion(i)}</span><p>花 5 枚星星币兑换「${outfits[i]}」和${stickerNames[i]}贴纸，立即穿上？</p><button class="primary wide" data-do="confirmbuy" data-v="${i}">确认兑换</button>`)
}
function savePicture(){
 const c=getCard(book,page),a=document.createElement('a');a.download=books[book].id+'-english-'+String(page+1).padStart(2,'0')+'.jpg';a.href=img(c);document.body.append(a);a.click();a.remove()
}
async function sharePicture(){
 try{
  const c=getCard(book,page),blob=c.picture?new Blob([bytes(c.picture.split(',')[1])],{type:'image/jpeg'}):await(await fetch(img(c))).blob(),file=new File([blob],c.key+'.jpg',{type:'image/jpeg'});
  if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'leo 小狮星绘本馆'});return}
 }catch(e){if(e.name==='AbortError')return}
 savePicture();toast('图片已下载，可以从相册或下载目录分享。')
}
async function shareBook(){
 const url=new URL('./',location.href).href;
 try{if(navigator.share){await navigator.share({title:'leo 小狮星绘本馆',url});return}
  if(navigator.clipboard){await navigator.clipboard.writeText(url);toast('已复制绘本网址，可以分享给朋友。');return}
 }catch(e){if(e.name==='AbortError')return}
 popup('分享绘本','<p>长按复制这个地址</p><input class="nickname" readonly value="'+safe(url)+'">')
}
function install(){
 trackEvent('install_cta_click',{page_path:location.pathname});
 if(navigator.standalone||matchMedia('(display-mode: standalone)').matches){toast('已从主屏幕打开绘本。');return}
 if(installPrompt){installPrompt.prompt();installPrompt=null;return}
 const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 popup('添加至主屏幕','<p>'+(ios?'在 Safari 中打开绘本，点分享图标，选择「添加到主屏幕」。':'在手机浏览器中打开绘本，点浏览器菜单，选择「安装应用」或「添加到主屏幕」。')+'</p><button class="primary wide" data-do="close">知道了</button>')
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
window.addEventListener('appinstalled',()=>{trackEvent('pwa_installed',{page_path:location.pathname});installPrompt=null;toast('leo 小狮星绘本馆已安装')});
function selectSlide(n){
 slide=(n+slides.length)%slides.length;
 const el=document.querySelector('.hero');if(el)el.outerHTML=hero()
}
let swipe;
document.addEventListener('touchstart',e=>{let t=e.touches[0];swipe=e.target.closest('.hero,.photo')?[t.clientX,t.clientY]:null},{passive:true});
document.addEventListener('touchend',e=>{if(!swipe)return;const t=e.changedTouches[0],dx=swipe[0]-t.clientX,dy=swipe[1]-t.clientY;swipe=null;if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.4)return;
 const n=Math.sign(dx);if(active==='')selectSlide(slide+n);if(active==='reader'&&page+n>=0&&page+n<lengthOf(book))go(book,page+n)
},{passive:true});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]');if(!el)return;
 const act=el.dataset.do,v=el.dataset.v,n=Number(v),modal=$('modal');
 if(rec&&act!=='record')endRecording();
 if(active==='reader'&&!['auto','slow','zh'].includes(act)){toggleAutoplay(false);stopAudio()}
 switch(act){
  case 'all':modal.close();filter=0;scene='全部';if(location.hash)location.hash='';else render();break;
  case 'close':modal.close();break;
  case 'ask':ask();break;
  case 'prompt':giveReply(v);break;
  case 'say-card':{const [i,j,k]=v.split(',').map(Number);speak(sound(getCard(i,j),k),el);break}
  case 'game-menu':modal.close();location.hash='games/'+(active==='reader'?book:game?.i??data.last);break;
  case 'login':login();break;
  case 'account':account();break;
  case 'retry':modal.close();sync();break;
  case 'wallet':wallet();break;
  case 'shop':modal.close();location.hash='shop';break;
  case 'slide':selectSlide(n);break;
  case 'filter':filter=n;bookshelf();break;
  case 'theme':scene=v;bookshelf();break;
  case 'level':explainLevel();break;
  case 'cert':certificate(n);break;
  case 'samplecert':certificate(3,true);break;
  case 'reviewaudio':reviewAudio();break;
  case 'reviewpick':pickReview(n,el);break;
  case 'reviewnext':nextReview();break;
  case 'morewords':beginReview();break;
  case 'talk':talk();break;
  case 'fav':{
    const p=data.progress[n];p.fav=!p.fav;save();bookshelf();toast(p.fav?'已加入我的收藏':'已取消收藏');break
  }
  case 'open':openBook(n,finished(data.progress[n]));break;
  case 'jump':go(...v.split(',').map(Number));break;
  case 'resume':{const p=data.progress[n];if(pages(p)===lengthOf(n)&&!finished(p))location.hash=books[n].id+'/listen';else go(n,Math.max(0,p.heard.findIndex(j=>j!==3)));break}
  case 'page':if(n>=0&&n<lengthOf(book))go(book,n);break;
  case 'backread':openBook(book);break;
  case 'slow':slow=!slow;localPut('slow',slow?'1':'0');if(player)player.playbackRate=slow?.85:1;el.innerHTML=ico('clock',17)+(slow?'慢速 0.85×':'慢速 Slow');el.classList.toggle('on',slow);el.setAttribute('aria-pressed',String(slow));break;
  case 'zh':zh=!zh;localPut('zh',zh?'1':'0');stopEverything();reader();break;
  case 'hear':hear(n);break;
  case 'auto':if(automatic){toggleAutoplay(false);stopAudio()}else{toggleAutoplay(true);playSequence()}break;
  case 'dubhelp':popup('给绘本配上你的声音','<p>听一遍英文原声，点「我来配音」，跟读一句，再点一次结束。每页最多 15 秒。开启自动连播，就会在每句英文后听到自己的声音。</p><p>请在家长陪同下使用麦克风。录音只留在当前页面，刷新后就会清除。</p><button class="primary wide" data-do="close">知道了</button>');break;
  case 'record':record();break;
  case 'mine':speak(recordings[getCard(book,page).key],el,null,true);break;
  case 'erase':{const k=getCard(book,page).key;URL.revokeObjectURL(recordings[k]);delete recordings[k];dubUI();break}
  case 'challenge':location.hash=books[book].id+'/listen';break;
  case 'repeat':if(!quizBusy)repeatQuiz();break;
  case 'answer':answer(n,el);break;
  case 'buy':buy(n);break;
  case 'confirmbuy':if(coins()>=5&&!data.owned.includes(n)){data.owned.push(n);data.wearing=n;save();modal.close();render();toast('换装成功！回到绘本馆看看星宝吧。')}break;
  case 'vip':modal.close();if(signed)openBook(VIP,finished(data.progress[VIP]));break;
  case 'see':{const a=$('pass');a.type=a.type==='password'?'text':'password';el.setAttribute('aria-label',a.type==='password'?'显示密码':'隐藏密码');break}
  case 'lock':lock();break;
  case 'savepic':savePicture();break;
  case 'sharepic':sharePicture();break;
  case 'sharebook':shareBook();break;
  case 'install':install();break;
  default:trackEvent('game_interaction',{action:act,book_id:books[game?.i??book]?.id||'unknown'});handleGame(act,n);
 }
});
$('modal').addEventListener('click',e=>{if(e.target===$('modal')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}});
document.addEventListener('keydown',e=>{
 if(active!=='reader'||$('modal').open)return;
 if(e.key==='ArrowLeft'&&page>0)go(book,page-1);
 if(e.key==='ArrowRight'&&page<lengthOf(book)-1)go(book,page+1)
});
if(location.search.includes('locked=1'))history.replaceState(null,'',location.pathname);
inheritPages();
render();
if('serviceWorker'in navigator&&window.isSecureContext)navigator.serviceWorker.register('./sw.js').catch(()=>{});
