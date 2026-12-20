'use strict';
const outfits=['彩虹耳机','火箭飞行镜','草莓蝴蝶结','恐龙帽','蓝鲸水手帽','星光皇冠'];
// Original articulated cub. Every copy gets independent paint servers.
let lionNumber=0;
function lion(wear=data.wearing){
 const id='leo'+(++lionNumber),paint=n=>'url(#'+id+n+')';
 const star=(x,y,s,fill='#ffe551')=>`<path transform="translate(${x} ${y}) scale(${s})" fill="${fill}" stroke="#a65718" stroke-width="2" d="M0-13Q2-14 5-5L13-4Q16-3 8 4L9 12Q9 14 0 9Q-12 16-9 9L-8 4Q-19-5-11-5L-5-6Z"/>`;
 const hats=[
 `<path d="M24 77C9 2 143-10 133 77" fill="none" stroke="#683924" stroke-width="14"/><path d="M24 77C9 2 143-10 133 77" fill="none" stroke="#f96562" stroke-width="10"/><path d="M24 77C12 8 140-1 133 77" fill="none" stroke="#ffda54" stroke-width="7"/><path d="M24 77C13 13 139 3 133 77" fill="none" stroke="#60d6bf" stroke-width="4"/>${[24,133].map(x=>`<rect x="${x-10}" y="61" width="20" height="34" rx="10" fill="#59c4dc"/>${star(x,78,.53)}`).join('')}`,
 `<path d="M16 56Q77 34 141 55" stroke="#824524" stroke-width="15" fill="none"/><path d="M16 56Q77 34 141 55" stroke="#24acab" stroke-width="10" fill="none"/><g transform="rotate(5 80 38)">${[55,100].map(x=>`<ellipse cx="${x}" cy="40" rx="23" ry="18" fill="#ffbc53"/><ellipse cx="${x}" cy="40" rx="18" ry="13" fill="#3e729d" stroke-width="1.6"/><path d="M${x-11} 40l8-7m0 10 8-8" fill="none" stroke="#b8f9ff" stroke-width="4"/>`).join('')}</g>`,
 `<g transform="translate(110 35) rotate(25)"><path d="M0-4Q-39-38-33 2T0 6Q36 39 33 0T0-4Z" fill="#ff6482"/><path d="M-6-1l-10-4m22 5 10-5" stroke="#c93954" stroke-width="4"/><path d="M0 14C-20 6-12-17 0-8 15-18 19 5 0 14Z" fill="#ff514f"/><path d="M-7-11l7 5 9-5-6-2-3-6-4 6Z" fill="#60c977" stroke-width="1.6"/><path d="M-3-1v1m6 3v1" stroke="#fff4a7"/></g>`,
 `<path d="M41 32 44 11l19 12L77 4l14 18 22-12 1 24" fill="#ffa743"/><path d="M19 63Q27 17 78 17t59 46Q83 40 19 63Z" fill="#62ca7a"/><path fill="#fffcea" d="m38 57 8 10 5-13m53 0 5 13 8-10"/><g fill="#24473c" stroke="none"><circle cx="63" cy="34" r="4"/><circle cx="94" cy="34" r="4"/><path d="M74 41q5 6 10-1" fill="none" stroke="#285539"/></g>`,
 `<g transform="rotate(-9 75 27)"><path d="M45 39Q21 15 56 14Q76-1 93 12Q130 11 111 40Z" fill="#f5fbff"/><path d="M40 34q38-9 76 0l-3 13q-37-8-70 0Z" fill="#4788bd"/><path d="M88 29q7-7 10 0Q86 31 82 25Q77 15 65 23q-9 14 13 10l9-2" fill="#62bfe3" stroke-width="1.7"/><circle cx="70" cy="26" r="1.4" fill="#512b22" stroke="none"/></g>`,
 `<g transform="rotate(7 80 30)"><path d="M46 44 39 12 61 26 77 5 94 26 117 12 110 44Q75 37 46 44Z" fill="#ffd234"/><path d="M45 37Q79 30 111 37" stroke="#fff59c" stroke-width="5" fill="none"/><path d="M77 18 84 26 77 35 70 26Z" fill="#f66062" stroke-width="1.9"/>${[39,117,77].map(x=>`<circle cx="${x}" cy="${x===77?6:12}" r="4.6" fill="#fff592" stroke-width="2"/>`).join('')}</g>`
 ];
 return `<svg class="lion" viewBox="0 0 181 179" aria-hidden="true" fill="none" stroke="#743b23" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.3">
 <defs>
 <linearGradient id="${id}fur" x2="0" y2="1"><stop stop-color="#ffe785"/><stop offset=".8" stop-color="#ffbd41"/><stop offset="1" stop-color="#ec8b32"/></linearGradient>
 <linearGradient id="${id}hair" x2=".12" y2="1"><stop stop-color="#ffac42"/><stop offset=".5" stop-color="#ff8030"/><stop offset="1" stop-color="#d84a20"/></linearGradient></defs>
 <ellipse cx="81" cy="170" rx="61" ry="6" stroke="none" fill="#9c511c" opacity=".19"/>
 <g class="swing-tail"><path d="M58 155Q21 179 18 135" stroke-width="13"/><path d="M58 155Q21 179 18 135" stroke-width="7" stroke="#ffbd40"/><path fill="${paint('hair')}" d="M20 143Q-3 137 11 114Q32 119 20 143Z"/></g>
 <path d="M56 110Q31 148 52 163Q75 176 109 163Q126 147 103 110Z" fill="${paint('fur')}"/>
 <ellipse cx="80" cy="146" rx="22" ry="18" fill="#fff2c1" stroke="none"/>
 ${[52,108].map(x=>`<g transform="translate(${x} 157)"><ellipse rx="17" ry="15" fill="${paint('fur')}"/><ellipse cy="4" rx="8" ry="6" fill="#eb8a51" stroke="none"/><path d="M-7-3v-1m7-1v-1m7 3v-1" stroke="#e87c37" stroke-width="4"/></g>`).join('')}
 <g class="lion-head">
 <path d="M39 29Q44 12 63 18Q78 1 94 18Q115 12 119 30Q143 30 141 50Q160 65 144 81Q154 103 132 112Q126 131 106 126Q89 142 77 128Q61 143 46 126Q23 129 22 110Q3 102 12 83Q-2 66 14 51Q14 30 39 29Z" fill="${paint('hair')}"/>
 <path d="M22 46q2-9 15-10M45 29q6-7 15-5M69 20q9-8 17-2" stroke="#ffdf80" stroke-width="5"/>
 ${[40,115].map(x=>`<circle cx="${x}" cy="51" r="17" fill="#ffd56a"/><circle cx="${x}" cy="52" r="10" fill="#ee8c5b" stroke-width="2.2"/>`).join('')}
 <path d="M31 71Q35 46 59 42Q79 37 99 43Q122 48 125 72C140 102 109 119 78 119S17 103 31 71Z" fill="${paint('fur')}"/>
 <path d="M58 42Q71 41 74 31Q83 31 82 39Q91 39 96 34Q97 50 77 51L79 46Q70 51 62 48" fill="#ffb331" stroke-width="2.7"/>
 <g stroke="none" fill="#ff8f5e"><ellipse cx="45" cy="91" rx="10" ry="6"/><ellipse cx="111" cy="91" rx="10" ry="6"/></g>
 ${[56,100].map(x=>`<g transform="translate(${x} 76)"><path d="M-6-16q6-5 12-1" stroke-width="3.6"/><g class="twinkle" fill="#3c241c" stroke="none"><ellipse rx="9.6" ry="12.2"/><ellipse cy="6.5" rx="6" ry="3.6" fill="#975027"/><circle cx="-3.5" cy="-5" r="4" fill="#fff"/><circle cx="4" cy="3" r="1.8" fill="#ffedb1"/></g></g>`).join('')}
 <path d="M78 87C61 77 48 96 63 104Q78 115 94 104C108 95 94 79 78 87Z" fill="#fff5d7" stroke="none"/>
 <path d="M69 96Q78 118 88 96L78 93Z" fill="#fc7566" stroke-width="2.5"/>
 <path d="M64 95q7 5 14-3 7 8 14 3" stroke="#63301d" stroke-width="2.7"/>
 <path d="M71 87Q71 82 78 83Q86 82 85 87L79 92Q76 93 71 87Z" fill="#552c21" stroke-width="1.5"/><path d="M75 85h3" stroke-width="1.7" stroke="#ffd2b5"/>
 <path d="M40 108q4 4 11 6M107 114q6-3 9-6" stroke="#ff9e37" stroke-width="3"/>
 ${wear!==null?hats[wear]||'':''}
 </g>
 <path d="M46 119Q80 133 111 119L108 134Q97 145 80 151Q55 142 49 132Z" fill="#25b9a2"/>
 <path d="M61 135l19 11 19-11" stroke="#acf4db" stroke-width="2.6"/>
 ${star(80,133,.88)}
 <path d="M47 125q-15 16 1 21 13 3 13-11-1-8-10-9" fill="${paint('fur')}"/><path d="M49 144v-5m6 3v-4" stroke-width="2"/>
 <g class="wave-paw">
 <path d="M102 141Q116 146 137 125Q157 132 161 118C177 111 175 93 164 93Q159 81 148 88Q135 82 130 94Q118 98 125 111L103 125" fill="${paint('fur')}"/>
 <path d="M137 113Q136 105 144 104Q150 100 154 108Q162 115 152 117Q141 122 137 113Z" fill="#f68263" stroke-width="1.9"/>
 <g fill="#f98c6d" stroke-width="1.6"><ellipse cx="134" cy="100" rx="4.2" ry="5.1"/><ellipse cx="147" cy="95" rx="4.3" ry="5.1"/><ellipse cx="160" cy="100" rx="4.1" ry="5"/></g>
 <path d="M156 76l4-9m6 15 9-6" stroke="#ff9427" stroke-width="4"/></g>
 </svg>`
}

