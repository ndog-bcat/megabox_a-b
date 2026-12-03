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
    const axis=key=>{
      const values=[...new Set(seats.map(s=>s[key]))].sort((a,b)=>a-b);
      const pitch=Math.min(...values.slice(1).map((v,i)=>v-values[i]));
      return {start:values[0],pitch,cells:Math.round((values.at(-1)-values[0])/pitch)+1};
    };
    const x=axis('x'),y=axis('y');
    return Array.from({length:Math.ceil(y.cells/4)},(_,r)=>Array.from({length:Math.ceil(x.cells/4)},(_,c)=>({
      id:`${r+1}-${c+1}`,row:r,column:c,
      x:x.start+c*4*x.pitch-(x.pitch-30)/2,y:y.start+r*4*y.pitch-(y.pitch-30)/2,
      width:Math.min(4,x.cells-c*4)*x.pitch,height:Math.min(4,y.cells-r*4)*y.pitch,
      seats:seats.filter(s=>Math.floor(Math.round((s.x-x.start)/x.pitch)/4)===c&&Math.floor(Math.round((s.y-y.start)/y.pitch)/4)===r)
    }))).flat();
  }
  if(typeof module!=='undefined')module.exports={partitions,buildZones};
  if(typeof document==='undefined')return;
  const area=document.getElementById('seat_area'),miniArea=document.getElementById('mini_area');
  const controls=[...area.querySelectorAll('button.seat-condition')];
  const dots=[...miniArea.querySelectorAll('[seatuniqno]')];
  const seats=controls.map(b=>({id:b.getAttribute('seatuniqno'),x:parseFloat(b.style.left),y:parseFloat(b.style.top),width:parseFloat(b.style.width)||30,height:30,element:b}));
  const miniById=new Map(dots.map(d=>[d.getAttribute('seatuniqno'),d]));
  const zones=buildZones(seats),rowCount=Math.max(...zones.map(z=>z.row))+1;
  // Regular four-cell zones include empty seats and aisles in the coordinate grid.
  const hues=[190,245,95,45,350];
  const mainLayer=document.createElement('div'),miniLayer=document.createElement('div');
  [mainLayer,miniLayer].forEach(layer=>{layer.className='fixed-zone-layer';layer.setAttribute('aria-hidden','true');});
  area.prepend(mainLayer);miniArea.prepend(miniLayer);
  // Derive the miniature mapping from matching seat centers, so empty cells align too.
  function miniatureAxis(axis){
    const dimension=axis==='x'?'width':'height',position=axis==='x'?'left':'top';
    const pairs=seats.flatMap(s=>{const d=miniById.get(s.id);return d?[[s[axis]+s[dimension]/2,parseFloat(d.style[position])+(parseFloat(d.style[dimension])||4)/2]]:[];});
    const a=pairs[0],b=pairs.find(p=>p[0]!==a[0]),scale=(b[1]-a[1])/(b[0]-a[0]);
    return {scale,offset:a[1]-a[0]*scale};
  }
  const mx=miniatureAxis('x'),my=miniatureAxis('y');
  function draw(layer,zone,items,bounds){
    const rect=document.createElement('div');rect.className='fixed-zone';rect.dataset.zoneId=zone.id;
    const lightness=0.25+zone.row/Math.max(1,rowCount-1)*0.18,hue=hues[zone.column%hues.length];
    const fill=`oklch(${lightness} 0.055 ${hue})`,edge=`oklch(${lightness+0.24} 0.065 ${hue} / .9)`;
    Object.assign(rect.style,{left:bounds.x+'px',top:bounds.y+'px',width:bounds.width+'px',height:bounds.height+'px',background:fill,borderColor:edge});
    layer.append(rect);
    const depth=zone.row/Math.max(1,rowCount-1);
    items.forEach(s=>{if(s.element){
      s.element.dataset.zoneId=zone.id;
      s.element.style.setProperty('--zone-seat-fill',`oklch(${0.30+depth*0.21} 0.05 ${hue})`);
      s.element.style.setProperty('--zone-seat-accent',`oklch(${0.56+depth*0.27} 0.10 ${hue})`);
    }});
  }
  zones.forEach(zone=>{
    draw(mainLayer,zone,zone.seats,zone);
    const miniature=zone.seats.flatMap(s=>{
      const d=miniById.get(s.id);return d?[{x:parseFloat(d.style.left),y:parseFloat(d.style.top),width:parseFloat(d.style.width)||4,height:parseFloat(d.style.height)||4,element:d}]:[];
    });
    draw(miniLayer,zone,miniature,{x:zone.x*mx.scale+mx.offset,y:zone.y*my.scale+my.offset,width:zone.width*mx.scale,height:zone.height*my.scale});
  });
  // Match each miniature's availability to its source seat, including the last-person rule.
  function syncAvailability(){controls.forEach(b=>{
    const dot=miniById.get(b.getAttribute('seatuniqno'));
    if(dot)dot.classList.toggle('zone-unavailable',b.disabled&&!b.classList.contains('local-selected'));
  });}
  syncAvailability();
  new MutationObserver(syncAvailability).observe(area,{subtree:true,attributes:true,attributeFilter:['class','disabled']});
})();
