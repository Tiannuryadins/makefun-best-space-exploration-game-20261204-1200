"use strict";
/* VOIDCARTOGRAPHER — chart 14 named worlds, slingshot gravity wells, scan anomalies,
   mine crystal, trade at stations, fulfil contracts, build 8 ship modules, earn 16 feats,
   and light the Beacon before the Void Tide eats the map from the west.
   Original game: own names, art (all canvas-drawn), sounds (WebAudio) and systems. */
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
const mini=document.getElementById('mini'),mctx=mini.getContext('2d');
const $=id=>document.getElementById(id);
const WORLD={w:2600,h:1600};
const params=new URLSearchParams(location.search);
let seed=parseInt(params.get('seed')||'7',10)||7;
function rng(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const TYPES={
 ocean:{c1:'#2fa8ff',c2:'#0b3d91',label:'Ocean world',yield:'◆ crystal in tidal caves',crystal:3,data:14},
 desert:{c1:'#ffb347',c2:'#8a4b12',label:'Desert world',yield:'◎ salvage in the dunes',crystal:1,data:10},
 ice:{c1:'#c9f2ff',c2:'#4a7fb5',label:'Ice world',yield:'⛽ fuel ice to melt',crystal:1,data:12},
 lava:{c1:'#ff6a3d',c2:'#6e1408',label:'Lava world',yield:'◆ rich crystal, hot hull',crystal:5,data:12},
 jungle:{c1:'#4ade80',c2:'#14532d',label:'Jungle world',yield:'◉ lifeforms to catalogue',crystal:2,data:18},
 crystal:{c1:'#e879f9',c2:'#581c87',label:'Crystal world',yield:'◆◆ crystal spires',crystal:7,data:10},
 gas:{c1:'#fbbf24',c2:'#92400e',label:'Gas giant',yield:'⛽ skim fuel from the clouds',crystal:0,data:16},
 ruin:{c1:'#a8a29e',c2:'#44403c',label:'Ruin world',yield:'◉ precursor archive',crystal:2,data:26},
 station:{c1:'#94a3b8',c2:'#334155',label:'Trade station',yield:'shop · repair · refuel',crystal:0,data:6},
 comet:{c1:'#a5f3fc',c2:'#155e75',label:'Wandering comet',yield:'◆ ice-heart crystal',crystal:4,data:14},
};
const PLANETS=[
 ['Pelluna','ocean',420,420,34],['Saffra','desert',700,1050,30],['Vostok-9','ice',650,300,27],
 ['Cindervale','lava',980,720,36],['Mirelle','jungle',1050,1250,33],['Kestrel Dock','station',900,520,24],
 ['Amethyst Reach','crystal',1350,420,30],['Ondine','ocean',1450,950,38],['Tumbaga','gas',1250,1400,46],
 ['The Hollow Archive','ruin',1700,650,32],['Frostbite','ice',1850,1150,28],['Port Meridian','station',1950,380,24],
 ['Verdance','jungle',2150,900,35],['Last Ember','lava',2300,1250,31],
].map(([name,type,x,y,r],i)=>({id:i,name,type,x,y,r,charted:false,scanned:false,landed:false,eaten:false,phase:rng()*6.28,ring:i%4===1,moon:i%3===0}));
const ANOMALIES=[
 ['Derelict Ark “Sorrow”',560,820],['Singing Nebula',1180,220],['Glass Asteroid Field',1550,1250],
 ['Distress Beacon K-4',1980,700],['Mirror Comet',2250,420],
].map(([name,x,y],i)=>({id:i,name,x,y,found:false,phase:rng()*6.28}));
const STARS=Array.from({length:900},()=>({x:rng()*WORLD.w,y:rng()*WORLD.h,s:rng()*1.8+.4,tw:rng()*6.28}));
const NEBULAE=Array.from({length:14},(_,i)=>({x:rng()*WORLD.w,y:rng()*WORLD.h,r:180+rng()*260,hue:[265,205,320,175][i%4]}));
const BELTS=Array.from({length:130},()=>({x:1450+rng()*420,y:1150+rng()*260,r:3+rng()*9,rot:rng()*6.28}));
const WELLS=[{name:'Solenne Star',x:1150,y:820,r:52,mass:90000,c:'#ffd76a'},{name:'The Maw (black hole)',x:2050,y:1400,r:30,mass:130000,c:'#c084fc'}];
const BEACON={x:2480,y:760,r:26};
const MODULES=[
 ['Ion Engine','+35% thrust',40],['Big Tank','+60 max fuel',35],['Deep Scanner','scan 2× faster, +data',45],
 ['Aegis Shield','half hazard damage',50],['Crystal Drill','+2 crystal per landing',45],['Cargo Hold','contracts pay +50%',40],
 ['Void Sails','Tide hurts 60% less',55],['Beacon Key','light the Beacon with 6 charts',60],
];
const FEATS=['First Chart','5 Worlds','10 Worlds','All 14 Worlds','Slingshot!','Void Grazer','Anomaly Hunter',
 'Crystal Baron','Contract x3','Fully Built','Hot Landing','Archive Reader','No-Scratch Run','Speed Charter',
 'Tide Survivor','Beacon Lighter'];
let S;
function newGame(){
 S={mode:'title',t:0,day:1,fuel:100,maxFuel:100,hull:100,crystal:0,data:0,credits:60,score:0,
  ship:{x:240,y:800,vx:0,vy:0,ang:0},cam:{x:0,y:0},keys:{},course:null,scan:null,near:null,
  tide:-260,contracts:[],modules:new Set(),feats:new Set(),log:[],paused:false,muted:false,
  contractsDone:0,anomalies:0,slings:0,started:performance.now(),over:false,won:false,shake:0,particles:[]};
 PLANETS.forEach(p=>{p.charted=p.scanned=p.landed=p.eaten=false;});
 ANOMALIES.forEach(a=>a.found=false);
 addContract();addContract();addContract();
 log('Void Tide sighted in the west. The map is being eaten — chart fast, Captain.','bad');
 log('Course laid in from Pelluna approach. 14 worlds await a name on the chart.','gold');
 updateHUD();
}
function addContract(){
 const kinds=[['chart',2,'Chart 2 new worlds',70],['crystal',6,'Deliver 6 ◆ crystal (auto-sold)',90],
  ['scan',3,'Scan 3 worlds',60],['anomaly',1,'Find 1 anomaly',110],['data',40,'Gather 40 ◉ data',80]];
 let k=kinds[Math.floor(rng()*kinds.length)];
 for(let i=0;i<8&&S.contracts.some(c=>c.kind===k[0]);i++)k=kinds[Math.floor(rng()*kinds.length)];
 S.contracts.push({kind:k[0],need:k[1],label:k[2],pay:k[3],base:progressOf(k[0]),done:false});
}
function progressOf(kind){
 if(kind==='chart')return PLANETS.filter(p=>p.charted).length;
 if(kind==='crystal')return S.crystal; if(kind==='data')return S.data;
 if(kind==='scan')return PLANETS.filter(p=>p.scanned).length;
 if(kind==='anomaly')return S.anomalies; return 0;
}
function log(msg,cls=''){S.log.unshift({msg,cls,day:S.day});S.log=S.log.slice(0,9);renderLog();}
function renderLog(){$('log').innerHTML=S.log.map(l=>`<div class="${l.cls}"><span class="t">DAY ${l.day}</span> ${l.msg}</div>`).join('');}
function feat(name){if(S.feats.has(name))return;S.feats.add(name);S.score+=150;toast('🏆 FEAT — '+name+'  (+150)');log('Feat earned: <b>'+name+'</b>.','gold');}
let toastTimer=0,bannerTimer=0;
function toast(m){const e=$('toast');e.textContent=m;e.style.display='block';toastTimer=2.6;}
function banner(m){const e=$('banner');e.textContent=m;e.style.display='block';bannerTimer=3;}
let AC=null;
function beep(f,d=.12,type='sine',g=.05){if(S.muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();
 const o=AC.createOscillator(),v=AC.createGain();o.type=type;o.frequency.value=f;v.gain.value=g;
 o.connect(v);v.connect(AC.destination);o.start();v.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.stop(AC.currentTime+d);}catch(e){}}

function chartedCount(){return PLANETS.filter(p=>p.charted).length;}
function updateHUD(){
 $('r-fuel').innerHTML=`⛽ Fuel <b>${Math.max(0,Math.round(S.fuel))}/${S.maxFuel}</b>`;
 $('r-hull').innerHTML=`🛡 Hull <b>${Math.max(0,Math.round(S.hull))}</b>`;
 $('r-crystal').innerHTML=`◆ Crystal <b>${S.crystal}</b>`;
 $('r-data').innerHTML=`◉ Data <b>${S.data}</b>`;
 $('r-credits').innerHTML=`◎ Credits <b>${S.credits}</b>`;
 $('r-chart').innerHTML=`🗺 Charted <b>${chartedCount()}/14</b>`;
 $('r-tide').innerHTML=`🌑 Void Tide <b>${clamp(Math.round((S.tide+260)/WORLD.w*100),0,100)}%</b>`;
 $('score').textContent='Score '+S.score;
 $('modcount').textContent=S.modules.size+'/8';
 $('featcount').textContent=S.feats.size+'/16';
 $('contracts').innerHTML=S.contracts.map(c=>{const p=clamp(progressOf(c.kind)-c.base,0,c.need);
  return `<div class="card ${c.done?'done':''}">${c.done?'✅':'📜'} <b>${c.label}</b><br>progress ${p}/${c.need} · pays <span class="pay">${c.pay}◎</span></div>`;}).join('');
 $('modules').innerHTML=MODULES.map((m,i)=>`<div class="mod ${S.modules.has(i)?'owned':''}"><span>${S.modules.has(i)?'✓':'○'} ${m[0]}</span><span>${m[2]}◎</span></div>`).join('');
 $('feats').innerHTML=FEATS.map(f=>`<div class="feat ${S.feats.has(f)?'got':''}">${S.feats.has(f)?'🏆':'·'} ${f}</div>`).join('');
 const p=S.near;
 if(p){const t=TYPES[p.type];
  $('target').innerHTML=`<b>${p.charted?'🪐':'❔'} ${p.charted||p.scanned?p.name:'Uncharted world'}</b> — ${t.label}<br>`+
   `${p.charted?'✅ CHARTED':p.scanned?'◉ scanned — press <b>F</b> to land':'Press <b>E</b> to scan (2s in orbit)'}<br>`+
   `<span class="dim">Yield: ${t.yield}</span><br><span class="dim">Distance ${Math.round(dist(S.ship,p))} · Tide eats it in ${Math.max(0,Math.round((p.x-S.tide)/14))}s</span>`+
   (S.scan&&S.scan.p===p?`<br>Scanning… ${Math.round(S.scan.t/S.scan.need*100)}%`:'');
 } else if(dist(S.ship,BEACON)<220){
  const need=S.modules.has(7)?6:8;
  $('target').innerHTML=`<b>★ THE BEACON</b><br>Charted ${chartedCount()}/${need} worlds needed.<br>`+
   (chartedCount()>=need?'Press <b>F</b> to light it and win the voyage!':'<span class="dim">Chart more worlds, then return and press F.</span>');
 } else $('target').innerHTML='No world in range.<br><span class="dim">Fly to a glowing orbit ring, then press E to scan. Click a world to set an autopilot course.</span>';
}
function checkContracts(){
 for(const c of S.contracts){if(!c.done&&progressOf(c.kind)-c.base>=c.need){c.done=true;S.contractsDone++;
  const pay=Math.round(c.pay*(S.modules.has(5)?1.5:1));S.credits+=pay;S.score+=pay;
  log(`Contract fulfilled: ${c.label}. <b>+${pay}◎</b>`,'good');beep(880,.18,'triangle',.07);
  if(S.contractsDone>=3)feat('Contract x3');
  setTimeout(()=>{S.contracts=S.contracts.filter(x=>x!==c);addContract();updateHUD();},400);}}
}
function damage(n,why){if(S.modules.has(3))n*=.5;S.hull-=n;S.shake=Math.min(8,S.shake+n*.4);
 if(why)log(why+` Hull ${Math.max(0,Math.round(S.hull))}.`,'bad');beep(140,.2,'sawtooth',.06);
 if(S.hull<=0)endGame(false,'Your ship broke apart among the uncharted stars.');}
function scanPlanet(p){
 if(p.scanned||p.eaten)return;
 S.scan={p,t:0,need:S.modules.has(2)?1:2};
}
function finishScan(p){
 p.scanned=true;const t=TYPES[p.type];const data=t.data+(S.modules.has(2)?6:0);
 S.data+=data;S.score+=60;
 if(!p.charted){p.charted=true;S.score+=120;banner('🗺 CHARTED — '+p.name+'  ('+chartedCount()+'/14)');
  log(`<b>${p.name}</b> charted: ${t.label}. +${data}◉ survey data.`,'good');beep(660,.25,'triangle',.08);
  if(chartedCount()===1)feat('First Chart');if(chartedCount()===5)feat('5 Worlds');
  if(chartedCount()===10)feat('10 Worlds');if(chartedCount()===14)feat('All 14 Worlds');
  if(chartedCount()===8)log('Eight worlds charted — the Beacon ★ will accept your flame now.','gold');
 } else log(`${p.name} re-scanned. +${data}◉.`,'good');
 checkContracts();updateHUD();
}
function landChoices(p){
 const t=TYPES[p.type];
 if(p.type==='station')return shop(p);
 const opts=[
  {b:'⛏ Mine / harvest',s:`Take the yield: +${t.crystal+(S.modules.has(4)?2:0)}◆ crystal${p.type==='ice'||p.type==='gas'?', +35⛽ fuel':''}.`},
  {b:'🔬 Deep survey',s:`Stay longer: +${Math.round(t.data*1.4)}◉ data, small hull risk${p.type==='lava'?' (lava!)':''}.`},
  {b:'🤝 Hail the locals / signals',s:'Trade stories: chance of credits, fuel or a strange gift.'}];
 showPanel(`<h2>${p.name}</h2><p class="sub">${t.label} · ${t.yield}</p>`+
  opts.map((o,i)=>`<button class="choice" data-land="${i}"><b>${o.b}</b><br>${o.s}</button>`).join('')+
  `<button class="choice" data-land="x"><b>↩ Break orbit</b><br>Leave it for later — if the Tide allows.</button>`);
 document.querySelectorAll('[data-land]').forEach(btn=>btn.onclick=()=>{hidePanel();resolveLanding(p,btn.dataset.land);});
}
function resolveLanding(p,k){
 if(k==='x')return;const t=TYPES[p.type];p.landed=true;
 if(k==='0'){const c=t.crystal+(S.modules.has(4)?2:0);S.crystal+=c;S.score+=c*25;
  if(p.type==='ice'||p.type==='gas')S.fuel=clamp(S.fuel+35,0,S.maxFuel);
  log(`Landed on <b>${p.name}</b>: +${c}◆ crystal hauled aboard.`,'good');beep(520,.2,'triangle',.07);
  if(S.crystal>=15)feat('Crystal Baron');}
 if(k==='1'){const d=Math.round(t.data*1.4);S.data+=d;S.score+=d*3;
  log(`Deep survey of <b>${p.name}</b>: +${d}◉ data. ${p.type==='ruin'?'The archive hums your name back.':''}`,'good');
  if(p.type==='ruin')feat('Archive Reader');
  if(p.type==='lava'){feat('Hot Landing');damage(9,'Lava vent scorched the hull on '+p.name+'.');}
  else if(rng()<.3)damage(4,'Rough terrain on '+p.name+'.');}
 if(k==='2'){const r=rng();
  if(r<.4){S.credits+=45;log(`Signals from <b>${p.name}</b> traded for <b>+45◎</b>.`,'good');}
  else if(r<.75){S.fuel=clamp(S.fuel+30,0,S.maxFuel);log(`A friendly tug near <b>${p.name}</b> shared +30⛽ fuel.`,'good');}
  else{S.crystal+=3;S.data+=10;log(`A silent gift left in orbit of <b>${p.name}</b>: +3◆, +10◉.`,'gold');}
  beep(740,.2,'sine',.07);}
 checkContracts();updateHUD();
}
function shop(p){
 showPanel(`<h2>⚓ ${p.name}</h2><p class="sub">Trade station · you hold ${S.credits}◎ · ${S.crystal}◆ · fuel ${Math.round(S.fuel)}/${S.maxFuel} · hull ${Math.round(S.hull)}</p>
  <div class="shop">`+MODULES.map((m,i)=>`<button class="choice" data-buy="${i}" ${S.modules.has(i)||S.credits<m[2]?'disabled style="opacity:.45"':''}>
   <b>${S.modules.has(i)?'✓':''} ${m[0]} — ${m[2]}◎</b><br>${m[1]}</button>`).join('')+`</div>
  <button class="choice" data-act="fuel"><b>⛽ Refuel to full — 25◎</b></button>
  <button class="choice" data-act="repair"><b>🛠 Repair hull to 100 — 30◎</b></button>
  <button class="choice" data-act="sell"><b>◆ Sell all crystal — 12◎ each</b> (you hold ${S.crystal}◆)</button>
  <button class="btn" data-act="leave">Undock</button>`);
 document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const i=+b.dataset.buy;
  if(S.modules.has(i)||S.credits<MODULES[i][2])return;S.credits-=MODULES[i][2];S.modules.add(i);
  if(i===1){S.maxFuel+=60;S.fuel+=60;}log(`Module installed: <b>${MODULES[i][0]}</b>.`,'gold');beep(990,.25,'triangle',.08);
  if(S.modules.size===8)feat('Fully Built');updateHUD();shop(p);});
 document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{const a=b.dataset.act;
  if(a==='leave'){hidePanel();return;}
  if(a==='fuel'&&S.credits>=25){S.credits-=25;S.fuel=S.maxFuel;log('Tanks full. The west is already gone; the east is yours.','good');}
  if(a==='repair'&&S.credits>=30){S.credits-=30;S.hull=100;log('Hull patched and polished.','good');}
  if(a==='sell'&&S.crystal>0){const v=S.crystal*12;S.credits+=v;log(`Sold crystal for <b>+${v}◎</b>.`,'good');S.crystal=0;}
  updateHUD();shop(p);});
}
function showPanel(html){const o=$('overlay');o.innerHTML=`<div class="panel">${html}</div>`;o.style.display='flex';S.mode='panel';}
function hidePanel(){$('overlay').style.display='none';if(!S.over)S.mode='play';}
function titlePanel(){
 showPanel(`<h1>✦ VOIDCARTOGRAPHER</h1>
 <p><b>Chart 14 named worlds before the Void Tide eats the map.</b></p>
 <p class="sub">Slingshot gravity wells · scan anomalies · mine crystal · fulfil contracts ·
 build 8 ship modules · earn 16 feats · light the Beacon ★ in the far east.<br>
 A world charted before the Tide eats it pays double data — a world eaten uncharted is gone forever.</p>
 <div class="stats"><div><b>14</b>worlds</div><div><b>5</b>anomalies</div><div><b>8</b>modules</div><div><b>16</b>feats</div><div><b>3</b>contracts</div></div>
 <p class="sub">WASD thrust · SHIFT boost · E scan · F land/dock · click a world for autopilot</p>
 <button class="btn" id="startBtn">▶ BEGIN THE VOYAGE</button>`);
 $('startBtn').onclick=()=>{hidePanel();banner('🗺 Chart 8 worlds, then light the Beacon ★');beep(660,.3,'triangle',.08);};
 S.mode='title';
}
function endGame(won,why){
 if(S.over)return;S.over=true;S.won=won;
 if(won){feat('Beacon Lighter');if(S.hull>=95)feat('No-Scratch Run');
  if((performance.now()-S.started)/1000<240)feat('Speed Charter');S.score+=500+chartedCount()*50;}
 const mins=Math.round((performance.now()-S.started)/6000)/10;
 showPanel(`<h2>${won?'★ THE BEACON BURNS ★':'🌑 THE VOID KEEPS THE MAP'}</h2><p>${why}</p>
  <div class="stats"><div><b>${S.score}</b>score</div><div><b>${chartedCount()}/14</b>charted</div>
  <div><b>${S.anomalies}/5</b>anomalies</div><div><b>${S.feats.size}/16</b>feats</div>
  <div><b>${S.modules.size}/8</b>modules</div><div><b>${mins}m</b>voyage</div></div>
  <p class="sub">${won?'Every charted world now has a light to steer by. The Tide turns back, hungry and empty.':'The log survives. Somewhere, another cartographer reads it and sails east.'}</p>
  <button class="btn" onclick="location.reload()">↻ NEW VOYAGE</button>`);
 S.mode='over';updateHUD();
}

