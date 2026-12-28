'use strict';
let greeted=false;
function companion(){
 const home=active==='',hello=home&&!greeted;
 if(home)greeted=true;
 $('buddy').innerHTML=home?`<button data-do="ask" aria-label="问问小狮子星宝" class="cub-button ${hello?'hello':''}">${hello?'<span class="speech">嗨，我是星宝！</span>':''}${lion()}<span class="ask-label">问星宝</span></button>`:'';
}
const helpRules=[
 [/害怕|不敢|紧张|afraid|scared/i,'先抱一抱自己，和信任的大人说说让你害怕的事。可以说 “I feel scared.” 你不用一个人扛着。'],
 [/打我|危险|欺负|受伤|不想活|伤害|摸我|hurt me/i,'你的安全最重要。现在就去有可信赖大人的安全地方，告诉他们发生了什么，需要时请大人联系当地急救人员。'],
 [/密码|地址|电话|住址|照片|手机号码|password/i,'家庭密码、照片和地址要交给家长保管，不要发给我或陌生人哦。'],
 [/难过|不开心|哭|sad|孤单/i,'我在听。你可以跟家人说 “I feel sad.” 再问一句 “Can I have a hug?” 我可以抱抱你吗？'],
 [/生气|angry/i,'先停一下，像闻一朵花那样吸气，再像吹一支蜡烛那样呼气。试着说 “I feel angry.” 我现在有点生气。'],
 [/星星币|钱币|换装|商店|兑换|贴纸|怎么赚/,'每本书的每种游戏第一次完成能得 2 枚星星币。整本点亮再通过听音找图能得 10 枚。攒到 5 枚就能去星星商店给我换装！'],
 [/领导|服务|servant|leader/i,'小小领队会先听别人需要什么。试着问 “How can I help?” 我能怎么帮你？等对方说完，再一起想办法。'],
 [/帮忙|帮你|帮助|help/i,'可以说 “Can I help?” 我能帮忙吗？如果对方说 “No, thank you.”，就给他自己试试的机会。'],
 [/分享|轮流|share|turn/i,'试试 “Let’s take turns.” 我们轮流来吧。对方也愿意，再一起玩。'],
 [/谢谢|thank/i,'“Thank you!” 是谢谢你。别人谢谢你时，可以说 “You’re welcome!” 不客气！'],
 [/对不起|sorry|道歉/i,'“I’m sorry.” 是对不起。再问一句 “Are you OK?” 你还好吗？听听对方怎么说。'],
 [/你好|早上好|hello|^hi[!！. ]*$|打招呼/i,'Hello, my friend! 你好呀，小伙伴！摸摸我的小爪子，咱们一起学英语。'],
 [/是谁|名字|几岁|狮子|who are you|星宝|leo/i,'我是星宝，leo 领导力学院的小狮子。狮子的英文是 lion。我最喜欢听别人说完，再伸出小爪子帮忙！'],
 [/为什么.*(鸭|duck).*(游|水)|鸭.*为什么.*游/,'鸭子的脚趾之间有蹼，像小船的桨。划动脚掌就能推水向前游。试着用手做做这个动作吧。'],
 [/为什么.*(兔|rabbit).*跳|兔.*为什么.*跳/,'小兔子的后腿长而有力，一蹬地就能跳起来。The rabbit hops. 试试用手指学小兔跳。'],
 [/为什么.*(奶牛|cow).*斑|奶牛.*为什么.*斑/,'奶牛的毛色和它从爸爸妈妈那里遗传的特征有关。每头有花斑的奶牛，斑纹都可能不同。'],
 [/为什么.*天空|天为什么.*蓝/,'太阳光里有很多颜色。空气把蓝色的光散向四面八方，所以晴天的天空看起来蓝蓝的。'],
 [/怎么玩|怎么读绘本|点读|配音/,'先选一本书，点图听单词，再听绿色框里的句子。点「我来配音」就可以录下你的声音，回放给家人听。'],
 [/亲子|一起玩|做任务|游戏屋/,'打开游戏屋里的「亲子行动卡」，请家人当你的搭档。先问问对方想做什么，下一轮交换角色！'],
 [/想听故事|讲.*故事|tell.*story/i,'小兔想过小溪。星宝没有立刻背起它，而是问 “Can I help?” 小兔说 “Yes, please. Hold my hand.” 于是它们牵着手，一步一步走过了小桥。'],
 [/早安|good morning/i,'Good morning! 早上好！今天想把这句话送给谁呢？'],
 [/晚安|good night/i,'Good night! 晚安！睡前和家人分享今天最开心的一件事吧。'],
 [/再见|bye/i,'See you soon! 下次见，我会带上星星书等你。']
];
const miniWords={'苹果':'apple','香蕉':'banana','西瓜':'watermelon','水':'water','橙子':'orange','糖':'sugar','盐':'salt','盘子':'plate','碗':'bowl','叉子':'fork','猫':'cat','小鸟':'bird','鸟':'bird','熊猫':'panda','老虎':'tiger','大象':'elephant','鱼':'fish','鸡':'chicken','猪':'pig','爸爸':'dad','妈妈':'mom','家':'home','家人':'family','朋友':'friend','星星':'star','月亮':'moon','太阳':'sun','天空':'sky','书':'book','绘本':'picture book','红色':'red','蓝色':'blue','绿色':'green','黄色':'yellow','超市':'supermarket','购物车':'shopping cart','厨房':'kitchen','农场':'farm','我爱你':'I love you!','请':'please','游泳':'swim','跑':'run','跳':'hop','搅拌':'stir','牛':'cow','奶':'milk','车':'car','你好吗':'How are you?'};
const askCard=(i,j)=>{
 const c=getCard(i,j);
 return `<strong>${c.word} · ${c.zh[0]}</strong><br>${c.line}<br>${c.zh[1]}<div class="ask-audio">${[0,1].map(k=>`<button type="button" data-do="say-card" data-v="${i},${j},${k}">${ico('sound',16)}听${k?'句子':'单词'}</button>`).join('')}</div>`;
};
function respond(q){
 const a=q.trim().toLowerCase().replace(/[？?。！!]/g,'');
 if(/这一页|这个词|这句话|这一句|这里|这页/.test(a)&&active==='reader')return askCard(book,page);
 for(const [pattern,reply] of helpRules)if(pattern.test(a))return reply;
 const b=active==='reader'?book:active==='games'&&game?game.i:data.last;
 const matches=[];
 for(const i of new Set([b,...order])){
  if(!books[i])continue;
  for(let j=0;j<lengthOf(i);j++){
    const c=getCard(i,j);if(c.locked)continue;const word=c.word.toLowerCase(),cn=c.zh[0],sentence=c.line.toLowerCase().replace(/[.!]/g,'');
    let score=a.includes(sentence)||a.includes(c.zh[1].replace(/[。！]/g,''))?50:new RegExp('\\b'+word+'\\b').test(a)?15:a.includes(cn)?cn.length+4:0;
    if(i===b&&score)score+=.5;
    if(score)matches.push({i,j,score})
  }
 }
 if(matches.length){
  const {i,j}=matches.sort((a,b)=>b.score-a.score)[0];
  return askCard(i,j)+(/鸡蛋|\beggs?\b/.test(a)?'一个鸡蛋是 an egg，多个鸡蛋是 eggs。':'');
 }
 const key=a.replace(/请问|小朋友|用?英[语文]|中[文语]|怎么[读说写]|叫什么|叫什么名字|是什么|是什么意思|的意思|怎么翻译|含义|[，,、~～]/g,'').trim();
 for(const [cn,en] of Object.entries(miniWords))if(key===cn||en.toLowerCase().replace(/[!?]/g,'')===key||a==='小'+cn+'怎么说')return `${cn}可以说 “${en}”。找找绘本里有没有它吧！`;
 return '这个问题我还不会。可以记下来和家人一起找答案。你也可以问我书里的英文单词、怎么帮朋友，或让我讲个小故事。'
}
function ask(){
 stopAudio();
 const options=[active==='reader'?'这页怎么读？':'小兔子英语怎么说？','怎么帮朋友？','讲个故事','怎么赚星星币？'];
 popup('问问小狮子',`<div class="ask-top">${lion()}<div id="reply" role="status">你好，我是星宝！我会回答绘本里的英语问题，也能陪你练习倾听和帮助别人。</div></div>
 <div class="ask-options">${options.map(q=>`<button type="button" data-do="prompt" data-v="${q}">${q}</button>`).join('')}</div>
 <form id="ask-form"><input aria-label="向星宝提问" type="text" id="ask-text" placeholder="比如，牛奶英语怎么说？" maxlength="120" autocomplete="off" required><button class="primary">提问</button></form>
 <p class="local-info">本地问答 · 不保存提问，请勿输入姓名、地址或密码。</p>
 <div class="ask-links"><button data-do="game-menu">${ico('wand',18)}一起玩</button><button data-do="shop">${ico('gift',18)}给星宝换装</button></div>`,'ask-modal');
 $('ask-form').onsubmit=e=>{e.preventDefault();giveReply($('ask-text').value)};
}
function giveReply(q){
 if(!q.trim())return;
 stopAudio();
 $('reply').innerHTML=respond(q);
 $('ask-text').value='';$('ask-text').blur();
 $('modal').scrollTop=0;
}

