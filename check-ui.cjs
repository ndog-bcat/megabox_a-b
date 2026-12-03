const fs=require('fs'),vm=require('vm'),assert=require('assert');
class El{constructor(attrs={}){this.attrs=attrs;this.style={};this.listeners={};this.value='';this.offsetWidth=62;this.offsetHeight=58;this.clientWidth=171;this.clientHeight=130;const c=new Set((attrs.class||'').split(' '));this.classList={contains:x=>c.has(x),remove:(...xs)=>xs.forEach(x=>c.delete(x)),add:x=>c.add(x),toggle:(x,on)=>on?c.add(x):c.delete(x)};}getAttribute(x){return this.attrs[x]}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,v){this.listeners[k]=v}showModal(){this.open=true}close(){this.open=false}setCustomValidity(){}reportValidity(){}}
for(const version of ['A','B']){
 const html=fs.readFileSync(`${version}/index.html`,'utf8');
 const buttons=[...html.matchAll(/<button\b[^>]*class="seat-condition[^>]*>/g)].map(m=>new El(Object.fromEntries([...m[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]]))));
 assert.equal(buttons.length,210);
 const ids={};for(const m of html.matchAll(/id="([^"]+)"/g))ids[m[1]]=new El();
 const wrap=ids.seat_wrap;wrap.querySelectorAll=()=>buttons;
 const mini=new El({class:'seat-mini-view display-none'});
 const context={document:{getElementById:id=>ids[id],querySelector:s=>s==='#seat_wrap'?wrap:s==='.seat-mini-view'?mini:ids.mini_guide_line},setTimeout:fn=>{context.hide=fn;return 1},clearTimeout(){}};
 vm.runInNewContext(fs.readFileSync(`${version}/app.js`,'utf8'),context);
 const available=buttons.filter(b=>!b.disabled);
 available[0].listeners.click();assert(ids.selection.textContent.includes('A1'));assert(ids.complete.disabled);
 available[1].listeners.click();assert.equal(ids.price.textContent,'28,000원');assert.equal(ids.complete.disabled,false);
 available[2].listeners.click();assert(ids.notice.textContent.includes('2명'));
 available[0].listeners.click();assert(ids.complete.disabled);
 ids.reset.onclick();assert.equal(ids.selection.textContent,'좌석을 선택해주세요');
 ids.changePeople.onclick();assert(ids.peopleDialog.open);
 ids.adults.value='1';ids.youth.value='1';ids.applyPeople.onclick();assert(!ids.peopleDialog.open);
 available[0].listeners.click();available[1].listeners.click();assert.equal(ids.price.textContent,'25,000원');
 wrap.scrollLeft=90;wrap.scrollTop=60;wrap.listeners.scroll();assert(!mini.classList.contains('display-none'));assert.equal(ids.mini_guide_line.style.left,'30px');context.hide();assert(mini.classList.contains('display-none'));
 console.log(`${version}: 210 seats; select/deselect, cap, price, reset, people, minimap passed`);
}
