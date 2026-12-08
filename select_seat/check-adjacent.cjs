process.chdir(require('path').join(__dirname,'../docs/select_seat'));
const fs=require('fs'),vm=require('vm'),assert=require('assert');
class El{constructor(a={}){this.a=a;this.style={};this.listeners={};this.open=false;this.offsetWidth=62;this.offsetHeight=58;const c=new Set((a.class||'').split(' '));this.classList={contains:x=>c.has(x),remove:(...xs)=>xs.forEach(x=>c.delete(x)),add:x=>c.add(x),toggle:(x,on)=>on?c.add(x):c.delete(x)};}getAttribute(k){return this.a[k]}setAttribute(k,v){this.a[k]=v}addEventListener(k,v){this.listeners[k]=v}showModal(){this.open=true}close(){this.open=false}getBoundingClientRect(){return{height:244}}}
function fixture(version,available,people=2){
 const html=fs.readFileSync(`${version}/index.html`,'utf8'),ids={};for(const m of html.matchAll(/id="([^"]+)"/g))ids[m[1]]=new El();
 const attrs=s=>Object.fromEntries([...s.matchAll(/([\w-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]));
 const bs=[...html.matchAll(/<button\b[^>]*class="seat-condition[^>]*>/g)].map(m=>{const a=attrs(m[0]);if(!available.includes(a.rownm+a.seatno))a.class+=' finish';return new El(a);});
 const wrap=ids.seat_wrap;wrap.querySelectorAll=()=>bs;const mini=new El();mini.querySelectorAll=()=>[];
 const alerts=[];const context={window:{alert:s=>alerts.push(s),confirm:()=>true,addEventListener(){}},document:{getElementById:id=>ids[id],querySelector:s=>s==='.seat-mini-view'?mini:new El(),documentElement:{style:{setProperty(){}}}},setTimeout:()=>1,clearTimeout(){}};
 vm.runInNewContext(fs.readFileSync(`${version}/interactions.js`,'utf8'),context);
 if(people>2){ids.changePeople.onclick();for(let i=2;i<people;i++)ids.plus0.onclick();ids.applyPeople.onclick();}
 const seat=n=>bs.find(b=>b.a.rownm+b.a.seatno===n);
 return {click:n=>{assert(!seat(n).disabled,n);seat(n).listeners.click();},names:()=>bs.filter(b=>b.a['aria-pressed']==='true').map(b=>b.a.rownm+b.a.seatno).sort(),alerts,seat};
}
for(const v of ['A','B']){
 let f=fixture(v,['G11','G12']);f.click('G11');assert.deepEqual(f.names(),['G11','G12']);
 f=fixture(v,['G12','G13']);f.click('G12');assert.deepEqual(f.names(),['G12','G13']);assert.equal(f.alerts.length,0);
 f=fixture(v,['M16','M17']);f.click('M17');assert.deepEqual(f.names(),['M16','M17']);
 // Both members use the same pair anchored at the block's leftmost available seat.
 for(const clicked of ['G6','G7']){f=fixture(v,['G6','G7','G8','G9']);f.click(clicked);assert.deepEqual(f.names(),['G6','G7']);}
 for(const clicked of ['G8','G9']){f=fixture(v,['G6','G7','G8','G9']);f.click(clicked);assert.deepEqual(f.names(),['G8','G9']);}
 f=fixture(v,['G5','G6','G7','G8']);f.click('G8');assert.deepEqual(f.names(),['G7','G8']);
 // Five people: cancel the exact click-time batch, never every selected seat.
 f=fixture(v,['G6','G7','G8','G9','F11'],5);f.click('G7');f.click('G9');f.click('F11');assert.equal(f.names().length,5);f.click('G6');assert.deepEqual(f.names(),['F11','G8','G9']);f.click('F11');assert.deepEqual(f.names(),['G8','G9']);f.click('G9');assert.deepEqual(f.names(),[]);
 f=fixture(v,['G11','F12','F13']);f.click('G11');assert.deepEqual(f.names(),['G11']);f.click('F12');assert.deepEqual(f.names(),['F12','G11']);f.click('G11');assert.deepEqual(f.names(),['F12']);
 f=fixture(v,['G11','F12','F13'],3);f.click('G11');assert.deepEqual(f.names(),['G11']);f.click('F12');assert.deepEqual(f.names(),['F12','F13','G11']);f.click('F13');assert.deepEqual(f.names(),['G11']);
 f=fixture(v,['G11','F12','F13'],3);f.click('F12');assert(!f.seat('G11').disabled);f.click('G11');assert.deepEqual(f.names(),['F12','F13','G11']);
 f=fixture(v,['A4','A10']);f.click('A4');assert.deepEqual(f.names(),['A4']);assert.equal(f.alerts.length,0);
 console.log(`${v}: normal/reversed pairs, rightmost odd fallback, isolated single with 2/3 people, remaining isolated odd, cancellation and aisle separation PASS`);
}
