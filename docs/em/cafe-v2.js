'use strict';
const one=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q));
const head=one('#mast'),toggle=one('#toggle'),links=all('#links a');
const hero=one('#top'),demo=one('#demo'),movie=one('#movie'),financial=one('#account');
let meal=1,selected="1",orderFrame,modelFrame;
function navigation(open){
 head.classList.toggle('expanded',open);
 toggle.setAttribute('aria-expanded',String(open));
 toggle.setAttribute('aria-label',open?'Закрыть навигацию':'Открыть навигацию');
}
toggle.onclick=()=>navigation(!head.classList.contains('expanded'));
document.addEventListener('click',e=>{if(!toggle.contains(e.target)&&head.classList.contains('expanded'))navigation(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&head.classList.contains('expanded')){navigation(false);toggle.focus()}
});
const anchors=links.map(a=>one(a.hash));
function mark(){
 head.classList.toggle('pinned',scrollY>42);
 const section=anchors.findIndex(el=>el.getBoundingClientRect().top<=94&&el.getBoundingClientRect().bottom>94);
 links.forEach((link,i)=>i===section?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));
}
window.addEventListener('scroll',mark,{passive:true});
window.addEventListener('resize',()=>{if(innerWidth>760)navigation(false);mark()});
mark();
function group(field,select){
 const controls=all('[data-'+field+']');
 function show(chosen){
  controls.forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset[field]===chosen)));
  select(chosen)
 }
 controls.forEach((el,i)=>{
  el.onclick=()=>show(+el.dataset[field]);
  el.addEventListener('keydown',e=>{
   if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
   e.preventDefault();
   const next=controls[(i+(e.key==='ArrowRight'?1:-1)+controls.length)%controls.length];
   next.focus({preventScroll:true});next.click();
  })
 });
 return show;
}
function picture(q,n){all(q).forEach((img,i)=>{img.classList.toggle('shown',n===i);img.setAttribute('aria-hidden',String(n!==i))})}
const switchMeal=group('meal',n=>{
 meal=n;all('[data-pic]').forEach(img=>img.classList.toggle('shown',+img.dataset.pic===n));
 one('#currentDish').textContent=['Ягодная овсянка','Домашний обед','Курица терияки'][n];
 one('#weight').textContent=(n===0?270:380)+' г';
});
group('light',n=>picture('.place img',n));
group('step',n=>picture('.process img',n));
let startTouch;
hero.addEventListener('touchstart',e=>{startTouch=e.touches.length===1?e.touches[0]:null},{passive:true});
hero.addEventListener('touchend',e=>{
 if(!startTouch)return;
 const dx=e.changedTouches[0].clientX-startTouch.clientX,dy=e.changedTouches[0].clientY-startTouch.clientY;
 if(Math.abs(dx)>65&&Math.abs(dy)<Math.abs(dx)*.45)switchMeal((meal+(dx<0?1:2))%3);
 startTouch=null;
},{passive:true});

function createView(dialog,url,title,onReady){
 const frame=document.createElement('iframe');
 frame.title=title;frame.allowFullscreen=true;frame.src=url;
 frame.onload=()=>{
  const w=frame.contentWindow;
  if(!w.document.querySelector('body'))return;
  w.document.addEventListener('keydown',ev=>{
   if(ev.key==='Escape'&&!w.document.querySelector('dialog[open]')&&!w.document.fullscreenElement){
    if(dialog===demo){if(big())toggleSize(false)}else{ev.preventDefault();dialog.close();}
   }
  });
  onReady(w);
 };
 dialog.append(frame);
 return frame;
}
const scores=[[7.44,7.03,6.87,5.53],[7.30,6.90,6.90,5.30],[7.42,7.03,6.78,5.59]];
group('grade',g=>all('.score li').forEach((row,i)=>{
 const n=scores[g][i];
 row.style.setProperty('--score',n*10+'%');
 row.querySelector('b').textContent=n.toFixed(2).replace('.',',');
}));
const zone=one('.deviceArea'),expander=one('#expandOrder'),big=()=>zone.classList.contains('enlarged');
const phone=one('#phone');
function toggleSize(large){
 zone.classList.toggle('enlarged',large);
 document.documentElement.classList.toggle('inMenu',large);
 expander.setAttribute('aria-expanded',String(large));
 one('#expandOrder span').textContent=large?'Свернуть меню':'Развернуть меню';
 for(const el of all('main > section:not(#menu), #andrey, #mast, .orderWords, .skip'))el.inert=large;
 if(!large)centrePhone();
}
expander.onclick=()=>toggleSize(!big());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&big())toggleSize(false)});
function centrePhone(){
 const box=zone.getBoundingClientRect();
 window.scrollTo({top:scrollY+box.top-Math.max(73,(innerHeight-box.height+70)/2)});
}
function highlight(value){
 selected=String(value);
 all('.shortcuts button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.order===selected)));
}
let requested=null;
orderFrame=createView(demo,'order/index.html','Заказ в ЕМ — конструктор блюд',win=>{
 one('.opening')?.remove();
 win.notifyHost=highlight;
 if(requested!==null)win.showRecipe(requested);
});
function openRecipe(value){
 if(movie.open)movie.close();
 const choice=value==='active'?String(meal):value;
 requested=choice;
 if(orderFrame?.contentWindow?.showRecipe)orderFrame.contentWindow.showRecipe(choice,selected===choice&&choice!=='3');
 if(!big())centrePhone();
 orderFrame.focus({preventScroll:true});
}
all('[data-order]').forEach(b=>b.onclick=()=>openRecipe(b.dataset.order));
all('dialog').forEach(d=>d.addEventListener('click',event=>{
 if(event.target!==d)return;
 const r=d.getBoundingClientRect();
 if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)d.close();
}));
all('[data-close]').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close());
const vid=one('#movie video');
all('[data-film]').forEach(b=>b.onclick=()=>{
 movie.showModal();
 if(vid.ended)vid.currentTime=0;
 vid.play().catch(()=>{ vid.controls=true });
});
movie.addEventListener('close',()=>{vid.pause()});

