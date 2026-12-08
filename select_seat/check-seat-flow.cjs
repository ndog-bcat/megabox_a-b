process.chdir(require('path').join(__dirname,'../docs/select_seat'));
const fs=require('fs'),vm=require('vm'),assert=require('assert');
class El{constructor(attrs={}){this.attrs=attrs;this.style={};this.listeners={};this.offsetWidth=62;this.offsetHeight=58;this.clientWidth=171;this.clientHeight=450;this.open=false;this.disabled=false;const c=new Set((attrs.class||'').split(' '));this.classList={contains:x=>c.has(x),remove:(...xs)=>xs.forEach(x=>c.delete(x)),add:x=>c.add(x),toggle:(x,on)=>on?c.add(x):c.delete(x)};}getAttribute(x){return this.attrs[x]}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,v){this.listeners[k]=v}showModal(){this.open=true}close(){this.open=false}getBoundingClientRect(){return {height:260}}}
const attrs=s=>Object.fromEntries([...s.matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]]));
for(const version of ['A','B']){
 const html=fs.readFileSync(`${version}/index.html`,'utf8'),ids={};for(const m of html.matchAll(/id="([^"]+)"/g))ids[m[1]]=new El();
 const buttons=[...html.matchAll(/<button\b[^>]*class="seat-condition[^>]*>/g)].map(m=>new El(attrs(m[0])));
 const dots=[...html.matchAll(/<div\b[^>]*seatuniqno="[^>]*>/g)].map(m=>new El(attrs(m[0])));
 assert.equal(buttons.length,210);assert.equal(dots.length,210);
 const mini=new El({class:'seat-mini-view display-none'});mini.querySelectorAll=()=>dots;mini.clientHeight=130;
 const wrap=ids.seat_wrap;wrap.querySelectorAll=()=>buttons;
 const alerts=[];let confirmAnswer=true;const confirmations=[];
 const window={alert:x=>alerts.push(x),confirm:x=>{confirmations.push(x);return confirmAnswer},addEventListener(){}};
 const context={window,document:{getElementById:id=>ids[id],documentElement:{style:{setProperty(){}}},querySelector:s=>s==='.seat-mini-view'?mini:new El()},setTimeout:fn=>{context.hide=fn;return 1},clearTimeout(){}};
 vm.runInNewContext(fs.readFileSync(`${version}/interactions.js`,'utf8'),context);
 const seat=n=>buttons.find(b=>b.getAttribute('rownm')+b.getAttribute('seatno')===n),click=n=>{const b=seat(n);assert(!b.disabled,n);b.listeners.click();};
 const pressed=()=>buttons.filter(b=>b.getAttribute('aria-pressed')==='true');
 const marked=()=>dots.filter(d=>d.classList.contains('local-selected'));
 assert.equal(pressed().length,0);assert(!seat('G12').classList.contains('on'));
 click('G12');assert.equal(pressed().length,2);assert(pressed().includes(seat('G11')));assert.equal(marked().length,2);assert.equal(ids.price.textContent,'30,000원');assert.equal(ids.complete.disabled,false);
 click('F12');assert.equal(alerts.pop(),'좌석 선택이 완료되었습니다.');assert.equal(pressed().length,2);assert(pressed().includes(seat('G12')));
 click('G11');assert.equal(pressed().length,0);assert.equal(marked().length,0);assert(ids.complete.disabled);
 click('G12');confirmAnswer=false;ids.reset.onclick();assert.equal(pressed().length,2);
 confirmAnswer=true;ids.reset.onclick();assert.equal(pressed().length,0);assert.equal(marked().length,0);assert(ids.complete.disabled);assert(!ids.peopleDialog.open);assert(ids.applyPeople.disabled);assert.equal(ids.applyPeople.textContent,'인원변경 완료');assert.equal(alerts.length,0);assert(confirmations.at(-1).includes('좌석을 새로고침하시겠습니까?'));
 click('G12');assert.equal(alerts.pop(),'관람하실 인원을 먼저 선택해주세요.');assert.equal(pressed().length,0);assert(!ids.peopleDialog.open);
 ids.plus0.onclick();assert(!ids.applyPeople.disabled);ids.applyPeople.onclick();assert(seat('G11').disabled);assert(seat('G11').classList.contains('single-unavailable'));assert(!seat('G12').disabled);seat('G11').listeners.click();assert.equal(pressed().length,0);click('G12');assert.equal(pressed().length,1);assert.equal(marked().length,1);assert.equal(ids.price.textContent,'15,000원');click('G12');assert.equal(pressed().length,0);assert(seat('G11').disabled);
 ids.changePeople.onclick();ids.plus0.onclick();ids.plus0.onclick();ids.applyPeople.onclick();assert(!seat('G11').disabled);click('G12');assert.equal(pressed().length,2);assert(seat('F11').disabled);assert(!seat('F12').disabled);assert(!seat('G11').disabled);click('F12');assert.equal(pressed().length,3);assert.equal(marked().length,3);click('F12');assert.equal(pressed().length,2);assert(seat('F11').disabled);click('G12');assert.equal(pressed().length,0);assert(!seat('F11').disabled);assert(!seat('G11').disabled);
 ids.changePeople.onclick();ids.resetPeople.onclick();assert(ids.peopleDialog.open);assert.equal(alerts.length,0);assert(ids.applyPeople.disabled);assert.equal(ids.draftSummary.textContent,'관람 인원을 선택해주세요.');
 ids.plus1.onclick();ids.plus2.onclick();ids.plus3.onclick();ids.applyPeople.onclick();assert(ids.people.textContent.includes('청소년1'));assert(ids.people.textContent.includes('경로1'));assert(ids.people.textContent.includes('우대1'));
 // No seats selected: reducing people is direct, with no confirmation.
 ids.changePeople.onclick();const beforeReduce=confirmations.length;ids.minus1.onclick();assert.equal(ids.count1.textContent,0);assert.equal(confirmations.length,beforeReduce);assert(ids.peopleDialog.open);ids.cancelPeople.onclick();
 // Three selected seats: decreasing any nonzero category requires confirmation.
 ids.reset.onclick();ids.plus0.onclick();ids.plus0.onclick();ids.plus0.onclick();ids.applyPeople.onclick();click('G12');click('F12');ids.changePeople.onclick();
 confirmAnswer=false;ids.minus0.onclick();assert.equal(pressed().length,3);assert.equal(ids.count0.textContent,3);assert(ids.peopleDialog.open);assert.equal(confirmations.at(-1),'선택하신 좌석을 모두 취소하고 다시 선택하시겠습니까?');
 confirmAnswer=true;ids.minus0.onclick();assert.equal(pressed().length,0);assert.equal(marked().length,0);assert(ids.peopleDialog.open);assert(ids.applyPeople.disabled);assert(ids.resetPeople.disabled);assert(ids.complete.disabled);assert.equal(ids.count0.textContent,0);assert.equal(ids.count1.textContent,0);assert.equal(ids.count2.textContent,0);assert.equal(ids.count3.textContent,0);assert.equal(alerts.length,0);
 wrap.scrollLeft=90;wrap.scrollTop=60;wrap.listeners.scroll();assert(!mini.classList.contains('display-none'));assert.equal(ids.mini_guide_line.style.left,'30px');context.hide();assert(mini.classList.contains('display-none'));
 assert.equal(ids.mini_guide_line.style.width,'62.4px');assert.equal(ids.mini_guide_line.style.height,'57.6px');
 // Original behavior: crossing the limit retains the previous offset, rather than snapping to a clamped edge.
 wrap.scrollLeft=900;wrap.scrollTop=900;wrap.listeners.scroll();assert.equal(ids.mini_guide_line.style.left,'30px');assert.equal(ids.mini_guide_line.style.top,'20px');
 window.addEventListener('resize',()=>{});assert.equal(ids.mini_guide_line.style.height,'57.6px');
 assert(html.includes('mobile.css?v=10'));assert(!html.includes('border: 4px solid rgb(164, 164, 164)'));
 console.log(`${version}: 210 seats; pair / single / odd counts; native alert; cancel/confirm reset; four counters; zero disabled; minimap selection and scrolling PASS`);
}
for(const f of ['app.js','interactions.js','app.css','mobile.css','minimap.css','original.css'])assert(fs.readFileSync(`A/${f}`).equals(fs.readFileSync(`B/${f}`)),f);
assert(!fs.readFileSync('A/index.html','utf8').includes('zones.js'));
assert(fs.readFileSync('B/index.html','utf8').includes('zones.js'));
console.log('A/B selection behavior identical; B alone adds fixed zone assets.');
