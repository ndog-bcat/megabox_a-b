const fs=require('fs'),assert=require('assert');
const {partitions,buildZones}=require('./B/zones.js');
const html=fs.readFileSync('B/index.html','utf8');
const seats=[...html.matchAll(/<button\b[^>]*class="seat-condition[^>]*>/g)].map(m=>{
 const a=Object.fromEntries([...m[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]]));
 return {id:a.seatuniqno,x:Number(a.style.match(/left:([\d.]+)/)[1]),y:Number(a.style.match(/top:([\d.]+)/)[1])};
});
const zones=buildZones(seats),members=zones.flatMap(z=>z.seats);
assert.equal(zones.length,20);assert.equal(members.length,210);assert.equal(new Set(members.map(s=>s.id)).size,210);
for(const z of zones){
 const xs=[...new Set(z.seats.map(s=>s.x))].sort((a,b)=>a-b);
 assert(xs.every((x,i)=>!i||x-xs[i-1]<=34),'Zone crosses aisle');
 assert(new Set(z.seats.map(s=>s.y)).size<=4);
}
assert.deepEqual(partitions(seats.map(s=>s.x)).map(g=>g.length),[4,4,3,3,4]);
assert.deepEqual(partitions(seats.map(s=>s.y)).map(g=>g.length),[4,3,3,3]);
assert.equal(fs.readFileSync('A/interactions.js','utf8'),fs.readFileSync('B/interactions.js','utf8'));
console.log('20 aisle-aware zones; all 210 seats covered once; no aisle crossing; balanced rows/columns; shared selection behavior PASS');
