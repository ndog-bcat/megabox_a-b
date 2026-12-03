// Local simulation only: no Megabox booking/payment requests.
const $=id=>document.getElementById(id), wrap=$('seat_wrap'), mini=document.querySelector('.seat-mini-view'), guide=$('mini_guide_line');
const MINI_SCALE=5;

// 1. A_big 좌석 맵(A~O열, 1~23번, 총 337석) 및 미니맵 도트 자동 생성
(function buildSeatMap(){
 const seatRows=$('seatRows'), miniArea=$('mini_area');
 const rows='ABCDEFGHIJKLMNO'.split('');
 const disabledSeats=new Set(['A1','A2','A22','A23']); // 장애인석 예시
 const finishedSeats=new Set(['G11','G12','H12','H13','I10','I11']); // 예매완료 좌석 예시

 const getSeatsForRow=r=>{
  if(r==='A')return [1,2,3,4,6,7,8,9,10,11,12,13,14,15,16,17,18,20,21,22,23].filter(n=>n!==6&&n!==18); // 19석
  if(r==='O')return [1,2,3,4,5,7,8,9,10,11,12,13,14,15,16,17,21,22,23]; // 19석
  return Array.from({length:23},(_,i)=>i+1); // 23석
 };

 const getLeft=no=>{
  if(no<=5)return 68+(no-1)*34;
  if(no<=18)return 272+(no-6)*34;
  return 748+(no-19)*34;
 };

 const seatFrag=document.createDocumentFragment();
 const dotFrag=document.createDocumentFragment();

 rows.forEach((rowName,rIdx)=>{
  const top=68+rIdx*34;
  const rowCode=String(rIdx+1).padStart(3,'0');
  const seats=getSeatsForRow(rowName);

  // 좌우 행 알파벳 라벨 추가
  ['left:34px','left:918px'].forEach(pos=>{
   const tag=document.createElement('span');
   tag.className='row-num';
   tag.style.cssText=`position:absolute; ${pos}; top:${top}px;`;
   tag.textContent=rowName;
   seatFrag.appendChild(tag);
  });

  seats.forEach((no,seqIdx)=>{
   const code=rowName+no;
   const left=getLeft(no);
   const uniq=rowCode+String(no).padStart(3,'0')+'01';
   const isDisabled=disabledSeats.has(code);
   const isFinish=finishedSeats.has(code);
   const nextord=no%2===1?'N':'P';

   // 메인 좌석 버튼 생성
   const btn=document.createElement('button');
   btn.type='button';
   btn.title=`${code} (${isDisabled?'장애인석':'스탠다드/일반'})`;
   btn.className='seat-condition standard '+(isDisabled?'impossible':isFinish?'finish':'common');
   btn.style.cssText=`left:${left}px; top:${top}px; width:30px;`;
   btn.setAttribute('seatgrpno',isDisabled?'disabled_seatGrpNo_null':'common_seatGrpNo_null');
   btn.setAttribute('seatclasscd',isDisabled?'DISABLED_CLS':'GERN_CLS');
   btn.setAttribute('seatzonecd','GERN_ZONE');
   btn.setAttribute('seatuniqno',uniq);
   btn.setAttribute('rownm',rowName);
   btn.setAttribute('seatno',String(no));
   btn.setAttribute('seatchoidircval','1');
   btn.setAttribute('seatchoigrpno',String(rIdx+2));
   btn.setAttribute('seatchoigrpnm',rowName+(rIdx+2));
   btn.setAttribute('seatchoirowcnt',String(seats.length));
   btn.setAttribute('seatchoigrpseq',String(seqIdx+1));
   btn.setAttribute('seattocnt','1');
   if(!isDisabled&&!isFinish)btn.setAttribute('nextord',nextord);
   btn.innerHTML=`<span class="num">${code}</span><span class="kind">스탠다드</span><span class="condition">판매가능</span><span class="rank">${isDisabled?'장애인석':'일반'}</span>`;
   seatFrag.appendChild(btn);

   // 미니맵 점 생성
   const dot=document.createElement('div');
   dot.className='seat '+(isDisabled?'disabled':isFinish?'finish finsh':'possible common');
   dot.style.cssText=`left:${left/MINI_SCALE}px; top:${top/MINI_SCALE}px; width:4px; height:4px;`;
   dot.title=btn.title;
   dot.setAttribute('seatuniqno',uniq);
   dot.setAttribute('rownm',rowName);
   dot.setAttribute('seatno',String(no));
   dotFrag.appendChild(dot);
  });
 });

 seatRows.appendChild(seatFrag);
 miniArea.appendChild(dotFrag);
})();

// 2. 기존 A 폴더 연구용 인터랙션 로직 (연석 선택, 통로 차단, 홀수 잔여 제한, 시트/미니맵 연동)
const buttons=[...wrap.querySelectorAll('button.seat-condition')], dots=[...mini.querySelectorAll('[seatuniqno]')];
const selected=new Set(), groups=new Map(), labels=['성인','청소년','경로','우대'];
const permanentlyUnavailable=new Set(buttons.filter(b=>b.classList.contains('finish')||b.getAttribute('seatclasscd')==='DISABLED_CLS'));
const rates=[19000,15000,11000,11000];
let counts=[2,0,0,0],draft=[...counts],hideTimer;
const total=()=>counts.reduce((a,b)=>a+b,0), draftTotal=()=>draft.reduce((a,b)=>a+b,0);
const seatName=b=>b.getAttribute('rownm')+b.getAttribute('seatno');

