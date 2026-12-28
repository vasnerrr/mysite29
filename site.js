const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const cakes=[[34,'Белые лепестки','Свадебные',116],[40,'Лисёнок','Детские',91],[25,'Миниатюра','Бенто',103],[0,'Тёмная вишня','Праздничные',144],[11,'Золотые акценты','Праздничные',161],[52,'Вдвоём','Свадебные',64],[20,'Пожелание','Бенто',136],[18,'Геймпад','Детские',132],[7,'Сюрприз','Бенто',151],['madeleine','Мадлен','Десерты',123],['cookies','Пряники','Десерты',108],['book','Открытая книга','3D-торты',178],['coverbook','Переплёт','3D-торты',172],['heart','Сердце','Бенто',76]];
let fav=new Set(),filter='Все',limit=4,chosen=null,slide=0,step=0;
try{fav=new Set(JSON.parse(localStorage.getItem('cakes-hearts')||'[]'))}catch{}
const link=i=>'https://t.me/solopysha_cakes/'+cakes[i][3],src=i=>cakes[i][0]+'.jpg';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const dots=all('.slideDots button');
all('.controls > button').forEach((b,j)=>b.onclick=()=>showSlide((slide+(j?1:3))%4));
dots.forEach((b,j)=>b.onclick=()=>showSlide(j));
function showSlide(nextSlide){
 if(slide===nextSlide)return;
 slide=nextSlide;const img=$('.cover img'),i=[null,0,1,2][slide];
 if(!calm)img.animate([{opacity:.3,transform:'scale(1.08)'},{opacity:1,transform:'none'}],{duration:600});
 $('.cover').classList.toggle('framed',!!slide);img.alt=slide?cakes[i][1]:'Иллюстрация торта с ягодами';img.src=slide?src(i):'berry.png';dots.forEach((b,j)=>b.setAttribute('aria-pressed',j===slide));
}
let focusMode=false,index=0,visible=[],current=0;function render(){
 const ids=[0,13,11,9,1,3,10,12,2,4,5,6,7,8].filter(i=>filter==='Все'||(filter==='Избранное'?fav.has(i):filter===cakes[i][2]));
 visible=ids;index=Math.max(0,Math.min(index,ids.length-1));
 $('.grid').classList.toggle('focusMode',focusMode);
 $('#paging').hidden=!focusMode||ids.length<2;
 $('#paging span').textContent=(index+1)+' / '+ids.length;
 $('.filters').innerHTML=['Все','Свадебные','Детские','Бенто','Праздничные','3D-торты','Десерты','Избранное'].map(t=>'<button aria-pressed="'+(filter===t)+'">'+t+'</button>').join('');
 $('.grid').innerHTML=(focusMode?ids.slice(index,index+1):ids.slice(0,limit)).map(i=>'<article><button class="pic" data-pic="'+i+'"><div><img loading="lazy" src="'+src(i)+'" alt="'+cakes[i][2]+' — '+cakes[i][1]+'"></div><h3>'+cakes[i][1]+'</h3><span class=type>'+cakes[i][2]+'</span></button><button class="fav" aria-label="В избранное — '+cakes[i][1]+'" aria-pressed="'+fav.has(i)+'" data-fav="'+i+'"><svg><use href="#heart"/></svg></button><button class="pick" data-pick="'+i+'">Заказать <svg><use href="#arr"/></svg></button></article>').join('')||'<p>Нажмите на сердечко у понравившегося торта, чтобы сохранить его здесь.</p>';
 $('#more').hidden=focusMode||ids.length<=limit;$('#likes sup').textContent=fav.size||'';
}
function category(t){index=0;filter=t;limit=4;render();$('.filters [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'center'})}
$('.filters').onclick=e=>{if(e.target.matches('button'))category(e.target.textContent)};
$('#likes').onclick=()=>{category('Избранное');$('#gallery').scrollIntoView()};
$('#more').onclick=()=>{limit=99;render()};
$('.grid').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-fav')){
  const i=+b.dataset.fav;fav.has(i)?fav.delete(i):fav.add(i);
  try{localStorage.setItem('cakes-hearts',JSON.stringify([...fav]))}catch{}
  if(filter==='Избранное')render();else{b.setAttribute('aria-pressed',fav.has(i));$('#likes sup').textContent=fav.size||''}
 }else if(b.hasAttribute('data-pick'))start(+b.dataset.pick);
 else{
  const i=current=+b.dataset.pic;$('#photo img').src=src(i);$('#photo img').alt=$('#photo h3').textContent=cakes[i][1];$('#photo a').href=link(i);$('#similar').onclick=()=>{$('#photo').close();start(i)};if(!$('#photo').open)$('#photo').showModal()
 }
};
render();
const flavors=['Подобрать со Светланой','Молочная девочка','Молочный ломтик','Фисташка и малина','Малина и йогурт','Рафаэлло','Сникерс','Ферреро Роше'];
$('#taste').innerHTML=flavors.map(t=>'<option>'+t+'</option>').join('');
$('.tastes').innerHTML=flavors.slice(1).map((t,i)=>'<button style="--color:'+['#ffefbe','#9d5842','#94af69','#dd627b','#fff','#cf8a38','#5c291d'][i]+'" aria-pressed="false">'+t+'</button>').join('');
function sync(){draw();all('.tastes button').forEach((b,i)=>b.setAttribute('aria-pressed',i+1===$('#taste').selectedIndex))}
$('.tastes').onclick=e=>{if(e.target.matches('button')){$('#taste').selectedIndex=e.target.getAttribute('aria-pressed')==='true'?0:flavors.indexOf(e.target.textContent);sync()}};
$('#taste').onchange=sync;
function menu(open){$('nav').classList.toggle('open',open);$('#burger').setAttribute('aria-expanded',open);$('#burger').textContent=open?'×':'☰'}
$('#burger').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d&&e.target.getBoundingClientRect().left>e.clientX)d.close()}});
const value=id=>$('#'+id).value.trim(),builder=$('#builder');

