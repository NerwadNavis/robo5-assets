// Orthographic projection for browsers without WebGL.
export function createScene(el){
 const cv=document.createElement('canvas'),g=cv.getContext('2d')
 el.replaceChildren(cv)
 const colors=['#fbaa32','#85ba4e','#d95839','#23468f','#f4c544','#769ed0','#bc272d','#24aa85','#ec8271','#e8f0f7']
 let time=0,n=10
 const clamp=x=>Math.max(0,Math.min(x,1)),s=x=>clamp(x)**2*(3-2*clamp(x))
 function rect(x,y,w,h,c,r=2){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 function dot(x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
 function line(x,y,x1,y1,r,c){g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.lineWidth=r;g.strokeStyle=c;g.lineCap='round';g.stroke()}
 function label(t,x,y,size,c){g.fillStyle=c;g.textAlign='center';g.font='bold '+size+'px Arial';g.fillText(t,x,y)}
 function bottle(x,y,k,z=1){
  g.save();g.translate(x,y);g.scale(z,z);let c=colors[k%10];if(k%3!==1){rect(-5,-30,10,14,c,3);rect(-5,-34,10,5,'#293847')}
  rect(-9,-26,18,26,c,4);rect(-9,-19,18,10,'#fff9e6');rect(-6,-16,12,4,c)
  rect(-7,-24,2,21,'#ffffff55')
  g.restore()
 }
 function draw(t,num){
  time=t;n=num
  const w=cv.width,h=cv.height,sx=Math.min(w/980,h/473),end=Math.ceil(n/2)*2.6,move=s((t-end)/.91),open=s((t-end-1.18)/.63)
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h)
  g.translate(w/2,h/2);g.scale(sx*(1+1.4*open),sx*(1+1.4*open));g.translate(-490-92*open,-239-139*open)
  g.shadowColor='#1825353d';g.shadowBlur=24;g.shadowOffsetY=12;rect(44,25,892,427,'#192431',27);g.shadowColor='transparent'
  rect(51,32,878,412,'#2c3747',21);rect(54,63,872,5,'#c4ff29')
  label('Robo5',490,55,22,'#fff')
  rect(68,78,844,223,'#dbe6ea',4)
  for(let r=0;r<4;r++){
   for(let j=0;j<32;j++)bottle(94+25.5*j,128+r*53,Math.floor(j/3)+3*r,1.16)
   rect(70,128+r*53,840,7,'#525e6e')
  }
  rect(68,78,844,223,'#fff6')
  rect(68,284,844,12,'#39444e')
  for(let d of [-1,1]){
   const j=Math.min(Math.floor(t/2.6),Math.ceil(n/2)-1),a=(t-j*2.6)/2.6,i=j*2+(d===1?1:0)
   const base=490+d*214,pick=490+d*(255+j*22),dest=490+(i-4.5)*21
   const back=s((a-.79)/.21),reach=s(a/.26),carry=s((a-.26)/.53)
   let x=(base-d*80)*(1-reach)+pick*reach+(dest-pick)*carry+(base-d*80-dest)*back
   let y=167-50*reach+142*carry-92*back-91*Math.sin(carry*Math.PI)
   let ex=(x+base)/2+d*74,ey=135-41*Math.sin(carry*Math.PI)
   const steel=g.createLinearGradient(0,100,0,300);steel.addColorStop(0,'#fff');steel.addColorStop(1,'#a1b1c1')
   for(let [x1,y1,x2,y2] of [[base,265,ex,ey],[ex,ey,x,y]]){
    line(x1,y1,x2,y2,32,'#303a46');line(x1,y1,x2,y2,25,steel)
    dot(x1,y1,22,'#e5edf4');dot(x1,y1,14,'#283642');dot(x1,y1,6,'#91a1b4')
   }
   rect(base-44,271,88,15,'#273442',4);dot(x,y,14,'#293b49')
   for(let k of [-1,1])rect(x+k*12-2,y,4,23,'#21354d')
   if(i<n&&a>.26&&a<.79)bottle(x,y+32,i)
  }
  const mx=490+92*move,my=294+122*move
  rect(68,299,844,5,'#c0fa36')
  for(let i=0;i<4;i++){
   let x=490+(i-1.5)*184
   rect(x-89,331,178,98,i===2?'#c0fa36':'#7a8792',7)
   rect(x-85,335,170,90,'#16212e',4)
   if(i!==2)label('0'+(i+1),x,390,27,'#eee')
  }
  rect(mx-111+30*move,my,222-60*move,6,'#99a6b7')
  for(let j=0;j<n;j++)if((t/2.6-Math.floor(j/2))>=.79)bottle(mx+(j-4.5)*21*(1-move)+(j%5-2)*24*move,my-(j<5&&n>5?35*move:0),j)
  if(open<1) {rect(497,335,170,90*(1-open),'#172733',4);if(open<.22)label('03',582,390,27,'#fff')}
 }
 function resize(){cv.width=el.clientWidth*2;cv.height=el.clientHeight*2;draw(time,n)}
 resize();new ResizeObserver(resize).observe(el)
 return {draw,camera(){},flat:true}
}
