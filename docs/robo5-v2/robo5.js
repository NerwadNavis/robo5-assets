;(function(){
'use strict'
const scope=document.getElementById('robo5-root')
if(!scope||scope.dataset.ready)return
const scriptURL=new URL('../robo5-v1/robo5.js',document.currentScript.src).href
scope.dataset.ready='1'
const $=id=>scope.querySelector('#'+CSS.escape(id))
const f=(v,d=1)=>v.toLocaleString('ru-RU',{maximumFractionDigits:d})
const spec=[
 ['demand','Спрос в день',50,1200,10,400,' заказов'],
 ['time','Занятость одного окна',0.5,10,.5,2,' мин'],
 ['price','Средний чек',200,1800,10,600,' ₽'],
 ['margin','Валовая маржа',10,40,1,25,' %'],
 ['cost','Вложения в точку',5,80,1,25,' млн ₽'],
 ['fixed','Постоянные расходы в месяц',200,2500,50,900,' тыс. ₽'],
 ['varcost','Переменные расходы на заказ',0,180,5,30,' ₽'],
 ['avail','Доступная доля мощности',10,100,5,100,' %'],
 ['hours','Эквивалент полных часов в день',1,24,1,10,' ч'],
 ['peak','Доля спроса в пик',5,95,5,45,' %'],
 ['windowH','Длительность пика',0.5,8,.5,2.5,' ч'],
 ['twin','Доля заказов на два окна',0,100,5,0,' %']
]
function scenario(v) {
 const rate=80,win=240/v.time/(1+v.twin/100),eff=Math.min(rate,win)*v.avail/100,
 peak=v.peak/100,peakH=Math.min(v.hours,v.windowH),other=v.hours-peakH,
 capacity=Math.floor(eff*v.hours+1e-8),count=Math.floor(Math.min(peak*v.demand,peakH*eff)+Math.min((1-peak)*v.demand,other*eff)+1e-8),
 cm=v.margin*v.price/100-v.varcost,expense=v.fixed*1000,capex=v.cost*1000000,
 sales=v.price*count*30,profit=cm*count*30-expense,pay=profit>0?capex/profit:null,
 target=cm>0?Math.ceil((expense+capex/36)/(30*cm)):null
 return {peak,peakH,other,rate,win,eff,capacity,count,cm,sales,profit,pay,target}
}
function update(){
 const data={}
 for(const [id,,min,max,,,suffix] of spec){
  const value=data[id]=Number($(id).value)
  $(id+'V').textContent=f(value)+suffix
  $(id).style.setProperty('--pct',(value-min)/(max-min)*100+'%')
 }
 const {peak,peakH,other,rate,win,eff,capacity,count,cm,sales,profit,pay,target}=scenario(data)
 const targetRate=target?target*peak/peakH:0
 const miss=data.demand-count
 $('r5peak').textContent='Пик · '+f(data.peak)+'% за '+f(peakH)+' ч. В пик ожидаем '+f(data.demand*peak/peakH)+' зак./ч. '+(miss?'За день не успеваем выдать '+f(miss)+' из '+f(data.demand)+' заказов. ':'Спрос укладывается в расчётную мощность. ')+(target?'Для возврата вложений за 36 месяцев при равномерной выдаче в каждом периоде нужно '+f(targetRate)+' зак./ч в пик. ':'')+(data.windowH>data.hours?'Пик ограничен числом часов работы. ':'')+'Параметры пика и двух окон — в «Других параметрах».'
 const vals={
  limit:'Расчётный предел точки',rate:f(eff),hands:'до '+f(rate)+'/ч',slots:'до '+f(win)+'/ч',
  served:f(count),sales:f(sales/1e6,2)+' млн ₽',profit:f(profit/1e3,1)+' тыс. ₽',
  pay:pay===null?'Нет':f(pay,1)+' мес.',
  finding:cm<=0?'Вклад заказа нулевой или отрицательный. Увеличение потока не окупит точку.':
    'Для окупаемости за 36 месяцев нужно '+f(target)+' зак. в день. '+(target>capacity?'Сейчас предел — '+f(capacity)+' в день. Понадобится другая экономика или больше мощности.':count<target&&(targetRate>eff+1e-8||target*(1-peak)>other*eff+1e-8)?'Часть спроса теряется в часы перегрузки. Проверьте длительность пика и загрузку окон.':count<target?'Не хватает ещё '+f(target-count)+' в день.':'При таком спросе точка укладывается в срок.')
 }
 for(const [id,x] of Object.entries(vals))$(id).textContent=x
 $('bar1').style.width=100*rate/Math.max(win,rate)+'%';$('bar2').style.width=100*win/Math.max(win,rate)+'%'
}
for(const [i,[id,name,min,max,step,val,suffix]] of spec.entries()){
 const line=document.createElement('label')
 line.htmlFor=id
 line.innerHTML='<span class="row"><span>'+name+'</span><output id="'+id+'V" for="'+id+'"></output></span><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" value="'+val+'" step="'+step+'">'
 $(i<5?'fields':'extra').appendChild(line)
 $(id).addEventListener('input',update)
}
$('reset').onclick=()=>{spec.forEach(([id,,,,,val])=>$(id).value=val);update()}
update()

for(const b of scope.querySelectorAll('[data-margin]'))b.onclick=()=>{
 $('reset').click();$('margin').value=b.dataset.margin;update()
 scope.querySelector('.calc').scrollIntoView({block:'start'})
}
const buttons=[...scope.querySelectorAll('[data-view]')]
let demo,loading,playing=false,sec=0,last=0,frame,n=Number($('basket').value),visible=false,hold=false,mode=0,confirmed=false
const stop=()=>Math.ceil(n/2)*3.4,ready=()=>stop()+1.8,end=()=>stop()+3.48
function camera(i,instant=false){
 mode=i
 buttons.forEach((b,index)=>b.setAttribute('aria-pressed',String(i===index)))
 demo?.camera(i,instant)
}
function message(step,hint,action,confirm=false){
 if($('step').textContent!==step)$('step').textContent=step
 if($('hint').textContent!==hint)$('hint').textContent=hint
 if($('run').textContent!==action)$('run').textContent=action
 $('run').classList.toggle('confirm',confirm)
}
function draw(){
 const u=sec,pct=100*u/end(),stocked=Math.min(n,2*Math.floor(u/3.4+.218))
 const info=stocked+' из '+n
 $('seek').value=Math.round(10*pct)
 $('seek').style.setProperty('--pct',pct+'%')
 $('seek').setAttribute('aria-valuetext','Собрано товаров '+info+(confirmed?', выдача':''))
 if($('clock').value!==stocked+' / '+n)$('clock').value=stocked+' / '+n
 const orbit=demo?.flat?'Схема сборки и выдачи':'Потяните в сторону, чтобы повернуть макет'
 if(u===0&&!playing)message('Выберите сценарий',orbit,'Собрать заказ')
 else if(u>=end())message('Заказ выдан · '+info,n===1?'Заберите товар из окна 03':'Все товары на одной полке в окне 03','Повторить')
 else if(!confirmed&&u>=ready())message('Заказ готов · окно 03','Подтвердите получение, чтобы открыть окно','Открыть окно 03',true)
 else if(!playing)message('Пауза · '+info,orbit,'Продолжить')
 else if(u<stop()){
  const a=(u/3.4)%1,one=n%2===1&&u>=stop()-3.4
  const task=one?'Робот берёт товар со стеллажа':'Роботы берут товары со стеллажей'
  const scenarioName=$('basket').selectedOptions[0].textContent.split(' · ')[0]
  message(scenarioName+' · '+info,a<.43?task:a<.782?'Перенос на полку выдачи':'Захват отпускает товар','Пауза')
 }else if(u<ready())message(n===1?'Товар на полке':'Все товары собраны','Полка перемещается к окну 03','Пауза')
 else message('Получение подтверждено','Окно открывается, полка выезжает','Пауза')
 if(demo?.flat)demo.draw(u<stop()?u*2.6/3.4:Math.ceil(n/2)*2.6+Math.min(1.9,(u-stop())*.546),n)
 else demo?.draw(u,n)
}
function tick(now){
 if(!playing||!visible||hold)return
 const limit=confirmed?end():ready()
 if(last)sec=Math.min(sec+Math.min((now-last)/1000,.45),limit)
 if(sec>=limit)playing=false
 last=now;draw()
 if(playing)frame=requestAnimationFrame(tick)
}
function resume(){cancelAnimationFrame(frame);last=0;if(playing&&visible&&!hold)frame=requestAnimationFrame(tick)}
async function init(){
 if(!loading)loading=(async()=>{
  try{demo=(await import(new URL('./model.js',scriptURL).href)).createScene($('stage'))}
  catch(e){console.error(e);demo=(await import(new URL('./flat.js',scriptURL).href)).createScene($('stage'));$('stage').setAttribute('aria-label','Схема сборки и выдачи заказа');scope.querySelector('.modes').style.display='none'}
  draw()
 })()
 return loading
}
function resetDemo(){
 sec=0;playing=false;confirmed=false;n=Number($('basket').value);camera(0,true)
}
async function start(fromTop=false){
 await init()
 if(fromTop||sec>=end())resetDemo()
 else if(sec>=ready()&&!confirmed){confirmed=true;if(mode>0)camera(4)}
 else if(sec<stop()&&mode===4)camera(0)
 playing=!playing;draw();resume()
}
$('runHero').onclick=()=>start(true)
$('run').onclick=()=>start()
$('basket').onchange=()=>{resetDemo();draw();resume()}
$('seek').oninput=()=>{
 playing=false
 sec=Math.min(confirmed?end():ready(),end()*Number($('seek').value)/1000)
 if(sec<ready())confirmed=false
 draw();resume()
}
buttons.forEach((b,i)=>b.onclick=async()=>{await init();camera(i);draw()})
new IntersectionObserver(([e])=>{if(e.isIntersecting)init()},{rootMargin:'600px'}).observe($('stage'))
new IntersectionObserver(([e])=>{visible=e.isIntersecting;resume()},{threshold:.14}).observe($('stage'))
document.addEventListener('visibilitychange',()=>{hold=document.hidden;resume()})

const pulseChoices=scope.querySelectorAll('.screen-choice button')
for(const choice of pulseChoices){
  choice.addEventListener('click',()=>{
    for(const item of pulseChoices) item.setAttribute('aria-pressed',String(item===choice))
    $('screen').src=choice.dataset.img
    $('screen').alt=choice.dataset.label
  })
}

// The architectural studies show possible settings, each with its own real demo basket.
const places=[
 {
  name:'Перекус по пути',copy:'Закажите воду и сэндвич ещё в вагоне. На выходе из метро подсветка подскажет, у какого окна забрать заказ.',
  action:'Собрать перекус',basket:2,
  pins:[[30,27,'Фасад','Скруглённые углы и тёмный рельефный металл. Тонкая зелёная линия помогает заметить павильон издалека.'],[56,49,'Витрина','За стеклом видно, как роботы выбирают продукты. Перед витриной остаётся свободный проход для пешеходов.']]
 },
 {
  name:'Рядом с домом',copy:'Зимним вечером тёплый свет витрины виден с начала бульвара. Заберите продукты к ужину по дороге домой.',
  action:'Собрать к ужину',basket:7,
  pins:[[43,37,'Вечерний свет','Тёплый свет направлен внутрь витрины и на дорожку вдоль фасада. Яркость вблизи жилых окон проверим на месте.'],[66,72,'Четыре окна','Соседи могут забирать заказы одновременно. Для каждой корзины открывается своё окно.']]
 },
 {
  name:'Всё на одной полке',copy:'Вода, сэндвич и апельсиновый сок. Подтвердите получение, и все три товара выедут из окна вместе.',
  action:'Собрать в дорогу',basket:3,
  pins:[[34,33,'Световой контур','Когда заказ готов, номер и подсветка помогают найти нужное окно. Открыть его можно после подтверждения.'],[56,74,'Полка выдачи','Заберите товары по отдельности или сложите в свою сумку. Полка остаётся в магазине.']]
 }
]
let currentPlace=0
const photoButtons=[...scope.querySelectorAll('[data-loc]')]
const pictures=[...$('cityview').querySelectorAll('img')]
const viewer=$('enlarged')
function showFeatures() {
 $('pins').replaceChildren()
 places[currentPlace].pins.forEach(([x,y,title,copy],i)=>{
  const feature=document.createElement('div')
  feature.className='feature '+(x<50?'east':'west')+(y>50?' north':'')
  feature.style.setProperty('--x',x+'%')
  feature.style.setProperty('--y',y+'%')
  const b=document.createElement('button')
  b.type='button'; b.setAttribute('aria-expanded','false')
  b.setAttribute('aria-label','Деталь. '+title);b.setAttribute('aria-controls','feature'+i)
  const note=document.createElement('div')
  note.className='featuretext';note.id='feature'+i;note.hidden=true
  const head=document.createElement('b')
  head.textContent=title
  note.append(head,document.createTextNode(copy))
  b.addEventListener('click',()=>{
   const open=note.hidden
   closeFeatures()
   if(open){note.hidden=false;b.setAttribute('aria-expanded','true');feature.classList.add('open')}
  })
  feature.append(b,note);$('pins').append(feature)
 })
}
function closeFeatures(){
 for(const el of $('pins').querySelectorAll('.open')){
  el.classList.remove('open');el.querySelector('button').setAttribute('aria-expanded','false')
  el.querySelector('.featuretext').hidden=true
 }
}
function showPlace(index){
 currentPlace=(index+places.length)%places.length
 const place=places[currentPlace],img=pictures[currentPlace]
 photoButtons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.loc)===currentPlace)))
 pictures.forEach((pic,i)=>pic.hidden=i!==currentPlace)
 $('placeTitle').textContent=place.name;$('placeCopy').textContent=place.copy
 $('tryCity').textContent=place.action
 if(viewer.open){$('largeCity').src=img.src;$('largeCity').alt=img.alt}
 showFeatures()
}
showFeatures()
for(const img of pictures){
 function onReady(){img.classList.add('loaded')}
 if(img.complete&&img.naturalWidth)onReady()
 else img.addEventListener('load',onReady,{once:true})
}
for(const b of photoButtons)b.onclick=()=>showPlace(Number(b.dataset.loc))
$('tryCity').onclick=()=>{
 $('basket').value=places[currentPlace].basket
 start(true)
}
function openViewer(){
 const img=pictures[currentPlace]
 $('largeCity').src=img.src;$('largeCity').alt=img.alt
 viewer.showModal();document.documentElement.classList.add('r5-fullscreen')
 $('exitZoom').focus({preventScroll:true})
}
$('expand').onclick=openViewer
$('exitZoom').onclick=()=>viewer.close()
viewer.addEventListener('close',()=>document.documentElement.classList.remove('r5-fullscreen'))
document.addEventListener('click',e=>{if(!e.target.closest('.feature'))closeFeatures()})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')closeFeatures()
 if(!viewer.open&&!e.target.closest('#city'))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault()
  showPlace(currentPlace+(e.key==='ArrowRight'?1:-1))
  if(e.target.matches('[data-loc]'))e.target.parentElement.querySelector('[aria-pressed=true]').focus({preventScroll:true})
 }
})
for(const surface of [$('cityview'),$('largeCity')]){
 let point
 surface.addEventListener('touchstart',e=>{
  point=e.touches.length===1?e.touches[0]:null
 },{passive:true})
 surface.addEventListener('touchend',e=>{
  if(!point||e.touches.length)return
  const x=e.changedTouches[0].clientX-point.clientX,y=e.changedTouches[0].clientY-point.clientY
  if(Math.abs(x)>46&&Math.abs(x)>Math.abs(y)*1.6)showPlace(currentPlace+(x>0?-1:1))
  point=null
 },{passive:true})
}

})();
