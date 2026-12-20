const paths = {
 home:'<path d="M3 10q-1 1-1-1l9-7q1-1 2 0l9 7q1 2-1 1v9q0 2-2 2h-4v-6H9v6H5q-2 0-2-2Z"/>',
 heart:'<path d="M12 21S2 15.4 2 8.5C2 2 9 1 12 6c3-5 10-4 10 2.5C22 15.4 12 21 12 21Z"/>',
 user:'<circle cx="12" cy="7.5" r="4.2"/><path d="M4 21a8 7.5 0 0 1 16 0"/>',
 paw:'<path d="M6 15C12 6 12 6 18 15c3 5-1 7-4 6l-2-.7-2 .7c-3 1-7-1-4-6Z"/><ellipse rx="1.6" ry="2.4" cx="8.5" cy="5"/><ellipse rx="1.6" ry="2.4" cx="15.5" cy="5"/><ellipse rx="1.5" ry="2.1" cx="3" cy="10"/><ellipse rx="1.5" ry="2.1" cx="21" cy="10"/>',
 shop:'<path d="M4 12v7q0 2 2 2h12q2 0 2-2v-7M5 3h14l3 6q0 5-5 2-2 3-5 0-3 3-5 0-5 3-5-2Z"/><path d="M9.5 21v-5h5v5"/>',
 book:'<path d="M12 6Q9 3 2 4v15q6-1 10 2 4-3 10-2V4q-7-1-10 2v15"/>',
 play:'<path stroke="none" fill="currentColor" d="M6 4.9Q6 2 8.8 3.4L20 10.2q2.8 1.8 0 3.6L8.8 20.6Q6 22 6 19Z"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4.7"/>',
 star:'<path d="m12 2 3.25 6.24 6.75 1-4.9 4.9 1.2 6.84-6.3-3.2-6.3 3.2 1.2-6.84L2 9.25l6.75-1z"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 x:'<path d="m6 6 12 12M6 18 18 6"/>', check:'<path d="m4 13 5 5 11-12"/>',
 left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 download:'<path d="M4 15v4q0 2 2 2h12q2 0 2-2v-4M12 3v12m-5-5 5 5 5-5"/>',
 share:'<path d="M4 9H3v10q0 2 2 2h14q2 0 2-2V9h-1M12 15V2M7 7l5-5 5 5"/>',
 phone:'<rect x="5" y="1.8" width="14" height="20.4" rx="3.4"/><path d="M11 18.5h2"/>',
 gift:'<rect x="2" y="8" width="20" height="5" rx="1.5"/><path d="M4 13v8h16v-8M12 8v13M12 8q-1-7-5-6c-4 1-3 6 5 6 8 0 9-5 5-6-4-1-5 6-5 6Z"/>',
 crown:'<path d="m2 6 5 4 5-7 5 7 5-4-3 12H5zM6 21h12"/>',
 reset:'<path d="M4 10a8 8 0 1 1 1 7M3 4v6h6"/>',
 eye:'<path d="M2 12q10-16 20 0-10 16-20 0Z"/><circle cx="12" cy="12" r="3"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',
 sparkle:'<path d="M10 5Q9 14 2 14q7 1 8 8 1-7 8-8-7 0-8-9ZM18 2v6M15 5h6"/>',
 wand:'<path d="m3 18 13-13 3 3L6 21Zm9-9 3 3M6 2v6M3 5h6m9 10v6m-3-3h6"/>'
};
function ico(k,n=20,solid=false){return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="'+(solid?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>'}
const coin='<svg class="coin" aria-hidden="true" viewBox="0 0 36 36"><circle cx="18" cy="19" r="16" fill="#eb9011"/><circle cx="18" cy="16.8" r="15.5" fill="#ffdf43" stroke="#ffb415"/><circle cx="18" cy="17" r="12" fill="#ffb41c" stroke="#ed8b11"/><path d="m18 7 3.2 6.3 6.8 1-5 5 1.2 6.8-6.2-3.3-6.2 3.3L13 19.3l-5-5 6.8-1Z" fill="#fff492" stroke="#fff8aa" stroke-linejoin="round"/><path d="M7 9q3-5 10-6" fill="none" stroke="#fff8bb" stroke-width="2" stroke-linecap="round"/></svg>';
const rays='<svg class="rays" viewBox="0 0 42 40" fill="none" stroke="#ffad24" stroke-linecap="round" stroke-width="5"><path d="M6 16 11 5M16 24l16-12m-9 21 13-1"/></svg>';
const littleBook='<svg class="littlebook" viewBox="0 0 54 48"><path d="M26 14Q14 6 2 10l1 30q11-2 22 4 12-4 25-1l2-30q-14-4-26 1" fill="#ed762a"/><path d="M26 12Q14 4 4 8l1 29q11-2 21 4 12-4 23-1l2-29q-13-3-25 1" fill="#ffa932"/><path d="M26 13Q16 5 7 6l1 27q10-1 18 6 9-5 20-3l2-28q-13-2-22 5" fill="#fff1ac" stroke="#e99428" stroke-width="1.9" stroke-linejoin="round"/><path d="M26 13v25m-13-23 7 2m-7 5 7 2m13-6 8-1m-8 8 8-1" stroke="#f99e2d" stroke-width="2.5" stroke-linecap="round"/><path d="m34 8 1 13 4-4 4 2 1-12" fill="#63b998"/></svg>';
const stickers=['🌈','🚀','🍓','🦖','🐳','👑'];
