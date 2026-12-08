process.chdir(require('path').join(__dirname,'../docs/select_seat'));
const fs=require('fs'),assert=require('assert');
const {partitions,buildZones,zonePalette}=require(require('path').resolve('B/zones.js'));
const html=fs.readFileSync('B/index.html','utf8');
const seats=[...html.matchAll(/<button\b[^>]*class="seat-condition[^>]*>/g)].map(m=>{
 const a=Object.fromEntries([...m[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]]));
 return {id:a.seatuniqno,x:Number(a.style.match(/left:([\d.]+)/)[1]),y:Number(a.style.match(/top:([\d.]+)/)[1])};
});
const zones=buildZones(seats),members=zones.flatMap(z=>z.seats);
assert.equal(zones.length,20);assert.equal(members.length,210);assert.equal(new Set(members.map(s=>s.id)).size,210);
for(const z of zones){
 const xs=[...new Set(z.seats.map(s=>s.x))].sort((a,b)=>a-b);
 assert(z.width<=136&&z.height<=136,'Zone exceeds four physical cells');
 assert(xs.every(x=>x>=z.x&&x<z.x+z.width));
 assert(new Set(z.seats.map(s=>s.y)).size<=4);
}
assert.deepEqual(zones.filter(z=>z.row===0).map(z=>z.width),[136,136,136,136,136]);
assert.deepEqual(zones.filter(z=>z.column===0).map(z=>z.height),[136,136,136,34]);
assert(zones.some(z=>z.seats.length===0),'Keep empty-cell zones for consistent grid');
const sample=id=>zones.find(z=>z.seats.some(s=>s.id===id));
assert.equal(sample(seats.find(s=>s.x===238&&s.y===102).id).column,1);
assert.equal(sample(seats.find(s=>s.x===340&&s.y===102).id).column,2);
assert.equal(fs.readFileSync('A/interactions.js','utf8'),fs.readFileSync('B/interactions.js','utf8'));
for(const z of zones){
 const p=zonePalette(z.row,z.column);
 for(const adjacent of zones.filter(n=>(n.row===z.row&&Math.abs(n.column-z.column)===1)||(n.column===z.column&&Math.abs(n.row-z.row)===1)))assert.notEqual(p.colored,zonePalette(adjacent.row,adjacent.column).colored,'Adjacent zones must alternate on both axes');
 assert(p.label.startsWith('oklch('));
 if(!p.colored){assert(p.seatFill);assert.equal(p.accent,'transparent');assert(p.miniFill);}
 else assert.equal(p.accent,p.miniFill);
}
console.log('Regular 4x4 cell grid including aisles/empty cells; 20 zones; 210 seats covered once; clipped final row; shared selection behavior PASS');