addEventListener('keydown',e=>{S.keys[e.key.toLowerCase()]=true;
 if(e.key===' ')e.preventDefault();
 if(S.mode==='title'&&(e.key==='Enter')){$('startBtn')&&$('startBtn').click();return;}
 if(e.key.toLowerCase()==='p'&&S.mode==='play'){S.paused=!S.paused;banner(S.paused?'⏸ PAUSED':'▶ RESUMED');}
 if(e.key.toLowerCase()==='m'){S.muted=!S.muted;toast(S.muted?'🔇 muted':'🔊 sound on');}
 if(e.key.toLowerCase()==='r')location.reload();
 if(S.mode!=='play')return;
 if(e.key.toLowerCase()==='e'&&S.near&&!S.near.scanned)scanPlanet(S.near);
 if(e.key.toLowerCase()==='f'){
  if(dist(S.ship,BEACON)<150){const need=S.modules.has(7)?6:8;
   if(chartedCount()>=need)endGame(true,'You lit the Beacon with '+chartedCount()+' worlds on the chart.');
   else toast('★ Beacon needs '+need+' charted worlds — you have '+chartedCount());}
  else if(S.near){if(!S.near.scanned)toast('Scan first — press E in orbit');else landChoices(S.near);}}
});
addEventListener('keyup',e=>S.keys[e.key.toLowerCase()]=false);
cv.addEventListener('click',e=>{if(S.mode!=='play')return;const r=cv.getBoundingClientRect();
 const wx=S.cam.x+(e.clientX-r.left)*(cv.width/r.width),wy=S.cam.y+(e.clientY-r.top)*(cv.height/r.height);
 let best=null,bd=1e9;for(const p of PLANETS){if(p.eaten)continue;const d=Math.hypot(p.x-wx,p.y-wy);if(d<bd){bd=d;best=p;}}
 if(best&&bd<220){S.course=best;log('Autopilot course set: <b>'+(best.charted?best.name:'uncharted world')+'</b>.');beep(440,.1);}
 else S.course={x:wx,y:wy,name:'waypoint'};});