const dessert=()=>$('#product').selectedIndex>=5;
function configure(){
 const isSweet=dessert(),madeleine=value('product')==='Мадлен';
 $('#stage').classList.toggle('dessert',isSweet);
 $('#dessertPic').hidden=!isSweet;
 if(isSweet)$('#dessertPic').src=src(madeleine?9:10);
 $('.cakeOptions').hidden=isSweet;
 $('#piecesLabel').hidden=!isSweet;
 $('#pieces').required=isSweet;
 $('#pieces').disabled=!isSweet;
 $('#pieces').min=madeleine?4:1;
 $('#pieces').placeholder=madeleine?'От 4 шт.':'Сколько штук?';
 $('#counts').hidden=$('#countHelp').hidden=isSweet;
 $('#weight').disabled=$('#guests').disabled=isSweet;
 $('#title').textContent=isSweet?'Ваш десерт':'Вкус и декор';
}
$('#product').onchange=()=>{$('#sample button').click();configure();draw()};
function start(i){

 if(i!==undefined){chosen=i;$('#sample img').src=src(i);$('#sample').hidden=false;$('#occasion').selectedIndex=[1,2,3,0,0,1,3,2,3,3,3,0,0,3][i];$('#product').selectedIndex=[1,2,3,0,0,1,3,2,3,5,6,4,4,3][i]}
 const now=new Date();$('#date').min=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
 configure();show(0);builder.showModal();studio.mode(!!$('#taste').selectedIndex);$('.panel').scrollTop=0
}
$('#sample button').onclick=()=>{chosen=null;$('#sample').hidden=true};
all('[data-order]').forEach(b=>b.onclick=()=>{if(b.closest('#flavors')&&dessert()){$('#product').selectedIndex=0;$('#product').onchange()}start()});
let blob;
$('#upload').onchange=e=>{
 if(blob)URL.revokeObjectURL(blob);
 const file=e.target.files[0];$('#preview').hidden=!file;if(file)$('#preview').src=blob=URL.createObjectURL(file)
};
function show(n){
 step=n;$('.track i').style.width=(n+1)*25+'%';builder.dataset.step=n;draw();$('#status').textContent='';$('#step').textContent='Шаг '+(n+1)+' из 4';$('#title').textContent=[dessert()?'Ваш десерт':'Вкус и декор',dessert()?'Дата праздника':'Дата и размер','Ваши контакты','Ваша заявка'][n];
 all('fieldset').forEach((f,i)=>{f.hidden=f.disabled=i!==n});$('#back').hidden=!n;$('#next').textContent=n===3?'Отправить заявку':n===2?'Проверить →':'Дальше →';builder.scrollTop=0;$('.panel').scrollTop=0;all('fieldset')[n].scrollTop=0;
 if(!n)configure();if(n===3){
 const photo=$('#upload').files.length;
 $('#result').value=['Заказ — '+value('product'),dessert()&&'Количество — '+value('pieces')+' шт.',value('occasion')+', '+value('date').split('-').reverse().join('.'),!dessert()&&value('guests')&&'Гостей — '+value('guests'),!dessert()&&value('weight')&&'Вес — '+value('weight')+' кг',!dessert()&&'Начинка — '+value('taste'),chosen!==null&&'Оформление — '+cakes[chosen][1],!dessert()&&'Крем — '+shadeName,!dessert()&&'Декор — '+topper,!dessert()&&value('inscription')&&'Надпись — '+value('inscription'),value('note'),'Имя — '+value('name'),'Контакт — '+value('contactInfo')].filter(Boolean).join('\n');
 $('#attach').textContent=photo?'Фото прикреплено к заявке.':''
 }
}
$('#back').onclick=()=>show(step-1);
$('form').onsubmit=async e=>{
 e.preventDefault();
 if(step===1&&!dessert()&&!value('guests')&&!value('weight')){$('#status').textContent='Укажите число гостей или вес.';$('#guests').focus();return}
 if(step>=2&&!$('#agree').checked)return show(2);
 if(step<3)return show(step+1);
 $('#receipt').textContent=value('date').split('-').reverse().join('.')+' · '+value('occasion');
 builder.close();$('#sent').showModal();
 if(!calm)for(let i=0;i<24;i++){
  const p=document.createElement('i'),a=i*Math.PI/12;
  $('#sent').append(p);p.style.background=['#c02f4f','#edbc69','#f28c9a'][i%3];
  p.animate([{transform:'scale(0)'},{opacity:1,offset:.25},{transform:'translate('+Math.cos(a)*190+'px,'+(Math.sin(a)*125+40)+'px) rotate(370deg)',opacity:0}],{duration:900+i*12,easing:'ease-out'}).onfinish=()=>p.remove()
 }
};
$('#done').onclick=()=>$('#sent').close();
function clearDraft(){
 $('form').reset();$('#sample button').click();$('#sample img').removeAttribute('src');
 $('#preview').hidden=true;$('#preview').removeAttribute('src');
 if(blob)URL.revokeObjectURL(blob);blob=null;
 shadeName='Ваниль';topper='Вишни';$('#attach').textContent='';configure();sync()
}
$('#sent').onclose=clearDraft;
$('#eraseDraft').onclick=()=>{clearDraft();show(0);studio.mode(false);$('#status').textContent='Заявка очищена'};
$('#layout').onclick=()=>{focusMode=!focusMode;$('#layout').textContent=focusMode?'Сетка ⊞':'По одному';render()};
function turn(n,popup){
 if(visible.length<2)return;
 if(popup){
 current=visible[(visible.indexOf(current)+n+visible.length)%visible.length];
 $('#photo img').src=src(current);$('#photo img').alt=$('#photo h3').textContent=cakes[current][1];$('#photo a').href=link(current);
 $('#similar').onclick=()=>{$('#photo').close();start(current)};
 if(!calm)$('#photo img').animate([{opacity:.4,translate:n*35+'px 0'},{opacity:1,translate:'0 0'}],{duration:340})
 }else{index=(index+n+visible.length)%visible.length;render()}
}
all('.turn button,#paging button').forEach(b=>b.onclick=()=>turn(b.previousElementSibling?1:-1,!!b.closest('dialog')));
$('.grid').addEventListener('click',()=>$('.turn').hidden=visible.length<2);
document.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key)||builder.open||$('#sent').open)return;
 if($('#photo').open||focusMode)turn(e.key==='ArrowLeft'?-1:1,$('#photo').open)
});
for(const el of [$('#photo img'),$('.grid')]){
 let x,y;
 el.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};
 el.ontouchend=e=>{const dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>48&&Math.abs(e.changedTouches[0].clientY-y)<45&&(focusMode||$('#photo').open))turn(dx<0?1:-1,$('#photo').open)}
}
const shades={'Ваниль':'#fff3db','Роза':'#ffb4c2','Фисташка':'#cedaa3','Лаванда':'#d5bef2','Какао':'#b57a61'};
let shadeName='Ваниль',topper='Вишни';
$('.swatches').innerHTML='<small>Цвет крема</small>'+Object.entries(shades).map(([n,c])=>'<button type="button" aria-label="'+n+'" title="'+n+'" style="background:'+c+'"></button>').join('');
$('.decor').innerHTML=['Вишни','Свечи','Жемчуг'].map(n=>'<button type="button">'+n+'</button>').join('');
all('.swatches button').forEach(b=>b.onclick=()=>{shadeName=b.title;draw();studio.mode(false)});
all('.decor button').forEach(b=>b.onclick=()=>{topper=b.textContent;draw();studio.mode(false)});
for(const id of ['guests','weight','inscription'])$('#'+id).oninput=()=>draw();

