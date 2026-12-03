// Local study behavior. No Megabox APIs, cookies, or payment requests.
const wrap = document.querySelector('#seat_wrap');
const mini = document.querySelector('.seat-mini-view');
const guide = document.querySelector('#mini_guide_line');
const buttons = [...wrap.querySelectorAll('button.seat-condition')];
const selected = new Set();
let adults = 2, youth = 0, hideTimer;
const $ = id => document.getElementById(id);
buttons.forEach(button => {
  button.classList.remove('choice', 'view', 'impossible');
  const unavailable = button.classList.contains('finish') || button.getAttribute('seatclasscd') === 'DISABLED_CLS';
  button.disabled = unavailable;
  button.setAttribute('aria-label', button.title);
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    $('notice').textContent = '';
    if (selected.has(button)) selected.delete(button);
    else if (selected.size < adults + youth) selected.add(button);
    else { $('notice').textContent = `선택한 인원 ${adults+youth}명까지만 선택할 수 있어요.`; return; }
    render();
  });
});
function render() {
  buttons.forEach(b => { b.classList.toggle('local-selected', selected.has(b)); b.setAttribute('aria-pressed', String(selected.has(b))); });
  $('people').textContent = [adults && `성인 ${adults}`, youth && `청소년 ${youth}`].filter(Boolean).join(' · ');
  $('selection').textContent = selected.size ? [...selected].map(b => b.getAttribute('rownm') + b.getAttribute('seatno')).join(', ') : '좌석을 선택해주세요';
  // Example prices, not captured live ticket prices. Price appears once all seats are chosen.
  $('price').textContent = (selected.size === adults+youth ? adults*14000+youth*11000 : 0).toLocaleString('ko-KR')+'원';
  $('complete').disabled = selected.size !== adults+youth;
}
wrap.addEventListener('scroll', () => {
  guide.style.left = Math.max(0,Math.min(wrap.scrollLeft/3,mini.clientWidth-guide.offsetWidth))+'px';
  guide.style.top = Math.max(0,Math.min(wrap.scrollTop/3,mini.clientHeight-guide.offsetHeight))+'px';
  mini.classList.remove('display-none');
  clearTimeout(hideTimer); hideTimer = setTimeout(() => mini.classList.add('display-none'),700);
}, {passive:true});
$('reset').onclick = () => { selected.clear(); $('notice').textContent=''; render(); };
$('changePeople').onclick = () => { $('adults').value=adults; $('youth').value=youth; $('peopleDialog').showModal(); };
$('cancelPeople').onclick = () => $('peopleDialog').close();
$('applyPeople').onclick = () => {
  const a=Number($('adults').value),y=Number($('youth').value);
  if(!Number.isInteger(a)||!Number.isInteger(y)||a<0||y<0||a+y<1||a+y>8){$('adults').setCustomValidity('총 인원은 1~8명으로 입력해주세요.');$('adults').reportValidity();$('adults').setCustomValidity('');return;}
  adults=a; youth=y; selected.clear(); render(); $('peopleDialog').close();
};
$('complete').onclick=()=>{$('notice').textContent='과제용 좌석 선택이 완료됐어요. 실제 예매는 진행되지 않아요.';};
render();
