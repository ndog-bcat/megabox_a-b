/* Fixed visual zones only. No selection, scroll, pricing or input behavior changes.
   Large-hall feedback version (2026-12-06):
   - zone colors are drawn per aisle-separated segment, so aisles keep the original background
   - minimap zones have no grid lines (zones.css)
   - every enabled seat number uses one gray
   URL options for comparing in the meeting:
   - ?cols=all (default checkerboard) | mid (middle zone column) | mid3 (three seat lines at the hall center) | lines1-9 | 1-based zone-column list such as 3-5 or 2,4
   - ?label=999 (seat number gray as hex, without #) */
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
  function gridAxis(seats,key){
    const values=[...new Set(seats.map(s=>s[key]))].sort((a,b)=>a-b);
    const pitch=Math.min(...values.slice(1).map((v,i)=>v-values[i]));
    return {start:values[0],pitch,cells:Math.round((values.at(-1)-values[0])/pitch)+1};
  }
  function buildZones(seats){
    const x=gridAxis(seats,'x'),y=gridAxis(seats,'y');
    return Array.from({length:Math.ceil(y.cells/4)},(_,r)=>Array.from({length:Math.ceil(x.cells/4)},(_,c)=>({
      id:`${r+1}-${c+1}`,row:r,column:c,
      x:x.start+c*4*x.pitch-(x.pitch-30)/2,y:y.start+r*4*y.pitch-(y.pitch-30)/2,
      width:Math.min(4,x.cells-c*4)*x.pitch,height:Math.min(4,y.cells-r*4)*y.pitch,
      seats:seats.filter(s=>Math.floor(Math.round((s.x-x.start)/x.pitch)/4)===c&&Math.floor(Math.round((s.y-y.start)/y.pitch)/4)===r)
    }))).flat();
  }
  // Split a zone's seats at aisle gaps (> 1.5 pitch) and return one rectangle per seated segment.
  function segments(zone,pitchX,pitchY){
    const runs=(values,pitch)=>{
      const sorted=[...new Set(values)].sort((a,b)=>a-b),out=[];
      sorted.forEach((v,i)=>{if(!i||v-sorted[i-1]>pitch*1.5)out.push([]);out.at(-1).push(v);});
      return out;
    };
    const xr=runs(zone.seats.map(s=>s.x),pitchX),yr=runs(zone.seats.map(s=>s.y),pitchY);
    return xr.flatMap(xs=>yr.flatMap(ys=>{
      if(!zone.seats.some(s=>xs.includes(s.x)&&ys.includes(s.y)))return [];
      return [{x:xs[0]-(pitchX-30)/2,y:ys[0]-(pitchY-30)/2,width:xs.at(-1)-xs[0]+pitchX,height:ys.at(-1)-ys[0]+pitchY}];
    }));
  }
  function parseOptions(search,columnCount){
    const params=new URLSearchParams(search||''),raw=(params.get('cols')||'all').trim().toLowerCase();
    const center=Math.floor((columnCount-1)/2);
    let columns=null;
    if(raw==='mid')columns=[center];
    else if(raw==='mid3')return {mode:'lines',columns:null,lines:3,label:labelOf(params)};
    else if(/^lines?\d$/.test(raw))return {mode:'lines',columns:null,lines:Math.max(1,+raw.slice(-1)),label:labelOf(params)};
    else if(raw!=='all'){
      columns=raw.split(',').flatMap(part=>{
        const m=part.trim().match(/^(\d+)(?:-(\d+))?$/);if(!m)return [];
        const a=+m[1],b=m[2]?+m[2]:a;return Array.from({length:Math.abs(b-a)+1},(_,i)=>Math.min(a,b)+i-1);
      }).filter(c=>c>=0&&c<columnCount);
      if(!columns.length)columns=null;
    }
    return {mode:columns?'columns':'checker',columns,label:labelOf(params)};
  }
  function labelOf(params){
    const label=(params.get('label')||'').trim().replace(/^#/,'');
    return /^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(label)?'#'+label:'#999';
  }
  // The n seat lines (x positions) closest to the hall's horizontal center.
  function centerLines(seats,n){
    const xs=[...new Set(seats.map(s=>s.x))].sort((a,b)=>a-b),mid=(xs[0]+xs.at(-1))/2;
    return xs.map((x,i)=>({x,i,d:Math.abs(x-mid)})).sort((a,b)=>a.d-b.d||a.i-b.i).slice(0,n).map(o=>o.x).sort((a,b)=>a-b);
  }
  function zonePalette(row,column,options={mode:'checker'}){
    const hue=[190,95,245,350,45][column%5];
    const colored=options.mode==='columns'?true:(row+column)%2===0;
    if(options.mode==='columns'&&!options.columns.includes(column))return null;
    return colored ? {
      // 진한 칸 (0.43 배경 위에서 붕 뜨지 않고 차분하게 읽히는 밝기)
      colored,
      fill:`oklch(0.34 0.055 ${hue})`,
      edge:`oklch(0.60 0.065 ${hue} / .9)`,
      seatFill:`oklch(0.43 0.065 ${hue})`,
      accent:`oklch(0.76 0.10 ${hue})`,
      miniFill:`oklch(0.76 0.10 ${hue})`
    } : {
      // 옅은 칸 (0.30 배경 위로 살짝만 드러나는 어둡고 탁한 톤)
      colored,
      fill:`oklch(0.28 0.025 ${hue})`,
      edge:`oklch(0.45 0.03 ${hue} / .5)`,
      seatFill:`oklch(0.30 0.03 ${hue})`,
      accent:'transparent',
      miniFill:`oklch(0.72 0.04 ${hue})`
    };
  }
  if(typeof module!=='undefined')module.exports={partitions,buildZones,segments,parseOptions,zonePalette,gridAxis,centerLines};
  if(typeof document==='undefined')return;
  const area=document.getElementById('seat_area'),miniArea=document.getElementById('mini_area');
  const controls=[...area.querySelectorAll('button.seat-condition')];
  const dots=[...miniArea.querySelectorAll('[seatuniqno]')];
  const seats=controls.map(b=>({id:b.getAttribute('seatuniqno'),x:parseFloat(b.style.left),y:parseFloat(b.style.top),width:parseFloat(b.style.width)||30,height:30,element:b}));
  const miniById=new Map(dots.map(d=>[d.getAttribute('seatuniqno'),d]));
  const zones=buildZones(seats);
  const options=parseOptions(location.search,Math.max(...zones.map(z=>z.column))+1);
  document.documentElement.style.setProperty('--zone-label-gray',options.label);
  document.documentElement.dataset.zoneMode=options.mode;
  const px=gridAxis(seats,'x').pitch,py=gridAxis(seats,'y').pitch;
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
  function rect(layer,zone,palette,bounds){
    const el=document.createElement('div');el.className='fixed-zone';el.dataset.zoneId=zone.id;
    el.dataset.zoneTone=palette.colored?'color':'quiet';
    Object.assign(el.style,{left:bounds.x+'px',top:bounds.y+'px',width:bounds.width+'px',height:bounds.height+'px',background:palette.fill,borderColor:palette.edge});
    layer.append(el);
  }
  function tag(element,zone,palette){
    element.dataset.zoneId=zone.id;
    element.dataset.zoneTone=palette.colored?'color':'quiet';
    element.style.setProperty('--zone-seat-fill',palette.seatFill);
    element.style.setProperty('--zone-seat-edge',palette.edge);
    element.style.setProperty('--zone-seat-accent',palette.accent);
    element.style.setProperty('--zone-mini-fill',palette.miniFill);
  }
  // ?cols=mid3 / lines3: color only the three seat lines at the hall center, one tone, as a single strip.
  const painted=options.mode==='lines'?(()=>{
    const xs=centerLines(seats,options.lines);
    return [{id:'center-lines',row:0,column:3,seats:seats.filter(s=>xs.includes(s.x)),palette:zonePalette(0,3,{mode:'columns',columns:[3]})}];
  })():zones;
  painted.forEach(zone=>{
    const palette=zone.palette||zonePalette(zone.row,zone.column,options);
    if(!palette)return; // uncolored column: keep the original seat look
    segments(zone,px,py).forEach(b=>{
      rect(mainLayer,zone,palette,b);
      rect(miniLayer,zone,palette,{x:b.x*mx.scale+mx.offset,y:b.y*my.scale+my.offset,width:b.width*mx.scale,height:b.height*my.scale});
    });
    zone.seats.forEach(s=>{
      tag(s.element,zone,palette);
      const d=miniById.get(s.id);if(d)tag(d,zone,palette);
    });
  });
  // Match each miniature's availability to its source seat, including the last-person rule.
  function syncAvailability(){controls.forEach(b=>{
    const dot=miniById.get(b.getAttribute('seatuniqno'));
    if(dot)dot.classList.toggle('zone-unavailable',b.disabled&&!b.classList.contains('local-selected'));
  });}
  syncAvailability();
  new MutationObserver(syncAvailability).observe(area,{subtree:true,attributes:true,attributeFilter:['class','disabled']});
})();
