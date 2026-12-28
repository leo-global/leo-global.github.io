'use strict';
const STATIC=true;
let buyerId='',privateRun=null,legacyAlias='';
const aliasFor=d=>d.startsWith('50e195a1ea18065a')?'leo-vip-01':d.startsWith('b4e8d355a3ffbff6')?'leo-vip-02':'';

const readingKey=()=>buyerId?'leo-books-progress:'+buyerId:'yaya-guest';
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
 {id:'school',scene:'校园',badge:'友爱小伙伴',title:'新同学，一起画吧！',en:'Let\'s Draw Together!',sub:'校园篇 · 新同学，一起画吧！',desc:'借出一支小铅笔，交到一个新朋友。',cover:5,headline:'新同学，<wbr>一起画吧！'},
 {id:'tomato',scene:'厨房',badge:'贴心小帮厨',title:'西红柿炒鸡蛋上桌啦！',en:'Tomatoes and Eggs',sub:'厨房篇 · 西红柿炒鸡蛋上桌啦！',desc:'我洗番茄，爸爸掌勺，晚饭开动啦！',cover:4,headline:'西红柿炒鸡蛋<wbr>上桌啦！'}
];
// Only public books have 6-page card blocks. The private book always comes last.
const VIP=books.length,order=[0,3,4,2,1],slides=order.slice(),views=['','games','leaders','favorites','growth','shop','story-shop','review','moment'];
let scene='全部',review=null;
const themes=['全部','超市','校园','厨房','农场'];

const navbar=['绘本馆','游戏屋','小领袖','收藏','成长','星星商店','绘本商店'];
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const img=c=>c.picture||'./media/'+c.key+'.jpg';
const getCard=(i,j)=>{
 if(i===VIP)return books[i].scenes[j];
 const c=cards[i*6+j];
 return privateRun&&privateRun.id===books[i]?.id&&privateRun.images[j]?{...c,picture:privateRun.images[j]}:c
};

const icons=['home','wand','crown','heart','paw','shop','book'];
const init=()=>({bookIds:books.map(b=>b.id),log:{days:[],words:{}},progress:books.map(b=>({page:0,score:0,played:0,heard:Array(b.id==='family'?7:6).fill(0),fav:false})),last:0,started:false,owned:[],wearing:null,kid:null});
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
  const old=JSON.parse(localGet(readingKey()));
  if(old?.progress)return migrate(old);
  if(!buyerId)books.forEach((b,i)=>{state.progress[i].page=Math.max(0,Math.min(5,Number(localGet('mobile-english-'+b.id+'-progress-six')??(i===0?[0,1,1,2,3,4,5][+localGet('mobile-english-shopping-progress')]:0))||0))});
 }catch{}
 return state;
}

