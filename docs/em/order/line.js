'use strict';
// Одна временная шкала для живого просмотра, перемотки и экспорта.
function kitchenFilm(order, name, no, seed, canvas) {
 const {sin,cos,PI,sqrt,min,max,abs,pow,floor,round}=Math, TAU=PI*2;
 const sat=x=>max(0,min(1,x)), ease=x=>(x=sat(x),x*x*(3-2*x)), lerp=(x,y,t)=>x+(y-x)*t;
 function random(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
 const art={serve:'img/serve.webp'},shots=[],layers=new Map(),stash=new Map();
 let totalTime=0;
 const add=(len,s)=>{const section={...s,start:totalTime,duration:len,end:totalTime+len};totalTime+=len;shots.push(section);return section};
 const chosen=portions(order),bowls=order.bowls, count=bowls.length,guestLabel=name.trim()||'Гость';
 const bag=[],steps=bowls.map(b=>ids(b)), solids=i=>![8,9,10,15].includes(i), puree=i=>i===0||i===12;
 const activeSlots=[...new Set(steps.flat())];
 if(count){
  Object.assign(art,{steel:'img/steel.webp',line:'img/line.webp',bowl:'img/bowl.webp'});
  add(2.35,{type:'start',headline:'Открытая кухня',detail:'16 ингредиентов · Ваш выбор подсвечен'});
 }
 const spin=random(seed);
 const templates=[['Ем как','вижу.'],['Как хочу,','так и ем.'],['Ем как','чувствую.']];
 const meals=bowls.map((b,n)=>{
  const rows=steps[n],normal=original(b),slogan=normal&&n===0?b.r:floor(spin()*3);
  const caption=count>1?'Боул '+(n+1)+' из '+count+' · '+title(b):title(b);
  bag.push({n});
  const targets=anchors(b,rows);
  const begin=totalTime;
  const phases=rows.map((id,j)=>{
   art['f'+id]=foodImg(id);
   const grams=b.q[id],length=(solids(id)?1.86:2.04)+min(.7,grams/foods[id].step*.125);
   const s=add(length+.70,{type:'stage',n,b,id,j,grams,where:targets[j],length,
    headline:foods[id].name+' · '+grams+' г',detail:caption+'   /   '+String(j+1).padStart(2,'0')+' из '+String(rows.length).padStart(2,'0')});
   return s;
  });
  const end=totalTime;
  if(normal&&b.r===1){
   art.pour='img/pour.webp';
   add(1.45,{type:'macro',headline:'Домашний обед',detail:'Грибной соус · последний штрих'});
  }else add(1.2,{type:'hero',n,b,headline:title(b)+' · '+stats(b).grams+' г',detail:'Боул собран'});
  return {b,n,slogan,phases,begin,end};
 });
 let nextPrint=meals.length?(meals[0].slogan+1+floor(spin()*2))%3:floor(spin()*3);
 for(const e of chosen){
  if(dessert(e))art.desserts='img/desserts.webp';
  else art['x'+e.id]=cafeImg(e.photo);
  const units=order.extra[e.id];
  const print=nextPrint;
  for(let k=0;k<units;k++){
   bag.push({e,print:nextPrint});
   if(dessert(e))nextPrint=(nextPrint+1+floor(spin()*2))%3;
  }
  add(dessert(e)?2.35:1.7,{type:'extra',e,units,print,headline:e.name+(units>1?' × '+units:''),detail:drink(e)?'Бар · '+e.unit:dessert(e)?'Десерт с витрины · '+e.unit:'Салат · '+e.unit});
 }
 const trays=[];
 while(bag.length)trays.push(bag.splice(0,3));
 trays.forEach((items,k)=>{
  const multiple=trays.length>1;
  add(k===trays.length-1?3.65:2.25,{type:'out',items,k,headline:multiple?'Поднос '+(k+1)+' из '+trays.length:'Заказ готов',detail:'Выдача · '+guestLabel});
 });
 function get(t){return shots.find(s=>s.end>t)||shots[shots.length-1]}
 function anchors(b,rows){
  const separate=rows.filter(i=>solids(i)&&i!==14),meat=separate.find(i=>foods[i].group===1);
  const base=separate.some(i=>foods[i].group===0),other=separate.filter(i=>foods[i].group>1);
  const map={};
  separate.forEach((id,j)=>{
   if(separate.length===1)map[id]=[0,0,1];
   else if(separate.length<=3&&base&&separate.filter(i=>foods[i].group===0).length===1){
    if(foods[id].group===0)map[id]=[-124,62,.9];
    else if(id===meat)map[id]=[112,18,.91];
    else if(meat!==undefined)map[id]=[-93,-165,.8];
    else map[id]=other.length===1?[97,-74,1]:[other.indexOf(id)===0?-95:127,-100,.78];
   }else{
    const a=(j+.34)/separate.length*TAU+PI/2;
    map[id]=[175*cos(a),166*sin(a),min(1,1.45/sqrt(separate.length))];
   }
  });
  return rows.map(i=>map[i]||(meat!==undefined?[map[meat][0],map[meat][1],.8]:[0,-5,1]));
 }
 function grad(c,x,y,x2,y2,stops){
  const g=c.createLinearGradient(x,y,x2,y2);stops.forEach(([v,color])=>g.addColorStop(v,color));return g;
 }
 function oval(c,x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();
 }
 function soft(c,x,y,w,h,color,alpha=1){
  c.save();c.globalAlpha*=alpha;c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(.52,color+'a0');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 function cached(id,w,h,paint){
  if(!stash.has(id)){const a=canvas(w,h);paint(a.getContext('2d'));stash.set(id,a)}
  return stash.get(id);
 }
 function drawLogo(c,k){
  c.save();c.textAlign='center';c.textBaseline='alphabetic';
  const words=templates[k];c.font='700 '+[106,99,90][k]+'px Manrope, Arial, sans-serif';
  words.forEach((line,i)=>{
   const full=c.measureText(line).width;
   let x=-full/2;
   for(let j=0;j<line.length;j++){
    const w=c.measureText(line[j]).width;
    const a=(x+w/2)/515;
    c.save();c.translate(624+515*sin(a),838+i*108-106*(1-cos(a)));
    c.transform(cos(a),-.21*sin(a),-sin(a)*.07,1,0,0);
    c.fillStyle=k===1?i===1&&(j===6||j===7)?'#a03c1b':'#1f120c':i===0&&j<2?'#a03c1b':'#1f120c';
    c.fillText(line[j],0,0);c.restore();x+=w;
   }
  });c.restore();
 }
 function shell(c,I,k){
  const body=cached('cup'+k,1254,1254,ctx=>{ctx.drawImage(I.bowl,0,0);drawLogo(ctx,k)});
  c.drawImage(body,-624*.62,-403*.62,1254*.62,1254*.62);
 }
 function cut(c){
  c.beginPath();c.moveTo(-343,-620);c.lineTo(343,-620);c.lineTo(343,4);
  c.bezierCurveTo(343,81,190,138,0,138);c.bezierCurveTo(-190,138,-343,81,-343,4);c.closePath();c.clip();
 }
 function heroShadow(c){
  soft(c,46,421,479,93,'#321305',.59);soft(c,-6,424,321,57,'#301204',.8);soft(c,3,432,278,35,'#260e01',.96);
 }
 function makeParticle(I,id,k){
  const R=random(700*id+k),f=I['f'+id];
  const size=[164,45,52,65,192,148,50,160,108,60,60,60,148,102,72,52][id];
  return cached('piece'+id+'/'+k,size,size,c=>{
   c.scale(size/100,size/100);
   const texture=(x,y,r)=>c.drawImage(f,(x-r)/180*f.width,(y-r)/180*f.height,r*2/180*f.width,r*2/180*f.height,2,2,96,96);
   const frames={4:[[96,54,39],[62,130,36],[96,54,38]],5:[[65,61,43],[119,119,43]],6:[[91,41,15],[74,86,14],[143,103,16]],3:[[55,67,33],[145,107,36]],7:[[44,118,52],[125,45,43]],8:[[105,54,46],[43,113,42]],11:[[95,74,16]],13:[[97,87,31],[37,68,34],[109,21,35],[112,126,30]],14:[[59,74,29],[128,140,28]]};
   const small=id===6||id===13;
   c.translate(50,50);c.beginPath();
   for(let j=0;j<=64;j++){
    const a=j/64*TAU,rad=45+(small?1:2.5)*sin(a*7+k)+(small?.55:1.4)*cos(13*a)+R()*(small?1:3);
    const shape=[3,5,11].includes(id)?.62:1;
    const d=v=>Math.sign(v)*pow(abs(v),shape);
    c.lineTo(rad*d(cos(a)),rad*d(sin(a)));
   }
   c.closePath();c.clip();c.translate(-50,-50);
   if(frames[id])texture(...frames[id][k%frames[id].length]);else texture(90,90,88);
   if(id===1||id===14||id===2||id===3||id===6||id===11){
    const palette={1:['#fffef3','#f3e6cc','#c09a6c'],2:['#e1ae71','#bd743d','#784129'],3:['#bc533c','#771606','#370905'],6:['#c2d83e','#7aaa0e','#264207'],11:['#ffeb77','#ffcb24','#dd7d06'],14:['#fff4c7','#ffdaa2','#b65a17']}[id];
    const glaze=c.createRadialGradient(35,26,3,51,50,52);palette.forEach((p,j)=>glaze.addColorStop(j*.5,p));
    c.globalAlpha=id===6?.62:.86;c.fillStyle=glaze;c.fillRect(0,0,100,100);c.globalAlpha=1;
   }
   const shade=c.createRadialGradient(35,27,2,43,40,59);
   shade.addColorStop(0,'#fff5ca33');shade.addColorStop(.45,'#fff9cb00');shade.addColorStop(.82,'#58270720');shade.addColorStop(1,'#200a01a8');
   c.fillStyle=shade;c.fillRect(0,0,100,100);
   if([3,6,11,13].includes(id))soft(c,34,20,15,9,'#fff9e8',.9);
  })
 }

 // Координаты по глубине проецируются в плоскость эллипса края.
 const height=(m)=>max(-30,116-stats(m.b).grams*.36);
 function bits(s,I){
  const {id,where:[cx,cz,scale],grams:g}=s;
  const key=s.n+'-'+s.j; if(layers.has(key))return layers.get(key);
  const rng=random((s.n+8)*211+45*id+seed),m=meals[s.n];
  const amount=max(1,round(g*[.06,1.64,1.39,.53,.04,.11,1.6,.12,.09,.6,.09,1.07,.055,.25,2,.09][id]));
  const rr=[77,16,12,35,91,65,22,69,12,6,7,23,67,44,26,6][id];
  const list=[],ground=height(m);
  const isBase=foods[id].group===0,beans=[3,6,11].includes(id),protein=foods[id].group===1;
  for(let n=0;n<amount;n++){
   const f=n/amount,s=sqrt(rng()),a=TAU*(.25+n*.382+rng()*.14);
   const factor=scale*min(1.12,sqrt(g/(isBase?190:85))+.18);
   let r=rr*(.86+.22*rng())*min(1,1.26*scale);
   let x=cx+cos(a)*s*(isBase?390:191)*factor,z=cz+sin(a)*s*(isBase?395:190)*factor;
   if(id===4&&amount<=6){
    const pair=[[67,-126],[200,-72],[5,81],[158,165],[-43,-115],[5,191]][n];
    x=cx+(pair[0]-112)*scale/.91;z=cz+(pair[1]-18)*scale/.91;
   }else if(id===5||id===7||id===13){
    x=cx+cos(n*2.4)*sqrt((n+.3)/amount)*212*factor;
    z=cz+sin(n*2.4)*sqrt((n+.3)/amount)*217*factor;
   }
   const d=max(1,Math.hypot(x,z)/(330-r*.8-rng()*29));
   x/=d;z/=d;
   let y=ground+.37*z+55-r*.9-33*(1-s)+11*(rng()-.5);
   if(isBase)y=ground+z*.38+23-52*(1-s)+rng()*14;
   if(beans)y=ground+z*.37+10-f*25-23*(1-s)+rng()*21;
   if(id===14)y=ground+z*.37-48+rng()*20;
   if(id===13||id===7)y-=29;
   if(protein)y+=id===4?42:36;
   if(beans)y+=10;
   if(id===7)y+=48;
   if(id===13)y+=17;
   if(isBase)y+=12;
   if(id===5)y=max(y,-76+z*.18);
   if(id===4)y+=9;
   const rx=r,ry=r*([1,.35,.84,.56,.94,.91,.96,.94,1,.32,1,.8,1,.95,.47,1][id]);
   let rot=(rng()-.5)*([3,1,2,14,5,11].includes(id)?PI:1.75);
   list.push({n,rx,ry,x,z,y,rot,sprite:makeParticle(I,id,n%6),dx:(rng()-.5)*(protein?12:83),spin:(rng()-.5)*4,
     start:amount===1?.19:f*.65*(1+1/amount),bounce:(protein?13:beans?17:6)*(.76+rng()*.42)});
  }
  list.sort((p,q)=>p.z-q.z);
  layers.set(key,list);return list;
 }
 function drawBit(c,p,x,y,rot,land){
  if(land>.1)soft(c,x+p.rx*.09,y+p.ry*.55,p.rx*1.26,p.ry*.77,'#351505',land*.54);
  c.save();c.translate(x,y);c.rotate(rot);c.drawImage(p.sprite,-p.rx,-p.ry,p.rx*2,p.ry*2);c.restore();
 }
 function heap(c,I,s,amount){
  if(amount<=0)return;
  const m=meals[s.n],{id,where:[cx,cz]}=s;
  const z=height(m),g=s.grams*amount;
  const w=min(391,365*sqrt(g/182)),h=w*.455;
  const x=cx*(1-.59*amount),y=z+cz*.33+52+77*(1-amount);
  c.save();c.beginPath();c.ellipse(0,23,343,151,0,0,TAU);c.clip();
  c.save();c.translate(x,y);
  soft(c,14,22,w*1.27,h*1.24,'#522303',.72);
  c.beginPath();
  for(let i=0;i<=192;i++){
   const a=i/192*TAU;
   const r=1+.023*sin(16*a+1)+.012*cos(30*a)+.009*sin(a*58)-.062*sin(a*3+.3);
   c.lineTo(w*r*cos(a),h*r*sin(a));
  }c.closePath();c.clip();
  if(id===1||id===2){
   c.fillStyle=c.createPattern(I['f'+id],'repeat');c.save();c.scale(.47,.42);
   c.fillRect(-1200,-740,2400,1480);c.restore();
  }else c.drawImage(I['f'+id],-w*1.15,-h*1.38,w*2.3,h*2.67);
  const g1=grad(c,0,-h,0,h,[[0,'#fff5d26a'],[.3,'#fff5d214'],[.67,'#a2600322'],[1,'#48230699']]);c.fillStyle=g1;c.fillRect(-w*1.2,-h*1.2,2.4*w,2.4*h);
  c.restore();c.restore();
 }
 function stream(c,id,x,y,top,u){
  const thick=puree(id),color=({0:['#a16522','#f5cf79','#fff2b3','#ffe09a'],12:['#955d34','#eccead','#ffeac2','#e1b582'],8:['#965e31','#e6bd89','#fff2ca','#c49564'],9:['#410904','#722613','#f9b152','#532111'],15:['#8b3d04','#ffb21a','#fff779','#e0720c'],10:['#810d00','#e33909','#ffa13a','#ad2506']})[id];
  const sw=thick?55:12,head=sat(u/.23),tail=sat((u-.69)/.23);
  if(head===0||tail===1)return;
  const cy=f=>lerp(top-16,y+8,f);
  const off=f=>sin(u*14-f*4)*f*(thick?10:2.4);
  const w=f=>sw*(1.32-.68*f+.065*sin(29*f-30*u)+.47*pow(1-f,8)+.55*pow(f,8))*min(1,.11+(f-tail)*19+(tail===0?1:0));
  c.beginPath();
  for(let j=0;j<=36;j++){let f=lerp(tail,head,j/36);c.lineTo(x+off(f)-w(f),cy(f))}
  for(let j=36;j>=0;j--){let f=lerp(tail,head,j/36);c.lineTo(x+off(f)+w(f),cy(f))}
  c.closePath();c.fillStyle=grad(c,x-sw*1.25,0,x+sw*1.25,0,[[0,color[0]],[.14,color[1]],[.32,color[2]],[.64,color[1]],[.93,color[0]],[1,color[3]]]);c.fill();
  c.save();c.clip();
  for(let j=0;j<(thick?95:19);j++){
   const f=(.232*j+u*1.87)%1,xx=x+off(f)+sin(j*73)*w(f);
   oval(c,xx,cy(f),thick?2.6:.9,thick?5:2,j%2?'#fff2c53c':'#67230236');
  }c.restore();
 }
 function sauce(c,I,s,q){
  if(q<=0)return;
  const {id,where:[x,z]}=s, m=meals[s.n],b=m.b;
  const meat=m.phases.find(p=>foods[p.id].group===1),tail=!!meat;
  const y=height(m)+z*.37-(tail?17:22),rx=min(204,123*sqrt(s.grams/30))*sqrt(q),ry=rx*.54;
  c.save();c.translate(x,y);c.beginPath();
  for(let j=0;j<=180;j++){
   const a=j/180*TAU,r=1+.095*sin(a*5+.8)+.05*cos(a*4)+.024*sin(a*19)+.21*pow(max(0,sin(a)),3)*cos(a*9);
   c.lineTo(rx*cos(a)*r,ry*sin(a)*r)
  }
  c.closePath();c.fillStyle='#73431c';c.save();c.shadowColor='#532309a3';c.shadowBlur=9;c.shadowOffsetY=6;c.fill();c.restore();c.clip();
  c.drawImage(I['f'+id],-rx*1.33,-ry*1.45,rx*2.69,ry*2.9);
  soft(c,-rx*.2,-ry*.5,rx,.8*ry,'#fff1c6',.21);soft(c,-8,1,27*q,9*q,'#ffeebd',.72);
  c.restore();
 }
 function contents(c,I,m,t){
  const live=m.phases.find(p=>p.end>t);
  const k=live?live.j:m.phases.length;
  if(k){
   const label=m.n+'/'+k;
   if(!layers.has(label)){
    if(layers.size>18)layers.clear();
    const layer=canvas(736,422),g=layer.getContext('2d');g.translate(368,266);
    drawFill(g,I,{...m,phases:m.phases.slice(0,k)},m.end);
    layers.set(label,layer);
   }
   c.drawImage(layers.get(label),-368,-266);
  }
  if(live)drawFill(c,I,m,t,live);
 }
 function drawFill(c,I,m,t,live){
  const falling=[];c.save();cut(c);
  for(const s of live?[live]:m.phases){
   const u=sat((t-s.start-.35)/s.length);
   if(!u)continue;
   const {id,where:[x,z]}=s;
   const progress=sat((u-.22)/.68),base=foods[id].group===0;
   const hasProtein=m.phases.some(v=>foods[v.id].group===1);
   if(!solids(id)||puree(id)){
    if(puree(id))heap(c,I,s,progress);else sauce(c,I,s,progress);
    if(u<.93)falling.push(()=>stream(c,id,x,height(m)+.37*z+(base?29+73*(1-progress):hasProtein?-17:-22),spout(s,u)-382,u));
   }else{
    if(base)heap(c,I,s,progress);
    for(const p of bits(s,I)){
     const f=(u-p.start)/.23;
     if(f<0)continue;
     if(f>=1){
      const q=sat((f-1)*1.93),hop=sin(PI*q)*p.bounce;
      drawBit(c,p,p.x+(1-q)*p.dx*.15,p.y-hop,p.rot+.13*sin(PI*q),1-hop*.045);
     }else falling.push(()=>{
      const start=spout(s,p.start)-382-p.ry*.77;
      drawBit(c,p,lerp(x+p.dx,p.x,f*(.48+.52*f)),lerp(start,p.y,f*(.15+.85*f)),p.rot+p.spin*(1-f),0)
     });
    }
   }
  }
  falling.forEach(draw=>draw());c.restore();
 }
 function spout(s,u){return 109+42*ease((u+.1)/.15)-42*ease((u-.87)/.15)}
 function nozzle(c,s,x,y){
  const radius=!solids(s.id)?29:puree(s.id)?89:s.id===4?108:98;
  const chrome=[[0,'#43200e'],[.018,'#ecc994'],[.04,'#8e5d37'],[.067,'#fbe0b5'],[.088,'#fff8e4'],[.16,'#ae8055'],[.22,'#5e3921'],[.31,'#ad8c70'],[.4,'#f1d3b2'],[.52,'#c09b78'],[.56,'#79502d'],[.75,'#3a251c'],[.825,'#835f45'],[.89,'#e7bf86'],[.92,'#6f4832'],[.97,'#332114'],[.99,'#c39056'],[1,'#1e0a03']];
  const cylinder=(r,btm,h)=>{
   const g=grad(c,-r,0,r,0,chrome);
   c.fillStyle=g;c.fillRect(-r,btm-h,r*2,h);
   oval(c,0,btm,r,r*.07,g);
   for(let j=0;j<h;j+=2){c.fillStyle=j%8?'#31170916':'#fff6e516';c.fillRect(-r,btm-j,r*2,.86)}
   oval(c,0,btm+1,r*.995,r*.058,'#392212');
   oval(c,0,btm,r*.98,r*.05,'#875630');oval(c,0,btm-1,r*.972,r*.048,'#170e09');
   c.fillStyle=grad(c,0,btm-h,0,btm,[[0,'#130801bd'],[.58,'#27160b15'],[.86,'#30140005'],[.97,'#ffda8c72'],[1,'#0b060193']]);c.fillRect(-r,btm-h,2*r,h);
  };
  c.save();c.translate(x,0);
  cylinder(radius,y,125);cylinder(radius+12,y-21,25);
  cylinder(152,y-40,135);cylinder(166,y-85,22);cylinder(196,43,194);cylinder(272,13,120);
  c.restore();
 }

 function surface(c,I,position){
  const d=1792,offset=(position*942+70)%(d*2);
  for(let j=-1;j<=3;j++){
   const left=j*d-offset;
   if(left>1600||left+d<0)continue;
   c.save();c.translate(left,0);if(j%2){c.translate(d,0);c.scale(-1,1)}
   c.drawImage(I.steel,0,-120,d+1,1024);c.restore();
  }
  c.fillStyle=grad(c,0,0,0,600,[[0,'#1a080381'],[.5,'#25170630'],[1,'#13070008']]);c.fillRect(0,0,1600,600);
 }
 function vapour(c,t,x){
  c.save();c.globalCompositeOperation='screen';
  const a=cached('steam',122,242,g=>soft(g,61,121,60,120,'#ffefda'));
  for(let i=0;i<22;i++){
   const q=(.37*t+.1423*i)%1;
   const dx=sin(i*19.3)*205+q*43*sin(t*2+i)+32*q;
   c.globalAlpha=sin(q*PI)*.023;
   c.drawImage(a,x+dx-44,307-q*234,68+q*80,146+q*80);
  }c.restore();
 }
 function stage(c,I,s,t){
  const m=meals[s.n],time=t-s.start,fi=(time-.35)/s.length;
  const head=1-(1-time/.35)**2,foot=1-(1-(s.end-t)/.35)**2;
  const A=s.j>0&&time<.35?.5*(1-head):0,B=s.j+1<m.phases.length&&s.end-t<.35?.5*(1-foot):0;
  const station=s.j-A+B;
  const ramp=(t-m.begin)/(m.end-m.begin),pick=j=>m.phases[j]?.where[0]||0;
  const center=800+50*sin((ramp-.5)*PI);
  const offset=-1120*(1-ease((t-m.begin)/.34));
  const swing=75*(B-A)*sin((B+A)*TAU);
  const x=center+offset+swing, y=382;
  surface(c,I,station+.12*ramp);
  c.save();c.translate(x,y);
  heroShadow(c);shell(c,I,m.slogan);contents(c,I,m,t);c.restore();
  if(m.b.r!==0)vapour(c,t,x);
  for(let j=s.j-1;j<=s.j+1;j++){
   const p=m.phases[j];if(!p)continue;
   const x1=center+swing+pick(j)+(j-station)*1640;
   if(x1<-276||x1>1876)continue;
   nozzle(c,p,x1,spout(p,(t-p.start-.35)/p.length));
  }
 }
 // Подача одного и того же десерта в крупном плане и на подносе.
 function pastry(c,I,item,x,y,width,close=false){
  const f=item.e.photo,k=item.print;
  const plate=cached('sweet-'+f+'-'+k,620,556,g=>{
   const [px,py]=[[324,587],[929,587],[322,1180],[931,1181]][f];
   const src=I.desserts,sourceX=f%2?627:10;
   const sourceY=py-547;
   g.drawImage(src,sourceX,sourceY,617,551,310+sourceX-px,0,617,551);
   // Распаковка прозрачной текстуры. Удаляем полупрозрачное поле между тайлами.
   const tile=g.getImageData(0,0,620,556);
   for(let i=3;i<tile.data.length;i+=4){
    tile.data[i]=255*sat((tile.data[i]-116)/113);
   }
   g.putImageData(tile,0,0);
   const phrase=templates[k].join(' ');
   g.font='700 48px Manrope, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';
   const glyphs=[...phrase],widths=glyphs.map(ch=>g.measureText(ch).width);
   const len=widths.reduce((a,b)=>a+b,0),scale=min(1,360/len);
   const center=[460,456,469,461][f];
   let u=-len/2;
   glyphs.forEach((ch,i)=>{
    const xx=(u+widths[i]/2)*scale;
    const highlight=k===1?(i===phrase.length-3||i===phrase.length-2):i<2;
    g.save();g.translate(310+xx,center-.00065*xx*xx);
    g.transform(scale,-.0013*xx*scale,0,.78*scale,0,0);
    g.fillStyle=highlight?'#a83d1d':'#21140f';
    g.fillText(ch,0,0);g.restore();u+=widths[i];
   });
  });
  c.save();c.translate(x,y);
  const z=width/600;
  c.scale(z,z*(close?1:.84));
  soft(c,23,-69,326,107,'#552809',close?.42:.51);
  soft(c,3,-65,259,87,'#421a05',.69);
  c.drawImage(plate,-310,-547);
  c.restore();
 }
 // Подсвечиваем станции для всех боулов заказа.
 function kitchenOverview(c,I,d){
  cover(c,I.line);
  const slots=[0,1,2,12,4,5,3,6,7,11,8,9,10,13,14,15];
  const centers=[157,238,320,400,546,627,708,789,935,1017,1098,1180,1328,1410,1493,1576];
  c.save();c.scale(1600/1672,900/941);
  for(const [i,id] of slots.entries()){
   const x=centers[i],j=activeSlots.indexOf(id);
   const a=j<0?0:ease((d-.38-.94*j/activeSlots.length)/.32);
   oval(c,x,612,7,7,'#fce3b8');
   oval(c,x,611,7,7,'#684328');
   oval(c,x,611,5,5,'#432e1d');
   if(a){c.save();c.globalAlpha=a;soft(c,x,611,39,30,'#ffaf44',.57);
    soft(c,x,611,15,15,'#ffbe53');oval(c,x,611,6,6,'#fff5ce');c.restore()}
  }
  c.restore();
 }

 function plate(c,I,item,cx,cy,w){
  const {n,e}=item;
  if(e&&dessert(e)){pastry(c,I,item,cx,cy,w);return}
  c.save();c.translate(cx,cy);
  if(e){
   const f=e.photo,drinkSize=f===6?.52:1;
   const r=drinkSize*w;
   c.scale(r/140,r/140);
   const shift=f===10?-9:f===8||f===9?-7:0;
   soft(c,4,0,f===15?73:43,10,'#461a03',.74);
   c.translate(-70+shift,-(f===15?124:131));
   c.beginPath();
   if(f===15){
    c.moveTo(6,63);c.bezierCurveTo(4,12,136,11,134,61);c.lineTo(121,105);c.bezierCurveTo(98,133,39,133,19,105);
   }else{
    const [x,y,rx,ry,b,rb]=[
     [70,42,47,30,127,31],[69,45,46,27,127,31],[70,44,42,22,126,31],[69,37,37,27,131,30],
     [61,53,47,31,122,37],[61,51,47,30,124,37],[59,48,46,28,121,32],[70,45,46,28,126,30],
     [70,34,38,18,132,32],[70,34,38,18,132,32],[70,34,38,18,132,32]][f-4];
    c.ellipse(x,y,rx,ry,0,PI,TAU);c.lineTo(x+rb,b-12);
    c.bezierCurveTo(x+rb,b+6,x-rb,b+6,x-rb,b-12);c.closePath();
    if(f>=8&&f<=10){
     c.moveTo(x+rx-3,y+13);c.bezierCurveTo(145,y-6,135,96,x+rx-8,100);
     c.lineTo(x+rx-7,92);c.bezierCurveTo(125,89,130,y+8,x+rx-4,y+20);
    }
   }
   c.closePath();c.clip();c.drawImage(I['x'+e.id],0,0,140,140);
  }else{
   const m=meals[n];c.scale(w/729,w/729);c.translate(0,-429);
   heroShadow(c);shell(c,I,m.slogan);contents(c,I,m,m.end);
  }
  c.restore();
 }
 function cover(c,f,w=1600,h=900,x=0,y=0,anchor=.5){
  const ratio=max(w/f.width,h/f.height),W=f.width*ratio,H=f.height*ratio;
  c.drawImage(f,x+(w-W)*.5,y+(h-H)*anchor,W,H);
 }
 function print(c,txt,x,y,sz,col,align='left',limit=1500){
  c.font='700 '+sz+'px Manrope, Arial, sans-serif';c.textAlign=align;c.fillStyle=col;
  c.fillText(txt,x,y,limit);
 }
 function out(c,I,s,t){
  cover(c,I.serve);
  const w=s.items.map(v=>v.e?dessert(v.e)?302:v.e.photo===15?277:193:361);
  const count=w.length,sum=w.reduce((a,b)=>a+b,0)+24*(count-1),sc=min(1,742/sum);
  let x=802-sc*sum/2;
  s.items.forEach((v,k)=>{
   const wd=w[k]*sc;
   plate(c,I,v,x+wd*.5,v.e&&dessert(v.e)?704:666+(k%2?8:0),wd);
   x+=wd+24*sc;
  });
  const q=ease((t-s.start-.27)/.58);
  c.save();c.globalAlpha=q;
  soft(c,802,816,442,84,'#ff9b28',.14);
  c.shadowColor='#f48e34';c.shadowBlur=16;
  const txt=guestLabel+(trays.length>1?'   ·   '+(s.k+1)+' / '+trays.length:'');
  print(c,txt,802,833,50,'#fff3d5','center',710);c.restore();
 }
 function film(ctx,I,t,editorial=false){
  const s=get(t),d=t-s.start,q=sat(d/s.duration);
  ctx.save();ctx.scale(ctx.canvas.width/1600,ctx.canvas.height/900);
  ctx.fillStyle='#281506';ctx.fillRect(0,0,1600,900);
  switch(s.type){
   case 'start':kitchenOverview(ctx,I,d);break;
   case 'macro':{
    cover(ctx,I.pour,1600,900,0,0,.68);
    // Light on the fine trickle in the close-up.
    for(let i=0;i<3;i++){
     const u=(d*1.18+i/3)%1;
     soft(ctx,990+u*2,48+u*185,3,21,'#fff7dd',.58*sin(u*PI));
    }
    soft(ctx,996,241,24+7*sin(11*d),6,'#fff4d2',.29);break;
   }
   case 'stage':stage(ctx,I,s,t);break;
   case 'hero':{
    surface(ctx,I,meals[s.n].phases.length-1+.12);
    const w=729+141*ease(q*1.2);
    plate(ctx,I,{n:s.n},850-50*ease(q*1.2),811,w);
    if(s.b.r!==0)vapour(ctx,t,800);break;
   }
   case 'extra':{
    const cream=grad(ctx,0,0,1450,760,[[0,'#f7e6d2'],[1,'#e2ad84']]);ctx.fillStyle=cream;ctx.fillRect(0,0,1600,900);
    if(dessert(s.e)){
     soft(ctx,1090,411,770,565,'#fff0dc',.45);
     pastry(ctx,I,s,1132,779,796,true);
    }else{
    const a=I['x'+s.e.id];cover(ctx,a,900,900,700,0);
    ctx.fillStyle=grad(ctx,699,0,812,0,[[0,'#edcbac'],[1,'#ebc9aa00']]);ctx.fillRect(698,0,114,900);
    ctx.fillStyle=grad(ctx,0,0,700,0,[[0,'#f7e6d2'],[1,'#edcbac']]);ctx.fillRect(0,0,700,900);
    }
    const shift=28*(1-ease(d/.45));ctx.save();ctx.globalAlpha=ease(d/.34);
    print(ctx,'ЕМ',75,121,58,'#9c3d20');print(ctx,s.detail,75,398+shift,35,'#8e4328');
    const words=s.e.name.length>13?s.e.name.split(/ (.*)/s).slice(0,2):[s.e.name];
    words.forEach((v,i)=>print(ctx,v,70,502+shift+i*78,76,'#301804','left',615));
    if(s.units>1)print(ctx,'× '+s.units,73,686,48,'#933d1e');ctx.restore();break;
   }
   case 'out':out(ctx,I,s,t);break;
  }
  if(editorial&&s.type!=='extra'){
   const left=s.type==='start',finish=s.type==='out',macro=s.type==='macro';
   const a=ease(d/.31)*(finish?1:ease((s.end-t)/.28));
   ctx.save();
   if(!finish&&!left){
    ctx.fillStyle=grad(ctx,0,0,670,0,[[0,'#190a03cb'],[1,'#190a0300']]);ctx.fillRect(0,0,670,900);
   }
   if(!finish&&!left)print(ctx,'ЕМ',66,106,62,'#fff3da');
   ctx.globalAlpha=a;
   const x=65+18*(1-a);
   if(left){
    ctx.fillStyle=grad(ctx,0,677,0,900,[[0,'#20100200'],[1,'#170905bf']]);ctx.fillRect(0,677,1600,223);
    ctx.shadowColor='#391a05';ctx.shadowBlur=9;
    print(ctx,'ЕМ',x,834,54,'#fff7ee');print(ctx,'Открытая кухня',x+134,832,43,'#fff7ee');
    print(ctx,'16 ингредиентов',1535,830,32,'#ffe8be','right');
   }
   else if(finish){
    ctx.shadowColor='#3e1a06';ctx.shadowBlur=16;
    print(ctx,'ЕМ',64,96,62,'#fff3da');
   }else{
    const foodLabel=macro?'Обед собран':s.type==='hero'?title(s.b):foods[s.id].name;
    const portion=macro?stats(meals[0].b).grams:s.type==='hero'?stats(s.b).grams:s.grams;
    const rows=foodLabel.length>14?foodLabel.split(/ (.*)/s).slice(0,2):[foodLabel];
    const label=s.type==='stage'?String(s.j+1).padStart(2,'0')+'    /    '+portion+' г':portion+' г';
    print(ctx,label,x,674-55*(rows.length-1),31,'#ffcf96');
    rows.forEach((txt,i)=>print(ctx,txt,x,744-55*(rows.length-1-i),49,'#fff7ec','left',373));
   }
   ctx.restore();
  }
  ctx.restore();return s;
 }
 return {art,shots,duration:totalTime,get,render:film};
}

