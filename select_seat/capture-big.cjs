// Read only the seat UI from the user's USB-connected Chrome. No booking requests.
const fs=require('fs'),path=require('path');
const expression=`(()=>{const root=document.getElementById('seatLayerView').cloneNode(true);root.querySelectorAll('script,input,form').forEach(e=>e.remove());root.querySelectorAll('*').forEach(e=>[...e.attributes].forEach(a=>{if(/^on/i.test(a.name)||/^javascript:/i.test(a.value))e.removeAttribute(a.name)}));return {source:location.origin+location.pathname,html:root.outerHTML,styles:[...document.styleSheets].map(s=>{try{return {href:s.href,css:[...s.cssRules].map(r=>r.cssText).join('\\n')}}catch(e){return {href:s.href,css:''}}}),metrics:[...document.querySelectorAll('#seat_wrap,#seat_area,.seat-mini-view,#mini_area,#mini_guide_line,.seatSelectPop')].map(e=>({id:e.id,class:e.className,style:e.getAttribute('style'),rect:e.getBoundingClientRect().toJSON(),background:getComputedStyle(e).background})),text:root.innerText,miniScripts:[...document.scripts].filter(s=>!s.src).map(s=>s.textContent).flatMap(s=>{const a=s.indexOf('//미니맵 스크롤'),b=s.indexOf('//인원/좌석의 데이터를 모두 조회한다.');const c=s.indexOf('var miniWidth ='),d=s.indexOf('fn_seatEvent();',c);return [a>=0?s.slice(a,b>a?b:a+2500):'',c>=0?s.slice(c,d>c?d:c+5000):'']}).filter(Boolean)}})()`;
(async()=>{
 const ws=new WebSocket('ws://127.0.0.1:9233/devtools/browser');let id=0;const pending=new Map();
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}};
 await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
 const call=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params,...(sessionId?{sessionId}:{})}));});
 try{
 const {targetInfos}=await call('Target.getTargets');const target=targetInfos.find(t=>t.url==='https://m.megabox.co.kr/booking/seat');if(!target)throw Error('Original seat tab missing');
 const {sessionId}=await call('Target.attachToTarget',{targetId:target.targetId,flatten:true});
 const result=await call('Runtime.evaluate',{expression,returnByValue:true},sessionId);if(result.exceptionDetails)throw Error(JSON.stringify(result.exceptionDetails));
 const data=result.result.value;if(!data?.html?.includes('seat_wrap'))throw Error('Seat layout missing');
 const dir=path.join(__dirname,'big-reference');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'capture.json'),JSON.stringify(data));
 console.log(JSON.stringify({metrics:data.metrics,text:data.text.slice(0,1800),css:data.styles.map(s=>({href:s.href,bytes:s.css.length})),miniScripts:data.miniScripts},null,2));
 await call('Target.detachFromTarget',{sessionId});
 }finally{ws.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
