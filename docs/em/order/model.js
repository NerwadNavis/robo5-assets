// Иллюстративные данные на 100 г и вес одного шага дозатора.
const foods=[
 ['Картофельное пюре',0,50,110,2.2,4.4,15.4,'Картофель, молоко, сливочное масло, соль.'],
 ['Рис жасмин',0,50,130,2.7,0.3,28.2,'Рис жасмин, вода, соль.'],
 ['Гречка',0,50,110,4.2,1.1,21,'Гречневая крупа, вода, соль.'],
 ['Красная фасоль',2,50,127,8.7,0.5,22.8,'Красная фасоль, вода, соль.'],
 ['Тефтели',1,50,219,16,13,9.5,'Говядина, лук, яйцо, пшеничные сухари, специи.'],
 ['Куриное филе',1,50,165,31,3.6,0,'Куриное филе, растительное масло, соль и перец.'],
 ['Зелёный горошек',2,50,76,5.2,0.4,12.3,'Зелёный горошек, соль.'],
 ['Брокколи',2,50,35,2.4,0.4,6.6,'Брокколи на пару.'],
 ['Грибной соус',3,30,138,3.6,10,8.4,'Шампиньоны, сливки, лук, пшеничная мука, масло, соль.'],
 ['Терияки с кунжутом',3,30,155,4,3,28,'Соевый соус с пшеницей, сахар, имбирь, рисовый уксус, кунжут.'],
 ['Томатный соус',3,30,64,1.5,2,10,'Томаты, базилик, оливковое масло, чеснок, соль.'],
 ['Кукуруза',2,50,96,3.4,1.5,19,'Зёрна сладкой кукурузы, соль.'],
 ['Овсяная каша',0,50,99,3.2,3.5,14,'Овсяные хлопья, молоко, вода, соль.'],
 ['Микс ягод',4,50,47,1,0.4,10,'Клубника, голубика и малина.'],
 ['Миндальные лепестки',5,10,579,21,50,22,'Обжаренный миндаль.'],
 ['Мёд',6,10,304,0.3,0,82,'Цветочный мёд.']
].map(([name,group,step,kcal,p,f,c,desc],id)=>({id,name,group,step,kcal,p,f,c,desc}));
const groups=['Основа','Мясо и птица','Овощи и бобовые','Соусы','Ягоды','Миндаль','Мёд'];
const fees=[25,59,39,19,39,19,19],limits=[200,100,50,30,0,0,0],morning=[200,0,0,0,50,10,10],maxG=500;
const recipes=[
 {name:'Ягодная овсянка',meal:'Завтрак',img:'img/EM_Breakfast.webp',base:179,initial:{12:200,13:50,14:10,15:10}},
 {name:'Домашний обед',meal:'Обед',img:'img/EM_Lunch.webp',base:299,initial:{0:200,4:100,6:50,8:30}},
 {name:'Курица терияки',meal:'Ужин',img:'img/EM_Dinner.webp',base:299,initial:{1:200,5:100,7:50,9:30}},
 {name:'Свой боул',meal:'Свой боул',base:300,initial:{}}
];
// Индексы 0 и 1 остаются у салата и морса для совместимости с первым меню.
const extras=[
 ['Овощной салат','120 г',119,15,'salad'],
 ['Ягодный морс','300 мл',79,12,'cold'],
 ['Медовик','120 г',159,0,'sweet'],
 ['Чизкейк Нью-Йорк','120 г',189,1,'sweet'],
 ['Наполеон','130 г',169,2,'sweet'],
 ['Брауни','90 г',139,3,'sweet'],
 ['Капучино','250 мл',149,4,'coffee'],
 ['Латте','300 мл',169,7,'coffee'],
 ['Американо','200 мл',109,5,'coffee'],
 ['Эспрессо','30 мл',89,6,'coffee'],
 ['Фильтр-кофе','250 мл',119,10,'coffee'],
 ['Чёрный чай с лимоном','300 мл',89,8,'tea'],
 ['Зелёный чай с мятой','300 мл',89,9,'tea'],
 ['Какао','250 мл',149,11,'tea'],
 ['Компот из сухофруктов','300 мл',79,13,'cold'],
 ['Апельсиновый сок','250 мл',129,14,'cold']
].map(([name,unit,price,photo,group],id)=>({name,unit,price,photo,group,id}));
const quantity=c=>c.bowls.length+c.extra.reduce((sum,n)=>sum+n,0);
const portions=c=>extras.filter(e=>c.extra[e.id]>0);
const drink=e=>['coffee','tea','cold'].includes(e.group);
const dessert=e=>e.group==='sweet';
const extraSummary=c=>portions(c).map(e=>e.name+' × '+c.extra[e.id]);
function restore(c){
 if(!Array.isArray(c?.bowls)||!Array.isArray(c?.extra))return null;
 const result={bowls:c.bowls,extra:extras.map(e=>Number.isSafeInteger(c.extra[e.id])&&c.extra[e.id]>0?c.extra[e.id]:0)};
 return quantity(result)?result:null;
}

function fresh(r){return {r,q:{...recipes[r].initial}}}
function copy(b){return {r:b.r,q:{...b.q}}}
function ids(b){return Object.keys(b.q).map(Number).sort((i,j)=>foods[i].group-foods[j].group||i-j)}
function key(b){return b.r+'|'+JSON.stringify(b.q)}
function original(b){return b.r!==3&&key(fresh(b.r))===key(b)}
function title(b){return recipes[b.r].name}
function summary(b,items=false){return ids(b).map(i=>foods[i].name+(items?' '+b.q[i]+' г':'')).join(', ')}
function stats(b){
 let grams=0,kcal=0,p=0,f=0,c=0,base=recipes[b.r].base,price=base,adds=[];
 const used=groups.map(()=>0),free=b.r===0?morning:limits;
 for(const i of ids(b)){
  const a=foods[i],g=b.q[i];used[a.group]+=g;grams+=g;
  kcal+=a.kcal*g/100;p+=a.p*g/100;f+=a.f*g/100;c+=a.c*g/100;
 }
 used.forEach((n,g)=>{const x=n-free[g];if(x>0){
  const delta=fees[g]*x/foods.find(a=>a.group===g).step;
  price+=delta;adds.push([groups[g]+' · ещё '+x+' г',delta]);
 }});
 return {grams,kcal:Math.round(kcal),p:+p.toFixed(1),f:+f.toFixed(1),c:+c.toFixed(1),price,base,adds};
}
const hot=b=>b.r!==0&&[0,1].every(g=>ids(b).some(i=>foods[i].group===g));
function total(cart){
 let sum=cart.bowls.reduce((n,b)=>n+stats(b).price,0);
 cart.extra.forEach((n,i)=>sum+=extras[i].price*n);
 const combos=Math.min(cart.bowls.filter(hot).length,cart.extra[0],cart.extra[1]);
 return {combos,sum,discount:18*combos,price:sum-18*combos};
}
function change(b,id,amount,remove=-1){
 const next=copy(b);
 if(remove>=0)delete next.q[remove];
 next.q[id]=(next.q[id]||0)+amount;
 if(next.q[id]<=0)delete next.q[id];
 return next;
}
function suggestions(){
 const all=recipes.slice(0,3).map((_,i)=>fresh(i));
 for(const base of [0,1,2])for(const meat of [4,5])for(const veg of [3,6,7,11])
 for(const sauce of [8,9,10])for(const g of [100,150,200])for(const m of [100,150,200])
 all.push({r:3,q:{[base]:g,[meat]:m,[veg]:50,[sauce]:30}});
 return all.map(b=>({b,...stats(b)}))
}