let data=guest(),signed=false,version=0,pending=false,saving=false,filter=0,slide=slides.indexOf(0),ready=false;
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
const correctedWords={'school-1':'school-bag-us','school-3':'school-pencil-us'};
const sound=(c,k)=>c.audio?c.audio[k]:'./media/'+(k===0&&correctedWords[c.key]?correctedWords[c.key]:c.key+'-'+k)+'.mp3';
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
  if(!signed){localPut(readingKey(),JSON.stringify(data));return}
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
  $('head').innerHTML=`<div class="wrap bar"><a href="#" class="brand"><img alt="" src="./img/book.svg"><span class="wordmark">leo<sup>™</sup></span><span class="brand-name">小狮星绘本馆<small>LEO Leadership Academy</small></span></a>
   <nav class="nav">${views.slice(0,navbar.length).map((k,i)=>`<a href="#${k}" class="${(active==='reader'||active==='quiz'?'':active)===k||(active==='review'&&k==='growth')||(active==='moment'&&k==='leaders')?'selected':''}">${ico(icons[i],21,active===k&&!['games','shop','leaders','story-shop'].includes(k))}${navbar[i]}</a>`).join('')}</nav>
   <div class="userzone"><button class="money" data-do="wallet" aria-label="星星币余额 ${coins()}">${coin}<b>${coins()}</b></button>
   <button class="login" data-do="family" aria-label="${buyerId||signed?'我的家庭账号':'家庭登录'}">${ico('user',19)}${buyerId||signed?'我的':'登录'}</button></div>
  </div>`;
  $('foot').innerHTML=`<span class="signature"><b>LEO Leadership Academy · LEO English</b><small>© 2026 Zhiyun Jenny Guan. All rights reserved.</small></span><div><button data-do="sharebook">${ico('share',17)}分享绘本</button><button data-do="install">${ico('phone',17)}添加至主屏幕</button></div>`;
}
const shelfLocked=i=>i!==0&&!Story.full(i);
const lockSign='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 14v3"/></svg>';
function openBook(i,reset=false){
  if(!Number.isInteger(i)||i<0||i>=books.length||shelfLocked(i))return;
  trackEvent('storybook_open', {book_id:books[i].id, book_title:books[i].title});
  go(i,reset||i===0&&!Story.full(i)?0:data.progress[i].page)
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
 return `<section class="hero tone${i}${b.headline?' feature-hero':''}" aria-label="推荐绘本">
 <div class="hero-photo"><img src="${Story.full(i)?img(getCard(i,b.cover)):'./img/'+b.id+'.jpg'}" alt="${b.title}" fetchpriority="high"></div>
 <div class="hero-info"><div class="badge">${ico('star',16,true)}${b.scene}篇 · ${Leaders.stories[b.id].zh}</div>
 <h1>${b.headline||b.title}${rays}</h1><p>${b.desc}</p>
 <div class="yl-hero-actions">${shelfLocked(i)?`<button class="primary jumbo" data-do="pick-story" data-v="${i}">${lockSign} 查看绘本</button>`:`<button class="primary jumbo" data-do="open" data-v="${i}"><span class="playicon">${ico('play',20)}</span>${!Story.full(i)?'免费试读 2 页':finished(p)?'再读一遍':touched(p)?'继续点读':'开始点读'}</button>`}${Story.full(i)?`<a href="#moment/${b.id}" class="yl-hero-extra">${ico('crown',19)}小领袖时刻</a>`:''}</div></div>
 <div class="dots">${slides.map((s,n)=>`<button data-do="slide" data-v="${n}" aria-label="推荐 ${books[s].title}" aria-pressed="${n===slide}"></button>`).join('')}</div></section>`;
}
function card(i){
 const b=books[i],p=data.progress[i],done=pages(p);
 return `<article class="bookcard">
  <button class="card-main" data-do="${shelfLocked(i)?'pick-story':'open'}" data-v="${i}" aria-label="${b.en} ${b.sub}${shelfLocked(i)?' 未解锁':''}" >
  <div class="cover"><img alt="${b.title}" src="${i===VIP?b.scenes[b.cover].picture:'./img/'+b.id+'.jpg'}">${shelfLocked(i)?`<span class="shelf-lock">${lockSign}未解锁</span>`:''}<span class="count">${ico('book',15)} ${lengthOf(i)} 页 · ${lengthOf(i)} 词</span></div>
  <div class="cardtext"><div class="row"><h3>${b.title}</h3><span class="pay ${finished(p)?'paid':''}">${finished(p)?ico('check',17)+' 通关':coin+' +10'}</span></div>
  <div class="row sub"><span lang="en">${b.en}</span><span>${!Story.full(i)?i===0?'免费试读 2 页':'查看详情':finished(p)?'再读一遍':done===lengthOf(i)?'听音挑战':touched(p)?'继续学习':'开始学习'}</span></div>
  <div class="prog"><i style="width:${done/lengthOf(i)*100}%"></i></div></div></button>
  ${Leaders.shelfTag(i)}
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
 if(Story.routes.includes(bits[0]))active='story-shop';
 if(i!==-1){active=bits[1]==='listen'?'quiz':'reader';book=i;
  page=/^[1-7]$/.test(bits[1])&&Number(bits[1])<=lengthOf(i)?Number(bits[1])-1:data.progress[i].page;
  if(active==='quiz'&&Story.full(i)&&pages(data.progress[i])<lengthOf(i)){active='reader';page=data.progress[i].heard.findIndex(n=>n!==3);history.replaceState(null,'','#'+books[i].id+'/'+(page+1))}
 }
 if($('modal').open)$('modal').close();
 head();
 document.body.dataset.view=active;
 companion();homeMascot=$('buddy').innerHTML;$('buddy').replaceChildren();
 if(Story.route(bits)){}else if(active==='moment')Leaders.moment(bits[1]);else if(active==='leaders')Leaders.passport(bits[1]);else if(active==='review')beginReview();else if(active==='games')gameRoute(bits);else if(active==='reader')reader();else if(active==='quiz')challenge();else if(active==='growth')growth();else if(active==='shop')storePage();else bookshelf();
 window.scrollTo(0,0);
 if(active==='leaders'&&bits[1]==='family'&&Leaders.validId(bits[2])){
   const row=$('yl-rec-'+bits[2]);
   if(row){row.focus({preventScroll:true});row.scrollIntoView({block:'center'})}
 }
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
 popup('VIP 家庭绘本',`<p>老 VIP 家庭输入原密码，即可直接打开 7 页专属绘本。登录成功会显示你的专属账号。</p>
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
   const alias=aliasFor(digest);
   if($('entry').dataset.alias&&alias!==$('entry').dataset.alias){status.textContent='账号与原家庭密码不匹配。';return}
   if(alias&&Story.bindLegacy)await Story.bindLegacy(alias,code);
   if(n!==attempt||!$('modal').open)return;
   legacyAlias=alias;
   const old=data;
   books.push({id:'family',en:'Let’s Go Shopping!',title:'我的购物篇',sub:'VIP · 家庭专属购物篇',badge:'家庭好搭档',scene:'超市',...album});
   order.push(VIP);
   signed=true;familyStore=localKey;ticket=STATIC?'':code;version=me?.version||0;
   data=migrate(me?.data,true);mix(data,old,!version);inheritPages();
   if(!version||old.started||old.progress.some(v=>v.fav||v.played))save();
   $('modal').close();filter=0;history.replaceState(null,'',location.pathname);render();
   toast(alias?'你的原 VIP 账号是 '+alias:'家庭绘本已解锁，欢迎回来！');
   if(alias)openBook(VIP,true)
 }catch(err){status.textContent=err.message==='请先退出当前家庭账号。'?'请先在绘本商店的「我的订单」退出当前家庭账号。':navigator.onLine?'暂时无法打开，请检查网络并重试。':'需要联网打开家庭绘本。'}
 finally{btn.disabled=false;btn.textContent='登录并打开绘本'}
}
$('modal').addEventListener('close',()=>{attempt++;if($('modal').open)return;if($('reply'))stopAudio();$('modal').replaceChildren()});
function account(){
 popup('我的家庭',`<p>${legacyAlias?'专属账号 '+safe(legacyAlias)+' · ':''}已解锁孩子专属的购物篇，共 7 页。</p>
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
  if(p.heard[j]===3){schedule(i,j);visitDay();save();Leaders.onRead(books[i].id)}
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
   if(!Story.full(book)&&page===1){toggleAutoplay(false);location.hash='story/shopping';return}
   if(page===lengthOf(book)-1){toggleAutoplay(false);if(book!==VIP)location.hash=Leaders.url(books[book].id);else toast('连播结束啦！');return}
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
 $('challenge').hidden=!Story.full(book)||n!==lengthOf(book);
}
function reader(){
 const p=data.progress[book],b=books[book],c=getCard(book,page);
 p.page=page;data.started=true;data.last=book;save();
 if(!signed&&!buyerId)localPut('mobile-english-'+b.id+'-progress-six',String(page));
 const [x,y,w,h]=c.spot;
 $('app').innerHTML=`<section class="reading">${privateRun?.id===b.id?'<div class="ss-trial"><b>VIP 私人订制'+(privateRun.sample?' · 原图演练':'')+'</b><a href="#orders">家庭书架</a></div>':book===VIP&&legacyAlias?'<div class="ss-trial">VIP 私人订制 · '+safe(legacyAlias)+'</div>':''}${!Story.full(book)?Story.trialBar():""}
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
 ${!Story.full(book)&&page===1?`<a class="primary trial-more" href="#story/shopping">解锁后四页</a>`:book!==VIP&&page===lengthOf(book)-1?`<a class="primary yl-last" href="#moment/${b.id}">${ico('crown',19)}小领袖时刻</a>`:`<button class="primary" data-do="page" data-v="${(page+1)%lengthOf(book)}">${page===lengthOf(book)-1?'再读一遍':'下一页'}</button>`}</div>
 <button id="challenge" hidden class="primary wide green" data-do="challenge">${ico('star',19,true)} ${finished(p)?'再玩听音找图':'听音找图 · 赢 10 枚星星币'}</button>
 ${book!==VIP&&page===lengthOf(book)-1?`<a class="yl-reread" href="#${b.id}/1">${ico('reset',16)}再读一遍</a>`:''}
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
 <div class="grid">${choices.map((j,n)=>`<button class="answer" data-do="answer" data-v="${j}"><div class="focus-picture"><img src="${img(getCard(book,j))}" alt="选项 ${n+1}">${books[book].headline?focusDot(getCard(book,j)):''}</div><span>${String.fromCharCode(65+n)}</span></button>`).join('')}</div><p class="tip" id="feedback" role="status">选错也没关系，可以多听几次。</p></div>`;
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
  ${book!==VIP?`<a class="yl-win" href="#moment/${books[book].id}">${ico('crown',20)}小领袖时刻 · ${Leaders.stories[books[book].id].heading}</a>`:''}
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
  if(v===3&&!getCard(i,j).locked&&!data.log.words[lemma(getCard(i,j))]){schedule(i,j);changed=true}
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
 return Object.values(data.log.words).filter(r=>r.due<=day&&cards.some(c=>!c.locked&&c.key===r.key))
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
 const total=27;
 const todo=order.find(i=>!finished(data.progress[i]))??data.last;
 $('app').innerHTML=`<div class="section-title"><h2>${ico('paw',28,true)}成长护照</h2><button class="level" data-do="level">L1 · 英语启蒙 ${ico('right',14)}</button></div>
 <div class="passport"><div class="pass-summary"><div class="pass-mascot">${lion()}</div><div class="pass-title"><small>LEO · READING PASSPORT</small><h3>${data.log.days.includes(today())?'今天的星星亮啦！':'今天也读一小页吧！'}</h3><p>累计练习 ${data.log.days.length} 天　·　点亮 ${count} 页</p></div></div>
 <div class="pass-stats"><span><b>${earned}<em> / ${books.length}</em></b>通关绘本</span><span><b>${words.length}<em> / ${total}</em></b>点读过的词</span><span><b>${later}</b>隔天认出过</span></div></div>
 <section class="later"><span class="flag">${ico('reset',24)}</span><div><h3>${due?'今天有 '+due+' 个词等你来认':'隔天再认一认'}</h3><p>${due?'听单词，找图片。一次最多 3 个词。':!words.length?'听完一页的词和句子，明天就有小挑战。':'今天没有待复习的词啦。到期后星宝会在这里等你。'}</p></div>
 ${due?'<a class="primary" href="#review">开始复习</a>':`<button class="soft" data-do="resume" data-v="${todo}">去读绘本</button>`}</section>
 <details class="explain"><summary>星星和单词怎么数？</summary>听完单词和句子点亮一页。公共绘本中重复的词、同一词的单复数只算一次。后续日期的听音找图首次选对，才计入「隔天认出过」。答错也能继续，明天再来试。每次答对后，依次间隔 3、7、14 天复习。<br>从本次升级起，每天听完一页中的单词和句子、完成一项游戏或回答复习题，任选一项就计一天。已有的阅读进度保留，过去的练习日期不补算。</details>
 ${Leaders.growthLink()}
 <div class="section-title pass-head"><h2>${littleBook}我的绘本证书</h2><button class="level" data-do="samplecert">看样张 ${ico('right',15)}</button></div>
 <div class="grid book-pass">${order.map(i=>{
 const p=data.progress[i],b=books[i],done=finished(p);
 return `<section class="box passbook">
 <div class="pass-top"><img src="./img/${i===VIP?'shopping':b.id}.jpg" alt=""><div><h3>${b.title}</h3><p>点读 ${pages(p)}/${lengthOf(i)} 页 · 听音 ${p.score}/3</p></div></div>
 <div class="row stars">${p.heard.map((v,j)=>`<button data-do="jump" data-v="${i},${j}" class="${v===3?'lit':''}" aria-label="第 ${j+1} 页">${ico('star',26,true)}</button>`).join('')}</div>
 <a class="growth-game" href="#games/${i}">${wins(p)===4?ico('crown',20,true)+'游戏纪念 · '+b.badge:'游戏印章 '+wins(p)+' / 4'}${ico('right',16)}</a>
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
 const others=shuffle(cards.filter(t=>!t.locked&&t!==c&&t.key.split('-')[0]===c.key.split('-')[0])).slice(0,2);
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
 const list=Story.full(i)?Array.from({length:lengthOf(i)},(_,n)=>getCard(i,n).word):['My','LEO','Reading','Passport'];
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
 const yl=e.target.closest('[data-yl]');
 if(yl){Leaders.use(yl.dataset.yl,yl);return}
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
  case 'family':if(signed&&!buyerId)account();else location.hash=buyerId?'orders':'family-account/login';break;
  case 'login':login();break;
  case 'account':account();break;
  case 'retry':modal.close();sync();break;
  case 'wallet':wallet();break;
  case 'shop':modal.close();location.hash='shop';break;
  case 'pick-story':location.hash='story/'+books[n].id;break;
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
if(location.search.includes('locked=1'))history.replaceState(null,'',location.pathname+location.hash);

// LEO English · Young Leaders, phase 1. The five public IDs are stable, even
// when the private album is appended. Only one question and one task per book.
const Leaders=(()=>{
 const stories={
  "school": {
    "type": "SEE OTHERS",
    "lens": "留意别人",
    "value": "Inclusion & Empathy",
    "zh": "接纳与共情",
    "heading": "给你留个位置",
    "task": "画画或玩游戏时，邀请一位还没加入的小朋友，听完回答再决定怎么玩。",
    "seen": "孩子发出一次邀请，也尊重了对方的选择。",
    "listen": true,
    "badge": "caring"
  },
  "tomato": {
    "type": "SEE ME",
    "lens": "看见自己",
    "value": "Cooperation & Responsibility",
    "zh": "合作与责任",
    "heading": "洗番茄，交给我",
    "task": "做饭前，和大人分好工，由你洗好一个番茄或别的蔬果，交给大人。",
    "seen": "孩子完成了商量好的清洗任务，并交给了大人。",
    "badge": "helpful"
  },
  "animals": {
    "type": "SEE OTHERS",
    "lens": "留意别人",
    "value": "Caring & Stewardship",
    "zh": "关爱与守护",
    "heading": "小小生命也会说话",
    "task": "找大人一起检查一盆植物的泥土，按它的需要决定这次浇不浇水。",
    "seen": "孩子和大人看过土的干湿，再决定浇水或先不浇。",
    "badge": "steward"
  },
  "cooking": {
    "type": "SEE US",
    "lens": "一起合作",
    "value": "Teamwork & Sharing",
    "zh": "协作与分享",
    "heading": "一起分，才更香",
    "task": "吃点心时，和家人合作分一次点心。一人问大家要多少，一人按回答分。",
    "seen": "孩子和家人分了工，按大家的意愿分好一份点心。",
    "listen": true,
    "badge": "team"
  },
  "shopping": {
    "type": "SEE ME",
    "lens": "看见自己",
    "value": "Decision-making & Responsibility",
    "zh": "选择与责任",
    "heading": "我来守住小清单",
    "task": "和家人商量一张点心清单，在超市或自家厨房，按清单选好其中一样。",
    "seen": "孩子按商量好的清单选了一件东西，改变主意时先商量。",
    "badge": "trust"
  }
};
 const badges={
  caring:['Caring Star','关爱之星','邀请还没加入的伙伴，尊重对方的选择。','#e05857','#fff0e7'],
  helpful:['Helpful Friend','暖心帮手','完成备餐时说好的一件小事。','#23877d','#ddf5e9'],
  listener:['Good Listener','用心倾听','邀请同伴或分享点心时，家长还看见孩子听完回答、尊重选择。','#6960b5','#f0edff'],
  team:['Teamwork Star','协作之星','和家人配合，按大家的意愿分一次点心。','#c76925','#fff2cc'],
  trust:['Trust Builder','守约伙伴','按一起商量的清单做一次选择。','#327dbc','#e0f3ff'],
  steward:['Little Steward','小小守护者','根据泥土的干湿，照顾一次植物。','#529147','#e5f4ce']
 };
 const ids=Object.keys(stories),badgeIds=Object.keys(badges);
 const byId=id=>books.findIndex(b=>b.id===id);
 const bookTitle=id=>books[byId(id)].title;
 const url=id=>'#moment/'+id;
 const link=(to,txt,cls='')=>`<a class="yl-button ${cls}" href="${to}">${txt}</a>`;
 const button=(op,txt,cls='',attrs='')=>`<button type="button" class="yl-button ${cls}" data-yl="${op}" ${attrs}>${txt}</button>`;
 const pair=(label,en)=>`<div class="yl-pair"><strong>${label}</strong><span lang="en">${en}</span></div>`;
 const stamp=d=>{const t=new Date(d*86400000);return [t.getUTCFullYear(),String(t.getUTCMonth()+1).padStart(2,'0'),String(t.getUTCDate()).padStart(2,'0')].join('-')};
 const date=d=>{const t=new Date(d*86400000);return (t.getUTCMonth()+1)+' 月 '+t.getUTCDate()+' 日'};
 const isDay=d=>Number.isInteger(d)&&d>0&&d<=today();
 const read=id=>pages(data.progress[byId(id)])===6;
 const shortTitle=id=>books[byId(id)].scene+'篇';
 const validId=id=>ids.includes(id);
 const hows=['我在场看到了','我和孩子一起做了'];
 // Independent per-browser store. No change to authentication, album data,
 // reading/quiz progress, coins, or cross-profile migration.
 const key=()=>'leo-young-leaders-v1:'+(signed?familyStore:buyerId||'guest');
 const blank=()=>({pick:null,heard:null,done:null,talk:null,plan:null});
 function validRecord(id,x){
  const r=blank();
  if(!x||typeof x!=='object')return r;
  if([0,1,2].includes(x.pick))r.pick=x.pick;
  if(isDay(x.heard))r.heard=x.heard;
  if(isDay(x.talk))r.talk=x.talk;
  if(r.pick!==null&&r.heard&&isDay(x.done)&&r.heard<=x.done)r.done=x.done;
  const p=x.plan;
  if(!r.done||!p||!isDay(p.start)||p.start<r.done)return r;
  r.plan={start:p.start,end:p.start+6,confirmation:null};
  const c=p.confirmation;
  if(c&&isDay(c.day)&&isDay(c.at)&&c.day>=p.start&&c.day<=r.plan.end&&c.day<=c.at&&[0,1].includes(c.how)){
   r.plan.confirmation={day:c.day,at:c.at,how:c.how,listened:!!stories[id].listen&&c.listened===true}
  }
  return r
 }
 function log(){
  let raw;
  try{raw=JSON.parse(localGet(key())||'null')}catch{}
  return Object.fromEntries(ids.map(id=>[id,validRecord(id,raw?.books?.[id])]))
 }
 function change(id,mutate){
  if(!validId(id))return false;
  const records=log(),r=records[id];
  if(mutate(r)===false)return false;
  if(!r.done&&r.pick!==null&&r.heard&&read(id))r.done=today();
  try{
   localStorage.setItem(key(),JSON.stringify({version:1,books:records}));
   return true
  }catch{
   toast('本机无法保存，请检查浏览器的存储设置。');
   return false
  }
 }
 function onRead(id){
  if(!validId(id)||!read(id))return;
  const r=log()[id];if(!r.done&&r.pick!==null&&r.heard)change(id,()=>{})
 }
 // No badge flags are stored. A withdrawn observation also removes its
 // contribution to the display. Listener can have two independent sources.
 function awards(records){
  const result=Object.fromEntries(badgeIds.map(b=>[b,[]]));
  for(const id of ids){
   const c=records[id].plan?.confirmation;
   if(!c)continue;
   result[stories[id].badge].push(id);
   if(c.listened)result.listener.push(id)
  }
  return result
 }
 function stats(records){
  const rows=Object.values(records),earned=awards(records);
  return {lessons:rows.filter(r=>r.done).length,acts:rows.filter(r=>r.plan?.confirmation).length,earned:badgeIds.filter(k=>earned[k].length).length,parents:rows.reduce((n,r)=>n+Number(!!r.talk)+Number(!!r.plan?.confirmation),0)}
 }
 function state(r){
  const p=r.plan;
  if(p?.confirmation)return '家长已确认';
  if(p)return p.end<today()?'可以补记':'还有 '+(p.end-today()+1)+' 天';
  return r.done?'开始行动':'小领袖时刻'
 }


 // Six collectible stitched emblems drawn at the same optical size.
 const glyphs={
  caring:`<path fill="#ff716a" d="M50 71C38 63 23 53 23 40C23 28 38 20 50 33C62 20 77 28 77 40C77 53 62 63 50 71Z"/><path d="M34 40q1-6 7-5" stroke="#fff0d1" stroke-width="4"/><path fill="#fff2a7" d="m51 36 4 9 10 1-8 7 2 10-8-5-9 5 2-10-8-7 11-1z" stroke-width="2"/>`,
  helpful:`<path fill="#fffdf5" d="M39 27h25v34H39z"/><path fill="#7ed0b4" d="M42 22h19v10H42z"/><path d="M47 39h10m-10 7h9"/><path fill="#ffcc7c" d="M22 53c9-5 14-4 20-1l10 3q8 2 4 8l13-10q9-5 10 2L59 72H38l-12 3Z"/><path d="M42 62l11 2 5-3"/><path fill="#7ed0b4" d="M20 50l10-3 9 27-10 3Z"/>`,
  listener:`<path fill="#f9b3ac" d="M32 49C27 34 38 22 51 23c19 2 22 20 10 31-5 5-5 7-7 13-4 11-22 10-21-5"/><path d="M40 43c0-13 19-14 18-1 0 7-9 8-10 15-1 6-5 7-8 6m3-16q6-2 6 5" fill="none"/><path d="M72 35q7 6 0 14m5-20q12 12 1 25" fill="none" stroke-width="4"/><path d="m23 37 1 8 6 2-6 2-1 8-3-7-6-2 6-3z" fill="#ffe895" stroke-width="2"/>`,
  team:`<path d="M18 65q1-18 17-18t18 18v5H22zm29 0q1-18 18-18t17 18l-3 5H47Z" fill="#5dbea5"/><circle cx="33" cy="42" r="10" fill="#ffe0a1"/><circle cx="67" cy="42" r="10" fill="#ffaf7f"/><path d="m50 41 5 10 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2Z" fill="#ffd342"/><path d="M50 21v11m-11-9 4 7m14 0 5-7"/>`,
  trust:`<path d="M18 56q6 0 12-20 18 31 40 0 6 18 12 20" fill="none"/><path d="M40 47v12m19-12v12"/><path fill="#ffa567" d="M26 33h8v35h-8zm40 0h8v35h-8z"/><path d="M19 56h62v7H19z" fill="#ffe48e"/><path d="M24 71q6-5 13 0t13 0 13 0 13 0" fill="none"/><path d="m42 32 5 5 12-13" fill="none" stroke-width="5"/>`,
  steward:`<path d="M50 62Q49 20 78 25 80 53 51 51" fill="#79cb7b"/><path d="M50 57Q21 54 24 31 46 30 50 57Z" fill="#addd65"/><path d="M50 64V51l17-16M37 42l13 13"/><path fill="#f9a06a" d="m33 60 34 0-5 17H38z"/><path fill="#ffd48d" d="M30 56h40v8H30z"/><path fill="#8ad6ed" d="M49 18q-11 15 0 15t0-15Z" stroke-width="2"/>`
 };
 function medal(k,unlocked=true){
  const b=badges[k];
  return `<svg class="yl-medal${unlocked?'':' waiting'}" viewBox="0 0 100 112" aria-hidden="true">
   <path d="M27 64 14 103l16-4 10 10 11-41M73 64l13 39-16-4-10 10-11-41" fill="${b[3]}" stroke="${b[3]}" stroke-linejoin="round" stroke-width="4"/>
   <path d="M22 97l12-32M78 97 66 65" stroke="white" opacity=".65" stroke-width="3"/>
   <circle cx="50" cy="51" r="46" fill="#cb7624"/><circle cx="50" cy="48" r="46" fill="#ffce56" stroke="#e39d30" stroke-width="2"/>
   <circle cx="50" cy="48" r="41" fill="#fff5b3"/><circle cx="50" cy="48" r="38" stroke="${b[3]}" fill="${b[4]}" stroke-width="3.8"/>
   <circle cx="50" cy="48" r="34.5" stroke="${b[3]}" fill="none" opacity=".35" stroke-dasharray="2 3"/>
   <g stroke="${b[3]}" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.3">${glyphs[k]}</g>
   <path d="M10 20 13 9l3 11 10 3-10 3-3 10-3-10-9-3Z" fill="#fffdf3" stroke="#eda932" stroke-width="1.6"/>
  </svg>`
 }
 function passportIcon(){
  return `<svg viewBox="0 0 70 76" class="yl-cover-icon" aria-hidden="true"><g transform="rotate(-10 34 35)"><rect x="9" y="6" width="51" height="65" rx="8" fill="#ebae54"/><rect x="9" y="3" width="52" height="64" rx="7" fill="#ffdd7e" stroke="#fff3ca" stroke-width="2"/><path d="M17 4v60" stroke="#dfa651" stroke-width="2"/><circle cx="38" cy="32" r="15" fill="#fff9df" stroke="#d58942" stroke-width="2"/><path d="m38 20 4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z" fill="#f99b32"/><path d="M29 54h18" stroke="#b36930" stroke-width="3" stroke-linecap="round"/></g></svg>`
 }
 function shelfTag(i){
  const id=books[i].id;
  if(!validId(id))return '';
  if(!Story.full(i))return `<div class="yl-shelf shelf-topic"><span>${ico('heart',17)}${stories[id].zh}</span><b>小领袖时刻</b></div>`;
  return `<a class="yl-shelf" href="${url(id)}"><span>${ico('heart',17)}${stories[id].zh}</span><b>${state(log()[id])}${ico('right',15)}</b></a>`
 }
 function growthLink(){
  const s=stats(log());
  return `<a class="yl-invite" href="#leaders">${passportIcon()}<span><small>LEO YOUNG LEADERS</small><b>领导力成长护照</b><span>小领袖时刻 ${s.lessons}/5　·　家长确认行动 ${s.acts} 次</span></span>${ico('right',24)}</a>`
 }


 function goBack(id){
  const i=byId(id),n=data.progress[i].heard.findIndex(k=>k!==3);
  return link('#'+id+'/'+(n<0?6:n+1),n<0?'回到绘本':'继续点读 · '+pages(data.progress[i])+'/6','yl-cream')
 }
 function moment(id){
  if(!validId(id))return passport();
  if(!Story.full(byId(id)))return Story.detail(id);
  const c=stories[id],r=log()[id],i=byId(id),p=data.progress[i];
  $('app').innerHTML=`<div class="yl yl-moment" data-book="${id}">
   <div class="yl-top"><a href="#${id}/6">${ico('left',17)}${bookTitle(id)}</a><a href="#leaders">${ico('book',18)}小领袖护照</a></div>
   <div class="yl-spread">
    <div class="yl-illustration">
     <div class="yl-art"><img alt="${bookTitle(id)}" src="${img(getCard(i,c.art))}"><span>${ico('sparkle',16)}${c.type} · ${c.lens}</span></div>
     <div class="yl-caption">
      <div class="yl-kicker">LEO Young Leaders　·　Leadership Moment</div><h1>${c.heading}</h1>
      <p>${c.scene}</p>
      <div class="yl-value">${medal(c.badge)}<div><span>今日主题 · <span lang="en" style="display:inline">Today's Value</span></span><b>${c.zh}</b><small lang="en">${c.value}</small></div></div>
     </div>
    </div>
    <div class="yl-practice">
     <section>${pair('想一想','Think About It')}<h3>${c.ask}</h3>
      <div class="yl-ideas" role="group" aria-label="想法没有标准答案">${[...c.ideas,'我有自己的办法'].map((s,n)=>`<button data-yl="pick" data-n="${n}" aria-pressed="${r.pick===n}"><span>${ico('check',16)}</span>${s}</button>`).join('')}</div>
      <p class="yl-note">选一个你想试的办法，也可以和家人说说自己的主意。</p>
     </section>
     <section>${pair('一起说','Say It Together')}
       <button class="yl-say" data-yl="say" aria-label="播放英文 ${c.line}"><span>${ico('sound',24)}</span><span><b lang="en">${c.line}</b><small>${c.cn}</small></span><em id="yl-audible">${r.heard?ico('check',18):''}</em></button>
       <p class="yl-note">听一遍，再和家人轮流说。${button('talk',r.talk?'已记录家长共读':'家长记录共读','yl-inline',`data-book="${id}"`)}</p>
     </section>
     <section>${pair('这周试一试','Take Action')}<div class="yl-task"><p>${c.task}</p><small>${c.tip}</small></div>
      <div id="yl-next" aria-live="polite">${next(id,r)}</div>
     </section>
    </div>
   </div>
   <div class="yl-back">${link('#'+id+'/1','再读一遍','yl-inline')}${pages(p)===6?link('#'+id+'/listen',finished(p)?'再玩听音找图':'听音找图 · 赢星星币','yl-inline'):link('#'+id+'/'+(p.heard.findIndex(x=>x!==3)+1),'回绘本点亮星星','yl-inline')}${finished(p)?`<button class="yl-inline" data-do="cert" data-v="${i}">查看阅读证书</button>`:''}</div>
  </div>`
 }
 function next(id,r){
  if(!r.done){
   const left=[!read(id)&&'听完六页',r.pick===null&&'选一个想法',!r.heard&&'听完共读句'].filter(Boolean);
   return `<div class="yl-status">${ico('book',17)}还差${left.join('、')}，就完成这次小领袖时刻啦。</div>${!read(id)?goBack(id):button(r.pick===null?'focus-ideas':'say',r.pick===null?'去选一个想法':'听共读句','yl-green')}`
  }
  const p=r.plan;
  if(!p)return `<div class="yl-status ok">${ico('check',18)}已完成小领袖时刻 · 行动还没开始</div>${button('begin','开始七天行动','yl-green')}`;
  if(p.confirmation)return `<div class="yl-status ok">${ico('check',18)}家长已确认　${date(p.confirmation.day)}完成行动</div>${link('#leaders/badges','查看成长徽章','yl-green')}`;
  const expired=p.end<today();
  return `<div class="yl-status">${ico('clock',17)}${date(p.start)} — ${date(p.end)}　${state(r)}</div>
   <div class="yl-due-row">${button('parent',expired?'家长补记':'做完了，请家长确认','yl-green',`data-book="${id}"`)}
   ${expired?button('restart','重新约七天','yl-cream'):link('#leaders','稍后再来','yl-cream')}</div>`
 }
 function refreshNext(id){
  if(!$('yl-next'))return;
  const r=log()[id];
  $('yl-next').innerHTML=next(id,r);
  $('yl-audible').innerHTML=r.heard?ico('check',18):'';
  document.querySelectorAll('.yl-ideas button').forEach((el,n)=>el.setAttribute('aria-pressed',String(n===r.pick)))
 }
 function actionRow(id,r){
  const c=stories[id],p=r.plan,obs=p?.confirmation;
  const label=obs?'看记录':p?'查看行动':r.done?'开始行动':read(id)?'去聊一聊':'读绘本';
  const href=obs?'#leaders/family/'+id:(p||read(id)||r.done)?url(id):'#'+id+'/'+(data.progress[byId(id)].page+1);
  const attrs=`data-book="${id}"`;
  return `<article class="yl-story">
   <a href="${url(id)}" class="yl-thumb" aria-label="${c.heading}"><img alt="" src="./img/${id}.jpg"></a>
   <div class="yl-story-text">
    <small>${c.zh}　·　${shortTitle(id)}</small><h3><a href="${url(id)}">${c.heading}</a></h3>
    <p>${c.task}</p>
    <div class="yl-progress ${obs?'ok':''}">${ico(obs?'check':p?'clock':'book',16)}${p?(obs?date(obs.day)+' · 家长已确认':date(p.start)+' — '+date(p.end)+' · '+state(r)):(r.done?'时刻完成 · 等你开始':pages(data.progress[byId(id)])+'/6 页 · '+(r.pick!==null||r.heard?'进行中':'待开始'))}</div>
   </div>
   <div class="yl-story-actions">${p&&!obs?button('parent',p.end<today()?'家长补记':'家长确认','yl-green',attrs):link(href,label,'yl-cream')}
   ${obs||href!==url(id)||p?link(url(id),p&&!obs?label:'小领袖时刻','yl-inline'):''}</div></article>`
 }
 function record(id,r){
  const obs=r.plan?.confirmation,c=stories[id],attrs=`data-book="${id}"`;
  return `<article class="yl-record" id="yl-rec-${id}" tabindex="-1"><div class="yl-record-top"><img alt="" src="./img/${id}.jpg"><div><span>${c.zh}</span><h3>${bookTitle(id)}</h3></div></div>
   <div class="yl-event"><b>系统记录</b><span>${r.done?stamp(r.done)+' · 完成小领袖时刻':'尚未完成小领袖时刻'}</span>${link(url(id),'打开','yl-inline')}</div>
   <div class="yl-event"><b>亲子共读</b><span>${r.talk?stamp(r.talk)+' · 一起聊过':'未记录'}</span>${button('talk',r.talk?'更正':'记录','yl-inline',attrs)}</div>
   <div class="yl-event"><b>生活行动</b><span>${obs?stamp(obs.day)+' · '+hows[obs.how]:r.plan?date(r.plan.start)+' — '+date(r.plan.end)+' · 未确认':'未约定'}</span>${r.plan?button('parent',obs?'更正':r.plan.end<today()?'补记':'确认','yl-inline',attrs):link(url(id),'去看看','yl-inline')}</div>
   ${obs?`<div class="yl-evidence">${c.seen}${obs.listened?'还看见孩子听完了回答并尊重对方的选择。':''}<small>家长于 ${stamp(obs.at)} 确认</small></div>`:''}
   </article>`
 }
 function badgeWall(records){
  const earned=awards(records);
  return `<div class="yl-wall">${badgeIds.map(k=>{
   const b=badges[k],from=earned[k],id=from[0]||ids.find(i=>stories[i].badge===k)||'school';
   return `<article class="yl-award ${from.length?'earned':''}" style="--ribbon:${b[3]};--wash:${b[4]}">
   ${medal(k,!!from.length)}<b>${b[1]}</b><span lang="en">${b[0]}</span><p>${b[2]}</p>${from.length?`<a href="#leaders/family/${id}">${ico('check',16)}<span>家长已确认 <time>${stamp(records[id].plan.confirmation.day).slice(5).replace('-','/')}</time></span></a>`:`<a href="${url(id)}">待点亮 · 去看行动</a>`}</article>`
  }).join('')}</div>`
 }
 function passport(tab='actions'){
  const records=log(),s=stats(records);
  if(!['actions','badges','family'].includes(tab))tab='actions';
  const sorted=ids.slice().sort((a,b)=>{
   const rank=id=>{const r=records[id];return r.plan?.confirmation?3:r.plan?0:r.done?1:2};
   return rank(a)-rank(b)
  });
  const caption={actions:'每本书带回一件小事。自己选一天开始，七天内试一试。',badges:'每枚徽章纪念一件家长见证的事。听读、游戏和共读打卡都不会点亮徽章。',family:'家长可以记录一起聊过的故事，也可以确认亲眼看到的行动。两类记录分开保存。'};
  $('app').innerHTML=`<div class="yl yl-pass" data-tab="${tab}">
   <div class="yl-banner">
    <div class="yl-banner-main">
     <div class="yl-kicker">LEO Leadership Academy</div>
     <h1>领导力成长护照</h1><div class="yl-en">LEO Young Leaders<span>Leadership Passport</span></div>
     <div class="yl-lenses">${['SEE ME','SEE OTHERS','SEE US'].map((label,i)=>`<span>${label}<b>${['看见自己','留意别人','一起合作'][i]}</b></span>`).join('')}</div>
    </div>
    <div class="yl-banner-art" aria-hidden="true"><span></span>${lion(5)}${passportIcon()}</div>
    <div class="yl-stats">${[[s.lessons,'/ 5','小领袖时刻'],[s.acts,'/ 5','已确认行动'],[s.earned,'/ 6','成长徽章'],[s.parents,'次','家长记录']].map(([v,max,label])=>`<span><strong>${v}</strong><small>${max}</small><b>${label}</b></span>`).join('')}</div>
   </div>
   <nav class="yl-tabs" aria-label="护照栏目">${[['actions','book','我的行动'],['badges','star','成长徽章'],['family','heart','家长记录']].map(([k,icon,label])=>`<a href="#leaders${k==='actions'?'':'/'+k}" ${tab===k?'aria-current="page"':''}>${ico(icon,18)}${label}</a>`).join('')}</nav>
   <div class="yl-intro"><p>${caption[tab]}</p>${button('rules','记录说明','yl-inline')}</div>
   ${tab==='badges'?badgeWall(records):tab==='family'?`<div class="yl-grid family">${sorted.map(id=>record(id,records[id])).join('')}</div>`:`<div class="yl-grid">${sorted.map(id=>actionRow(id,records[id])).join('')}</div>`}
   <div class="yl-after"><p>小领袖时刻由系统记录，行动由家长自行确认。徽章纪念一次经历，不评定能力。</p><p>记录仅保存在本机当前浏览器的${signed?'VIP':buyerId?'家庭':'访客'}档案中。</p>${link('#growth','查看英语成长护照','yl-inline')}</div>
  </div>`
 }


 function refresh(id,message){
  const y=scrollY;
  if($('modal').open)$('modal').close();
  if(active==='moment')moment(id);else passport(location.hash.split('/')[1]);
  window.scrollTo(0,y);
  if(message)toast(message)
 }
 function rules(){
  popup('护照怎么记录',`<div class="yl-guidance">
   <h3>一起读，想一想，说一说</h3><p>点亮故事六页，选一个想法，再听完一句共读英语。系统据此记录小领袖时刻已完成，不判断回答好坏，也不会判断孩子有没有开口。</p>
   <h3>在七天里做一件事</h3><p>开始当天算第一天。家长选择实际日期和见证方式，并确认具体行为。到期后可以补记原来七天里的事，或另约七天。没有连续打卡要求。</p>
   <h3>一件小事，一次纪念</h3><p>五个故事各对应一枚纪念章。邀请同伴或分享点心时，家长如果还见到了倾听行为，可另记「用心倾听」。更正或撤回后，徽章同步更新。</p>
   <h3>家长记录怎么算</h3><p>每书可记一次亲子共读、一次行动见证。两项分开计数，重复观看不累加。由家长自行填写，系统不核验身份。不会给孩子打分或排名。</p>
   <p>访客与家庭档案分开保存在当前浏览器中，不跨设备同步。清除网站数据会清除记录。</p>
  </div><button class="primary wide" data-do="close">知道了</button>`,'yl-dialog')
 }
 function familyForm(id,talkOnly){
  if(!validId(id))return;
  if(!Story.full(byId(id))){location.hash='story/'+id;return}
  const r=log()[id],p=r.plan,obs=p?.confirmation,c=stories[id];
  if(!talkOnly&&!p)return;
  stopAudio();
  const current=talkOnly?r.talk:obs;
  const start=talkOnly?today()-6:p.start, end=talkOnly?today():Math.min(today(),p.end);
  const days=Array.from({length:end-start+1},(_,i)=>end-i);
  if(talkOnly&&r.talk&&!days.includes(r.talk))days.push(r.talk);
  const selected=talkOnly?r.talk:obs?.day;
  const prev=JSON.stringify(talkOnly?r.talk:r.plan),context=key();
  popup(talkOnly?'家长共读记录':'请家长确认行动',`<form id="yl-form">
   <div class="yl-form-book"><img alt="" src="./img/${id}.jpg"><div><small>${shortTitle(id)} · ${c.zh}</small><b>${bookTitle(id)}</b></div></div>
   <div class="yl-notice">${talkOnly?'只记录一起讨论过的这一次，不会点亮徽章。':c.task}</div>
   <label class="yl-field">${talkOnly?'一起共读的日期':'实际行动日期'}<select required id="yl-day"><option value="">请选择日期</option>${days.map(d=>`<option value="${d}" ${d===selected?'selected':''}>${stamp(d)}${d===today()?'　今天':''}</option>`).join('')}</select></label>
   ${talkOnly?'':`<fieldset><legend>我是怎样参与的</legend>${hows.map((h,j)=>`<label><input required type="radio" name="how" value="${j}" ${obs?.how===j?'checked':''}>${h}</label>`).join('')}</fieldset>`}
   <label class="yl-check"><input type="checkbox" id="yl-observe" required><span>我作为家长确认，${talkOnly?'我和孩子一起聊过这本书里的问题。':c.seen}</span></label>
   ${!talkOnly&&c.listen?`<label class="yl-check yl-listen"><input type="checkbox" id="yl-extra" ${obs?.listened?'checked':''}><span>我还看到孩子听完对方的回答，并尊重了对方的选择。（选填）</span></label>`:''}
   <div class="yl-note">仅保存在本机。记录由家长自行填写，系统不核验身份。</div>
   <button type="submit" class="yl-button yl-green" id="yl-submit" disabled>${talkOnly?'保存共读记录':'确认这次行动'}</button>
   <div class="yl-secondary"><button type="button" data-do="close">暂不记录</button>${current?'<button type="button" id="yl-withdraw">撤回这条记录</button>':''}</div>
   <div id="yl-warning" role="alert"></div>
  </form>`,'yl-dialog');
  const f=$('yl-form');
  const validate=()=>{$('yl-submit').disabled=!f.checkValidity()};
  f.onchange=validate;f.oninput=validate;
  function apply(write,message){
   if(context!==key())return;
   const ok=change(id,q=>{
    if(JSON.stringify(talkOnly?q.talk:q.plan)!==prev)return false;
    write(q)
   });
   if(ok)refresh(id,message);
   else $('yl-warning').textContent='记录已变更或当前浏览器无法保存。请关闭后重新打开。'
  }
  f.onsubmit=e=>{
   e.preventDefault();
   if(!f.checkValidity()||!$('yl-observe').checked)return;
   const d=Number($('yl-day').value);
   if(!days.includes(d)||!isDay(d))return;
   if(talkOnly){apply(q=>q.talk=d,'家长共读已记录');return}
   const how=Number(new FormData(f).get('how'));
   if(![0,1].includes(how)||d<p.start||d>p.end)return;
   const listened=!!$('yl-extra')?.checked;
   apply(q=>q.plan.confirmation={day:d,at:today(),how,listened},'行动已确认 · 可在护照里查看纪念章')
  };
  const remove=$('yl-withdraw');
  if(remove)remove.onclick=()=>{
   if(!remove.dataset.sure){
    remove.dataset.sure='1';remove.textContent='确认撤回';
    $('yl-warning').textContent=talkOnly?'撤回后，共读日期会移除。':'撤回后，这次行动对应的徽章将重新计算。';return
   }
   apply(q=>{if(talkOnly)q.talk=null;else q.plan.confirmation=null},'这条家长记录已撤回')
  }
 }
 function start(id,renew){
  const ok=change(id,r=>{
   if(!r.done||r.plan?.confirmation||(!renew&&r.plan)||(renew&&(!r.plan||r.plan.end>=today())))return false;
   r.plan={start:today(),end:today()+6,confirmation:null}
  });
  if(!ok)return;
  if($('modal').open)$('modal').close();
  refreshNext(id);toast('已经约好啦！做完后，请家长来确认。')
 }
 function use(op,el){
  const id=el.dataset.book||$('app').querySelector('.yl-moment')?.dataset.book;
  if(op==='rules'){rules();return}
  if(!validId(id))return;
  if(op==='talk'||op==='parent'){familyForm(id,op==='talk');return}
  if(active!=='moment')return;
  if(op==='focus-ideas'){document.querySelector('.yl-ideas button')?.focus();return}
  if(op==='pick'){
   const n=Number(el.dataset.n);
   if([0,1,2].includes(n)&&change(id,r=>r.pick=n))refreshNext(id)
  }else if(op==='say'){
   const context=key();
   speak(stories[id].voice,document.querySelector('.yl-say'),()=>{
    if(active==='moment'&&context===key()&&location.hash===url(id)){
     if(change(id,r=>{r.heard=r.heard||today()}))refreshNext(id)
    }
   })
  }else if(op==='begin')start(id,false);
  else if(op==='renew-ok')start(id,true);
  else if(op==='restart'){
   popup('再约七天',`<p>重新开始后，原来七天的日期就不能再补记了。已经做过的话，可以先请家长补记。</p>${button('renew-ok','从今天开始','yl-green',`data-book="${id}"`)}<button class="yl-button yl-inline" data-do="close">先不改</button>`,'yl-dialog')
  }
 }
 return {stories,validId,url,onRead,shelfTag,growthLink,passport,moment,use};
})();


if('serviceWorker'in navigator&&window.isSecureContext)navigator.serviceWorker.register('./sw.js').catch(()=>{});