const mapWidth=1002, mapHeight=608;
const miniWidth=mapWidth/MINI_SCALE, miniHeight=mapHeight/MINI_SCALE;
mini.style.width=miniWidth+'px';
mini.style.height=miniHeight+'px';

let guideWidth=62.4, guideHeight=57.6;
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
 const seq=Number(b.getAttribute('seatchoigrpseq'));
 const grp=b.getAttribute('seatchoigrpno');
 const step=b.getAttribute('nextord')==='P'?-1:1;
 const n=buttons.find(cand=>cand!==b
  && cand.getAttribute('rownm')===row
  && cand.getAttribute('seatchoigrpno')===grp
  && Number(cand.getAttribute('seatchoigrpseq'))===seq+step);
 if(!n||n.disabled||selected.has(n))return null;
 const getLeft=el=>Number((el.getAttribute('style').match(/left:\s*([\d.]+)/)||[])[1]);
 return Math.abs(getLeft(n)-getLeft(b))<=35?n:null; // 인접 간격 34px 허용, 통로 68px 차단
}

buttons.forEach(b=>{
 b.classList.remove('choice','view','impossible','on');
 b.disabled=permanentlyUnavailable.has(b);
 b.setAttribute('aria-label',seatName(b));
 b.addEventListener('click',()=>{
  if(b.disabled)return;
  if(selected.has(b)){
   (groups.get(b)||[b]).forEach(n=>{selected.delete(n);groups.delete(n);});
  }else{
   if(!total()){window.alert('관람하실 인원을 먼저 선택해주세요.');return;}
   if(selected.size===total()){window.alert('좌석 선택이 완료되었습니다.');return;}
   const batch=[b];
   if(total()-selected.size>=2){
    const n=partner(b);
    if(!n){window.alert('연속된 두 좌석을 선택해주세요.');return;}
    batch.push(n);
   }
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
  b.classList.toggle('local-selected',selected.has(b));
  b.setAttribute('aria-pressed',String(selected.has(b)));
 });
 const ids=new Set([...selected].map(b=>b.getAttribute('seatuniqno')));
 dots.forEach(d=>d.classList.toggle('local-selected',ids.has(d.getAttribute('seatuniqno'))));
 $('people').textContent=total()?counts.map((n,i)=>n?labels[i]+n:'').filter(Boolean).join(' · '):'관람 인원을 선택해주세요.';
 $('selection').textContent=[...selected].map(seatName).join(', ');
 const ready=total()>0&&selected.size===total();
 $('price').textContent=(ready?counts.reduce((sum,n,i)=>sum+n*rates[i],0):0).toLocaleString('ko-KR')+'원';
 $('complete').disabled=!ready;
}

function renderDraft(){
 labels.forEach((_,i)=>{
  $('count'+i).textContent=draft[i];
  $('minus'+i).disabled=draft[i]===0;
  $('plus'+i).disabled=draftTotal()>=8;
 });
 $('draftSummary').textContent=draftTotal()?draft.map((n,i)=>n?labels[i]+n:'').filter(Boolean).join(' · '):'관람 인원을 선택해주세요.';
 $('applyPeople').textContent=draftTotal()?`인원변경 완료 (총 ${draftTotal()}명)`:'인원변경 완료';
 $('applyPeople').disabled=!draftTotal();
 $('resetPeople').disabled=!draftTotal();
}

function openPeople(){draft=[...counts];renderDraft();mini.classList.add('display-none');$('peopleDialog').showModal();}
function decreasePeople(i){
 if(draft[i]<=0)return;
 if(selected.size>0){
  if(!window.confirm('선택하신 좌석을 모두 취소하고 다시 선택하시겠습니까?'))return;
  selected.clear();groups.clear();counts=[0,0,0,0];draft=[...counts];
  render();renderDraft();
 }else{draft[i]--;renderDraft();}
}

labels.forEach((_,i)=>{
 $('minus'+i).onclick=()=>decreasePeople(i);
 $('plus'+i).onclick=()=>{if(draftTotal()<8)draft[i]++;renderDraft();};
});
$('changePeople').onclick=openPeople;
$('cancelPeople').onclick=()=>$('peopleDialog').close();
$('applyPeople').onclick=()=>{if(!draftTotal())return;counts=[...draft];selected.clear();groups.clear();render();$('peopleDialog').close();};

function resetAll(){
 if(!window.confirm('선택한 좌석이 초기화됩니다. 좌석을 새로고침하시겠습니까?'))return;
 selected.clear();groups.clear();counts=[0,0,0,0];draft=[...counts];render();renderDraft();$('notice').textContent='';
}
$('reset').onclick=resetAll;
$('resetPeople').onclick=resetAll;
wrap.addEventListener('scroll',showMini,{passive:true});
$('complete').onclick=()=>{$('notice').textContent='과제용 화면입니다. 실제 결제는 진행되지 않습니다.';};

function layout(){
 const h=document.querySelector('.demo-footer').getBoundingClientRect().height;
 document.documentElement.style.setProperty('--footer-height',h+'px');
 updateGuideSize();
}
window.addEventListener('resize',layout);
if(window.ResizeObserver)new ResizeObserver(layout).observe(document.querySelector('.demo-footer'));
render();layout();