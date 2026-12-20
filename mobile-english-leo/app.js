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
 {id:'shopping',title:'超市大采购',en:'Let’s Go Shopping!',sub:'购物篇',desc:'推上购物车，找到牛奶、香蕉和面包！',cover:2},
 {id:'cooking',title:'一起做松饼',en:'Cooking',sub:'厨房篇 · 一起做松饼',desc:'跟着爸爸妈妈，做一份香喷喷的松饼！',cover:0},
 {id:'animals',title:'农场奇遇',en:'Animals',sub:'动物篇 · 农场奇遇',desc:'和小动物交朋友，听听它们的英文名字！',cover:5}
];
const order=[1,2,0],slides=[2,1,0],views=['','games','favorites','growth','shop'];
const navbar=['绘本馆','游戏屋','收藏','成长','星星商店'];
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const img=c=>c.picture||'./media/'+c.key+'.jpg';
const getCard=(i,j)=>i===3?books[3].scenes[j]:cards[i*6+j];
const chapters=['厨房篇','动物篇','购物篇'];
const icons=['home','wand','heart','paw','shop'];
const init=()=>({progress:books.map(b=>({page:0,score:0,played:0,heard:Array(b.id==='family'?7:6).fill(0),fav:false})),last:2,started:false,owned:[],wearing:null,kid:null});
function localGet(k){try{return localStorage.getItem(k)}catch{return null}}
function localPut(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch{toast('浏览器未开启本地储存，关闭后进度会丢失。')}}
function guest(){
  const state=init();
  try{
    const old=JSON.parse(localGet('yaya-guest'));
    if(old?.progress?.length===3)return {...old,kid:null};
    books.forEach((b,i)=>{state.progress[i].page=Math.max(0,Math.min(5,Number(localGet('mobile-english-'+b.id+'-progress-six')??(i===0?[0,1,1,2,3,4,5][+localGet('mobile-english-shopping-progress')]:0))||0))});
  }catch{}
  return state;
}
let data=guest(),signed=false,version=0,pending=false,saving=false,filter=0,slide=0,ready=false;
let active='',book=2,page=0,slow=localGet('slow')==='1',zh=localGet('zh')==='1',timer,installPrompt,quizSet,quizBusy=false;
let player,seq=0,automatic=false,rec,recordings={},recTimer,recRequest=0;
const pages=p=>p.heard.filter(v=>v===3).length;
const finished=p=>p.score===3;
const touched=p=>p.heard.some(Boolean);
const coins=()=>income(data)-data.owned.length*5;
const name=()=>signed?'小主角':'小探险家';
const avatar=()=>ico('user',21);
const lengthOf=i=>i===3?7:6;
const allPages=()=>Array.from({length:lengthOf(book)},(_,j)=>j);
const sound=(c,k)=>c.audio?c.audio[k]:'./media/'+c.key+'-'+k+'.mp3';
const sticker=()=>data.wearing==null?'':'<span class="sticker">'+stickers[data.wearing]+'</span>';
function toast(s){clearTimeout(timer);$('notice').textContent=s;$('notice').classList.add('on');timer=setTimeout(()=>$('notice').classList.remove('on'),3100)}
function mix(to,from,carry){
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
   <nav class="nav">${views.map((k,i)=>`<a href="#${k}" class="${(active==='reader'||active==='quiz'?'':active)===k?'selected':''}">${ico(icons[i],21,active===k&&i!==1&&i!==4)}${navbar[i]}</a>`).join('')}</nav>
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
 return `<section class="hero tone${i}" aria-label="推荐绘本">
 <div class="hero-photo"><img src="${img(getCard(i,b.cover))}" alt="${b.title}" fetchpriority="high"></div>
 <div class="hero-info"><div class="badge">${ico('star',18,true)}${touched(p)&&!finished(p)?'继续学习':'今日推荐'}</div>
 <h1>${b.title}${rays}</h1><p>${b.desc}</p>
 <button class="primary jumbo" data-do="open" data-v="${i}"><span class="playicon">${ico('play',21)}</span>${finished(p)?'再读一遍':touched(p)?'继续点读':'开始点读'}</button></div>
 <div class="dots">${slides.map((s,n)=>`<button data-do="slide" data-v="${n}" aria-label="推荐 ${books[s].title}" aria-pressed="${n===slide}"></button>`).join('')}</div></section>`;
}
function card(i){
 const b=books[i],p=data.progress[i],done=pages(p);
 return `<article class="bookcard">
  <button class="card-main" data-do="open" data-v="${i}" aria-label="${b.en} ${b.sub}">
  <div class="cover"><img alt="${b.sub}" src="${i===3?b.scenes[b.cover].picture:'./img/'+b.id+'.jpg'}"><span class="count">${ico('book',15)} ${lengthOf(i)} 页</span></div>
  <div class="cardtext"><div class="row"><h3 lang="en">${b.en}</h3><span class="pay ${finished(p)?'paid':''}">${finished(p)?ico('check',16)+' 已完成':coin+' +10'}</span></div>
  <div class="row sub"><span>${b.sub}</span><span>${finished(p)?'再读一遍':done===lengthOf(i)?'听音挑战':touched(p)?'继续学习':'开始学习'}</span></div>
  <div class="prog"><i style="width:${done/lengthOf(i)*100}%"></i></div></div>
  </button>
  <button class="round fav ${p.fav?'liked':''}" data-do="fav" data-v="${i}" aria-label="${p.fav?'取消收藏':'收藏'}${b.title}" aria-pressed="${p.fav}">${ico('heart',21,p.fav)}</button></article>`;
}
function bookshelf(){
 const fav=active==='favorites';
 const list=order.filter(i=>{const p=data.progress[i];return fav?p.fav:filter===0?i!==3:(filter===1?touched(p)&&!finished(p):finished(p))});
 $('app').innerHTML=`${fav?'':signed&&filter===0?vipPanel():hero()}<div class="section-title"><h2>${fav?ico('heart',30,true):littleBook}${fav?'我的收藏':'场景绘本'}</h2>
 ${fav?'':`<div class="tabs">${['全部','学习中','已完成'].map((t,i)=>`<button data-do="filter" aria-pressed="${filter===i}" data-v="${i}">${t}</button>`).join('')}</div>`}</div>
 ${list.length?`<div class="grid">${list.map(card).join('')}</div>`:empty(fav?'点一下封面上的爱心，把喜欢的绘本放进来吧！':filter===2?'读完一本绘本，再通过听音挑战，就能点亮这里。':'你还没有读到一半的绘本，来挑一本吧！')}`;
}
function empty(s){return `<div class="empty"><img src="./img/book.svg" alt=""><p>${s}</p><button class="primary" data-do="all">去选绘本</button></div>`}
function render(){
 stopEverything();game=null;
 const bits=location.hash.slice(1).split('/'),i=books.findIndex(b=>b.id===bits[0]);
 active=views.includes(bits[0])?bits[0]:'';
 if(i!==-1){active=bits[1]==='listen'?'quiz':'reader';book=i;
  page=/^[1-7]$/.test(bits[1])&&Number(bits[1])<=lengthOf(i)?Number(bits[1])-1:data.progress[i].page;
  if(active==='quiz'&&pages(data.progress[i])<lengthOf(i)){active='reader';page=data.progress[i].heard.findIndex(n=>n!==3)}
 }
 if($('modal').open)$('modal').close();
 head();
 document.body.dataset.view=active;
 companion();
 if(active==='games')gameRoute(bits);else if(active==='reader')reader();else if(active==='quiz')challenge();else if(active==='growth')growth();else if(active==='shop')storePage();else bookshelf();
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
   books.push({id:'family',en:'Let’s Go Shopping!',title:'我的购物篇',sub:'VIP · 家庭专属购物篇',...album});
   order.push(3);
   signed=true;familyStore=localKey;ticket=STATIC?'':code;version=me?.version||0;
   data=me?.data||init();mix(data,old,!version);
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
 const p=data.progress[3];
 return `<section class="personal"><img alt="我的专属购物篇" src="${books[3].scenes[books[3].cover].picture}"><div><span class="vlabel">${ico('crown',20,true)} VIP · 家庭专属</span><h2>我的购物篇</h2><p>Let’s Go Shopping! · ${pages(p)} / 7 页</p></div>
 <button class="primary" data-do="open" data-v="3">${ico('play',19)}${touched(p)&&!finished(p)?'继续点读':'打开绘本'}</button>
 <button class="round ${p.fav?'liked':''}" aria-label="${p.fav?'取消收藏':'收藏'}家庭绘本" data-do="fav" data-v="3">${ico('heart',19,p.fav)}</button></section>`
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
  if(was!==p.heard[j]){
    save();updateReader();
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
 <div class="read-extra"><a href="#games/${book}">${ico('wand',18)}玩这本书</a><button data-do="ask">${ico('paw',18)}问问星宝</button></div>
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
 <div class="grid">${choices.map((j,n)=>`<button class="answer" data-do="answer" data-v="${j}"><img src="${img(getCard(book,j))}" alt="选项 ${n+1}"><span>${String.fromCharCode(65+n)}</span></button>`).join('')}</div><p class="tip" id="feedback" role="status">选错也没关系，可以多听几次。</p></div>`;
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
  <div class="actions"><button class="outline" data-do="all">全部绘本</button><button class="primary" data-do="shop">给星宝换装</button></div></div>`
 }
 },820)
}
function growth(){
 const count=data.progress.reduce((n,p)=>n+pages(p),0),earned=data.progress.filter(finished).length;
 $('app').innerHTML=`<div class="section-title"><h2>${ico('paw',29)}成长足迹</h2></div>
 <div class="stats"><div class="greet">${data.kid?avatar():'<img src="./img/book.svg" alt="">'}<h3>${name()}${sticker()}</h3></div>
 ${[[count+(signed?' / 25':' / 18'),'点亮的星星'],[earned+(signed?' / 4':' / 3'),'通关绘本'],[data.owned.length+' / 6','星宝装扮']].map(x=>`<div><strong>${x[0]}</strong>${x[1]}</div>`).join('')}</div>
 <div class="grid">${order.map(i=>{
 const p=data.progress[i],b=books[i];return `<section class="box"><h3>${b.title}</h3><div class="row stars">${p.heard.map((v,j)=>`<button data-do="jump" data-v="${i*6+j}" class="${v===3?'lit':''}" aria-label="第 ${j+1} 页">${ico('star',26,true)}</button>`).join('')}</div>
 <p class="tip">点读 ${pages(p)} / ${lengthOf(i)} 页 · 听音挑战 ${p.score} / 3</p>
 <a class="growth-game" href="#games/${i}">${wins(p)===4?ico('crown',20,true)+['暖心帮手','分享小厨师','倾听小伙伴','家庭好搭档'][i]:'游戏印章 '+wins(p)+' / 4'}${ico('right',16)}</a>
 <button class="soft wide" data-do="resume" data-v="${i}">${finished(p)?'重温绘本':pages(p)===lengthOf(i)?'听音找图':touched(p)?'继续点读':'开始学习'}</button></section>`}).join('')}</div>
 ${signed?`<button class="primary center" data-do="vip">${ico('crown')} VIP 专属绘本</button>`:'<p class="tip center">'+(STATIC?'学习进度保存在当前浏览器。':'访客进度保存在本设备，登录后可同步进度。')+'</p>'}`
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
 slide=(n+3)%3;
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
  case 'all':modal.close();filter=0;if(location.hash)location.hash='';else render();break;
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
  case 'fav':{
    const p=data.progress[n];p.fav=!p.fav;save();bookshelf();toast(p.fav?'已加入我的收藏':'已取消收藏');break
  }
  case 'open':openBook(n,finished(data.progress[n]));break;
  case 'jump':go(n>=18?3:Math.floor(n/6),n>=18?n-18:n%6);break;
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
  case 'vip':modal.close();if(signed)openBook(3,finished(data.progress[3]));break;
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
render();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
