const fs=require('fs'),vm=require('vm'),assert=require('assert');
const captured=JSON.parse(fs.readFileSync('big-reference/capture.json','utf8'));
const attrs=s=>Object.fromEntries([...s.matchAll(/([\w-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]));
class El{constructor(a={}){this.a=a;this.style={};for(const [,k,v] of (a.style||'').matchAll(/([\w-]+):\s*([\d.]+)px/g))this.style[k]=v+'px';this.listeners={};this.open=false;const c=new Set((a.class||'').split(' '));this.classList={contains:x=>c.has(x),remove:(...xs)=>xs.forEach(x=>c.delete(x)),add:x=>c.add(x),toggle:(x,on)=>on?c.add(x):c.delete(x)};}getAttribute(k){return this.a[k]}setAttribute(k,v){this.a[k]=v}addEventListener(k,v){this.listeners[k]=v}showModal(){this.open=true}close(){this.open=false}getBoundingClientRect(){return{height:244}}}
for(const version of ['A_big','B_big']){
 const html=fs.readFileSync(`${version}/index.html`,'utf8'),ids={};for(const m of html.matchAll(/id="([^"]+)"/g))ids[m[1]]=new El();
 const bs=[...html.matchAll(/<button\b[^>]*class="seat-condition[^>]*>/g)].map(m=>new El(attrs(m[0])));
 const original=[...captured.html.matchAll(/<button\b[^>]*class="seat-condition[^>]*>/g)].map(m=>attrs(m[0]));
 const dots=[...html.matchAll(/<div\b[^>]*seatuniqno="[^>]*>/g)].map(m=>new El(attrs(m[0])));
 assert.equal(bs.length,342);assert.equal(dots.length,342);assert.equal((html.match(/class="iconset exit /g)||[]).length,3);
 assert.equal(bs.filter(b=>b.a.class.includes('finish')).length,78);
 original.forEach((s,i)=>{for(const k of ['seatuniqno','rownm','seatno','seatclasscd'])assert.equal(bs[i].a[k],s[k]);assert.equal(bs[i].a.style,s.style.replace(/--seat-bg:\s*url\([^)]*\);?/,'').trim());});
 assert(!html.includes('--seat-bg'),'Dune event sold-seat image removed');
 assert(/<button id="reset"[^>]*visibility:hidden/.test(html),'Web-only refresh button hidden');
 for(const text of ['듄: 파트 3','상암월드컵경기장 DOLBY VISION+ATMOS','12.18(금) 13:40'])assert(html.includes(text));
 const mini=new El(attrs(html.match(/<div class="seat-mini-view[^>]*>/)[0]));mini.querySelectorAll=()=>dots;
 ids.mini_guide_line=new El(attrs(html.match(/<div id="mini_guide_line"[^>]*>/)[0]));
 const wrap=ids.seat_wrap;wrap.querySelectorAll=()=>bs;
 const alerts=[],ctx={window:{alert:s=>alerts.push(s),confirm:()=>true,addEventListener(){}},document:{getElementById:id=>ids[id],querySelector:s=>s==='.seat-mini-view'?mini:new El(),documentElement:{style:{setProperty(){}}}},setTimeout:()=>1,clearTimeout(){}};
 vm.runInNewContext(fs.readFileSync(`${version}/interactions.js`,'utf8'),ctx);
 const seat=n=>bs.find(b=>b.a.rownm+b.a.seatno===n),click=n=>{assert(!seat(n).disabled,n);seat(n).listeners.click();},names=()=>bs.filter(b=>b.a['aria-pressed']==='true').map(b=>b.a.rownm+b.a.seatno);
 ids.changePeople.onclick();for(let i=0;i<3;i++)ids.plus0.onclick();ids.applyPeople.onclick();
 click('A1');click('A3');click('A6');assert.deepEqual(names(),['A1','A2','A3','A4','A6']);assert.equal(dots.filter(d=>d.classList.contains('local-selected')).length,5);
 click('A2');assert.deepEqual(names(),['A3','A4','A6']);click('A6');assert.deepEqual(names(),['A3','A4']);click('A4');assert.deepEqual(names(),[]);
 assert.equal(ids.mini_guide_line.style.width,'81.44px');assert.equal(ids.mini_guide_line.style.height,'67.8px');wrap.scrollLeft=90;wrap.scrollTop=60;wrap.listeners.scroll();assert.equal(ids.mini_guide_line.style.left,'30px');
 ids.reset.onclick();assert.equal(ids.price.textContent,'0원');assert(ids.complete.disabled);click('A1');assert.equal(alerts.pop(),'관람하실 인원을 먼저 선택해주세요.');assert(!ids.peopleDialog.open);
 const {buildZones}=require('./B_big/zones.js');const zones=buildZones(bs.map(b=>({x:parseFloat(b.style.left),y:parseFloat(b.style.top)})));assert.equal(zones.reduce((n,z)=>n+z.seats.length,0),342);assert(zones.length>20);
 console.log(`${version}: captured 342 seats/3 exits/78 sold; metadata, 5-person batches, single cancellation, reset, miniature marks/guide and ${zones.length} zones PASS`);
}
for(const name of ['interactions.js','app.js','app.css','mobile.css']){assert(fs.readFileSync(`A_big/${name}`).equals(fs.readFileSync(`A/${name}`)));assert(fs.readFileSync(`A_big/${name}`).equals(fs.readFileSync(`B_big/${name}`)));}
{
 const {buildZones,segments,parseOptions,zonePalette,gridAxis,centerLines}=require('./B_big/zones.js');
 const html=fs.readFileSync('B_big/index.html','utf8');
 const seats=[...html.matchAll(/<button\b[^>]*class="seat-condition[^>]*>/g)].map(m=>({x:+m[0].match(/left:\s*([\d.]+)/)[1],y:+m[0].match(/top:\s*([\d.]+)/)[1]}));
 const zones=buildZones(seats),px=gridAxis(seats,'x').pitch,py=gridAxis(seats,'y').pitch;
 const rects=zones.flatMap(z=>segments(z,px,py));
 for(const aisle of [238,714])assert(rects.every(r=>!(r.x<aisle+15&&r.x+r.width>aisle+15)),`aisle x=${aisle} stays uncolored`);
 seats.forEach(s=>assert(rects.some(r=>s.x>=r.x&&s.x+30<=r.x+r.width&&s.y>=r.y&&s.y+30<=r.y+r.height)),'every seat inside a colored segment');
 const cols=q=>parseOptions(q,7).columns;
 assert.equal(cols(''),null);assert.deepEqual(cols('?cols=mid'),[3]);{const o=parseOptions('?cols=mid3',7);assert.equal(o.mode,'lines');assert.equal(o.lines,3);assert.deepEqual(centerLines(seats,3),[442,476,510]);assert.equal(parseOptions('?cols=lines2',7).lines,2);}assert.deepEqual(cols('?cols=3-5'),[2,3,4]);assert.deepEqual(cols('?cols=2,6'),[1,5]);assert.equal(cols('?cols=x'),null);
 assert.equal(parseOptions('',7).label,'#999');assert.equal(parseOptions('?label=bbb',7).label,'#bbb');assert.equal(parseOptions('?label=red',7).label,'#999');
 const mid=parseOptions('?cols=mid',7);assert(zones.every(z=>(zonePalette(z.row,z.column,mid)!==null)===(z.column===3)));
 assert(zones.filter(z=>z.column===3).every(z=>zonePalette(z.row,z.column,mid).colored),'middle column is one tone front to back');
 const css=fs.readFileSync('B_big/zones.css','utf8');assert(css.includes('#mini_area .fixed-zone{border:0!important}'));assert(css.includes('var(--zone-label-gray'));
 console.log(`B_big feedback: ${rects.length} aisle-split zone rects, minimap grid off, one label gray, cols=all/mid/list, mid3 = 3 center seat lines PASS`);
}
