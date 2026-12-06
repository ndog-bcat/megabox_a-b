(async()=>{
const name=window.__name;
const wrap=document.getElementById('seat_wrap');wrap.scrollLeft=0;wrap.scrollTop=0;const W=wrap.getBoundingClientRect();
const rel=(e,base=W)=>{const r=e.getBoundingClientRect();return {x:+(r.left-base.left).toFixed(2),y:+(r.top-base.top).toFixed(2),w:+r.width.toFixed(2),h:+r.height.toFixed(2)}};
const seats=[...document.querySelectorAll('#seat_area button.seat-condition')].map(b=>{const cs=getComputedStyle(b),af=getComputedStyle(b,'::after'),num=b.querySelector('.num');const ncs=num&&getComputedStyle(num);
 return {...rel(b),name:b.title.split(' ')[0],bg:cs.backgroundColor,border:af.borderTopColor,bw:af.display==='none'?0:parseFloat(af.borderTopWidth),label:num&&ncs.textIndent!=='-9999px'?num.textContent.trim():'',labelColor:ncs?ncs.color:'',font:ncs?ncs.fontSize:'',finish:b.classList.contains('finish'),disabled:b.disabled}});
const zones=[...document.querySelectorAll('#seat_area .fixed-zone')].map(z=>{const cs=getComputedStyle(z);return {...rel(z),id:z.dataset.zoneId,fill:cs.backgroundColor,border:cs.borderTopColor,bw:parseFloat(cs.borderTopWidth)}});
const exits=[...document.querySelectorAll('#seat_area .exit')].map(e=>({...rel(e),label:e.textContent.trim()}));
const screen=document.getElementById('screenDiv');
const mini=document.querySelector('.seat-mini-view');mini.classList.remove('display-none');const M=mini.getBoundingClientRect();
const dots=[...mini.querySelectorAll('#mini_area [seatuniqno]')].map(d=>({...rel(d,M),bg:getComputedStyle(d).backgroundColor}));
const mzones=[...mini.querySelectorAll('.fixed-zone')].map(z=>{const cs=getComputedStyle(z);return {...rel(z,M),id:z.dataset.zoneId,fill:cs.backgroundColor}});
const guide=document.getElementById('mini_guide_line');const g=getComputedStyle(guide);
const data={name,url:location.href,wrap:{w:wrap.scrollWidth,h:wrap.scrollHeight,bg:getComputedStyle(wrap).backgroundColor},screen:{...rel(screen),text:screen.textContent.trim()},seats,zones,exits,
 mini:{w:M.width,h:M.height,bg:getComputedStyle(mini).backgroundColor,dots,zones:mzones,guide:g.display==='none'?null:{...rel(guide,M),border:g.borderTopColor,bw:parseFloat(g.borderTopWidth)}}};
const r=await fetch('/save?name='+name,{method:'POST',body:JSON.stringify(data)});return await r.text();
})()
