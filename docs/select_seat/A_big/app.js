// Local simulation only: no Megabox booking/payment requests.
const $=id=>document.getElementById(id), wrap=$('seat_wrap'), mini=document.querySelector('.seat-mini-view'), guide=$('mini_guide_line');
const buttons=[...wrap.querySelectorAll('button.seat-condition')], dots=[...mini.querySelectorAll('[seatuniqno]')];
const selected=new Set(), groups=new Map(), labels=['성인','청소년','경로','우대'];
const permanentlyUnavailable=new Set(buttons.filter(b=>b.classList.contains('finish')||b.getAttribute('seatclasscd')==='DISABLED_CLS'));
const rates=[19000,15000,11000,11000]; // DOLBY VISION+ATMOS 기준가 (성인/청소년/경로/우대)
let counts=[2,0,0,0],draft=[...counts],hideTimer;
const total=()=>counts.reduce((a,b)=>a+b,0), draftTotal=()=>draft.reduce((a,b)=>a+b,0);
const seatName=b=>b.getAttribute('rownm')+b.getAttribute('seatno');

// A_big 좌석 맵 크기(1002 x 608)에 맞춘 1/5 축소 비율 미니맵 설정
const MINI_SCALE=5;
const seatArea=$('seat_area');
const mapWidth=parseFloat(seatArea?.style.width)||1002;
const mapHeight=parseFloat(seatArea?.style.height)||608;
const miniWidth=parseFloat(mini.style.width)||(mapWidth/MINI_SCALE);
const miniHeight=parseFloat(mini.style.height)||(mapHeight/MINI_SCALE);
mini.style.width=miniWidth+'px';
mini.style.height=miniHeight+'px';

let guideWidth=parseFloat(guide.style.width)||62.4;
let guideHeight=parseFloat(guide.style.height)||57.6;
guide.style.left='0px';guide.style.top='0px';

function updateGuideSize(){
 if(!wrap.clientWidth||!wrap.clientHeight)return;
 guideWidth=Math.min(miniWidth, wrap.clientWidth/MINI_SCALE);
 guideHeight=Math.min(miniHeight, wrap.clientHeight/MINI_SCALE);
 guide.style.width=guideWidth+'px';
 guide.style.height=guideHeight+'px';
}

function showMini(){
 updateGuideSize();
 const x=wrap.scrollLeft/MINI_SCALE, y=wrap.scrollTop/MINI_SCALE;
 guide.style.left=Math.min(Math.max(0,x), Math.max(0,miniWidth-guideWidth))+'px';
 guide.style.top=Math.min(Math.max(0,y), Math.max(0,miniHeight-guideHeight))+'px';
 mini.classList.remove('display-none');
 clearTimeout(hideTimer);
 hideTimer=setTimeout(()=>mini.classList.add('display-none'),700);
}

function partner(b){
 const row=b.getAttribute('rownm');
 const seqAttr=b.getAttribute('seatchoigrpseq');
 const grpAttr=b.getAttribute('seatchoigrpno');
 const step=b.getAttribute('nextord')==='P'?-1:1;

 let n=null;
 if(seqAttr!==null && grpAttr!==null){
  const seq=Number(seqAttr);
  n=buttons.find(cand=>cand!==b
   && cand.getAttribute('rownm')===row
   && cand.getAttribute('seatchoigrpno')===grpAttr
   && Number(cand.getAttribute('seatchoigrpseq'))===seq+step);
 }else{
  // HTML 속성이 생략된 경우 같은 행의 인접 좌석 번호(±1)로 탐색
  const no=Number(b.getAttribute('seatno'));
  n=buttons.find(cand=>cand!==b
   && cand.getAttribute('rownm')===row
   && Number(cand.getAttribute('seatno'))===no+step);
 }

 if(!n||n.disabled||selected.has(n))return null;
 const getLeft=el=>Number((el.getAttribute('style').match(/left:\s*([\d.]+)/)||[])[1]);
 // A_big 블록 내 인접 좌석 간격은 34px, 통로 간격은 68px이므로 <= 35px로 통로 횡단 방지
 return Math.abs(getLeft(n)-getLeft(b))<=35?n:null;
}

