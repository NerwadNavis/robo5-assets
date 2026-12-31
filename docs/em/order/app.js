'use strict';
const $=s=>document.querySelector(s),dlg=$('#sheet'),note=$('#note');
const icons={
 play:'M6 4L19 12 6 20Z',pause:'M8 5v14M16 5v14',expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',shrink:'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',
 cake:'M3 12L15 5q5 1 6 7v8H3Zm0 0h18M3 16h18M14 5V2',
 coffee:'M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 10h1.5a3 3 0 0 1 0 6h-1.8M7 5V3m4 2V2m4 3V3M2 22h17',
 bag:'M5 7.5h14l1.2 12a1.4 1.4 0 0 1-1.4 1.5H5.2a1.4 1.4 0 0 1-1.4-1.5zM8.5 9V6a3.5 3.5 0 1 1 7 0v3',
 heart:'M20.6 5.9a5.35 5.35 0 0 0-7.6 0l-1 1-1-1a5.37 5.37 0 0 0-7.6 7.6l1 1L12 21l7.6-6.5 1-1a5.37 5.37 0 0 0 0-7.6Z',
 sun:'M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0M12 2v2M2 12h2m8 8v2m8-10h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 dawn:'M2 17h20M5 21h14M6.5 17a5.5 5.5 0 1 1 11 0M12 7V3m-7 8L3 9m16 2 2-2M9.5 5.5 12 3l2.5 2.5',
 moon:'M20.6 14.2A9 9 0 0 1 9.8 3.4 9 9 0 1 0 20.6 14.2ZM17.7 3v4.8M15.3 5.4h4.8',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',swap:'M3 8h17l-4-4M21 16H4l4 4',
 tune:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 close:'M6 6l12 12M18 6L6 18',pin:'M19 10c0 5.4-7 12-7 12S5 15.4 5 10a7 7 0 1 1 14 0ZM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.5',
 pie:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 3v9l7-5.5M12 12l-6 6.5',
 bowl:'M2 10h20c-.6 7-4 9.5-10 9.5S2.6 17 2 10ZM7 21h10M4 10a4 4 0 0 1 4-5 5 5 0 0 1 8 0 4 4 0 0 1 4 5M8 7.5l1-1M14 8l2-1',
 chef:'M5.5 14a4.5 4.5 0 0 1 1-9 6.3 6.3 0 0 1 11 0 4.5 4.5 0 0 1 1 9v6.5h-13V14Zm0 3h13',
 reset:'M3 11a8.5 8.5 0 1 1 1.5 6M3 5v6h6',check:'m4 12 5 5L20 6',trash:'M3 6h18M5 6l1 15h12l1-15M9 6V3h6v3M10 10v7m4-7v7',
 edit:'M16 4a3 3 0 0 1 4 4L8 20l-5 1 1-5ZM14 6l4 4',
 cup:'M5 8h14l-2 13H7L5 8ZM3 8h18M13 8l2-5 4-1M6 13h12',
 leaf:'M20 3C15 6 5 3 4 13s15 12 16-10ZM2 22l12-12'
};
const ic=(name,size=20)=>`<svg viewBox="0 0 24 24" aria-hidden="true" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
const btn=(act,label,cls='',aria='',attr='')=>`<button class="${cls}" data-do="${act}" ${aria?'aria-label="'+aria+'"':''} ${attr}>${label}</button>`;
const money=n=>n+' ₽',fmt=n=>String(n).replace('.',','),foodImg=i=>'img/food-'+i+'.webp',thumb=i=>`<img class="thumb" src="${foodImg(i)}" alt="">`;
const esc=s=>String(s).replace(/[<>"'&]/g,x=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'})[x]);
function read(k,d){try{return JSON.parse(localStorage.getItem('em1'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('em1'+k,JSON.stringify(v));return true}catch{return false}}
const emptyCart=()=>({bowls:[],extra:extras.map(()=>0)});
let current=fresh(1),cart=emptyCart(),favorites=read('fav',[]),previous=restore(read('last',null)),edit=-1,overhead=false;
let mode=0,hall=0,guest='Андрей',slot='13:10',number=125,timeout,notice;
function tell(s){
 (dlg.open?dlg:document.body).append(note);note.textContent=s;note.classList.add('visible');clearTimeout(notice);
 notice=setTimeout(()=>note.classList.remove('visible'),2100);
}
function updateBag(){
 const n=quantity(cart);
 $('#bag').innerHTML=ic('bag',21)+(n?money(total(cart).price)+'<span>'+n+'</span>':'Корзина');
 $('#bag').classList.toggle('filled',!!n);$('#bag').setAttribute('aria-label','Корзина, позиций '+n);
}
function dismiss(){clearTimeout(timeout);document.body.append(note);dlg.close()}
function sheet(head,body,cls='',close=true){
 document.body.append(note);note.classList.remove('visible');dlg.className=cls;
 dlg.innerHTML=`<div class="dhead"><h2 id="mtitle">${head}</h2>${close?btn('close',ic('close',22),'round','Закрыть'):''}</div><section class="content">${body}</section>`;
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function setBowl(b,top=true){
 current=copy(b);overhead=false;dismiss();draw();
 if(top)window.scrollTo({top:0,behavior:'instant'});
}
function toggleFavorite(b){
 const i=favorites.findIndex(v=>key(b)===key(v));
 if(i<0)favorites.unshift(copy(b));else favorites.splice(i,1);
 const stored=save('fav',favorites);draw();tell((i<0?'Сохранено в «Мои блюда»':'Удалено из «Моих блюд»')+(stored?'':' · до закрытия страницы'));
}
function cross(b,small=false){
 let a=-Math.PI*.56;
 const all=stats(b).grams;
 const parts=ids(b).map(id=>{
  const w=2*Math.PI*b.q[id]/all;
  const pt=ang=>[50+51*Math.cos(ang),50+51*Math.sin(ang)].map(x=>x.toFixed(2)+'%').join(' ');
  const path=['50% 50%'];
  for(let k=0;k<=Math.ceil(16*w);k++)path.push(pt(a+w*k/Math.ceil(16*w)));
  a+=w;return `<img alt="" src="${foodImg(id)}" style="clip-path:polygon(${path.join(',')})">`
 }).join('');
 return `<div class="topview ${small?'small':''}"><div class="dish" role="img" aria-label="Состав боула по весу"><div class="filling">${parts||'<strong>ЕМ</strong>'}</div></div></div>`;
}
function smallPic(b){return original(b)?`<img alt="" class="pic" src="${recipes[b.r].img}">`:cross(b,true)}
function metrics(b){
 const s=stats(b);
 return [[s.grams+' г','Вес'],[s.kcal,'Ккал'],[fmt(s.p)+' г','Белки'],[fmt(s.f)+' г','Жиры'],[fmt(s.c)+' г','Углеводы']].map(([v,t])=>`<div><b>${v}</b><span>${t}</span></div>`).join('');
}
function stepper(id,qty,unit,label,dis){
 return `<div class="step">${btn('minus:'+id,ic('minus',18),'','Уменьшить · '+label)}<b>${qty}${unit}</b>${btn('plus:'+id,ic('plus',18),'','Увеличить · '+label,dis?'disabled':'')}</div>`;
}
function draw(){
 const b=current,s=stats(b),r=recipes[b.r],saved=favorites.some(v=>key(b)===key(v)),photo=original(b),isTop=overhead||!photo;
 updateBag();
 $('#main').innerHTML=`<div class="mealbar"><div class="meals" role="group" aria-label="Выберите блюдо">${recipes.map((v,i)=>btn('recipe:'+i,ic(['dawn','sun','moon','plus'][i],18)+v.meal,b.r===i?'active':'','','aria-pressed="'+(b.r===i)+'"')).join('')}</div>
 ${cafeLinks()}</div>
 <div class="feature">
 ${isTop?cross(b):'<img class="hero" src="'+r.img+'" alt="'+r.name+' в фирменном боуле ЕМ" fetchpriority="high">'}
 <span class="tag">${ic(photo?'chef':'bowl',18)}${photo?'Рецепт шефа':s.grams?'Ваш состав':'Соберите с нуля'}</span>
 ${btn('heart',ic('heart',23),'round heart '+(saved?'selected':''),saved?'Убрать из моих блюд':'Сохранить в мои блюда',(!s.grams?'disabled ':'')+'aria-pressed="'+saved+'"')}
 ${s.grams?btn('preview',ic('play',17)+'Смотреть сборку','watch'):''}
 ${photo?btn('overhead',ic(isTop?'bowl':'pie',18)+(isTop?'Фото блюда':'Вид сверху'),'view'):s.grams?'<div class="view meter">'+s.grams+' из '+maxG+' г <progress max="'+maxG+'" value="'+s.grams+'"></progress></div>':btn('add',ic('plus',18)+'Первый ингредиент','view')}
 </div>
 <section class="details">
 <div class="heading"><h1>${r.name}</h1>${!photo&&(s.grams||b.r!==3)?btn('reset',ic('reset'),'round','Сбросить изменения','title="Сбросить изменения"'):''}</div>
 <div class="nutrition">${metrics(b)}</div>
 <div class="line composition"><h3>Состав</h3>${btn('goals',ic('tune',18)+'Подбор по КБЖУ','link terra')}</div>
 <div class="components">${ids(b).map(i=>`<div class="line row">${btn('swap:'+i,thumb(i)+'<span>'+foods[i].name+'</span>'+ic('swap',16),'food','Заменить · '+foods[i].name)}${stepper(i,b.q[i],' г',foods[i].name,s.grams+foods[i].step>maxG)}</div>`).join('')||'<div class="blank"><b>Что положим в боул?</b><p>Начните с любимой основы. Можно смешивать гарниры, выбирать овощи и менять порции.</p>'+btn('mix','Попробовать пюре с фасолью','link terra')+'</div>'}</div>
 <div class="line under">${btn('add',ic('plus',20)+'Добавить ингредиент','link terra')}${btn('info',ic('info',17)+'О блюде','link muted')}</div>
 <div class="buybar">${btn(s.grams?'buy':'add','<span>'+ic(s.grams?'bag':'plus',21)+(s.grams?(edit<0?'Добавить в корзину':'Сохранить изменения'):'Выбрать ингредиенты')+'</span><strong>'+(s.grams?'':'от ')+money(s.price)+'</strong>','primary buy')}
 ${edit>=0?btn('cancelEdit','Отменить редактирование','link cancel'):''}</div>
 </section>`;
 window.notifyHost?.(b.r);
 $('#say').textContent=s.grams+' г, '+s.kcal+' ккал, '+money(s.price);
}
$('#location').innerHTML=ic('pin',18)+'ЕМ · Москва, внутри ТТК';
draw();
function cafe(){
 sheet('Городское кафе ЕМ',`<img class="banner" alt="Вход в кафе ЕМ со стороны улицы" src="img/cafe.webp">
 <h3>Как хочу, так и ем.</h3><p>Соберите боул по своему вкусу. В открытой кухне линия отмерит порции, а сотрудник проверит заказ и поставит его на стойку с вашим именем.</p>
 <b>Москва · внутри ТТК · 07:00–21:00</b>
 <p class="hint">Прототип кафе для X5. Часы работы, рецепты и цены приведены для демонстрации. Заказы не передаются на кухню, деньги не списываются.</p>
 ${btn('close','Собрать блюдо','primary')}`);
}
const cafeImg=id=>'img/cafe-'+id+'.webp';
function extraImg(e,cls='pic'){return '<img class="'+cls+'" src="'+cafeImg(e.photo)+'" alt="">'}
function controls(e,compact=false){
 const count=cart.extra[e.id];
 if(count)return stepper('x'+e.id,count,'',e.name,false);
 return btn('plus:x'+e.id,ic('plus',20),compact?'round':'addOne','Добавить · '+e.name);
}
function tile(e){
 return `<article class="tile" aria-label="${e.name}">
  <div class="tilepic">${extraImg(e,'photo')}<div data-control="${e.id}">${controls(e)}</div></div>
  <b>${e.name}</b><div class="price"><strong>${money(e.price)}</strong><span>${e.unit}</span></div>
 </article>`;
}
function grid(fn){return '<div class="tiles">'+extras.filter(fn).map(tile).join('')+'</div>'}
function menuActions(){
 return quantity(cart)?btn('cart','<span>'+ic('bag')+'Корзина <b>'+quantity(cart)+'</b></span><strong>'+money(total(cart).price)+'</strong>','primary buy','Перейти в корзину · '+money(total(cart).price)):'<span class="tip">Десерты и напитки можно заказать отдельно</span>';
}
function menu(section=0){
 const choices=['Боулы','Десерты','Напитки'].map((name,i)=>btn('list:'+i,name,i===section?'on':'','','aria-pressed="'+(i===section)+'"')).join('');
 let body='';
 if(section===0){
  body='<div class="recipeList">'+recipes.map((r,i)=>btn('recipe:'+i,smallPic(fresh(i))+`<span><b>${r.name}</b><small>${i<3?summary(fresh(i)):'Соберите своё сочетание'}</small></span><b>${i===3?'от ':''}${money(r.base)}</b>`,'recipe')).join('')+'</div>'+btn('goals',ic('tune')+'Подобрать по КБЖУ и цене','secondary mt');
 }else if(section===1){
  body='<h3>С витрины</h3>'+grid(dessert);
 }else{
  body='<h3>Кофе, чай и какао</h3>'+grid(e=>e.group==='coffee'||e.group==='tea')+'<h3>Холодные напитки</h3>'+grid(e=>e.group==='cold');
 }
 sheet('Меню на весь день','<div class="menuBody">'+body+'</div><div class="menuFoot" aria-live="polite">'+menuActions()+'</div>','catalogue');
 $('.catalogue .dhead').insertAdjacentHTML('beforeend','<div class="tabs sections" role="group" aria-label="Разделы меню">'+choices+'</div>');
}
function cartItem(e,c,history=false){
 const n=c.extra[e.id];
 return `<div class="item extraRow">${extraImg(e)}<div class="grow"><b>${e.name}</b>
 <small>${e.unit} · ${history?n+' × ':''}${money(e.price)}</small></div>${history?'<b>'+money(e.price*n)+'</b>':controls(e,true)}</div>`;
}
function savedExtras(c){return portions(c).map(e=>cartItem(e,c,true)).join('')}
function cafeLinks(){
 return '<div class="departments">'+btn('list:1',ic('cake',20)+'Десерты','link')+btn('list:2',ic('coffee',20)+'Напитки','link')+'</div>';
}

function item(b,action,button='',showG=false){
 return `<div class="item">${smallPic(b)}<div class="grow"><div class="line"><b>${title(b)}</b><b>${money(stats(b).price)}</b></div><small>${summary(b,showG)}</small><div class="actions">${action}${button}</div></div></div>`;
}
function saved(){
 const recent=previous?previous.bowls.map((b,i)=>item(b,btn('repeat:'+i,'Изменить состав','link terra'))).join('')+savedExtras(previous)+btn('again','Повторить заказ · '+money(total(previous).price),'secondary mt'):'<p>Здесь появится ваш последний заказ.</p>';
 sheet('Мои блюда',`<h3>Избранное</h3>${favorites.length?favorites.map((b,i)=>item(b,btn('fav:'+i,'Открыть рецепт','link terra'),btn('forget:'+i,ic('trash',18),'link muted','Удалить из избранного'))).join(''):'<p>Нажмите на сердечко на фото боула, чтобы сохранить свой рецепт.</p>'}
 <h3 class="mt">Последний заказ</h3>${recent}<p class="hint">Рецепты остаются в этом браузере, если разрешено локальное хранение. Имя в истории не сохраняется.</p>`);
}
const costLine=(a,z)=>`<div class="line cost"><span>${a}</span><b>${z}</b></div>`;
function info(){
 let s=stats(current);
 sheet('О блюде',`<h3>${title(current)}</h3><p>${current.r===0?'Включено 200 г основы, 50 г ягод, по 10 г миндаля и мёда.':'Включено 200 г основы, 100 г мяса или птицы, 50 г овощей и 30 г соуса.'} Можно смешивать ингредиенты в пределах каждой группы. При уменьшении порции базовая цена сохраняется.</p>
 ${costLine('Базовая цена',money(s.base))}${s.adds.map(([name,sum])=>costLine(name,'+'+money(sum))).join('')}${costLine('Итого · '+s.grams+' г',money(s.price))}
 <p class="hint">Один размер боула. В демоверсии максимум 500 г. Доплата за порцию указана при выборе ингредиента.</p>
 ${ids(current).length?'<h3>Состав ингредиентов</h3>':''}${ids(current).map(id=>`<div class="item">${thumb(id)}<div><b>${foods[id].name} · ${current.q[id]} г</b><small>${foods[id].desc}</small></div></div>`).join('')}
 <p class="hint">Состав и КБЖУ примерные. Аллергены требуют проверки по технологическим картам.</p>${btn('close','Понятно','secondary')}`);
}
let repl=-1;
function option(id){return change(current,id,repl>=0?current.q[repl]:foods[id].step,repl)}
function picker(id=-1){
 repl=id;
 const old=stats(current),swap=id>=0;
 let body=swap?`<p>Вместо «${foods[id].name}» · ${current.q[id]} г</p>`:'<p>В боуле '+old.grams+' из '+maxG+' г. Цена указана за изменение текущего состава.</p>';
 const entries=groups.map((_,g)=>foods.filter(f=>f.group===g&&f.id!==id&&(!swap||f.group===foods[id].group)));
 body+=entries.map((arr,g)=>arr.length?`<h3>${groups[g]}</h3>`+arr.map(a=>{
  const s=stats(option(a.id)),too=s.grams>maxG,d=s.price-old.price;
  return btn('put:'+a.id,thumb(a.id)+`<span>${a.name}<small>${swap?current.q[id]:a.step} г · ${Math.round((swap?current.q[id]:a.step)*a.kcal/100)} ккал</small></span><b>${too?'Нет места':d?'+'+money(d):swap?'Без доплаты':'Включено'}</b>`,'pick','',too?'disabled':'');
 }).join(''):'').join('')||(swap?'<p>В этой группе один ингредиент. Его можно убрать и добавить другой из общего списка.</p>':'');
 if(swap)body+=btn('remove:'+id,ic('minus',17)+'Убрать из блюда','secondary mt');
 sheet(swap?'Заменить ингредиент':'Добавить ингредиент',body);
}
let suggested=[],targets=[400,40,650];
const variants=suggestions();
function goals(){
 sheet('Подбор по КБЖУ',`<p>Какой боул вам подойдёт?</p>
 <div class="knobs">${[['Цена до',' ₽',150,600,10],['Белок от',' г',0,80,5],['Калорийность до',' ккал',200,950,25]].map(([label,unit,min,max,step],i)=>`<label><span class="line">${label}<b id="out${i}">${targets[i]}${unit}</b></span><input aria-label="${label}" type="range" data-limit="${i}" min="${min}" max="${max}" step="${step}" value="${targets[i]}"></label>`).join('')}</div>
 <div id="matches" aria-live="polite"></div><p class="hint">Показаны примеры сочетаний из меню. КБЖУ рассчитаны по тестовым данным на весь боул.</p>`);
 showVariants();
}
function showVariants(){
 const [cost,p,kcal]=targets,allowed=[a=>a.price<=cost,a=>a.p>=p,a=>a.kcal<=kcal];
 const fit=variants.filter(a=>allowed.every(fn=>fn(a))).sort((a,b)=>a.price-b.price||Math.abs(a.grams-380)-Math.abs(b.grams-380)||b.p-a.p);
 const distinct=new Set();
 suggested=fit.filter(a=>{const idx=ids(a.b)[0];if(distinct.has(idx))return false;distinct.add(idx);return true}).slice(0,3);
 if(!suggested.length){
  let hint='Попробуйте изменить сразу несколько условий.';
  for(let i=0;i<3;i++){
   const relax=variants.filter(a=>allowed.every((fn,j)=>i===j||fn(a)));
   if(!relax.length)continue;
   hint=['Увеличьте бюджет хотя бы до '+money(Math.min(...relax.map(v=>v.price)))+'.','Уменьшите цель по белку до '+Math.floor(Math.max(...relax.map(v=>v.p))/5)*5+' г.','Увеличьте лимит до '+Math.ceil(Math.min(...relax.map(v=>v.kcal))/25)*25+' ккал.'][i];break;
  }
  $('#matches').innerHTML='<h3>Пока нет совпадений</h3><p>'+hint+'</p>'+btn('goalreset','Вернуть исходные условия','link terra');return;
 }
 $('#matches').innerHTML='<h3>Подходящие блюда</h3>'+suggested.map(({b,kcal,p,f,c,price,grams},i)=>btn('goal:'+i,smallPic(b)+`<span>${b.r===3?foods[ids(b)[0]].name+' и '+foods[ids(b)[1]].name.toLowerCase():title(b)}<small>${grams} г · ${kcal} ккал · Б ${fmt(p)} · Ж ${fmt(f)} · У ${fmt(c)}</small></span><b>${money(price)}</b>`,'recipe')).join('');
}
function basket(){
 updateBag();
 if(!quantity(cart)){
  sheet('Корзина','<p>Выберите боул, готовый десерт или напиток.</p>'+btn('menu','Открыть меню','primary')+cafeLinks());return;
 }
 const t=total(cart),hotCount=cart.bowls.filter(hot).length;
 const bowlItems=cart.bowls.map((b,i)=>item(b,btn('edit:'+i,ic('edit',16)+'Изменить','link terra'),btn('del:'+i,ic('trash',18),'link muted','Убрать блюдо '+(i+1)),true)).join('');
 const other=portions(cart).map(e=>cartItem(e,cart)).join('');
 const addOns=cart.bowls.length?[0,1].filter(i=>!cart.extra[i]).map(i=>cartItem(extras[i],cart)).join(''):'';
 const promo=t.discount?'Скидка за комплект учтена · −'+money(t.discount):'Горячее с салатом и морсом на 18 ₽ дешевле. Скидка применится автоматически.';
 const actions=btn('more',ic('plus',17)+(cart.bowls.length?'Ещё боул':'Боул'),'link')+cafeLinks();
 sheet('Корзина',bowlItems+other+
 '<div class="cartLinks">'+actions+'</div>'+
 (addOns?'<h3 class="pairTitle">К блюду</h3>'+addOns:'')+
 (hotCount?'<div class="offer">'+promo+'</div>':'')+
 '<div class="basketFoot">'+btn('checkout','К оформлению · '+money(t.price),'primary')+'<p class="hint center">Демонстрационный заказ без оплаты</p></div>','basket');
}
function invoice(){
 return cart.bowls.map(b=>costLine(title(b)+' · '+stats(b).grams+' г',money(stats(b).price))).join('')+
 portions(cart).map(e=>costLine(e.name+' × '+cart.extra[e.id],money(e.price*cart.extra[e.id]))).join('');
}

function checkout(){
 sheet('Получение заказа',`<label class="field">Имя для стойки<input id="guest" placeholder="Ваше имя" maxlength="20" autocomplete="off" value="${esc(guest)}"></label>
 <h3>Где будете есть?</h3><div class="tabs">${['В кафе','С собой'].map((v,i)=>btn('hall:'+i,v,i===hall?'on':'','','aria-pressed="'+(i===hall)+'"')).join('')}</div>
 <h3>Когда собрать?</h3><div class="tabs">${['Собрать при мне','Ко времени'].map((v,i)=>btn('mode:'+i,v,i===mode?'on':'','','aria-pressed="'+(i===mode)+'"')).join('')}</div>
 ${mode?`<label class="field">Время выдачи в демосценарии<select id="slot">${['13:10','13:20','13:30','18:30','19:00'].map(v=>'<option '+(v===slot?'selected':'')+'>'+v+'</option>').join('')}</select></label>`:'<p>На месте вы запускаете сборку по QR-коду, через терминал или у сотрудника. Цель кухни — выдать весь заказ за 3 минуты после запуска.</p>'}
 ${invoice()}
