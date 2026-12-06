// Build Figma-importable SVGs from data/*.json (computed styles captured from the live pages by collect.js).
// Run from select_seat/figma:  node export-figma.cjs
const fs=require('fs'),path=require('path');
const here=__dirname,out=path.join(here,'svg');
fs.mkdirSync(out,{recursive:true});

// ---- colors: Figma's SVG import understands hex (+ opacity), not oklch() ----
const hex2=v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0');
function oklchToRgb(L,C,H){
  const h=H*Math.PI/180,a=C*Math.cos(h),b=C*Math.sin(h);
  const l_=L+0.3963377774*a+0.2158037573*b,m_=L-0.1055613458*a-0.0638541728*b,s_=L-0.0894841775*a-1.2914855480*b;
  const l=l_**3,m=m_**3,s=s_**3;
  const lin=[4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.7076147010*s];
  return lin.map(c=>c<=0.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-0.055);
}
function color(css){
  if(!css)return {hex:'#000000',a:0};
  let m=css.match(/^oklch\(([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/);
  if(m){const [r,g,b]=oklchToRgb(+m[1],+m[2],+m[3]);return {hex:'#'+hex2(r)+hex2(g)+hex2(b),a:m[4]===undefined?1:+m[4]};}
  m=css.match(/^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/);
  if(m)return {hex:'#'+[m[1],m[2],m[3]].map(v=>(+v).toString(16).padStart(2,'0')).join(''),a:m[4]===undefined?1:+m[4]};
  throw new Error('color '+css);
}
const fill=css=>{const c=color(css);return `fill="${c.hex}"`+(c.a<1?` fill-opacity="${c.a}"`:'');};
const stroke=(css,w)=>{const c=color(css);return `stroke="${c.hex}" stroke-width="${w}"`+(c.a<1?` stroke-opacity="${c.a}"`:'');};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const n=v=>+(+v).toFixed(2);

const variants={
  A:{data:'base',title:'A_big 기준 (움직이는 위치 틀)'},
  B:{data:'checker',title:'B_big 바둑판 구역색'},
  mid:{data:'mid',title:'B_big 가운데 구역 열만'},
  mid3:{data:'mid3',title:'B_big 가운데 좌석 3줄만'},
};

function seatMap(d,title){
  const zoneOf=s=>d.zones.find(z=>s.x+15>=z.x&&s.x+15<=z.x+z.w&&s.y+15>=z.y&&s.y+15<=z.y+z.h);
  const W=n(d.wrap.w),H=n(d.wrap.h),sc=d.screen;
  const parts=[];
  parts.push(`<rect id="배경" width="${W}" height="${H}" ${fill(d.wrap.bg)}/>`);
  // Screen: simple curved bar + label (the original uses an image).
  parts.push(`<g id="스크린"><path d="M${n(sc.x+40)} ${n(sc.y+60)} Q${n(sc.x+sc.w/2)} ${n(sc.y+20)} ${n(sc.x+sc.w-40)} ${n(sc.y+60)}" fill="none" stroke="#5a5a5a" stroke-width="6" stroke-linecap="round"/><text x="${n(sc.x+sc.w/2)}" y="${n(sc.y+sc.h-4)}" text-anchor="middle" font-family="Roboto, Arial" font-size="22" fill="#3c3c3c" letter-spacing="2">SCREEN</text></g>`);
  parts.push(`<g id="출입구">`+d.exits.map(e=>`<g id="${esc(e.label)}"><rect x="${n(e.x)}" y="${n(e.y)}" width="${n(e.w)}" height="${n(e.h)}" rx="2" fill="none" stroke="#8a8a8a" stroke-width="1.2"/></g>`).join('')+`</g>`);
  if(d.zones.length)parts.push(`<g id="구역색">`+d.zones.map((z,i)=>`<rect id="구역 ${esc(z.id)}${d.zones.filter(q=>q.id===z.id).length>1?' ('+(d.zones.filter((q,j)=>q.id===z.id&&j<=i).length)+')':''}" x="${n(z.x)}" y="${n(z.y)}" width="${n(z.w)}" height="${n(z.h)}" ${fill(z.fill)} ${z.bw?stroke(z.border,z.bw):''}/>`).join('')+`</g>`);
  parts.push(`<g id="좌석">`+d.seats.map(s=>{
    const z=zoneOf(s),state=s.finish?'예매됨':s.disabled?'선택불가':'선택가능';
    const inset=s.bw/2;
    return `<g id="${esc(s.name)} · ${state}${z?' · 구역 '+esc(z.id):''}"><rect x="${n(s.x)}" y="${n(s.y)}" width="${n(s.w)}" height="${n(s.h)}" ${fill(s.bg)}/>`+
      (s.bw?`<rect x="${n(s.x+inset)}" y="${n(s.y+inset)}" width="${n(s.w-s.bw)}" height="${n(s.h-s.bw)}" fill="none" ${stroke(s.border,s.bw)}/>`:'')+`</g>`;
  }).join('')+`</g>`);
  parts.push(`<g id="좌석 번호">`+d.seats.filter(s=>s.label).map(s=>`<text id="${esc(s.label)}" x="${n(s.x+s.w/2)}" y="${n(s.y+s.h/2+4.5)}" text-anchor="middle" font-family="Roboto, Arial" font-size="13" ${fill(s.labelColor)}>${esc(s.label)}</text>`).join('')+`</g>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><title>${esc(title)} — 좌석판</title>${parts.join('')}</svg>\n`;
}

function minimap(d,title){
  const m=d.mini,W=n(m.w),H=n(m.h);
  const parts=[`<rect id="미니맵 배경" width="${W}" height="${H}" ${fill(m.bg)}/>`];
  if(m.zones.length)parts.push(`<g id="구역색">`+m.zones.map(z=>`<rect id="구역 ${esc(z.id)}" x="${n(z.x)}" y="${n(z.y)}" width="${n(z.w)}" height="${n(z.h)}" ${fill(z.fill)}/>`).join('')+`</g>`);
  parts.push(`<g id="좌석 점">`+m.dots.map((p,i)=>`<rect id="${esc(d.seats[i]?d.seats[i].name:'점 '+i)}" x="${n(p.x)}" y="${n(p.y)}" width="${n(p.w)}" height="${n(p.h)}" ${fill(p.bg)}/>`).join('')+`</g>`);
  if(m.guide){const g=m.guide,i=g.bw/2;parts.push(`<rect id="위치 틀" x="${n(g.x+i)}" y="${n(g.y+i)}" width="${n(g.w-g.bw)}" height="${n(g.h-g.bw)}" fill="none" ${stroke(g.border,g.bw)}/>`);}
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><title>${esc(title)} — 미니맵</title>${parts.join('')}</svg>\n`;
}

// Fixed phone UI (header + collapsed bottom sheet) at 375x812, drawn from the page's measured proportions.
function phoneUi(){
  const W=375,H=812,top=568;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><title>폰 고정 UI (헤더 + 하단 패널)</title>
<g id="헤더"><rect width="${W}" height="55" fill="#ffffff"/><path id="뒤로" d="M30 16 L19 27.5 L30 39" fill="none" stroke="#111111" stroke-width="1.5"/><text x="${W/2}" y="34" text-anchor="middle" font-family="Spoqa Han Sans Neo, Noto Sans KR, sans-serif" font-size="18" fill="#111111">12.18(금) 13:40</text></g>
<g id="하단 패널"><path d="M0 ${top+20} Q0 ${top} 20 ${top} L${W-20} ${top} Q${W} ${top} ${W} ${top+20} L${W} ${H} L0 ${H} Z" fill="#ffffff"/>
<text x="20" y="${top+40}" font-family="Spoqa Han Sans Neo, Noto Sans KR, sans-serif" font-size="16" font-weight="700" fill="#111111" letter-spacing="-0.5">듄: 파트 3</text>
<text x="20" y="${top+62}" font-family="Spoqa Han Sans Neo, Noto Sans KR, sans-serif" font-size="12" fill="#555555" letter-spacing="-0.5">상암월드컵경기장 DOLBY VISION+ATMOS</text>
<rect x="20" y="${top+78}" width="${W-40}" height="1" fill="#e5e5e5"/>
<text x="20" y="${top+111}" font-family="Spoqa Han Sans Neo, Noto Sans KR, sans-serif" font-size="14" fill="#111111">성인2</text>
<rect x="59.5" y="${top+91.5}" width="59" height="29" rx="4" fill="#ffffff" stroke="#cccccc"/><text x="89" y="${top+111}" text-anchor="middle" font-family="Spoqa Han Sans Neo, Noto Sans KR, sans-serif" font-size="12" fill="#333333">인원변경</text>
<text x="${W-20}" y="${top+112}" text-anchor="end" font-family="Spoqa Han Sans Neo, Noto Sans KR, sans-serif" font-size="16" font-weight="700" fill="#111111">0원</text>
<defs><linearGradient id="banner" x1="0" x2="1"><stop offset="0" stop-color="#f3d7ff"/><stop offset="1" stop-color="#c79cf2"/></linearGradient></defs>
<rect id="배너" x="20" y="${top+132}" width="${W-40}" height="30" rx="6" fill="url(#banner)"/>
<rect id="결제하기" x="20" y="${top+182}" width="${W-40}" height="54" rx="8" fill="#cccccc"/><text x="${W/2}" y="${top+214}" text-anchor="middle" font-family="Spoqa Han Sans Neo, Noto Sans KR, sans-serif" font-size="16" font-weight="700" fill="#ffffff">결제하기</text></g></svg>\n`;
}

for(const [key,v] of Object.entries(variants)){
  const d=JSON.parse(fs.readFileSync(path.join(here,'data',v.data+'.json'),'utf8'));
  fs.writeFileSync(path.join(out,`좌석판-${key}.svg`),seatMap(d,v.title));
  fs.writeFileSync(path.join(out,`미니맵-${key}.svg`),minimap(d,v.title));
}
fs.writeFileSync(path.join(out,'폰-고정UI.svg'),phoneUi());
console.log('Wrote',fs.readdirSync(out).length,'SVGs to',out);