const recipes=['#dfae65 #fff0d7 #cc304c','#e6b56e #fff7df #ffebcd','#5b2b20 #fff2d9 #ffefd8','#a3aa51 #eef0bc #c60c47','#dfad71 #fff0ec #dc2456','#e6c085 #ffffed #f1e1c4','#653122 #ffd9a0 #bc5413','#522519 #cca078 #693320'];
const studio=cakeStudio($('#model'));
const orderTastes=[3,4,1,2,5,6,7,0];
$('#flavorCards').innerHTML=orderTastes.map(i=>{
 const [a,b,c]=recipes[i].split(' ');
 return '<button type="button" data-recipe="'+i+'" style="--a:'+a+';--b:'+b+';--c:'+c+'"><i></i>'+flavors[i]+'</button>'
}).join('');
all('[data-recipe]').forEach(b=>b.onclick=()=>{$('#taste').selectedIndex=+b.dataset.recipe;sync();studio.mode(true)});
$('#inscription').addEventListener('focus',()=>studio.mode(false));
function draw(){
 const k=$('#taste').selectedIndex;
 all('[data-recipe]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.recipe===k));
 all('.swatches button').forEach(b=>b.setAttribute('aria-pressed',b.title===shadeName));
 all('.decor button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===topper));
 const weight=value('weight'),guests=value('guests');
 $('#portion').textContent=[guests&&'Гостей — '+guests,weight&&weight.replace('.',',')+' кг',shadeName,topper].filter(Boolean).join(' · ');
 $('#flavorName').textContent=k?flavors[k]:'Ваш торт';
 studio.update({k,weight,guests,color:shades[shadeName],decor:topper,word:value('inscription')})
}
window.addEventListener('hashchange',()=>{if(location.hash==='#constructor'&&!builder.open)start()});
if(location.hash==='#constructor')start();
const cover=$('.cover');
if(!calm&&matchMedia('(hover:hover)').matches){
 cover.onpointermove=e=>{
  const rect=cover.getBoundingClientRect();
  cover.style.setProperty('--dx',((e.clientX-rect.left)/rect.width-.5)*14+'px');
  cover.style.setProperty('--dy',((e.clientY-rect.top)/rect.height-.5)*10+'px')
 };
 cover.onpointerleave=()=>{cover.style.setProperty('--dx','0px');cover.style.setProperty('--dy','0px')}
}
let startX;
cover.ontouchstart=e=>startX=e.touches[0].clientX;
cover.ontouchend=e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>60)all('.controls > button')[dx>0?0:1].click()};
all('.tastes button').forEach((b,i)=>{let [a,d,c]=recipes[i+1].split(' ');b.style.setProperty('--layers','repeating-linear-gradient(-12deg,'+a+' 0 6px,'+d+' 6px 10px,'+c+' 10px 13px,'+d+' 13px 16px)')});

const rail=$('.reviewsRail'),arrows=all('.reviewTitle button');
arrows.forEach((b,i)=>b.onclick=()=>rail.scrollBy({left:(i?1:-1)*(rail.children[1].offsetLeft-rail.children[0].offsetLeft),behavior:calm?'instant':'smooth'}));
function railState(){arrows[0].disabled=rail.scrollLeft<2;arrows[1].disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2}
rail.addEventListener('scroll',railState);new ResizeObserver(railState).observe(rail);railState();
