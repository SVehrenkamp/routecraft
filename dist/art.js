'use strict'
const glyphs={
 map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/>',
 guide:'<path d="M12 6C9 4 6 4 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15"/>',
 book:'<rect x="5" y="3" width="16" height="18" rx="2"/><path d="M3 7h4m-4 5h4m-4 5h4M11 8h6m-6 4h4"/>',
 pen:'<path d="m4 16-1 5 5-1L21 7q1-1 0-2l-2-2q-1-1-2 0zM14 6l4 4M3 21h15"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m-5 0 5-5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 swords:'<path d="m4 3 3 1 11 11-3 3L4 7zM13 20l7-7m-3 4 4 4M14 8l4-4 3-1-1 4-4 4M4 13l7 7m-8 1 7-7"/>',
 play:'<path fill="currentColor" stroke="none" d="M5 4.4Q5 2 7 3.2l13 7.5q2 1.3 0 2.6L7 20.8q-2 1.2-2-1.2z"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
 check:'<path d="m4 12 5 5 11-11" stroke-width="2.6"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H4a1 1 0 0 1-1-1V5q0-2 2-2h10q1 0 1 1v1"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 pin:'<path d="M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5z"/>',
 trophy:'<path d="M6 3h12v6a6 6 0 0 1-12 0zM6 5H2v2q0 5 5 5m11-7h4v2q0 5-5 5M12 15v5m-5 1h10"/>',
 code:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
 lab:'<path d="M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8"/>',
 link:'<path d="M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-3 3M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l3-3"/>',
 star:'<path d="m12 2 3 7 7 .5-5 5 1 7-6-4-6 4 1-7-5-5L9 9z"/>',
 bolt:'<g stroke="none" fill="#ffbd37"><path d="M12 1h8v3h-2v3h-2v3h5v2h-2v2h-2v2h-2v2h-2v2h-2v2H8v-4h1v-4H3v-2h2V9h2V6h2V3h3z"/><path d="M12 1h8v2h-6v2h-3v3H9v3H6V9h1V6h2V3h3z" fill="#fff196"/></g>',
 sign:'<g stroke="none"><path fill="#98552a" d="M10 1h4v23h-4z"/><path fill="#da772e" d="M3 4h17v1h2v2h2v2h-2v2H3zM3 13h17v7H3v-2H1v-3h2z"/><path fill="#ffc044" d="M3 4h17v2h2v3H3zM3 13h17v5H3v-1H1v-2h2z"/><path fill="#ffdf84" d="M3 4h17v1H3zM3 13h17v1H3z"/><path fill="#a25129" d="M11 6h2v2h-2zM11 15h2v2h-2z"/></g>'
}
const icon=(name,size=20,cls='')=>`<svg aria-hidden="true" class="icon ${cls}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]||''}</svg>`
function titleArt(){
 const letters={
 A:['001111100','011111110','111000111','111000111','111000111','111111111','111111111','111000111','111000111','111000111','111000111'],
 p:['11011110','11111111','11100111','11100111','11100111','11100111','11111111','11111110','11100000','11100000','11100000'],
 R:['111111110','111111111','111000111','111000111','111000111','111111110','111111100','111011110','111001111','111000111','111000111'],
 o:['01111110','11111111','11100111','11100111','11100111','11100111','11111111','01111110'],
 u:['11100111','11100111','11100111','11100111','11100111','11100111','11111111','01111011'],
 t:['011100','011100','011100','111111','111111','011100','011100','011100','011100','011111','001111'],
 e:['01111110','11111111','11100111','11111111','11111111','11100000','11111111','01111110'],
 r:['110111','111111','111100','111000','111000','111000','111000','111000'],
 O:['0011111100','0111111110','1110000111','1110000111','1110000111','1110000111','1110000111','1110000111','1110000111','0111111110','0011111100'],
 d:['00000111','00000111','00000111','01111011','11111111','11100111','11100111','11100111','11100111','11111111','01111011'],
 y:['11100111','11100111','11100111','11100111','11100111','11100111','11111111','01111111','00000111','01111111','01111110'],
 s:['01111111','11111111','11100000','11111110','01111111','00000111','11111111','11111110']
 }
 const word=(name,low)=>{
 let d='',x=0
 for(const chr of name){
 if(chr===' '){x+=3;continue}
 const shape=letters[chr]
 shape.forEach((row,i)=>{for(const m of row.matchAll(/1+/g))d+='M'+(x+m.index)+' '+(i+('AROt d'.includes(chr)?0:3))+'h'+m[0].length+'v1h-'+m[0].length+'z'})
 x+=shape[0].length+1
 }
 const id=low?'gold':'ivory', col=low?'#a04a18':'#95869c'
 return `<svg class="word ${id}" aria-hidden="true" viewBox="0 0 ${x-1} 15" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${low?'#ffdf6b':'#fffef5'}"/><stop offset=".54" stop-color="${low?'#ffc441':'#fff9ee'}"/><stop offset="1" stop-color="${low?'#ff9529':'#e9e2ed'}"/></linearGradient></defs><path d="${d}" fill="${col}" transform="translate(0 .65)"/><path d="${d}" fill="url(#${id})"/></svg>`
 }
 return '<h1 class="title" aria-label="App Router Odyssey">'+word('App Router',false)+word('Odyssey',true)+'</h1>'
}
function motes(){
 const rand=(i)=>Math.abs(Math.sin(i*1087+73)*3761)%1
 return '<div class="motes" aria-hidden="true">'+Array.from({length:54},(_,i)=>`<i class="${i%8===0?'glint':''}" style="left:${(i<18?rand(i):.48+rand(i)*.5)*100}%;top:${(i<18?rand(i+99)*.5:rand(i+92)*.87+.1)*100}%;animation-delay:-${(rand(i+132)*9).toFixed(1)}s;animation-duration:${(3+rand(i+102)*6).toFixed(1)}s"></i>`).join('')+'<b></b></div>'
}