function step(dt){
 if(params.get('shot')&&!params.get('selftest'))return;
 if(S.mode!=='play'||S.paused||S.over)return;
 S.t+=dt;S.day=1+Math.floor(S.t/45);
 const sh=S.ship,k=S.keys;
 let ax=0,ay=0;const thrust=(S.modules.has(0)?235:175);
 if(k['w']||k['arrowup'])ay-=1;if(k['s']||k['arrowdown'])ay+=1;
 if(k['a']||k['arrowleft'])ax-=1;if(k['d']||k['arrowright'])ax+=1;
 const boost=(k['shift'])&&S.fuel>0;
 if(ax||ay){const m=Math.hypot(ax,ay);ax/=m;ay/=m;S.course=null;
  sh.vx+=ax*thrust*(boost?2.1:1)*dt;sh.vy+=ay*thrust*(boost?2.1:1)*dt;
  S.fuel=Math.max(0,S.fuel-dt*(boost?7:1.6));
  if(boost&&Math.random()<.7)S.particles.push({x:sh.x-ax*16,y:sh.y-ay*16,vx:-ax*160,vy:-ay*160,life:.4,c:'#7dd3fc'});}
 else if(S.course){const dx=S.course.x-sh.x,dy=S.course.y-sh.y,d=Math.hypot(dx,dy);
  if(d<70){sh.vx*=.94;sh.vy*=.94;if(d<46)S.course=null;}
  else{sh.vx+=dx/d*thrust*.85*dt;sh.vy+=dy/d*thrust*.85*dt;S.fuel=Math.max(0,S.fuel-dt*1.1);}}
 if(k[' ']){sh.vx*=.90;sh.vy*=.90;}
 if(S.fuel<=0){sh.vx*=.995;sh.vy*=.995;}
 for(const w of WELLS){const dx=w.x-sh.x,dy=w.y-sh.y,d2=dx*dx+dy*dy,d=Math.sqrt(d2);
  if(d<w.r+260){const g=w.mass/Math.max(d2,9000);sh.vx+=dx/d*g*dt*8;sh.vy+=dy/d*g*dt*8;
   if(d<w.r+120&&Math.hypot(sh.vx,sh.vy)>300&&!w._cd){w._cd=6;S.slings++;feat('Slingshot!');
    S.data+=8;log('Gravity slingshot around <b>'+w.name+'</b>! +8◉, speed '+Math.round(Math.hypot(sh.vx,sh.vy))+'.','gold');beep(1200,.3,'sine',.07);}
   if(d<w.r*.8)damage(14*dt,'Too close to '+w.name+'.');}
  if(w._cd)w._cd-=dt;}
 sh.x=clamp(sh.x+sh.vx*dt,30,WORLD.w-30);sh.y=clamp(sh.y+sh.vy*dt,30,WORLD.h-30);
 sh.vx*=.992;sh.vy*=.992;
 if(Math.hypot(sh.vx,sh.vy)>8)sh.ang=Math.atan2(sh.vy,sh.vx);
 S.tide+=dt*14;
 if(sh.x<S.tide+40){feat('Void Grazer');damage(dt*(S.modules.has(6)?2.4:6),'The Void Tide is eating your hull! Fly east!');}
 for(const p of PLANETS){if(!p.eaten&&p.x<S.tide){p.eaten=true;
   if(p.charted){S.data+=10;log('The Tide ate <b>'+p.name+'</b> — but your chart survives. +10◉ memorial data.','gold');}
   else log('🌑 <b>'+p.name+'</b> was eaten UNCHARTED. That page of the map is blank forever.','bad');}}
 for(const a of ANOMALIES){if(!a.found&&dist(sh,a)<90){a.found=true;S.anomalies++;S.score+=200;S.data+=20;S.crystal+=2;
   banner('✦ ANOMALY — '+a.name);log('Anomaly found: <b>'+a.name+'</b>. +20◉ +2◆.','gold');beep(1040,.35,'triangle',.08);
   feat('Anomaly Hunter');checkContracts();}}
 for(const b of BELTS){if(Math.hypot(sh.x-b.x,sh.y-b.y)<b.r+12&&Math.hypot(sh.vx,sh.vy)>160&&!b._hit){b._hit=1;damage(3,'Asteroid strike in the Glass Field.');}}
 S.near=null;let nd=1e9;
 for(const p of PLANETS){if(p.eaten)continue;const d=dist(sh,p);if(d<p.r+95&&d<nd){nd=d;S.near=p;}}
 if(S.scan){const p=S.scan.p;
  if(dist(sh,p)>p.r+120){S.scan=null;toast('Scan lost — stay in orbit');}
  else{S.scan.t+=dt;if(S.scan.t>=S.scan.need){S.scan=null;finishScan(p);}}}
 if(S.t>150)feat('Tide Survivor');
 S.particles=S.particles.filter(pt=>(pt.life-=dt)>0);
 for(const pt of S.particles){pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;}
 S.cam.x=clamp(sh.x-cv.width/2,0,WORLD.w-cv.width);S.cam.y=clamp(sh.y-cv.height/2,0,WORLD.h-cv.height);
 if(toastTimer>0&&(toastTimer-=dt)<=0)$('toast').style.display='none';
 if(bannerTimer>0&&(bannerTimer-=dt)<=0)$('banner').style.display='none';
 updateHUD();
}
function drawPlanet(p,t){
 const x=p.x-S.cam.x,y=p.y-S.cam.y;if(x<-160||y<-160||x>cv.width+160||y>cv.height+160)return;
 if(p.eaten){ctx.fillStyle='rgba(120,40,160,.25)';ctx.beginPath();ctx.arc(x,y,p.r,0,7);ctx.fill();
  ctx.fillStyle='#c084fc';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('🌑 eaten',x,y+4);return;}
 const ty=TYPES[p.type];
 const glow=ctx.createRadialGradient(x,y,p.r*.4,x,y,p.r*2.1);
 glow.addColorStop(0,ty.c1+'55');glow.addColorStop(1,'transparent');
 ctx.fillStyle=glow;ctx.beginPath();ctx.arc(x,y,p.r*2.1,0,7);ctx.fill();
 const g=ctx.createRadialGradient(x-p.r*.4,y-p.r*.4,p.r*.15,x,y,p.r);
 g.addColorStop(0,ty.c1);g.addColorStop(1,ty.c2);
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,p.r,0,7);ctx.fill();
 ctx.save();ctx.beginPath();ctx.arc(x,y,p.r,0,7);ctx.clip();
 ctx.fillStyle='rgba(255,255,255,.20)';
 for(let i=0;i<4;i++){const yy=y-p.r+((i*17+p.phase*9)%(p.r*2));ctx.fillRect(x-p.r,yy,p.r*2,3+((i*7)%5));}
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.arc(x+p.r*.55,y+p.r*.2,p.r*.95,0,7);ctx.fill();ctx.restore();
 if(p.ring){ctx.strokeStyle='rgba(255,230,160,.75)';ctx.lineWidth=4;ctx.beginPath();
  ctx.ellipse(x,y,p.r*1.65,p.r*.42,-.35,0,7);ctx.stroke();}
 if(p.moon){const mx=x+Math.cos(t*.5+p.phase)*(p.r+22),my=y+Math.sin(t*.5+p.phase)*(p.r*.55+12);
  ctx.fillStyle='#cbd5e1';ctx.beginPath();ctx.arc(mx,my,6,0,7);ctx.fill();}
 if(p.type==='station'){ctx.strokeStyle='#e2e8f0';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,p.r+9,t*.4,t*.4+4.4);ctx.stroke();
  ctx.fillStyle='#ffd76a';ctx.font='15px sans-serif';ctx.textAlign='center';ctx.fillText('⚓',x,y+5);}
 ctx.setLineDash([5,6]);ctx.strokeStyle=S.near===p?'#ffd76a':'rgba(140,180,255,.4)';ctx.lineWidth=S.near===p?2.4:1.2;
 ctx.beginPath();ctx.arc(x,y,p.r+34+Math.sin(t*3+p.phase)*3,0,7);ctx.stroke();ctx.setLineDash([]);
 ctx.textAlign='center';
 ctx.font='bold 13px sans-serif';ctx.fillStyle=p.charted?'#ffe9a8':'#dbe7ff';
 ctx.fillText((p.charted?'🪐 ':p.scanned?'◉ ':'❔ ')+(p.charted||p.scanned?p.name:'Uncharted'),x,y-p.r-16);
 ctx.font='11px sans-serif';ctx.fillStyle='#9db8e8';
 ctx.fillText(ty.label+(p.landed?' · landed ✓':''),x,y+p.r+20);
 if(S.scan&&S.scan.p===p){ctx.strokeStyle='#37c978';ctx.lineWidth=4;ctx.beginPath();
  ctx.arc(x,y,p.r+44,-1.57,-1.57+6.28*(S.scan.t/S.scan.need));ctx.stroke();}
}
function draw(t){
 ctx.fillStyle='#04050d';ctx.fillRect(0,0,cv.width,cv.height);
 ctx.save();
 if(S.shake>0){ctx.translate((Math.random()-.5)*S.shake,(Math.random()-.5)*S.shake);S.shake*=.88;}
 for(const n of NEBULAE){const x=n.x-S.cam.x*.85,y=n.y-S.cam.y*.85;
  const g=ctx.createRadialGradient(x,y,10,x,y,n.r);
  g.addColorStop(0,`hsla(${n.hue},85%,60%,.20)`);g.addColorStop(1,'transparent');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,n.r,0,7);ctx.fill();}
 for(const s of STARS){const x=s.x-S.cam.x,y=s.y-S.cam.y;if(x<0||y<0||x>cv.width||y>cv.height)continue;
  ctx.globalAlpha=.45+.55*Math.abs(Math.sin(t*1.4+s.tw));ctx.fillStyle='#e8f1ff';
  ctx.beginPath();ctx.arc(x,y,s.s,0,7);ctx.fill();}
 ctx.globalAlpha=1;
 const tideX=S.tide-S.cam.x;
 if(tideX>-80){const g=ctx.createLinearGradient(tideX-160,0,tideX+30,0);
  g.addColorStop(0,'rgba(88,28,135,.96)');g.addColorStop(.8,'rgba(147,51,234,.55)');g.addColorStop(1,'transparent');
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(tideX,0);
  for(let y=0;y<=cv.height;y+=28)ctx.lineTo(tideX+Math.sin(y*.03+t*2.4)*22,y);
  ctx.lineTo(0,cv.height);ctx.fill();
  ctx.fillStyle='#f0abfc';ctx.font='bold 15px sans-serif';ctx.textAlign='left';
  if(tideX>60)ctx.fillText('🌑 VOID TIDE',Math.max(8,tideX-150),28);}
 for(const b of BELTS){const x=b.x-S.cam.x,y=b.y-S.cam.y;if(x<-30||y<-30||x>cv.width+30||y>cv.height+30)continue;
  ctx.save();ctx.translate(x,y);ctx.rotate(b.rot);ctx.fillStyle='#8b93a7';
  ctx.beginPath();ctx.moveTo(-b.r,0);ctx.lineTo(0,-b.r*.7);ctx.lineTo(b.r,0);ctx.lineTo(0,b.r*.7);ctx.fill();ctx.restore();}
 for(const w of WELLS){const x=w.x-S.cam.x,y=w.y-S.cam.y;
  const g=ctx.createRadialGradient(x,y,4,x,y,w.r*2.6);
  g.addColorStop(0,w.c);g.addColorStop(.35,w.c+'88');g.addColorStop(1,'transparent');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,w.r*2.6,0,7);ctx.fill();
  ctx.fillStyle=w.name.includes('Maw')?'#0a0018':w.c;ctx.beginPath();ctx.arc(x,y,w.r*.62,0,7);ctx.fill();
  ctx.strokeStyle=w.c;ctx.lineWidth=2;ctx.setLineDash([4,7]);ctx.beginPath();ctx.arc(x,y,w.r+70,t*.3,t*.3+5.4);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#ffe9a8';ctx.font='bold 12px sans-serif';ctx.textAlign='center';
  ctx.fillText('🌀 '+w.name+' — slingshot!',x,y-w.r-14);}
 const bx=BEACON.x-S.cam.x,by=BEACON.y-S.cam.y;
 const bg=ctx.createRadialGradient(bx,by,4,bx,by,110);
 bg.addColorStop(0,'rgba(255,215,106,.9)');bg.addColorStop(1,'transparent');
 ctx.fillStyle=bg;ctx.beginPath();ctx.arc(bx,by,110,0,7);ctx.fill();
 ctx.fillStyle='#ffd76a';ctx.font='34px sans-serif';ctx.textAlign='center';ctx.fillText('★',bx,by+12);
 ctx.font='bold 13px sans-serif';ctx.fillText('THE BEACON',bx,by-34);
 ctx.font='11px sans-serif';ctx.fillStyle='#ffe9a8';
 ctx.fillText('light it with '+(S.modules.has(7)?6:8)+' charted worlds',bx,by+34);
 for(const a of ANOMALIES){const x=a.x-S.cam.x,y=a.y-S.cam.y;if(x<-60||y<-60||x>cv.width+60||y>cv.height+60)continue;
  ctx.fillStyle=a.found?'#37c978':'#f0abfc';ctx.font='20px sans-serif';ctx.textAlign='center';
  ctx.fillText(a.found?'✦':'?',x,y+Math.sin(t*2+a.phase)*5);
  ctx.font='11px sans-serif';ctx.fillStyle='#e9d5ff';ctx.fillText(a.found?a.name:'anomaly signal',x,y+24);}
 for(const p of PLANETS)drawPlanet(p,t);
 if(S.course){ctx.strokeStyle='rgba(125,211,252,.8)';ctx.setLineDash([6,6]);ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(S.ship.x-S.cam.x,S.ship.y-S.cam.y);
  ctx.lineTo(S.course.x-S.cam.x,S.course.y-S.cam.y);ctx.stroke();ctx.setLineDash([]);}
 for(const pt of S.particles){ctx.globalAlpha=pt.life*2;ctx.fillStyle=pt.c;
  ctx.beginPath();ctx.arc(pt.x-S.cam.x,pt.y-S.cam.y,3,0,7);ctx.fill();}
 ctx.globalAlpha=1;
 const sx=S.ship.x-S.cam.x,sy=S.ship.y-S.cam.y;
 ctx.save();ctx.translate(sx,sy);ctx.rotate(S.ship.ang);
 ctx.fillStyle='#f8fafc';ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(-13,-11);ctx.lineTo(-7,0);ctx.lineTo(-13,11);ctx.fill();
 ctx.fillStyle='#e5484d';ctx.beginPath();ctx.moveTo(2,-4);ctx.lineTo(-13,-16);ctx.lineTo(-8,-3);ctx.fill();
 ctx.beginPath();ctx.moveTo(2,4);ctx.lineTo(-13,16);ctx.lineTo(-8,3);ctx.fill();
 ctx.fillStyle='#38bdf8';ctx.beginPath();ctx.arc(6,0,4.5,0,7);ctx.fill();
 ctx.fillStyle='#ffd76a';ctx.beginPath();ctx.arc(-11,0,3.5+Math.sin(t*18)*1.2,0,7);ctx.fill();
 ctx.restore();
 ctx.fillStyle='#fff';ctx.font='bold 11px sans-serif';ctx.textAlign='center';
 ctx.fillText('▼ YOU · '+Math.round(Math.hypot(S.ship.vx,S.ship.vy))+' u/s',sx,sy-26);
 ctx.restore();
 drawMini();
}
function drawMini(){
 const W=mini.width,H=mini.height,sx=W/WORLD.w,sy=H/WORLD.h;
 mctx.fillStyle='#04050d';mctx.fillRect(0,0,W,H);
 mctx.fillStyle='rgba(147,51,234,.55)';mctx.fillRect(0,0,Math.max(0,S.tide*sx),H);
 for(const p of PLANETS){mctx.fillStyle=p.eaten?'#581c87':p.charted?'#ffd76a':'#7d93c4';
  mctx.beginPath();mctx.arc(p.x*sx,p.y*sy,p.charted?3.4:2.6,0,7);mctx.fill();}
 mctx.fillStyle='#ffd76a';mctx.font='13px sans-serif';mctx.fillText('★',BEACON.x*sx-6,BEACON.y*sy+5);
 mctx.fillStyle='#fff';mctx.beginPath();mctx.arc(S.ship.x*sx,S.ship.y*sy,3.6,0,7);mctx.fill();
 mctx.strokeStyle='rgba(140,180,255,.6)';mctx.strokeRect(S.cam.x*sx,S.cam.y*sy,cv.width*sx,cv.height*sy);
}
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;step(dt);draw(now/1000);requestAnimationFrame(frame);}
newGame();titlePanel();requestAnimationFrame(frame);
/* Screenshot staging + self-test (real game state, deterministic) */
function stage(shot){
 hidePanel();S.mode='play';
 S.contracts=[{kind:'chart',need:2,label:'Chart 2 new worlds',pay:70,base:5,done:false},
  {kind:'anomaly',need:1,label:'Find 1 anomaly',pay:110,base:1,done:false},
  {kind:'crystal',need:6,label:'Deliver 6 ◆ crystal (auto-sold)',pay:90,base:5,done:false}];
 const chart=(p,landed)=>{p.charted=p.scanned=true;p.landed=!!landed;};
 if(shot==='title'){S.ship.x=760;S.ship.y=760;S.cam.x=330;S.cam.y=450;titlePanel();return;}
 if(shot==='play'){
  PLANETS.slice(0,7).forEach((p,i)=>chart(p,i%2===0));
  ANOMALIES[0].found=ANOMALIES[1].found=true;S.anomalies=2;
  S.fuel=72;S.hull=88;S.crystal=11;S.data=96;S.credits=145;S.score=1840;S.day=4;S.tide=520;
  S.modules=new Set([0,2,4]);S.feats=new Set(['First Chart','5 Worlds','Slingshot!','Void Grazer','Anomaly Hunter','Contract x3']);S.contractsDone=2;
  S.ship.x=1280;S.ship.y=500;S.scan={p:PLANETS[6],t:.7,need:1};S.ship.vx=120;S.ship.vy=-40;S.near=PLANETS[6];S.course=PLANETS[7];
  S.log=[{msg:'<b>Amethyst Reach</b> charted: Crystal world. +16◉ survey data.',cls:'good',day:4},
   {msg:'Gravity slingshot around <b>Solenne Star</b>! +8◉, speed 342.',cls:'gold',day:4},
   {msg:'Anomaly found: <b>Singing Nebula</b>. +20◉ +2◆.',cls:'gold',day:3},
   {msg:'Contract fulfilled: Chart 2 new worlds. <b>+70◎</b>',cls:'good',day:3},
   {msg:'🌑 <b>Pelluna</b> eaten — but your chart survives. +10◉ memorial data.',cls:'gold',day:3},
   {msg:'Module installed: <b>Crystal Drill</b>.',cls:'gold',day:2},
   {msg:'Landed on <b>Mirelle</b>: +4◆ crystal hauled aboard.',cls:'good',day:2}];
  PLANETS[0].eaten=true;renderLog();banner('🗺 CHARTED — Amethyst Reach  (7/14)');
 }
 if(shot==='shop'){
  PLANETS.slice(0,9).forEach((p,i)=>chart(p,i%2===0));
  S.fuel=41;S.hull=63;S.crystal=14;S.data=151;S.credits=230;S.score=2960;S.day=6;S.tide=1050;
  S.modules=new Set([0,1,2,4]);S.maxFuel=160;S.fuel=101;S.feats=new Set(['First Chart','5 Worlds','Slingshot!','Void Grazer','Anomaly Hunter','Crystal Baron','Contract x3','Hot Landing','Archive Reader','Tide Survivor']);S.anomalies=3;PLANETS[11].charted=PLANETS[11].scanned=true;
  S.ship.x=1950;S.ship.y=380;S.near=PLANETS[11];
  S.log=[{msg:'Docked at <b>Port Meridian</b>. Eight worlds charted — Beacon ready.',cls:'gold',day:6},
   {msg:'<b>The Hollow Archive</b> charted: Ruin world. +32◉.',cls:'good',day:6},
   {msg:'Deep survey: the archive hums your name back.',cls:'good',day:5},
   {msg:'Contract fulfilled: Find 1 anomaly. <b>+110◎</b>',cls:'good',day:5}];
  renderLog();shop(PLANETS[11]);
 }
 if(shot==='end'){
  PLANETS.slice(0,12).forEach((p,i)=>chart(p,true));
  S.fuel=58;S.hull=91;S.crystal=9;S.data=264;S.credits=310;S.score=5120;S.day=8;S.tide=1750;
  S.modules=new Set([0,1,2,3,4,6]);S.maxFuel=160;S.fuel=118;S.started=performance.now()-7.4*60000;S.feats=new Set(['First Chart','5 Worlds','10 Worlds','Slingshot!','Void Grazer','Anomaly Hunter','Crystal Baron','Contract x3','Hot Landing','Archive Reader','Tide Survivor']);S.anomalies=4;
  S.ship.x=2400;S.ship.y=760;
  S.log=[{msg:'★ <b>The Beacon burns.</b> Twelve worlds have a light to steer by.',cls:'gold',day:8},
   {msg:'<b>Verdance</b> charted: Jungle world. +24◉.',cls:'good',day:8},
   {msg:'Anomaly found: <b>Mirror Comet</b>. +20◉ +2◆.',cls:'gold',day:7}];
  renderLog();S.over=false;endGame(true,'You lit the Beacon with 12 worlds on the chart, ahead of the Tide.');
 }
 S.cam.x=clamp(S.ship.x-cv.width/2,0,WORLD.w-cv.width);
 S.cam.y=clamp(S.ship.y-cv.height/2,0,WORLD.h-cv.height);
 updateHUD();draw(2.5);
}
if(params.get('shot'))stage(params.get('shot'));
if(params.get('selftest')){
 hidePanel();S.mode='play';const R=[];
 R.push(['14 planets',PLANETS.length===14]);R.push(['5 anomalies',ANOMALIES.length===5]);
 R.push(['8 modules',MODULES.length===8]);R.push(['16 feats',FEATS.length===16]);
 S.ship.x=PLANETS[0].x+60;S.ship.y=PLANETS[0].y;step(.016);
 R.push(['near detection',S.near===PLANETS[0]]);
 scanPlanet(PLANETS[0]);for(let i=0;i<140;i++)step(.016);
 R.push(['scan charts planet',PLANETS[0].charted&&S.data>0]);
 const c0=S.crystal;resolveLanding(PLANETS[0],'0');R.push(['landing yields crystal',S.crystal>c0]);
 S.tide=PLANETS[1].x+10;step(.016);R.push(['tide eats planet',PLANETS[1].eaten]);
 S.ship.x=ANOMALIES[0].x;S.ship.y=ANOMALIES[0].y;step(.016);R.push(['anomaly found',ANOMALIES[0].found]);
 const pass=R.every(r=>r[1]);
 document.title=(pass?'SELFTEST PASS ':'SELFTEST FAIL ')+R.map(r=>(r[1]?'✓':'✗')+r[0]).join(' ');
 const d=document.createElement('div');d.id='selftest';d.textContent=document.title;document.body.appendChild(d);
}
