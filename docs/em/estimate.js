const groups=[
['Посещаемость и зал',[
['d','План продаж в будний день',420,0,2000,'заказов'],
['w','План продаж в выходной',120,0,2000,'заказов'],
['wd','Будней в месяц',22,1,31,'дн.'],['we','Выходных в месяц',8,0,31,'дн.'],
['done','Доля выполнения после лимита мощности',98.5,0,100,'%'],
['seat','Посадка в зале',60,0,100,'%'],['places','Мест в зале',50,1,200,'мест'],['stay','Время за столом',30,5,120,'мин']]],
['Структура чеков и скидки',[
['s1','Завтрак с напитком',25,0,100,'%'],['s2','Обед из трёх позиций',50,0,100,'%'],['s3','Одно блюдо с опциями',20,0,100,'%'],['s4','Только напиток',5,0,100,'%'],
['disc','Дополнительная скидка на обеды',0,0,80,'%'],['sub','Доля обедов с этой скидкой',0,0,100,'%']]],
['Договор с работодателем',[
['bd','План новых продаж в будний день',65,0,1000,'обедов'],['bs','Скидка для работодателя',10,0,100,'%'],['bp','Из них в часы пик',50,0,1000,'обедов'],['bc','Дополнительные постоянные затраты',0,0,2000,'тыс. ₽']]],
['Цена одной покупки',[
['p1','Завтрак с напитком',309,1,2000,'₽'],['p2','Комплекс после скидки за набор',479,1,2000,'₽'],['p3','Одно блюдо с опциями',349,1,2000,'₽'],['p4','Напиток отдельно',169,1,2000,'₽']]],
['Продукты и упаковка на чек',[
['f1','Завтрак, продукты',85,0,1200,'₽'],['f2','Обед, продукты',158,0,1200,'₽'],['f3','Блюдо, продукты',112,0,1200,'₽'],['f4','Напиток, продукты',39,0,1200,'₽'],
['a1','Завтрак, упаковка',19,0,200,'₽'],['a2','Обед, упаковка',29,0,200,'₽'],['a3','Блюдо, упаковка',18,0,200,'₽'],['a4','Напиток, упаковка',8,0,200,'₽'],
['ship','Логистика на чек',16,0,150,'₽'],['loss','Списания на чек',12,0,150,'₽'],['pay','Эквайринг от оплаты',2,0,15,'%'],['vat','НДС в чеке, сценарий',0,0,40,'%']]],
['Команда и расходы за месяц',[
['hd','Человеко-часов в будни за день',42,1,200,'ч'],['hw','Человеко-часов в выходной',30,1,200,'ч'],['hr','Продуктивных часов на ставку',150,1,260,'ч'],['salary','Одна ставка с начислениями',125,1,600,'тыс. ₽'],
['rent','Аренда и эксплуатация',600,0,4000,'тыс. ₽'],['other','Прочие расходы кафе',225,0,1500,'тыс. ₽'],['service','Техническое обслуживание линии',80,0,1000,'тыс. ₽'],['it','Поддержка цифровых сервисов',40,0,1000,'тыс. ₽'],['center','Управление направлением',250,0,3000,'тыс. ₽'],['renew','Резерв обновления от чистой выручки',2,0,30,'%'],['cann','Доля замещения покупок в X5',15,0,100,'%'],['lost','Упущенный вклад на замену',90,0,700,'₽'],['saved','Сколько ставок исключает линия',2,0,20,'ставок']]],
['Ограничения в пиковое окно',[
['peak','Доля спроса в пике',45,1,100,'%'],['window','Продолжительность пика',2.5,0.25,14,'ч'],['twin','Два блюда среди чеков в пике',60,0,100,'%'],['robot','Линия под нагрузкой',210,1,1000,'блюд/ч'],['hot','Тепловая зона в пересчёте на заказы',120,1,600,'заказов/ч'],['bar','Бар при заданной доле напитков',100,1,600,'напитков/ч'],['drink','Напитков на 100 заказов в пике',80,0,200,'шт.'],['pass','Комплектация и выдача',120,1,600,'заказов/ч'],['load','Допустимая загрузка',85,1,100,'%']]],
['Запуск и разгон',[
['first','Проверка спроса и доступа',180,0,5000,'тыс. ₽'],['lab','Прототип и испытания',1320,0,15000,'тыс. ₽'],['build','Ремонт и оснащение кафе',8000,0,50000,'тыс. ₽'],['line','Линия с доставкой и вводом',10000,0,60000,'тыс. ₽'],['app','Заказ, касса, интеграции',2000,0,40000,'тыс. ₽'],['start','Подготовка к открытию',1500,0,30000,'тыс. ₽'],['deposit','Обеспечительный платёж',600,0,9000,'тыс. ₽'],['working','Оборотный капитал в запасах',1400,0,20000,'тыс. ₽'],['r1','Спрос в первый месяц',60,0,100,'%'],['r2','Спрос во второй месяц',80,0,100,'%'],['r3','Спрос в третий месяц',90,0,100,'%']]]];
const base=Object.fromEntries(groups.flatMap(g=>g[1].map(x=>[x[0],x[2]])));
const cases=[['Низкий спрос',{d:300,w:70}],['Базовый',{}],['Высокий спрос',{d:540,w:180}],['НДС 22%',{vat:22}],['Высокая аренда',{rent:1000}],['Скидка 10%',{disc:10,sub:30}]];
function calc(x){
 const s=[x.s1,x.s2,x.s3,x.s4].map(n=>n/100),avg=t=>s.reduce((a,n,i)=>a+n*x[t+(i+1)],0);
 const price=avg('p')-s[1]*x.p2*x.disc*x.sub/10000,net=price/(1+x.vat/100),food=avg('f'),pack=avg('a'),per=food+pack+x.ship+x.loss+price*x.pay/100,unit=net-per,groupUnit=unit-net*x.renew/100-x.cann*x.lost/100;
 const fte=(x.wd*x.hd+x.we*x.hw)/x.hr,wage=fte*x.salary*1000,fixed=wage+(x.rent+x.service+x.it+x.other)*1000,groupFixed=fixed+x.center*1000;
 const capList={'Линия':x.robot/(1+x.twin/100),'Тепловая зона':x.hot,'Бар':x.drink?x.bar*100/x.drink:Infinity,'Выдача':x.pass,'Зал':x.seat?x.places*60/x.stay*100/x.seat:Infinity};
 const tight=Object.keys(capList).reduce((a,b)=>capList[a]<capList[b]?a:b),cap=capList[tight]*x.load/100, peak=x.peak/100,perf=x.done/100,allowed=cap*x.window,feasible=t=>t*(1-peak)+Math.min(t*peak,allowed);
 const inv=['first','lab','build','line','app','start','deposit','working'].reduce((a,k)=>a+x[k]*1000,0);
 function model(k){
 const requests=(x.d*x.wd+x.w*x.we)*k,served=feasible(x.d*k)*x.wd+feasible(x.w*k)*x.we,orders=served*perf,gross=orders*price,rev=orders*net,eb=orders*unit-fixed,flow=orders*groupUnit-groupFixed,auto=(x.saved*x.salary-x.service)*1000-(served-orders)*groupUnit;
 return {requests,served,orders,gross,rev,eb,flow,auto,margin:rev?eb/rev:null,peakRate:x.d*k*peak/x.window,need:x.d*k*peak/x.window*(1+x.twin/100)/(x.load/100)}}
 const steady=model(1),months=[x.r1/100,x.r2/100,x.r3/100,1].map(model);
 function payback(cost,k){
 if(months[3][k]<=0)return null;
 let bal=cost;if(!cost)return 0;
 for(let i=0;i<3;i++){if(months[i][k]>=bal)return i+1;bal-=months[i][k]}
 return 3+Math.ceil(bal/months[3][k]-1e-9)}
 function needD(cost,v){if(v<=0||perf<=0)return null;const qty=Math.max(0,(cost/v/perf-x.we*feasible(x.w))/x.wd);return qty*peak<=allowed?Math.ceil(qty-1e-9):peak<1?Math.ceil((qty-allowed)/(1-peak)-1e-9):null}
 let cum=-inv,min=cum;
 const series=months.map(a=>{cum+=a.flow;min=Math.min(min,cum);return cum});
 const groupD=needD(groupFixed,groupUnit),cafeD=needD(fixed,unit);
 const bprice=x.p2*(1-x.bs/100),bu=bprice/(1+x.vat/100)*(1-x.renew/100)-bprice*x.pay/100-x.f2-x.a2-x.ship-x.loss-x.cann*x.lost/100;
 const free=(limit,rate)=>Math.max(0,limit*x.load/100*x.window-Math.min(x.d*peak,allowed)*rate);
 const freeSlots=Math.min(free(x.robot,1+x.twin/100)/2,free(x.hot,1),free(x.pass,1),free(x.bar,x.drink/100),x.seat?free(capList['Зал'],1):Infinity);
 const bcount=x.bd-x.bp+Math.min(x.bp,freeSlots);
 const add=bu*bcount*perf*x.wd-x.bc*1000;
 const bneed=bu*perf>0?Math.ceil(Math.max(0,x.bc*1000-steady.flow)/(bu*perf*x.wd)):null;
 return {bprice,bu,bcount,freeSlots,add,bneed,...steady,price,net,food,pack,per,unit,groupUnit,fte,wage,fixed,groupFixed,capList,cap,tight,allowed,inv,months,series,peakNeed:-min,pb:payback(inv,'flow'),robotPB:payback(x.line*1000,'auto'),groupD,cafeD,groupMin:groupUnit>0?Math.ceil(groupFixed/groupUnit):null,siteMin:unit>0?Math.ceil(fixed/unit):null,slack:steady.flow/1000+x.rent,marginBeforeOH:steady.eb-steady.orders*(unit-groupUnit),maxStable:Math.floor(allowed/peak),avgBowls:s[0]+2*s[1]+s[2]};
}

