'use strict'
// Public reading entrance. All family accounts, purchases and protected books
// are at the independent service. No cross-origin token handoff.
const Story = (() => {
  const root = window.LEO_READING_ORIGIN + '/mobile-english-leo/'
  const routes = ['custom','story-shop', 'story', 'family-account', 'orders', 'checkout', 'order']
  const full = (i) => i === VIP && signed
  function jump(fragment) {
    if(!window.LEO_READING_ORIGIN){
     $('app').innerHTML=`<section class="ss"><div class="ss-hero"><div class="ss-heading"><small>LEO ENGLISH　/　STORY SHOP</small><h1>给孩子挑个好故事</h1><p>听英语，读故事，和孩子一起练习倾听与分享。</p><a href="#shopping/1" class="ss-btn sun">免费试读 2 页</a></div><div class="ss-cub">${lion(5)}</div></div>
     <div class="ss-plans"><button>单本 <strong>¥6.99</strong></button><button>任选 3 本 <strong>¥18.99</strong></button><button>5 本 <strong>¥29.99</strong></button></div>
     <div class="ss-vip">${ico('crown',36)}<div><h2>VIP 私人订制 · 让孩子成为故事主角</h2><p>用孩子的真实形象，重绘属于你们的故事。先拥有普通版，再按本加购。</p></div><strong>＋¥9.99 / 本</strong><button class="ss-btn sun" data-do="${signed?'vip':'login'}">老 VIP 专属绘本</button></div>
     <p class="ss-note">这里提供绘本介绍和免费试读。新购与订制暂未开放收款。原 VIP 家庭可用原密码直接阅读。</p>
     <div class="ss-section"><h2>生活小故事</h2></div>
     <div class="ss-grid">${[0,3,4,2,1].map(i=>{const b=books[i];return `<a href="#story/${b.id}" class="ss-book"><div class="ss-cover"><img alt="${b.title}" src="./img/${b.id}.jpg"><span>6 页 · 6 词</span></div><div class="ss-bdy"><div class="ss-title"><h2>${b.title}</h2><div>${b.en}</div></div><p>${b.desc}</p><b>Leadership Moment · ${Leaders.stories[b.id].zh}</b><div class="ss-price"><strong>¥6.99</strong><small>家庭永久解锁</small></div></div></a>`}).join('')}</div></section>`
     return
    }
    const link = root + '#' + fragment
    $('app').innerHTML =
      '<section class="ss"><div class="ss-pane"><h1>家庭书架</h1><p>即将打开小狮星绘本馆。</p><a class="ss-btn" href="' +
      safe(link) +
      '">进入绘本馆</a></div></section>'
    location.replace(link)
  }
  function detail(id) {
    const b = books.find((b) => b.id === id && b.id !== 'family') || books[0],
      s = Leaders.stories[b.id]
    active = 'story-shop'
    document.body.dataset.view = active
    head()
    $('app').innerHTML =
      `<div class="ss"><article class="ss-detail"><img alt="${b.title}" src="./img/${b.id}.jpg"><div><small class="ss-tag">${b.scene}篇 · 6 页 · 6 词</small><h1>${b.title}</h1><h3>${b.en}</h3><p>${b.desc}</p>
    <div class="ss-moment"><b>Leadership Moment · ${s.zh}</b><p>${s.task}</p></div><div class="ss-row">
    ${window.LEO_READING_ORIGIN?`<a class="ss-btn" href="${safe(root)}#story/${b.id}">在家庭书架打开</a>`:'<a href="#story-shop" class="ss-btn">了解 VIP 私人订制</a>'}${b.id === 'shopping' ? '<a href="#shopping/1" class="ss-btn sun">免费试读 2 页</a>' : ''}
    <a class="ss-btn ghost" href="#">回绘本馆</a></div></div></article></div>`
  }
  function route([path, param]) {
    if (((active === 'reader' && !(book === 0 && page < 2)) || active === 'quiz') && !full(book)) {
      detail(books[book].id)
      return true
    }
    if (path === 'story' && window.LEO_READING_ORIGIN) {jump('story/'+encodeURIComponent(param||'shopping'));return true}
    if (path === 'story') {
      detail(param)
      return true
    }
    if (path==='family-account'||(path==='orders'&&!window.LEO_READING_ORIGIN)){
      const l=window.LEO_READING_ORIGIN
      $('app').innerHTML=`<section class="ss"><div class="ss-pane ss-tight">
        <small class="ss-tag">LEO　/　FAMILY</small><h1>家庭登录</h1>
        ${l?`<p>登录后可查看已开通的绘本。初次来访，请家长先用昵称注册。</p>
          <div class="ss-row"><a class="ss-btn" href="${safe(root)}#family-account/login">家庭登录</a>
          <a class="ss-btn ghost" href="${safe(root)}#family-account/register">新家庭注册</a></div>`:
          '<p>这里可免费试读《超市大采购》前两页。家庭注册和书架同步还未接入此入口。</p><a class="ss-btn sun" href="#shopping/1">免费试读 2 页</a>'}
        <div class="ss-row"><button data-do="login" class="ss-btn subtle">用原家庭密码打开专属绘本</button>
        <a href="#" class="ss-btn ghost">回绘本馆</a></div></div></section>`
      return true
    }
    if (routes.includes(path)) {
      jump(path==='custom'||path==='order'?path+(param?'/'+encodeURIComponent(param):''):path)
      return true
    }
    return false
  }
  const gameLock = (i) =>
    `<div class="ss-trial">去家庭书架玩配套游戏。<a class="ss-btn ghost" href="${window.LEO_READING_ORIGIN?safe(root)+'#games/'+i:'#story-shop'}">去看看</a></div>`
  const trialBar = () =>
    '<div class="ss-trial"><b>免费试读 · 前两页</b><a class="ss-btn ghost" href="#story/shopping">查看绘本</a></div>'
  return { route, routes, full, detail, gameLock, trialBar }
})()
inheritPages()
render()