buttons.forEach(b=>{
 b.classList.remove('choice','view','impossible','on');
 b.disabled=permanentlyUnavailable.has(b);b.setAttribute('aria-label',seatName(b));
 b.addEventListener('click',()=>{
  if(b.disabled)return;
  if(selected.has(b)){(groups.get(b)||[b]).forEach(n=>{selected.delete(n);groups.delete(n);});}
  else{
   if(!total()){window.alert('관람하실 인원을 먼저 선택해주세요.');return;}
   if(selected.size===total()){window.alert('좌석 선택이 완료되었습니다.');return;}
   const batch=[b];
   if(total()-selected.size>=2){const n=partner(b);if(!n){window.alert('연속된 두 좌석을 선택해주세요.');return;}batch.push(n);}
   batch.forEach(n=>{selected.add(n);groups.set(n,batch);});
  }
  render();showMini();
 });
});

function render(){
 const singleRemaining=total()-selected.size===1;
 buttons.forEach(b=>{
  const singleBlocked=singleRemaining&&!selected.has(b)&&!permanentlyUnavailable.has(b)&&Number(b.getAttribute('seatno'))%2===1;
  b.disabled=permanentlyUnavailable.has(b)||singleBlocked;
  b.classList.toggle('single-unavailable',singleBlocked);
  b.classList.toggle('local-selected',selected.has(b));b.setAttribute('aria-pressed',String(selected.has(b)));
 });
 const ids=new Set([...selected].map(b=>b.getAttribute('seatuniqno')));
 dots.forEach(d=>d.classList.toggle('local-selected',ids.has(d.getAttribute('seatuniqno'))));
 $('people').textContent=total()?counts.map((n,i)=>n?labels[i]+n:'').filter(Boolean).join(' · '):'관람 인원을 선택해주세요.';
 $('selection').textContent=[...selected].map(seatName).join(', ');
 const ready=total()>0&&selected.size===total();
 $('price').textContent=(ready?counts.reduce((sum,n,i)=>sum+n*rates[i],0):0).toLocaleString('ko-KR')+'원';$('complete').disabled=!ready;
}

function renderDraft(){
 labels.forEach((_,i)=>{$('count'+i).textContent=draft[i];$('minus'+i).disabled=draft[i]===0;$('plus'+i).disabled=draftTotal()>=8;});
 $('draftSummary').textContent=draftTotal()?draft.map((n,i)=>n?labels[i]+n:'').filter(Boolean).join(' · '):'관람 인원을 선택해주세요.';
 $('applyPeople').textContent=draftTotal()?`인원변경 완료 (총 ${draftTotal()}명)`:'인원변경 완료';$('applyPeople').disabled=!draftTotal();
 $('resetPeople').disabled=!draftTotal();
}

function openPeople(){draft=[...counts];renderDraft();mini.classList.add('display-none');$('peopleDialog').showModal();}
function decreasePeople(i){
 if(draft[i]<=0)return;
 if(selected.size>0){
  if(!window.confirm('선택하신 좌석을 모두 취소하고 다시 선택하시겠습니까?'))return;
  selected.clear();groups.clear();counts=[0,0,0,0];draft=[...counts];
  render();renderDraft(); // Keep the people sheet open; no additional alert.
 }else{draft[i]--;renderDraft();}
}
labels.forEach((_,i)=>{$('minus'+i).onclick=()=>decreasePeople(i);$('plus'+i).onclick=()=>{if(draftTotal()<8)draft[i]++;renderDraft();};});
$('changePeople').onclick=openPeople;$('cancelPeople').onclick=()=>$('peopleDialog').close();
$('applyPeople').onclick=()=>{if(!draftTotal())return;counts=[...draft];selected.clear();groups.clear();render();$('peopleDialog').close();};

function resetAll(){
 if(!window.confirm('선택한 좌석이 초기화됩니다. 좌석을 새로고침하시겠습니까?'))return;
 selected.clear();groups.clear();counts=[0,0,0,0];draft=[...counts];render();renderDraft();$('notice').textContent='';
 // Reset stays on the current screen. Do not show a second alert or open a sheet.
}
$('reset').onclick=resetAll;$('resetPeople').onclick=resetAll;wrap.addEventListener('scroll',showMini,{passive:true});
$('complete').onclick=()=>{$('notice').textContent='과제용 화면입니다. 실제 결제는 진행되지 않습니다.';};

function layout(){
 const h=document.querySelector('.demo-footer').getBoundingClientRect().height;
 document.documentElement.style.setProperty('--footer-height',h+'px');
 updateGuideSize();
}
window.addEventListener('resize',layout);
if(window.ResizeObserver)new ResizeObserver(layout).observe(document.querySelector('.demo-footer'));
render();layout();