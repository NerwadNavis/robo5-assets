import * as T from './three.module.min.js'
import {software} from './software.js'
import {RoundedBoxGeometry} from './round.js'
const V=(...p)=>new T.Vector3(...p),up=V(0,1,0),pi=Math.PI
const sat=t=>Math.max(0,Math.min(1,t)),S=t=>sat(t)**2*(3-2*sat(t)),mix=(a,b,t)=>a+(b-a)*t
const dark=0x121923,black=0x070c13,metal=0x536272,silver=0xa4b4c1,white=0xf6f6f7,slate=0x27313c
const products=[
 ['ВОДА','РОДНИК','#2a98db','#a1e4ff','water',.373],
 ['СЭНДВИЧ','ИНДЕЙКА','#294e2c','#c5e958','sandwich',.251],
 ['ЦИТРУС','ФРЕШ','#ec7511','#ffb915','orange',.304],
 ['ЙОГУРТ','КИВИ','#008675','#fcffec','yogurt',.201],
 ['МОЛОКО','3,2 %','#284ab7','#f8f3dc','milk',.355],
 ['КОФЕ','ЛАТТЕ','#442315','#dfaa74','can',.241],
 ['СЭНДВИЧ','СЫР','#b0480f','#f7c269','sandwich',.247],
 ['ПЕРСИК','ЧАЙ','#de502a','#ffcc86','tea',.316],
 ['МОРС','КЛЮКВА','#af1647','#fb767f','tea',.29],
 ['КОЛА','CLASSIC','#b81720','#f73622','can',.274]
]
export function createScene(el){
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
 const renderer=context?new T.WebGLRenderer({canvas,context,alpha:true,antialias:true}):software(canvas)
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 renderer.outputColorSpace=T.SRGBColorSpace
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-4,4,2,-2,.01,60)
 function add(p,o,x=0,y=0,z=0){o.position.set(x,y,z);p.add(o);return o}
 const group=(p,...xyz)=>add(p,new T.Group(),...xyz)
 const world=group(scene),shell=group(world),body=group(world)
 scene.add(new T.HemisphereLight(0xe5f2ff,0xa5b9d8,1.63))
 add(scene,new T.DirectionalLight(0xfff8ee,2.15),-4,7,4)
 add(scene,new T.DirectionalLight(0xc8dffe,2.55),4,4,-5)
 add(scene,new T.DirectionalLight(0xfff8ea,1.03),6,2,4)
 const geos=new Map(),mats=new Map()
 function geo(k,fn){if(!geos.has(k))geos.set(k,fn());return geos.get(k)}
 function mat(c){
  if(c.isMaterial)return c
  if(!mats.has(c))mats.set(c,new T.MeshPhongMaterial({color:c,shininess:38,specular:c===silver||c===metal?0x77879a:0x272b35}))
  return mats.get(c)
 }
 const light=c=>new T.MeshBasicMaterial({color:c})
 const lime=light(0xc3ff39),led=light(0xfffbdc),blue=light(0x69fbff)
 function mesh(p,g,c,...xyz){return add(p,new T.Mesh(g,mat(c)),...xyz)}
 function box(p,w,h,d,c,x,y,z,r=0){
  const g=geo('b'+[w,h,d,r],()=>r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d))
  return mesh(p,g,c,x,y,z)
 }
 function cyl(p,r,h,c,x,y,z,n=20,r2=r){
  return mesh(p,geo('c'+[r,h,n,r2],()=>new T.CylinderGeometry(r2,r,h,n,1,false,-pi)),c,x,y,z)
 }
 function texture(w,h,draw,transparent=false){
  const cn=document.createElement('canvas');cn.width=w;cn.height=h
  const g=cn.getContext('2d');draw(g,w,h)
  const map=new T.CanvasTexture(cn)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshBasicMaterial({map,transparent,depthWrite:!transparent})
 }
 function panel(p,w,h,c,x,y,z,ry=0,rx=0){
  const o=mesh(p,geo('p'+[w,h],()=>new T.PlaneGeometry(w,h)),c,x,y,z)
  o.rotation.set(rx,ry,0,'YXZ');return o
 }
 function rect(g,x,y,w,h,c,r=0){g.fillStyle=c;if(!r)g.fillRect(x,y,w,h);else {g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}}
 function circle(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,pi*2);g.fill()}
 function text(g,str,x,y,s,c,align='center',font='Arial'){
  g.fillStyle=c;g.font='bold '+s+'px '+font;g.textAlign=align;g.textBaseline='middle';g.fillText(str,x,y)
 }
 function grad(g,w,h,...stops){const l=g.createLinearGradient(0,0,w,h);stops.forEach((c,i)=>l.addColorStop(i/(stops.length-1),c));return l}
 const shadow=texture(128,128,g=>{
  const s=g.createRadialGradient(64,64,0,64,64,64)
  s.addColorStop(0,'#000000df');s.addColorStop(.45,'#02080c7a');s.addColorStop(1,'#02060d00')
  rect(g,0,0,128,128,s)
 },true)
 const shade=(p,x,y,z,w,d)=>panel(p,w,d,shadow,x,y,z,0,-pi/2)
 shade(world,0,-.06,0,11.9,6.2);shade(world,0,-.04,0,10,5.8)
 const lineGlow=light(0xffcd8a)
 // Sweep a horizontal section around four curved corners. Each segment carries
 // its own continuous UVs, so the grooves and light bands turn with the skin.
 function wrapBand(p,w,d,y0,y1,r,finish,includeCap=false){
  const pts=[],uv=[],faces=[],steps=14
  const corners=[[w/2-r,d/2-r],[w/2-r,-d/2+r],[-w/2+r,-d/2+r],[-w/2+r,d/2-r]]
  let length=0
  for(let i=0;i<=4;i++){
   const [cx,cz]=corners[i%4]
   for(let j=0;j<=(i===4?0:steps);j++){
    const a=(i+j/steps)*pi/2,x=cx+r*Math.sin(a),z=cz+r*Math.cos(a),k=pts.length/3
    if(k){length+=Math.hypot(x-pts[pts.length-3],z-pts[pts.length-1]);faces.push(k-2,k,k-1,k,k+1,k-1)}
    pts.push(x,y0,z,x,y1,z)
    uv.push(length,0,length,1)
   }
  }
  for(let j=0;j<uv.length;j+=2)uv[j]/=length
  if(includeCap)for(let i=3;i<pts.length/3-3;i+=2)faces.push(1,i,i+2)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals()
  return mesh(p,g,finish)
 }
 function grooves(lines){
  return texture(2048,lines*12,(g,w,h)=>{
   rect(g,0,0,w,h,grad(g,w,0,'#29313d','#485360','#171c23','#333b46','#181d24','#11161e','#333b46','#1d242e','#5b6064','#333c44','#1b2229','#48515a'))
   for(let i=0;i<lines;i++){
    const y=i*12
    rect(g,0,y,w,3,'#02040980');rect(g,0,y+3,w,2,'#faf3e73d')
    rect(g,0,y+5,w,2,'#ffffff0f');rect(g,0,y+9,w,3,'#04030460')
   }
   rect(g,0,0,w,h,grad(g,0,h,'#00000000','#00000005','#02030555'))
  })
 }
 const vent=texture(512,256,(g,w,h)=>{
  rect(g,0,0,w,h,grad(g,w,0,'#313c46','#1f2b36','#3f4a55'))
  for(let i=4;i<w;i+=10){rect(g,i,0,5,h,'#090f18');rect(g,i+5,0,1,h,'#63707c')}
 })
 const sign=texture(1024,272,(g,w,h)=>{
  g.font='bold 271px Arial'
  const start=(w-g.measureText('Robo5').width)/2,x=start+g.measureText('Robo').width
  g.shadowBlur=18;g.shadowColor='#e8fffd50'
  for(let i=6;i>=0;i--){
   text(g,'Robo',start+i,151+i,271,i?'#93a0a6':'#ffffff','left')
   text(g,'5',x+i,151+i,271,i?'#68952d':'#c5ff34','left')
  }
 },true)
 const hours=texture(360,128,g=>{text(g,'24/7',180,70,114,'#cbff42')},true)
 const reflection=texture(512,256,(g,w,h)=>{
  const l=g.createLinearGradient(0,0,w,220)
  for(const [a,c] of [[0,'#d5edff2a'],[.1,'#d5edff00'],[.19,'#d5edff02'],[.191,'#d5edff1c'],[.23,'#d5edff03'],[.34,'#d5edff04'],[.73,'#d5edff00'],[.731,'#d5edff13'],[.82,'#d5edff00'],[1,'#d5edff22']])l.addColorStop(a,c)
  rect(g,0,0,w,h,l)
 },true)
 const fascia=grooves(13)
 const trim=grooves(21)
 const wash=texture(256,96,(g,w,h)=>{rect(g,0,0,w,h,grad(g,0,h,'#ffcea000','#f0a15e26','#ffd08996','#ffb96218','#eda25400'))},true)
 const ledWash=texture(256,128,(g,w,h)=>{rect(g,0,0,w,h,grad(g,0,h,'#ffd89c52','#ffb2571c','#ffd49700'))},true)
 wrapBand(body,7.52,3.47,.028,.183,.24,black)
 wrapBand(body,7.56,3.51,.164,.195,.245,lineGlow)
 const skirt=wrapBand(body,7.61,3.56,.194,1.192,.268,trim)
 // Leave an actual cut-out for the doors, including the active lift opening.
 const columns=skirt.geometry.index.array
 skirt.geometry.setIndex(Array.from(columns).slice(0,-6))
 panel(body,7.14,.192,wash,0,.178,1.787)
 panel(body,7.04,.5,ledWash,0,.024,1.99,0,-pi/2)
 const deck=group(body)
 box(body,7.5,.94,2.08,dark,0,.68,-.65)
 box(body,3.85,.94,1.30,dark,-1.825,.68,1.04)
 box(body,2.20,.94,1.30,dark,2.65,.68,1.04)
 box(body,7.5,.106,1.3,slate,0,.304,1.04)
 box(body,1.52,.944,.055,dark,.82,.676,.411)
 box(body,7.43,.055,2.14,slate,0,1.17,-.595)
 box(body,3.81,.055,1.19,slate,-1.81,1.17,1.07)
 box(body,2.175,.055,1.19,slate,2.6275,1.17,1.07)
 box(deck,1.44,.055,1.19,slate,.82,1.17,1.07)
 box(body,7.48,2.26,.13,slate,0,2.23,-1.65)
 wrapBand(shell,7.665,3.616,3.31,3.935,.398,fascia)
 wrapBand(shell,7.678,3.628,3.902,3.94,.405,lime)
 wrapBand(shell,7.664,3.612,3.939,3.978,.396,slate,true)
 wrapBand(shell,7.595,3.563,3.283,3.321,.38,black)
 panel(shell,2.17,.537,sign,2.24,3.605,1.815)
 panel(shell,.53,.186,hours,-2.93,3.602,1.816)
 panel(shell,7.04,.35,ledWash,0,3.128,1.712).renderOrder=8
 for(let i=-3;i<=3;i++)box(shell,.025,.02,2.94,led,i*.967,3.278,0)
 panel(shell,7.31,1.98,reflection,0,2.28,1.714).renderOrder=9
 for(const d of [-1,1]){
  box(shell,.117,2.098,.117,slate,d*3.65,2.247,1.59,.025)
  box(shell,.037,2.04,.028,silver,d*3.57,2.275,1.677)
  box(shell,.013,1.97,.012,led,d*3.535,2.3,1.678)
  box(body,.16,2.18,1,slate,d*3.65,2.25,-1.19,.02)
  panel(body,1,2.13,vent,d*3.732,2.245,-1.19,d*pi/2)
  panel(body,.79,.675,vent,d*3.81,.68,-.83,d*pi/2)
  panel(shell,1.46,.358,sign,d*3.839,3.586,0,d*pi/2)
  panel(shell,2.2,2.02,reflection,d*3.704,2.27,.4,d*pi/2)
  box(shell,7.23,.02,.07,led,0,3.29,d*1.39)
  box(shell,.03,1.98,.047,slate,d*1.73,2.29,1.68)
  panel(shell,2.5,2.71,vent,d*2.14,3.981,0,0,-pi/2)
  box(shell,2.56,.025,.09,metal,d*2.14,3.984,0)
 }
 // Real depth for the front stock. Each bay has a second, illustrated row behind it.
 const pack=products.map(([name,sub,a,b,kind],k)=>texture(512,256,(g,w,h)=>{
  if(kind==='water'||kind==='orange'){
   const aqua=kind==='water'
   rect(g,0,0,w,h,grad(g,w,0,...(aqua?['#7696b0','#d5f5ff','#9fd3ec','#e9f9ff','#b8e4fa','#94c4de','#edfaff','#accade']:['#d6730b','#f79007','#ffbc26','#ffc53c','#ffa415','#ed8306','#f0a012'])))
   rect(g,183,0,9,h,'#ffffff50');rect(g,316,0,5,h,'#ffffff66')
   if(aqua){
    for(let j=0;j<4;j++){
     const y=54*j+35
     rect(g,0,y,w,2,'#608bad33');rect(g,0,y+3,w,3,'#ffffff70')
    }
   }else{
    for(let j=0;j<80;j++)circle(g,Math.sin(j*21.34)*221+248,(j*109)%h,j%3+1,'#ffed9f40')
   }
   return
  }
  const paper=kind==='milk'||kind==='juice'
  rect(g,0,0,w,h,grad(g,0,h,b,a,a))
  for(let j=0;j<6;j++){
   g.save();g.translate(j*138-85,245);g.rotate(-.44)
   rect(g,0,-300,67,440,'#ffffff18');g.restore()
  }
  rect(g,0,11,w,3,'#fff5dfb0');rect(g,0,h-12,w,3,'#fff5dfb0')
  if(paper){circle(g,256,168,62,b);circle(g,256,168,42,'#ffffff61');circle(g,244,156,27,'#ffffff64')}
  else {g.save();g.translate(256,110);g.rotate(-.19);rect(g,-100,-47,200,94,a,16);g.restore()}
  g.shadowColor='#00000050';g.shadowBlur=6
  const sz=paper?Math.min(74,446/name.length):Math.min(48,224/name.length)
  text(g,name,256,paper?66:108,sz,'white')
  text(g,sub,256,paper?177:170,paper?34:18,paper?darkText(a,k):'white')
  g.shadowBlur=0
  if(!paper)for(let i=0;i<26;i++)rect(g,30+i*3,143,i%3?1:2,47,'#ffffffc4')
  rect(g,0,0,w,h,grad(g,w,0,'#06112244','#08112277','#fffcf514','#fff1','#0003','#080e1866'))
 }))
 function darkText(a,k){return k===1||k===4?'#34320f':a}
 const stock=texture(1536,160,(g,w,h)=>{
  rect(g,0,0,w,h,grad(g,0,h,'#e9e4cb','#878375','#403d35','#1e2428','#141923'))
  for(let i=0;i<31;i++){
   const [,,a,b,type]=products[(Math.floor(i/3)+3)%10]
   const x=i*49+9,Y=27+i%3*6
   if(type==='water'||type==='tea'){rect(g,x+9,Y-18,19,31,b,6);rect(g,x+7,Y-19,23,9,a,3)}
   rect(g,x,Y,38,151-Y,b,9);rect(g,x,Y+27,38,55,a,1)
   rect(g,x+4,Y+42,30,8,'#fff9');rect(g,x+5,Y+55,23,3,'#ffefceaa')
   g.save();g.translate(x,0);rect(g,0,Y,38,151-Y,grad(g,37,0,'#01081853','#fff4','#060d1544','#08122199'),8);g.restore()
  }
  rect(g,0,0,w,h,grad(g,0,h,'#fff4','#050c1833','#02050a88'))
 })
 const edge=texture(2048,46,(g,w,h)=>{
  rect(g,0,0,w,h,grad(g,0,h,'#ffffff','#a5afb8','#42484b','#30353a'))
  for(let i=0;i<20;i++){
   const x=i*102.4+23
   rect(g,x,7,54,29,i%5?'#e6e6da':'#ffce43',3)
   text(g,String(59+10*(i%7)),x+21,21,24,'#1c2326')
   rect(g,x+40,12,10,4,'#1c2326');rect(g,x+40,19,10,3,'#1c2326')
  }
 })
 function product(parent,k){
  const [,,a,b,type,h]=products[k],o=group(parent)
  if(type==='sandwich'){
   // Twin triangle halves in a clear-front sleeve, standing vertically.
   const geoFood=geo('bread'+h,()=>{
    const shape=new T.Shape()
    shape.moveTo(-.078,.005);shape.lineTo(.078,.005);shape.lineTo(-.078,h-.005);shape.closePath()
    return new T.ExtrudeGeometry(shape,{depth:.063,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:1})
   })
   for(const z of [-.067,.004])mesh(o,geoFood,0xe0a552,0,0,z)
   const label=geo('label'+k,()=>texture(224,336,(g,w,H)=>{
    rect(g,0,0,w,H,'#e3ebf111')
    g.save()
    g.beginPath();g.moveTo(7,328);g.lineTo(217,328);g.lineTo(7,7);g.closePath();g.clip()
    rect(g,0,0,w,H,'#db9b41')
    rect(g,9,7,208,316,'#fbe6b8')
    g.translate(8,100);g.rotate(-.565)
    const rows=['#d5a05c','#ffebb0','#67a22f','#904528','#f0704a','#efcc72','#ffdfb8','#ac6b35']
    rows.forEach((c,i)=>rect(g,6+7*i,-60,8,380,c))
    for(let i=0;i<32;i++)circle(g,24+Math.sin(i)*3,i*10,5,i%3?'#689c22':'#82a933')
    g.restore()
    rect(g,0,0,w,H,grad(g,w,H,'#ffffff33','#c3d3e511','#ffffff22','#08142133'))
    rect(g,0,120,w,94,a);rect(g,0,114,w,6,b)
    text(g,products[k][0],112,150,33,'#fff')
    text(g,products[k][1],112,188,25,b)
    rect(g,0,325,w,11,a)
   },true))
   panel(o,.163,h,label,0,h/2,.071)
   box(o,.16,h,.01,a,0,h/2,-.072)
   for(const side of [-1,1])box(o,.008,h*.291,.148,a,side*.079,h*.504,0)
   box(o,.16,.01,.15,a,0,.005,0)
  }else if(type==='yogurt'){
   cyl(o,.073,h*.92,pack[k],0,h*.46,0,20,.088)
   cyl(o,.092,.012,white,0,h-.015,0)
   cyl(o,.088,.006,a,0,h-.006,0)
   cyl(o,.044,.004,b,0,h-.001,0)
  }else if(type==='milk'||type==='juice'){
   const ht=h-.041
   box(o,.16,ht,.14,b,0,ht/2,0,.008)
   panel(o,.158,ht-.008,pack[k],0,ht/2,.0705)
   for(const s of [-1,1]){
    box(o,.158,.012,.081,b,0,ht+.013,s*.035).rotation.x=s*.42
    panel(o,.135,ht*.9,pack[k],s*.0805,ht*.5,0,s*pi/2)
   }
   box(o,.158,.018,.015,a,0,h-.009,0)
   cyl(o,.023,.018,a,.035,h-.019,.045,10).rotation.x=.43
  }else if(type==='can'){
   cyl(o,.079,h-.025,pack[k],0,h/2,0,20)
   for(const y of [.009,h-.009])cyl(o,.073,.018,silver,0,y,0)
   cyl(o,.063,.005,metal,0,h,0);box(o,.019,.006,.048,silver,0,h+.004,.016)
  }else{
   const c=type==='water'?0xacf0ff:type==='orange'?0xffa318:k===8?0xa61442:0xe47715
   cyl(o,.075,.14*h,c,0,.071*h,0,16,.081)
   cyl(o,.081,h*.49,pack[k],0,h*.38,0,20)
   cyl(o,.081,h*.11,c,0,h*.678,0,16,.076)
   cyl(o,.076,h*.144,c,0,h*.804,0,16,.038)
   cyl(o,.038,h*.06,c,0,h*.9,0,16)
   cyl(o,.044,h*.083,a,0,h*.958,0,16)
   cyl(o,.042,.007,white,0,h*.898,0,16)
   for(const y of [.1,.68])cyl(o,.081,.009,c,0,y*h,0,16)
  }
  return o
 }
 const pick=[],slot=[[-4,2],[4,2],[-7,1],[7,1],[-3,1],[6,2],[-6,2],[3,1],[-5,1],[5,2]]
 for(let r=0;r<4;r++){
  const y=1.19+r*.516
  panel(body,7.08,.506,stock,0,y+.248,-1.23)
  box(body,7.06,.06,.8,metal,0,y-.03,-1.17)
  box(body,7.05,.016,.025,led,0,y-.071,-.828)
  panel(body,7.055,.055,edge,0,y-.029,-.764)
  for(let j=-10;j<=10;j++){
   const id=slot.findIndex(([i,h])=>j===i&&r===h),k=id===-1?(Math.floor((j+10)/2)+r*3)%10:id
   const x=j*.33,pt=V(x,y,-.898)
   const o=product(body,k);o.position.copy(pt)
   if(id>=0){world.add(o);pick[id]={o,pt}}
   shade(body,x,y+.002,pt.z,.342,.25)
   if(id<0&&j%2===0){
    const rear=product(body,k);rear.position.set(x+.099,y,pt.z-.193)
   }
  }
 }
 for(const x of [-3.51,-1.84,0,1.84,3.51]){
  box(body,.048,2.12,.64,slate,x,2.197,-1.162)
  box(body,.021,2.08,.022,led,x,2.21,-.831)
 }
 // The working deck, carriage rails, and telescopic hand-off shelf
 const floor=texture(512,256,(g,w,h)=>{
  rect(g,0,0,w,h,grad(g,0,h,'#18212c','#768495','#6b7886','#2f3c4b','#162335'))
  for(let i=0;i<w;i+=64){rect(g,i,0,1,h,'#1a202b');rect(g,i+1,0,1,h,'#bac2c7')}
  for(let j=0;j<h;j+=4)rect(g,0,j,w,1,'#06112829')
 })
 panel(body,7.19,1.29,floor,0,1.201,-.142,0,-pi/2)
 panel(body,3.695,1.13,floor,-1.7475,1.201,1.067,0,-pi/2)
 panel(body,2.055,1.13,floor,2.5675,1.201,1.067,0,-pi/2)
 panel(deck,1.44,1.13,floor,.82,1.201,1.067,0,-pi/2)
 for(let d of [-1,1]){
  box(body,6.84,.04,.081,black,0,1.225,d*.155)
  box(body,6.84,.03,.055,silver,0,1.255,d*.155)
  box(body,.092,.108,2.35,metal,3.509*d,1.247,.4)
  box(body,.027,.014,2.31,led,3.504*d,1.304,.38)
 }
 box(body,6.84,.044,.045,dark,0,1.227,0)
 box(body,7.46,.113,.094,metal,0,1.219,1.656,.018)
 box(body,7.4,.015,.019,led,0,1.273,1.697)
 const tray=group(world)
 box(tray,1.325,.083,.71,dark,0,-.055,0,.028)
 box(tray,1.32,.034,.708,silver,0,-.017,0,.012)
 box(tray,1.23,.008,.012,lime,0,-.055,.355)
 for(let i=-5;i<=5;i++)box(tray,.014,.003,.646,metal,i*.114,.0008,0)
 const lift=group(world)
 box(lift,1.43,.08,.712,slate,0,-.136,0,.012)
 for(let d of [-1,1])box(lift,.058,.076,.692,metal,d*.609,-.094,0)

 const doors=[]
 const doorSurface=texture(800,360,(g,w,h)=>{
  rect(g,0,0,w,h,grad(g,w,60,'#171e27','#2c3238','#3a4149','#2d353f','#1e232d'))
  for(let i=0;i<h;i+=3)rect(g,0,i,w,1,i%2?'#fbffff0c':'#141a241e')

  rect(g,0,0,w,h,grad(g,0,h,'#080e1960','#20262300','#18233033'))
 })
 // Recess in front of the main chassis leaves the shutter clear of the products.
 const inset=texture(512,220,(g,w,h)=>{rect(g,0,0,w,h,grad(g,0,h,'#b9bdc0','#313b46','#151e25','#1b2530','#51606b'))})
 box(body,7.52,.073,.088,dark,0,1.12,1.731)
 box(body,7.45,.05,.082,metal,0,.272,1.725)
 for(let i=0;i<4;i++){
  const x=(i-1.5)*1.64,active=i===2
  if(!active)box(body,1.603,.849,.102,black,x,.693,1.749,.036)
  else {
   for(const d of [-1,1])box(body,.093,.846,.12,black,x+d*.763,.69,1.748)
   box(body,1.602,.132,.123,black,x,1.049,1.748)
  }
  panel(body,1.485,.668,inset,x,.651,active?.442:1.804)
  for(const d of [-1,1]){
   box(body,.028,.678,.08,active?lime:metal,x+d*.734,.65,1.855,.005)
   box(body,.025,.017,.012,silver,x+d*.751,.365,1.798)
   box(body,1.49,.026,.081,active?lime:metal,x,.653+d*.334,1.857,.004)
  }
  const door=group(body,x,.978,1.858);doors.push(door)
  panel(door,1.446,.642,doorSurface,0,-.32,0)
  box(door,1.435,.04,.045,slate,0,-.632,.001,.006)
  const title=texture(512,192,g=>text(g,'0'+(i+1),256,100,171,'#fff'),true)
  panel(body,.407,.16,title,x,1.083,1.836)
  if(active){
   box(body,1.335,.009,.03,lineGlow,x,.963,1.822)
   panel(body,1.37,.39,ledWash,x,.754,1.842)
  }
 }
 const terminal=texture(196,320,(g,w,h)=>{
  rect(g,0,0,w,h,'#182538');text(g,'Robo5',98,40,36,'white')
  rect(g,10,75,176,160,'#f8fafc',14)
  for(let i=0;i<4;i++){circle(g,60+78*(i%2),120+70*(i>>1),25,['#f66937','#85ac4d','#efd283','#3992c2'][i])}
  rect(g,10,245,176,61,'#c3ff39',12);text(g,'ЗАКАЗАТЬ',98,278,23,'#151d2a')
 })
 for(const d of [-1,1]){
  panel(body,.336,.845,vent,d*3.493,.695,1.79)
  box(body,.323,.582,.098,black,d*3.5,.805,1.823,.035)
  panel(body,.272,.459,terminal,d*3.5,.825,1.875)
  box(body,.109,.015,.013,lime,d*3.5,.546,1.879)
  box(body,.23,.139,.065,black,d*3.5,.395,1.827,.012)
  box(body,.111,.018,.01,blue,d*3.5,.416,1.862)
 }
 // The pickup shelf descends behind the fascia. A cavity mask only covers the
 // space beneath the front lip, so no product can appear through a closed door.
 const jamb=group(world)
 for(let d of [-1,1])box(jamb,.035,.586,.29,slate,.82+.697*d,.651,1.722)
 const shadowPads=products.map(()=>shade(tray,0,.004,0,.26,.26))
 const jawHalf=products.map(p=>p[4]==='can'?.079:p[4]==='sandwich'?.083:p[4]==='milk'||p[4]==='juice'?.08:.081)
 function bearing(p,r){
  const g=group(p)
  const axis=(rad,len,c,z)=>{const o=cyl(g,rad,len,c,0,0,z,28);o.rotation.x=pi/2;return o}
  axis(r,.246,white,0)
  for(let d of [-1,1]){
   axis(r*.94,.033,dark,d*.126)
   axis(r*.69,.014,metal,d*.146)
   axis(r*.6,.017,black,d*.156)
   axis(r*.39,.019,slate,d*.165)
   axis(r*.28,.021,lime,d*.17)
   axis(r*.2,.022,slate,d*.175)
  }
  for(let i=0;i<6;i++){
   const q=axis(.009,.016,silver,.144)
   q.position.x=r*.802*Math.cos(i*pi/3);q.position.y=r*.802*Math.sin(i*pi/3)
  }
  return g
 }
 function link(p,len,r,side){
  const g=group(p)
  cyl(g,r*.92,len-.12,dark,0,len/2,0)
  cyl(g,r,len*.68,white,0,len*.488,0,20,r*.8)
  cyl(g,r*1.05,.12,white,0,.17,0,24,r)
  cyl(g,r*.828,.04,metal,0,len*.765,0)
  cyl(g,r*.858,.022,lime,0,len*.725,0)
  box(g,r*.69,len*.32,.024,slate,0,len*.461,r*.865,.01)
  box(g,.022,len*.19,.015,silver,0,len*.44,r*.967,.005)
  const curve=new T.CatmullRomCurve3([V(0,.06,-.1),V(side*r*.97,.22,-.123),V(side*r*.86,len-.23,-.13),V(0,len-.055,-.095)])
  mesh(g,new T.TubeGeometry(curve,10,.023,7,false),black,0,0,0)
  return g
 }
 function makeArm(d){
  const root=group(world),base=group(root)
  shade(base,0,1.203,0,1.27,.97)
  box(base,.69,.088,.53,black,0,1.306,0,.032)
  box(base,.63,.075,.48,silver,0,1.365,0,.03)
  cyl(base,.276,.092,slate,0,1.44,0,32)
  cyl(base,.263,.026,lime,0,1.486,0,32)
  cyl(base,.261,.108,white,0,1.545,0,32,.2)
  const shoulder=bearing(root,.196),elbow=bearing(root,.166),wrist=bearing(root,.103)
  const l1=.911,l2=.888
  const upper=link(root,l1,.137,d),lower=link(root,l2,.114,d)
  const hand=group(root)
  cyl(hand,.091,.101,black,0,-.12,0)
  cyl(hand,.092,.015,blue,0,-.145,0)
  box(hand,.244,.052,.104,metal,0,-.163,0,.014)
  box(hand,.245,.018,.11,dark,0,-.19,0,.006)
  box(hand,.072,.044,.065,dark,0,-.16,.071,.008)
  box(hand,.045,.017,.019,blue,0,-.16,.102,.004)
  const jaws=[-1,1].map(sign=>{
   const finger=group(hand)
   box(finger,.032,.304,.079,black,0,-.346,0,.009)
   box(finger,.027,.064,.084,silver,sign*.006,-.225,0,.005)
   box(finger,.009,.078,.076,slate,-sign*.016,-.46,0,.004)
   box(finger,.008,.024,.039,lime,sign*.017,-.448,0,.003)
   return finger
  })
  function orient(g,a,b){
   g.position.copy(a);g.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
  }
  return (pt,angle,spread)=>{
   hand.rotation.x=angle
   const tip=hand.position.copy(pt).add(V(0,.452,0).applyQuaternion(hand.quaternion))
   jaws[0].position.x=-spread-.02;jaws[1].position.x=spread+.02
   const reach=Math.sqrt(Math.max(.15,(l1+l2-.012)**2-(tip.y-1.688)**2-(tip.z-.005)**2))
   const sx=d*Math.min(3.1,d*tip.x+Math.min(reach,Math.max(.97,1.02-d*tip.x)))
   base.position.x=sx
   const anchor=V(sx,1.688,.005),delta=tip.clone().sub(anchor),len=delta.length(),axis=delta.normalize()
   const pole=V(d*.25,1,.09)
   pole.addScaledVector(axis,-pole.dot(axis)).normalize()
   const a=(l1*l1-l2*l2+len*len)/(2*len)
   const mid=anchor.clone().addScaledVector(axis,a).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-a*a)))
   shoulder.position.copy(anchor);elbow.position.copy(mid);wrist.position.copy(tip)
   orient(upper,anchor,mid);orient(lower,mid,tip)
  }
 }
 const arms=[makeArm(-1),makeArm(1)]
 // Merge repeated static resources into GPU instanced draws.
 if(context){
  const batches=new Map()
  body.updateMatrixWorld(true)
  body.traverse(o=>{
   if(!o.isMesh||o.material.transparent||o.parent===deck||doors.includes(o.parent))return
   const key=o.geometry.uuid+o.material.uuid
   if(!batches.has(key))batches.set(key,[])
   batches.get(key).push(o)
  })
  for(const arr of batches.values())if(arr.length>1){
   const inst=new T.InstancedMesh(arr[0].geometry,arr[0].material,arr.length)
   arr.forEach((o,i)=>{inst.setMatrixAt(i,o.matrixWorld);o.removeFromParent()})
   body.add(inst)
  }
 }
 const size=()=>[el.clientWidth,el.clientHeight]
 let w=0,h=0,yaw=0,mode=0,time=0,count=10,drag=null,raf=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function layout(id,n){
  const first=n>5?Math.ceil(n/2):n
  const top=id<first,row=top?first:n-first,k=top?id:id-first
  const x=n===3?[-.34,0,.34][id]:(id%2?1:-1)*((row-1)*.5-Math.floor(k/2))*.267
  return V(x,.004,n>5?(top?-.153:.153):0)
 }
 const follow=(p,q,s)=>p.clone().lerp(q,S(s))
 function animate(t,n){
  const stop=Math.ceil(n/2)*3.4,shift=t-stop
  const slide=S(shift/.76),lower=S((shift-.77)/.67),open=S((shift-1.8)/.79),extend=S((shift-2.49)/.93)
  const gate=doors[2]
  gate.visible=open<.999;gate.scale.y=Math.max(.001,1-open)
  tray.position.set(.82*slide,1.399-.929*lower,.991+.39*S((shift-1.42)/.38)+extend*.834)
  lift.position.copy(tray.position);lift.position.z-=extend*.603
  deck.visible=shift<.79||shift>1.48
  const pair=Math.min(Math.max(Math.floor(t/3.4),0),Math.ceil(n/2)-1),a=sat((t/3.4)-pair)
  const idle=[V(-1.17,1.932,.206),V(1.17,1.932,.206)]
  const left=V()
  for(let i=0;i<10;i++){
   const {pt,o}=pick[i],k=i%2,slot=layout(i,n),phase=t/3.4-Math.floor(i/2)
   const dest=tray.position.clone().add(slot),placed=i<n&&phase>=.782
   shadowPads[i].visible=placed;shadowPads[i].position.set(slot.x,.006,slot.z)
   o.position.copy(placed?dest:pt)
  }
  for(let k=0;k<2;k++){
   const index=2*pair+k
   if(index>=n){arms[k](idle[k],.37,.105);continue}
   const {pt,o}=pick[index],height=products[index][5],center=height*.475
   const off=V(0,center,0),source=pt.clone().add(off),dest=layout(index,n).add(V(0,1.399+center,.991))
   const hand0=idle[k],ret=source.clone().add(V(0,.027,.694))
   const raised=dest.clone();raised.y=2.035
   const approach=source.clone().add(V(0,0,.44))
   const angle=.37+(pi/2-.37)*S(a/.155)-pi/2*S((a-.443)/.165)+.37*S((a-.91)/.09)
   let p
   if(a<.153)p=follow(hand0,approach,a/.153)
   else if(a<.232)p=follow(approach,source,(a-.153)/.079)
   else if(a<.294)p=source.clone()
   else if(a<.444){
    p=source.clone();p.y+=.027*S((a-.294)/.036);p.z+=.694*S((a-.324)/.12)
   }else if(a<.692){
    p=follow(ret,raised,(a-.444)/.248)
    p.y+=.075*Math.sin(pi*(a-.444)/.248)
   }else if(a<.782)p=follow(raised,dest,(a-.692)/.09)
   else if(a<.817)p=dest.clone()
   else if(a<.9)p=follow(dest,raised,(a-.817)/.083)
   else p=follow(raised,hand0,(a-.9)/.1)
   const gap=jawHalf[index]+.012*(1-S((a-.232)/.051)+S((a-.782)/.034))
   arms[k](p,angle,gap)
   if(k===0)left.copy(p)
   if(a>=.294&&a<.782)o.position.copy(p).sub(off)
  }
  return {stop,shift,left,pair,a,lower,slide}
 }
 // Orthographic shots. Frame width and height are both lower bounds to
 // preserve the composition when the display switches to portrait.
 const wide=[0,1.95,0,-.362,.119,9.13,5.14]
 const overhead=[0,1.5,.17,0,1.431,8.18,4.6]
 const assembly=[0,2.025,.12,-.23,.334,6.94,2.97]
 const windowView=[.82,.717,1.83,-.145,.23,3.08,1.46]
 const interp=(a,b,v)=>a.map((x,i)=>mix(x,b[i],S(v)))
 let from=null,previous=wide,since=0,cutFrom=0,cutNow=0
 function render(){
  if(!w||!h)return
  if(!context)renderer.setSize(w,h,isFast)
  const {stop,shift,left,pair,a,lower,slide}=animate(time,count)
  const still=mode===0&&reduced
  let shot=wide,cut=0
  if(mode===1)shot=wide
  else if(mode===2){shot=overhead;cut=1}
  else if(mode===3){shot=assembly;cut=1}
  else if(mode===4)shot=windowView
  else if(!still){
   const close=[left.x-.15,left.y+.035,left.z,.74,.186,2.46,1.27]
   const together=[0,1.94,.01,-.193,.298,6.36,2.59]
   const plan=[0,1.86,.03,.08,1.087,6.82,3.25]
   if(pair===0){
    shot=interp(wide,close,a/.216)
    shot=interp(shot,together,(a-.42)/.312)
   }else{
    const after=(time-3.4)/Math.max(.01,stop-3.4)
    shot=interp(together,plan,Math.min(after/.38,(1-after)/.41))
   }
   cut=S(time/.52)
   if(shift>=0){
    const transfer=[.82*slide,1.54-.65*lower,1.21,.21,.43,3.96,1.88]
    shot=interp(together,transfer,shift/.72)
    shot=interp(shot,windowView,(shift-.83)/.88)
    cut=1-S((shift-.86)/.64)
    const final=[.82,.683,2.162,-.258,.457,2.29,1.155]
    shot=interp(shot,final,(shift-2.1)/1.38)
   }
  }else if(shift>=1.79)shot=windowView
  if(from){
   const u=(performance.now()-since)/530
   if(u>=1)from=null
   else {shot=interp(from,shot,u);cut=mix(cutFrom,cut,S(u));queue()}
  }
  previous=shot;cutNow=cut
  const [x,y,z,az,elev,width,height]=shot,phi=az+yaw
  shell.visible=cut<.995&&elev<.61
  shell.position.y=cut*3.23
  const span=Math.max(width,height*w/h)
  cam.left=-span/2;cam.right=span/2;cam.top=span*h/w/2;cam.bottom=-cam.top
  cam.position.set(x+16*Math.sin(phi)*Math.cos(elev),y+16*Math.sin(elev),z+16*Math.cos(phi)*Math.cos(elev))
  cam.lookAt(x,y,z);cam.updateProjectionMatrix();renderer.render(scene,cam)
 }
 let rest=0,isFast=false
 function interactive(){
  if(context)return
  clearTimeout(rest)
  isFast=true
  rest=setTimeout(()=>{isFast=false;queue()},490)
 }
 function queue(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})}
 function resize(){
  const [a,b]=size()
  if(a===w&&b===h)return
  w=a;h=b;renderer.setSize(w,h,!context&&isFast);render()
 }
 el.replaceChildren(canvas)
 el.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;drag={x:e.clientX,start:yaw,id:e.pointerId};el.setPointerCapture(e.pointerId)})
 el.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  yaw=Math.max(-1.07,Math.min(1.07,drag.start+(e.clientX-drag.x)/w*2.4));interactive();queue()
 })
 el.addEventListener('lostpointercapture',()=>drag=null)
 el.addEventListener('dblclick',()=>{yaw=0;queue()})
 resize();new ResizeObserver(resize).observe(el)
 return {
  camera(i,now=false){
   if(!now&&!reduced){from=previous.slice();from[3]+=yaw;since=performance.now();cutFrom=cutNow}
   else from=null
   mode=i;yaw=0;if(!now)interactive();queue()
  },
  draw(t,n){if(t!==time)interactive();time=t;count=n;queue()}
 }
}