const d=one('#weekday'),w=one('#weekend'),h=one('#staff');
const money=n=>(n<0?'−':n>0?'+':'')+Math.round(Math.abs(n)).toLocaleString('ru-RU')+' ₽';
const plural=(n,forms)=>forms[n%100>=11&&n%100<=14?2:n%10===1?0:n%10>=2&&n%10<=4?1:2];
const parameters=()=>({d:+d.value,w:+w.value,saved:+h.value/150});
let snap;
function estimate(){
 const x=parameters(),z=calc({...base,...x});
 for(const s of [d,w,h]){s.style.setProperty('--progress',(s.value-s.min)/(s.max-s.min)*100+'%')}
 one('#wd').textContent=x.d;one('#we').textContent=x.w;one('#hours').textContent=h.value+' ч';
 one('#breakeven').textContent=z.groupD;
 one('.threshold span').innerHTML=plural(z.groupD,['продажа','продажи','продаж'])+'<br>в будний день';
 one('#checks').textContent=Math.round(z.orders).toLocaleString('ru-RU');
 for(const [name,num] of [['ebitda',z.eb],['flow',z.flow],['saving',z.auto]]){
   const a=one('#'+name);a.textContent=money(num);a.classList.toggle('negative',num<0)
 }
 one('#centre').textContent=money(-base.center*1000);
 one('#reserve').textContent=money(-z.rev*base.renew/100);
 one('#lost').textContent=money(-z.orders*base.cann/100*base.lost);
 const full=Math.round(z.flow).toLocaleString('ru-RU').replace('-','−')+' ₽'
 const decision=z.flow<0?'При таком спросе X5 теряет деньги. Сначала проверю спрос вручную.':z.flow<1?'Запаса для возврата вложений нет.':z.pb>120?'Расчётный возврат вложений займёт больше десяти лет. Пересмотрю аренду, загрузку и стоимость линии.':'Возврат 25 млн ₽ с учётом разгона — '+z.pb+' '+plural(z.pb,['месяц','месяца','месяцев'])+'. Прежде чем открывать кафе, сравню этот срок с ручным форматом.'
 one('#assessment').textContent='Результат X5 за месяц — '+(z.flow>0?'+':'')+full+'. '+decision
 all('[data-case]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.case===d.value+','+w.value)))

}
for(const s of [d,w,h])s.oninput=estimate;
all('[data-case]').forEach(el=>el.onclick=()=>{[d.value,w.value]=el.dataset.case.split(',');estimate()});
one('#reset').onclick=()=>{d.value=420;w.value=120;h.value=300;estimate()};
one('#finance').onclick=()=>{
 const x=parameters();
 financial.showModal();
 if(!modelFrame){
  modelFrame=createView(financial,'model.html','Полный расчёт пилота',win=>win.setCase('Свой расчёт',x));
 }else if(snap!==JSON.stringify(x))modelFrame.contentWindow.setCase('Свой расчёт',x);
 snap=JSON.stringify(x);
};
estimate();
one('#copy').onclick=async()=>{
 const text=one('#copy span'),note=one('#copied');
 try{await navigator.clipboard.writeText(text.textContent);note.textContent='Скопировано'}
 catch{
  const r=document.createRange();r.selectNodeContents(text);
  const s=window.getSelection();s.removeAllRanges();s.addRange(r);
  note.textContent=document.execCommand('copy')?'Скопировано':'Адрес выделен';
 }
 setTimeout(()=>note.textContent='',3000);
};
