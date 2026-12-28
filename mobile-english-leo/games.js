'use strict';
const modes=[
 ['fill','选词填空','听一听，补上少了的词','word'],
 ['match','图词连连看','点一点，让图片和单词牵手','pairs'],
 ['order','听音拼句','把散落的词排成一句话','sound'],
 ['family','亲子行动卡','和家人换个角色，帮个小忙','heart']
];
const kindness=[
 [
  ['小小采购员','家人扮顾客，想买一种饮料。','What would you like?','先问客人想要什么，等他选牛奶或果汁，再把想象中的饮料递过去。','Thank you!','谢谢你先问过我！'],
  ['一起提袋子','家人假装提着两个很重的袋子。','Can I help?','等家人回答。只帮忙拿他愿意交给你的轻东西，重的交给大人。','Yes, please.','好的，谢谢！'],
  ['轮流掌柜','家人排队，正等着挑水果。','Your turn!','邀请家人先选一样东西。等他选好后，再说自己想选什么。','I like bananas.','我喜欢香蕉。']
 ],
 [
  ['小小早餐师','家人扮客人，你来准备一份想象中的早餐。','Would you like pancakes?','先问对方喜不喜欢松饼，听到答案再画一份他喜欢的早餐。','Yes, please!','好的，谢谢！'],
  ['轮流搅拌','两个人用空碗和手指假装搅面糊。','Let’s take turns.','你搅三下，停一停，把碗推给家人，请他试一试。','My turn!','轮到我了！'],
  ['餐桌小帮手','家人用手比画吃饭的动作。','Do you need a spoon?','听完回答，再递给家人一把想象中的勺子。记得避开灶台和刀具。','Thank you!','谢谢你！']
 ],
 [
  ['听懂小动物','请家人选一种农场动物，只用动作和叫声来表演。','Are you a duck?','看完表演再猜，把 duck 换成你猜的动物。猜错了就请家人再示范一次。','Yes, I am!','对，就是我！'],
  ['小狗的心情','请家人扮一只想交朋友或想休息的小狗。','Can we play?','伸出手掌，等小狗点头再击掌。如果它摇头，就安静地给它一点空间。','Maybe later.','等一会儿吧。'],
  ['跟着我慢慢走','家人扮一只走得慢的小鸭子。','I’ll wait for you.','和家人走三步，看看他有没有跟上。放慢脚步，等他和你并排。','Let’s go!','我们走吧！']
 ]
 ,[
  ['给你留个座','家人扮演第一天来上课的新同学。','Come to my desk!','把椅子拉开一点，等对方自己决定坐不坐。再换个角色，试试婉拒。','Thank you!','谢谢你邀请我！'],
  ['一支铅笔两个人','家人想画画，却忘了带笔。','You can use my pencil.','先问对方想不想借，再把铅笔横放在桌上。请对方用完后还给你。','Thanks! Here you are.','谢谢！还给你。'],
  ['一起画彩虹','一人选一种颜色，合画一张小卡片。','What can you draw?','先听对方的主意。轮流添上一笔，最后说说最喜欢对方画的哪一部分。','I can draw a sun!','我会画太阳！']
 ],[
  ['厨房里的分工','请大人扮演厨师，孩子当小帮手。','Can I help?','让大人安排一件安全的小事。洗洗番茄，刀具、生鸡蛋和热锅都交给大人。','Wash the tomato, please.','请帮我洗一下西红柿。'],
  ['你搅我数','拿一个空碗，假装打鸡蛋。','Your turn!','你搅三下，家人数到三。听到对方说准备好了，再换手。','I’m ready!','我准备好了！'],
  ['今天我来问','晚饭前，先问一位家人想不想要米饭。','Would you like some rice?','听到回答再行动。对方说不要，就把饭勺放下。盛热饭请大人帮忙。','No, thank you.','不用了，谢谢！']
 ]
];
let game=null;
const wins=p=>[1,2,4,8].filter(bit=>bit&p.played).length;
const income=state=>state.progress.reduce((n,p)=>n+(p.score===3?10:0)+wins(p)*2,0);
function gameIcon(k){
 const art=[
 `<g transform="rotate(-10 36 38)"><rect x="8" y="12" width="45" height="51" rx="10" fill="#fffdf1"/><path d="M18 25h23M18 36h13m-13 11h9" stroke="#da7532" stroke-width="5"/></g><rect x="30" y="30" width="37" height="36" rx="10" fill="#ff9539"/><path d="m40 56 8-18 9 18m-14-6h10" stroke="white" stroke-width="5"/>`,
 `<path d="M20 19C59 19 16 54 53 54M20 54C49 54 24 19 54 19" stroke="#30a791" stroke-width="5" stroke-dasharray="4 7"/>${[0,1,2,3].map(n=>`<rect x="${n%2?43:4}" y="${n<2?6:40}" width="25" height="26" rx="8" fill="${n%3?'#239e91':'#ffb737'}"/><circle cx="${n%2?55.5:16.5}" cy="${n<2?19:53}" r="5" fill="#fffef4"/>`).join('')}`,
 `<path d="M9 45V34C9 0 63 0 63 34v11" stroke="#387bba" stroke-width="8"/><rect x="4" y="32" width="18" height="29" rx="7" fill="#458ed2"/><rect x="50" y="32" width="18" height="29" rx="7" fill="#458ed2"/><path d="M32 48V29l14-3v8l-9 1v14q0 12-10 7-6-6 5-8" fill="#ffad1c"/>`,
 `<path d="M35 62Q-6 32 8 18Q20 6 35 20Q50 6 62 18Q78 32 35 62Z" fill="#f36e7a"/><path d="M23 31v4m24-4v4m-18 5q6 6 12 0" stroke="#882e49" stroke-width="4"/><path d="M58 0l3 9 10 3-10 3-3 9-3-9-10-3 10-3Z" fill="#ffbc3b"/>`
 ];
 return `<svg class="game-art" viewBox="0 0 72 72" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${art[k]}</svg>`
}
function gameRoute(bits){
 const i=books.some((_,j)=>String(j)===bits[1])?Number(bits[1]):books[data.last]?data.last:2;
 const m=modes.findIndex(g=>g[0]===bits[2]);
 game={i,m,round:0,done:false};
 if(m<0)return gameMenu(i);
 if(!Story.full(i)){active='story-shop';return Story.detail(books[i].id)}
 const pages=shuffle(Array.from({length:lengthOf(i)},(_,n)=>n));
 game.sets=m===1?[pages.slice(0,3),pages.slice(3)]:m===3?[[Math.floor(Math.random()*3)]]:pages.slice(0,3).map(n=>[n]);
 startRound()
}
function gameMenu(i){
 const p=data.progress[i];
 $('app').innerHTML=`<div class="playhead"><h2>${ico('wand',30)}游戏屋</h2><button class="tool" data-do="wallet">${coin}每项首次完成 +2</button></div>
 <div class="book-pills" aria-label="选择绘本">${order.map(n=>`<a href="#games/${n}" class="${i===n?'chosen':''}" ${n===i?'aria-current="page"':''}><img src="${n===VIP?img(getCard(VIP,books[VIP].cover)):'./img/'+books[n].id+'.jpg'}" alt=""><span>${n===VIP?'VIP 购物篇':books[n].title}</span></a>`).join('')}</div>
 <section class="play-banner"><div class="mini-cub">${lion()}</div><div><h2>${books[i].title}</h2><p>收集四枚印章，点亮「${books[i].badge}」游戏纪念章。</p></div><div class="stampcount">${wins(p)===4?ico('crown',32,true):ico('star',25,true)} ${wins(p)} / 4</div></section>
 ${!Story.full(i)?Story.gameLock(i):""}<div class="game-grid">${modes.map(([id,label,hint],n)=>`<a class="mode g${n}" href="#games/${i}/${id}">${gameIcon(n)}<div><h3>${label}</h3><p>${hint}</p><b>${p.played&(1<<n)?ico('check',17)+' 已完成 · 再玩一次':coin+' +2'}</b></div>${ico('right',22)}</a>`).join('')}</div>
 <div class="after-games"><button class="tool" data-do="open" data-v="${i}">${ico('book',19)}回到这本绘本</button><button class="tool" data-do="ask">${ico('paw',18)}问星宝</button></div>`
}
function startRound(){
 const {i,m,round,sets}=game,set=sets[round],c=getCard(i,set[0]);
 Object.assign(game,{done:false,picked:[],pairs:[],left:null,right:null,wrong:null,feedback:'',role:0});
 if(m===0)game.options=shuffle([set[0],...shuffle(Array.from({length:lengthOf(i)},(_,j)=>j).filter(j=>j!==set[0])).slice(0,2)]);
 if(m===1){game.images=set;game.words=shuffle(set.slice());if(set.every((x,j)=>game.words[j]===x))game.words.push(game.words.shift())}
 if(m===2){
   game.tokens=c.line.split(/\s+/);game.order=shuffle(game.tokens.map((w,j)=>j));
   if(game.order.every((x,j)=>x===j))game.order.push(game.order.shift())
 }
 drawRound()
}
function currentCard(){return getCard(game.i,game.sets[game.round][0])}
function drawRound(){
 const {i,m,round,sets,done,feedback}=game,c=currentCard();
 $('app').innerHTML=`<section class="play-stage g${m}"><div class="gamebar"><a href="#games/${i}">${ico('left',17)}游戏屋</a><strong>${books[i].title}</strong><span>${m===3?'亲子合作':(round+1)+' / '+sets.length}</span></div>
 <div class="gamebody">
 <h2>${gameIcon(m)}${modes[m][1]}</h2>
 ${m===1?matchBoard():m===3?familyTask():languageTask(c)}
 <div role="status" class="game-msg ${done?'ok':''}">${feedback||(m===0?'看图选词，听原声也可以。':m===1?'点一张图，再点它的英文。':m===2?'按顺序点单词，试着拼出听到的句子。':'')}</div>
 ${done?`<button class="primary next" data-do="advance">${round+1===sets.length?'完成挑战':'下一题'}${ico('right',18)}</button>`:''}</div>
 <button data-do="ask" class="ask-bottom">${ico('paw',18)}问问星宝</button></section>`
}
function languageTask(c){
 const {m,i,done,options,picked,tokens,order,wrong}=game;
 const pieces=c.line.split(new RegExp('\\b'+c.word+'\\b','i'));
 const clue=m===0?pieces[0]+`<strong class="gap">${done?c.word:'　　'}</strong>`+pieces.slice(1).join(c.word):`<span>${picked.map(n=>tokens[n]).join(' ')||'· · ·'}</span>`;
 return `<button class="taskpic" data-do="question-audio" aria-label="播放句子"><img alt="${books[i].title} 场景" src="${img(c)}"><span>${ico('sound',19)}听句子</span></button>
 <div class="sentencebox">${clue}</div>
 <div class="wordtiles">${(m===0?options:order).map(n=>`<button class="${wrong===n?'miss':''} ${m===0&&done&&c===getCard(i,n)?'hit':''}" data-do="pick-word" data-v="${n}" ${done||picked.includes(n)?'disabled':''}>${m===0?getCard(i,n).word:tokens[n]}</button>`).join('')}</div>
 ${m===2&&!done?`<div class="task-tools"><button data-do="undo" ${!picked.length?'disabled':''}>${ico('reset',17)}退一步</button><button data-do="hint">${ico('sparkle',17)}小提示</button></div>`:''}`
}
function pickWord(n){
 const g=game,c=currentCard();if(g.done)return;
 const yes=g.m===0?n===g.sets[g.round][0]:g.tokens[n]===g.tokens[g.picked.length];
 if(yes){
  g.wrong=null;if(g.m===2)g.picked.push(n);
  g.done=g.m===0||g.picked.length===g.tokens.length;
  g.feedback=g.done?'答对了！'+c.zh[1]:'接得好，继续！'
 }else{g.wrong=n;g.feedback=g.m===0?'再听听句子，选另一个词吧。':'这个词要等一等。再听一次吧！'}
 drawRound();
 if(!yes||g.done)speak(sound(c,1),document.querySelector('.taskpic'))
}
function matchBoard(){
 const {i,images,words,left,right,pairs}=game;
 const tile=(j,side)=>{
  const c=getCard(i,j),photo=side==='left',picked=(photo?left:right)===j,paired=pairs.includes(j);
  const [x,y]=c.spot;
  return `<button ${paired?'disabled':''} aria-pressed="${picked}" class="pair-tile ${paired?'paired':''}" data-do="${side}" data-v="${j}" aria-label="${photo?'图片 '+(images.indexOf(j)+1):c.word}">${photo?`<img alt="" src="${img(c)}">${x?`<span class="targetspot" style="left:${Math.min(94,Math.max(6,x))}%;top:${Math.min(91,Math.max(9,y))}%"></span>`:''}`:c.word}${paired?ico('check',16):''}</button>`
 };
 const y=(row,j)=>100*(row.indexOf(j)+.5)/images.length;
 return `<div class="matchboard"><div>${images.map(n=>tile(n,'left')).join('')}</div>
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${pairs.map((n,j)=>`<line x1="0" y1="${y(images,n)}" x2="100" y2="${y(words,n)}" vector-effect="non-scaling-stroke" stroke-width="4" stroke="${['#34ab91','#ffac47','#6b91ed','#f47887'][j]}"/>`).join('')}</svg>
 <div>${words.map(n=>tile(n,'right')).join('')}</div></div>`
}
function matchTap(side,n){
 const g=game;if(g.done||g.pairs.includes(n))return;
 g[side]=n===g[side]?null:n;
 g.feedback='';
 if(side==='right')speak(sound(getCard(g.i,n),0));
 if(g.left!==null&&g.right!==null){
  if(g.left===g.right){
   g.pairs.push(n);
   const c=getCard(g.i,n);
   g.feedback=c.word+' · '+c.zh[0]+'，连对啦！';g.done=g.pairs.length===g.images.length;
   if(side==='left')speak(sound(c,0));
  }else{g.feedback='还没配上。找找图里发光的小圆圈，再试一次。'}
  g.left=null;g.right=null
 }
 drawRound()
}
function familyTask(){
 const g=game,t=kindness[g.i===VIP?0:g.i][g.sets[0][0]];
 return `<div class="mission"><div>${lion()}<h3>${t[0]}</h3></div>
 <p>${t[1]}</p><span>${g.role?'家人问':'你先说'}</span><strong>${t[2]}</strong>
 <p>${t[3]}</p><span>${g.role?'你可以说':'家人可以说'}</span><strong>${t[4]}</strong><small>${t[5]}</small></div>
 <div class="task-tools"><button data-do="swap">${ico('reset',18)}交换角色</button><button data-do="change-task">${ico('wand',18)}换一张</button></div>
 <button class="primary next" data-do="family-done">${ico('heart',18)}我们一起完成了</button>`
}
function advance(){
 const g=game;if(!g||g.finished||!(g.done||g.m===3))return;
 stopAudio();
 if(g.round+1<g.sets.length){g.round++;startRound();window.scrollTo(0,0);return}
 const p=data.progress[g.i],flag=1<<g.m,first=!(p.played&flag);
 visitDay();g.finished=true;p.played=(p.played||0)|flag;save();head();
 const i=g.i;
 $('app').innerHTML=`<section class="win game-win">${lion()}<h2>${modes[g.m][1]}挑战成功！</h2>
 <h3>${first?'+2 枚星星币':'你又练习了一次！首次奖励已领取。'}</h3>
 <p class="tip">${books[i].title} · ${wins(p)===4?'获得「'+books[i].badge+'」游戏纪念章':wins(p)+' / 4 枚印章'}</p>
 <div class="actions"><a class="outline" href="#games/${i}">再玩一项</a><button class="primary" data-do="shop">给星宝换装</button></div></section>`;
 window.scrollTo(0,0)
}
function handleGame(act,n){
 const g=game;if(!g||g.finished||active!=='games')return;
 switch(act){
  case 'question-audio':speak(sound(currentCard(),1),document.querySelector('.taskpic'));break;
  case 'pick-word':pickWord(n);break;
  case 'undo':g.picked.pop();g.wrong=null;g.feedback='';drawRound();break;
  case 'hint':g.feedback='下一个是 '+g.tokens[g.picked.length]+'。'+currentCard().zh[1];drawRound();break;
  case 'left':case 'right':matchTap(act,n);break;
  case 'swap':g.role=1-g.role;drawRound();break;
  case 'change-task':g.sets[0][0]=(g.sets[0][0]+1)%3;g.role=0;drawRound();break;
  case 'advance':case 'family-done':advance();break;
 }
}