${total(cart).discount?costLine('Скидка за комплект','−'+money(total(cart).discount)):''}
 <div class="line payout"><h3>Итого</h3><h3>${money(total(cart).price)}</h3></div>
 <p class="hint">Демо без оплаты. ${mode?'Перенесёмся сразу к началу сборки.':'Кнопка имитирует запуск на терминале.'}</p>
 ${btn('start',mode?'Показать сборку к '+slot:'Запустить сборку','primary','',!guest.trim()?'disabled':'')}${btn('cart','Вернуться в корзину','link cancel')}`);
}
let activeFilm=null,lastScreen=null;
const cellCanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const loadStill=src=>new Promise((resolve,reject)=>{
 const a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src=src;
});
const clock=s=>Math.floor(s/60)+':'+Math.floor(s%60).toString().padStart(2,'0');
function endFilm(){
 const player=activeFilm;activeFilm=null;
 if(!player)return;
 cancelAnimationFrame(player.frame);
 if(player.full&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 if(player.kind==='checkout'){
  lastScreen=player;
  
  ready();
 }else if(player.kind==='replay'){receiptPage()}
 else dismiss();
}
function start(kind='checkout'){
 if(kind==='checkout'&&(!guest.trim()||!quantity(cart)))return;
 if(kind==='preview'&&!stats(current).grams)return;
 if(kind==='replay'&&!lastScreen)return;
 const quick=kind==='preview',replay=kind==='replay';
 const b=quick?{...emptyCart(),bowls:[copy(current)]}:{extra:[...cart.extra],bowls:cart.bowls.map(copy)};
 const ticket=replay?lastScreen.ticket:number;
 const film=replay?lastScreen.film:kitchenFilm(b,guest.trim()||'Андрей',ticket,Math.floor(Math.random()*4294967295),cellCanvas);
 const cap=quick?title(current):'Заказ № '+ticket;
 const skip=quick?'К блюду':replay?'К заказу':'К выдаче';
 sheet('<span class="filmBrand">ЕМ</span><span class="filmTitle">'+cap+'</span>',
  '<div class="frame"><canvas width="1440" height="810" id="screen" role="img" aria-label="Открытая кухня ЕМ"></canvas><div class="preparing">Готовим кухню…</div></div>'+
  '<div class="controller"><div class="transport"><button id="pause" aria-label="Пауза" disabled>'+ic('pause')+'</button>'+
  '<input type="range" aria-label="Позиция в ролике" min="0" max="'+film.duration+'" value="0" step="0.01" id="seek" disabled>'+
  '<span id="position">0:00 / '+clock(film.duration)+'</span><button id="rate" aria-label="Скорость воспроизведения">1×</button>'+
  '<button id="expand" aria-label="Во весь экран">'+ic('expand',19)+'</button></div>'+
  '<div class="shelf"><div role="status"><h3 id="now">Открытая кухня</h3><small id="step">Ускоренная демонстрация</small></div>'+
  btn('skip',skip,'toDish')+'</div></div>','kitchen',false);
 const scrub=$('#seek'),pause=$('#pause'),rate=$('#rate'),stamp=$('#position'),screen=$('#screen'),expand=$('#expand');
 const p=activeFilm={film,kind,ticket,ctx:screen.getContext('2d',{alpha:false}),t:0,speed:1,run:!matchMedia('(prefers-reduced-motion: reduce)').matches,frame:0,stamp:0};
 const exit=document.createElement('button');exit.setAttribute('aria-label',quick?'Закрыть':replay?'Закрыть повтор':'Завершить показ и перейти к выдаче');exit.className='filmExit';exit.innerHTML=ic('close',21);exit.onclick=endFilm;$('.dhead').append(exit);
 if(!dlg.requestFullscreen&&!document.documentElement.requestFullscreen)expand.hidden=true;
 expand.onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else {await document.documentElement.requestFullscreen();p.full=true}
  }catch{dlg.classList.toggle('theatre')}
  const large=document.fullscreenElement||dlg.classList.contains('theatre');
  expand.innerHTML=ic(large?'shrink':'expand',19);expand.setAttribute('aria-label',large?'Свернуть':'Во весь экран');
 };
 function state(){
  const ended=p.t>=film.duration;
  pause.innerHTML=ic(ended?'reset':p.run?'pause':'play',20);
  pause.setAttribute('aria-label',ended?'Смотреть ещё раз':p.run?'Пауза':'Продолжить');
 }
 let last;
 function render(){
  const s=film.render(p.ctx,p.images,p.t);
  if(last!==s){
   $('#now').textContent=s.headline.replace(/ · (\d+) г$/, ' · $1 г');$('#step').textContent=s.detail;
   screen.setAttribute('aria-label',s.detail+' · '+s.headline);
   last=s;
  }
  scrub.value=p.t;
  scrub.style.setProperty('--passed',(100*p.t/film.duration)+'%');
  stamp.textContent=clock(p.t)+' / '+clock(film.duration);
 }
 function advance(ms){
  if(!p.run||activeFilm!==p)return;
  if(!document.hidden&&p.stamp)p.t=Math.min(film.duration,p.t+Math.min(.125,(ms-p.stamp)/1000)*p.speed);
  p.stamp=ms;render();
  if(p.t>=film.duration){
   p.run=false;state();
   if(kind==='checkout')endFilm();return;
  }
  p.frame=requestAnimationFrame(advance);
 }
 pause.onclick=()=>{
  cancelAnimationFrame(p.frame);
  if(p.t>=film.duration)p.t=0;
  p.run=!p.run;p.stamp=0;state();if(p.run)p.frame=requestAnimationFrame(advance);
 };
 rate.onclick=()=>{p.speed=p.speed===1?2:p.speed===2?.5:1;rate.textContent=String(p.speed).replace('.',',')+'×'};
 scrub.oninput=()=>{p.t=Number(scrub.value);if(film.duration-p.t<.012)p.t=film.duration;p.stamp=0;render();state()};
 const loaded=replay&&lastScreen.images?Promise.resolve(lastScreen.images):Promise.all(Object.entries(film.art).map(async ([id,path])=>[id,await loadStill(path)])).then(entries=>Object.fromEntries(entries));
 Promise.all([loaded,document.fonts?.ready]).then(([images])=>{
  p.images=images;
  if(activeFilm!==p){
   if(lastScreen===p&&dlg.open&&dlg.classList.contains('complete'))receiptPage();
   return;
  }
  render();$('.preparing').remove();scrub.disabled=pause.disabled=false;state();
  if(p.run)p.frame=requestAnimationFrame(advance);
 }).catch(()=>{
  if(activeFilm!==p)return;
  $('.preparing').textContent='Не удалось загрузить сцену. Откройте её ещё раз.';
 });
}
function ready(){
 if(!quantity(cart))return;
 previous={bowls:cart.bowls.map(copy),extra:[...cart.extra]};save('last',previous);cart=emptyCart();edit=-1;draw();
 number++;receiptPage();
}
function receiptPage(){
 const name=guest.trim();
 const line=previous.bowls.map(b=>title(b)+' · '+stats(b).grams+' г').concat(extraSummary(previous)).join('<br>');
 sheet('Заказ № '+lastScreen.ticket+' готов','<div class="counter"></div>'+
 '<h3>'+esc(name)+', '+(!previous.bowls.length&&portions(previous).every(drink)?'ваш заказ на стойке!':'приятного аппетита!')+'</h3><p>Ищите своё имя на стойке. '+(hall?'Собрали с собой.':'Можно занять столик.')+(mode?' Выдача к '+slot+'.':'')+'</p>'+
 '<div class="receipt"><span>'+line+'</span><b>'+money(total(previous).price)+'</b></div>'+
 '<p class="hint">Демонстрация завершена. Заказ доступен в разделе «Мои блюда».</p>'+
 btn('finish','Новый заказ','primary')+btn('replay',ic('reset',17)+'Смотреть ещё раз','link cancel'),'complete');
 const box=$('.counter');
 if(lastScreen.images){
  const film=lastScreen.film;
  film.shots.filter(s=>s.type==='out').forEach(s=>{
   const preview=cellCanvas(1088,612);
   preview.setAttribute('aria-label',s.headline+' · '+name);preview.setAttribute('role','img');
   film.render(preview.getContext('2d'),lastScreen.images,s.end-.05);
   box.append(preview);
  });
 }else box.innerHTML='<div class="pickName">'+esc(name)+'</div>';
}
dlg.addEventListener('cancel',e=>{if(activeFilm){e.preventDefault();endFilm()}});
dlg.addEventListener('keydown',e=>{
 if(activeFilm&&e.code==='Space'&&!e.target.closest('button,input')){e.preventDefault();$('#pause').click()}
});

dlg.addEventListener('click',e=>{if(e.target===dlg&&!dlg.classList.contains('kitchen')){
 const rect=dlg.getBoundingClientRect();
 if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dismiss();
}});
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='guest'){guest=el.value;$('[data-do=start]').disabled=!guest.trim()}
 if(el.id==='slot')slot=el.value;
 if(el.dataset.limit!==undefined){
  const i=Number(el.dataset.limit);targets[i]=Number(el.value);
  $('#out'+i).textContent=targets[i]+[' ₽',' г',' ккал'][i];showVariants();
 }
});
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-do]');if(!el||el.disabled)return;
 const [a,arg='']=el.dataset.do.split(':'),i=Number(arg);
 const y=dlg.scrollTop;
 switch(a){
 case 'close':dismiss();break;
 case 'cafe':cafe();break;
 case 'home':window.scrollTo({top:0});break;
 case 'saved':saved();break;
 case 'menu':menu();break;
 case 'list':menu(i);break;
 case 'recipe':setBowl(fresh(i));break;
 case 'heart':toggleFavorite(current);break;
 case 'overhead':overhead=!overhead;draw();break;
 case 'mix':setBowl({r:3,q:{0:200,3:50,4:100,8:30}});break;
 case 'add':picker();break;
 case 'swap':picker(i);break;
 case 'put':{const b=option(i);if(stats(b).grams<=maxG)setBowl(b,false);break}
 case 'remove':setBowl(change(current,i,-current.q[i]),false);break;
 case 'reset':setBowl(fresh(current.r),false);break;
 case 'info':info();break;
 case 'goals':goals();break;
 case 'goalreset':targets=[400,40,650];goals();break;
 case 'goal':setBowl(suggested[i].b);break;
 case 'plus':case 'minus':{
  const mult=a==='plus'?1:-1;
  if(arg.startsWith('x')){
   const idx=+arg.slice(1);cart.extra[idx]=Math.max(0,cart.extra[idx]+mult);
   if(dlg.classList.contains('catalogue')){
    updateBag();
    dlg.querySelector('[data-control="'+idx+'"]').innerHTML=controls(extras[idx]);
    $('.menuFoot').innerHTML=menuActions();
   }else{basket();dlg.scrollTop=y}
  }else{
   const b=change(current,i,mult*foods[i].step);if(stats(b).grams<=maxG){current=b;draw()}
  }
  break;
 }
 case 'buy':if(edit>=0)cart.bowls[edit]=copy(current);else cart.bowls.push(copy(current));edit=-1;draw();basket();break;
 case 'cart':basket();break;
 case 'edit':edit=i;setBowl(cart.bowls[i]);break;
 case 'del':cart.bowls.splice(i,1);if(edit===i)edit=-1;else if(edit>i)edit--;draw();basket();break;
 case 'cancelEdit':current=copy(cart.bowls[edit]);edit=-1;draw();basket();break;
 case 'more':edit=-1;draw();menu();break;
 case 'checkout':checkout();break;
 case 'mode':mode=i;checkout();break;
 case 'hall':hall=i;checkout();break;
 case 'start':start();break;
 case 'skip':endFilm();break;
 case 'preview':start('preview');break;
 case 'replay':start('replay');break;
 case 'finish':guest='Андрей';mode=hall=0;setBowl(fresh(1));break;
 case 'forget':favorites.splice(i,1);save('fav',favorites);draw();saved();break;
 case 'fav':setBowl(favorites[i]);break;
 case 'repeat':setBowl(previous.bowls[i]);break;
 case 'again':cart.bowls.push(...previous.bowls.map(copy));cart.extra=cart.extra.map((q,i)=>q+previous.extra[i]);edit=-1;draw();basket();break;
 }
 if(e.detail===0&&!el.isConnected){
 const next=(dlg.open?dlg:document).querySelector('[data-do="'+el.dataset.do+'"]');
 if(next)next.focus({preventScroll:true});else if(dlg.open)dlg.querySelector('button')?.focus({preventScroll:true});
 }
});
// The landing page can reopen the same recipe and keep the cart.
function showRecipe(choice,resume=false){
 if(activeFilm)endFilm();
 if(choice==='combo'){
  edit=-1;
  const target=current.r===1&&hot(current)&&stats(current).price===299?copy(current):fresh(1);
  if(!cart.bowls.some(b=>key(b)===key(target)))cart.bowls.push(copy(target));
  for(const i of [0,1])cart.extra[i]=Math.max(1,cart.extra[i]);
  setBowl(target);basket();return;
 }
 const extra=['desserts','drinks'].indexOf(choice);
 if(extra>=0){menu(extra+1);return}
 if(resume&&edit<0&&((choice==='mix'&&current.r===3)||current.r===+choice)){
  dismiss();window.scrollTo(0,0);return;
 }
 edit=-1;
 setBowl(choice==='mix'?{r:3,q:{0:200,3:50,4:100,8:30}}:fresh(+choice));
}
function suspendRecipe(){
 if(activeFilm&&activeFilm.run)document.querySelector('#pause')?.click();
}
if(window!==parent)document.body.classList.add('inside');
