/* Fixed visual zones only. No selection, scroll, pricing or input behavior changes. */
(function(){
  function partitions(values, target=4){
    const sorted=[...new Set(values)].sort((a,b)=>a-b);
    const steps=sorted.slice(1).map((x,i)=>x-sorted[i]).filter(x=>x>0);
    const pitch=Math.min(...steps);
    const blocks=[];let block=[];
    sorted.forEach((x,i)=>{if(i&&x-sorted[i-1]>pitch*1.5){blocks.push(block);block=[];}block.push(x);});
    if(block.length)blocks.push(block);
    return blocks.flatMap(items=>{
      const count=Math.ceil(items.length/target),size=Math.floor(items.length/count),extra=items.length%count;
      let offset=0;return Array.from({length:count},(_,i)=>{const chunk=items.slice(offset,offset+size+(i<extra?1:0));offset+=chunk.length;return chunk;});
    });
  }
  function buildZones(seats){
    const columns=partitions(seats.map(s=>s.x)),rows=partitions(seats.map(s=>s.y));
    return rows.flatMap((ys,r)=>columns.map((xs,c)=>({id:`${r+1}-${c+1}`,row:r,column:c,seats:seats.filter(s=>xs.includes(s.x)&&ys.includes(s.y))}))).filter(z=>z.seats.length);
  }
  if(typeof module!=='undefined')module.exports={partitions,buildZones};
  if(typeof document==='undefined')return;
  const area=document.getElementById('seat_area'),miniArea=document.getElementById('mini_area');
  const controls=[...area.querySelectorAll('button.seat-condition')];
  const dots=[...miniArea.querySelectorAll('[seatuniqno]')];
  const seats=controls.map(b=>({id:b.getAttribute('seatuniqno'),x:parseFloat(b.style.left),y:parseFloat(b.style.top),width:parseFloat(b.style.width)||30,height:30,element:b}));
  const miniById=new Map(dots.map(d=>[d.getAttribute('seatuniqno'),d]));
  const zones=buildZones(seats),rowCount=Math.max(...zones.map(z=>z.row))+1;
  // Five muted hues for the five aisle-aware horizontal groups in this layout.
  const hues=[190,245,95,45,350];
  const mainLayer=document.createElement('div'),miniLayer=document.createElement('div');
  [mainLayer,miniLayer].forEach(layer=>{layer.className='fixed-zone-layer';layer.setAttribute('aria-hidden','true');});
  area.prepend(mainLayer);miniArea.prepend(miniLayer);
  function draw(layer,zone,items,pad){
    if(!items.length)return;
    const x=Math.min(...items.map(s=>s.x))-pad,y=Math.min(...items.map(s=>s.y))-pad;
    const right=Math.max(...items.map(s=>s.x+s.width))+pad,bottom=Math.max(...items.map(s=>s.y+s.height))+pad;
    const rect=document.createElement('div');rect.className='fixed-zone';rect.dataset.zoneId=zone.id;
    const lightness=0.30+zone.row/Math.max(1,rowCount-1)*0.15,hue=hues[zone.column%hues.length];
    const fill=`oklch(${lightness} 0.055 ${hue})`,edge=`oklch(${lightness+0.16} 0.065 ${hue} / .7)`;
    Object.assign(rect.style,{left:x+'px',top:y+'px',width:(right-x)+'px',height:(bottom-y)+'px',background:fill,borderColor:edge});
    layer.append(rect);
    const depth=zone.row/Math.max(1,rowCount-1);
    items.forEach(s=>{if(s.element){
      s.element.dataset.zoneId=zone.id;
      s.element.style.setProperty('--zone-seat-fill',`oklch(${0.36+depth*0.09} 0.05 ${hue})`);
      s.element.style.setProperty('--zone-seat-accent',`oklch(${0.65+depth*0.12} 0.10 ${hue})`);
    }});
  }
  zones.forEach(zone=>{
    draw(mainLayer,zone,zone.seats,2);
    const miniature=zone.seats.flatMap(s=>{
      const d=miniById.get(s.id);return d?[{x:parseFloat(d.style.left),y:parseFloat(d.style.top),width:parseFloat(d.style.width)||4,height:parseFloat(d.style.height)||4,element:d}]:[];
    });
    draw(miniLayer,zone,miniature,0.363636);
  });
  // Match each miniature's availability to its source seat, including the last-person rule.
  function syncAvailability(){controls.forEach(b=>{
    const dot=miniById.get(b.getAttribute('seatuniqno'));
    if(dot)dot.classList.toggle('zone-unavailable',b.disabled&&!b.classList.contains('local-selected'));
  });}
  syncAvailability();
  new MutationObserver(syncAvailability).observe(area,{subtree:true,attributes:true,attributeFilter:['class','disabled']});
})();
