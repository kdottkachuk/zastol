const root=document.querySelector('#app'), modal=document.querySelector('dialog');
const modes=[
 ['Каждый со своего','У всех есть свой телефон или компьютер.'],
 ['Одно на всех','Передавайте одно устройство по кругу.'],
 ['Смешанный режим','Играйте со своего или делите экран с соседом.']
];
const read=(key,fallback)=>{try{return JSON.parse(sessionStorage.getItem(key))??fallback}catch{return fallback}}
const save=(key,value)=>{try{sessionStorage.setItem(key,JSON.stringify(value))}catch{}}
let profile=read('guest',{name:'Саша',face:0}),mode=read('mode',0),page='home',room,game;
let draftFace, toastTimer;
let wave=document.body.dataset.game==='wave'||location.hash==='#wave';
function games(){
 return `<div class="game-switch" role="group" aria-label="Выбор игры">
 <button data-act="game:words" aria-pressed="${!wave}">${icon('cards',20)}Кодовые слова</button>
 <button data-act="game:wave" aria-pressed="${wave}">${icon('radio',21)}На одной волне</button>
 </div>`
}
const safe=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const btn=(action,html,cls='',label='')=>`<button type="button" data-act="${action}" class="${cls}" ${label?'aria-label="'+label+'"':''}>${html}</button>`;
const header=()=>`<header class="row">
 ${btn('home','<img width="48" height="48" src="assets/dice.svg" alt="">За стол!','brand')}
 ${page==='home'?games():wave?'<div class="station">'+icon('radio',22)+'На одной волне</div>':''}
 <nav class="row">${btn('rules',icon('book')+'<span>Правила игры</span>','rules','Правила игры')}<i></i>
 ${btn('profile',avatar(profile.face)+'<span>'+safe(profile.name)+'</span>'+icon('down',17),'profile','Профиль гостя')}</nav>
</header>`
function home(){
 return `<main>
 <section class="hero">
   <img class="agents" src="${wave?'assets/radio.webp':'assets/agents.webp'}" alt="${wave?'Коты в эфире с микрофоном и радиоприёмником':'Коты-детективы с лупой и секретными карточками'}">
   <div class="intro">
    ${wave?`<h1>На одной<br><span>волне<svg viewBox="0 0 354 28" aria-hidden="true"><path d="M6 17Q23 3 40 13T74 13T108 13T142 13T176 13T210 13T244 13T278 13T312 13T348 13" stroke="#fff14f" stroke-width="10" stroke-linecap="round" fill="none"/></svg></span></h1>`:`<h1>Кодовые<br><span>слова<svg viewBox="0 0 300 20" aria-hidden="true"><path d="M3 14Q101 -6 290 5Q305 7 292 11Q153 6 5 20Q-3 21 3 14" fill="#fa5036"/></svg></span></h1>`}
    <div class="facts row"><span>${icon('users')}4–12 игроков</span><b></b><span>${icon('time')}${wave?'10–20':'15–30'} мин</span><b></b><span>${icon('chat')}Ассоциации</span></div>
   </div>
   <div class="actions row">
    ${btn('create',icon('plus',23)+'Создать комнату','btn primary')}${btn('join',icon('join',22)+'Войти по коду','btn')}
   </div>
 </section>
 <section class="modes" aria-labelledby="how">
  <h2 id="how">Как играем?</h2>
  <div class="options">${modes.map(([title,desc],i)=>`<button data-act="mode:${i}" class="mode" aria-pressed="${i===mode}">
    ${deviceArt(i)}<span class="tick">${icon('check',18)}</span><span><strong>${title}</strong><small>${desc}</small></span>
  </button>`).join('')}</div>
 </section>
 </main>`
}
function render(){
 root.classList.toggle('wave',wave);
 document.title='За стол! · '+(wave?'На одной волне':'Кодовые слова');
 root.innerHTML=header()+(page==='home'?home():page==='lobby'?lobby():wave?waveBoard():board());
 if(wave&&page==="game")hideCrowdedLabels()
}
function go(where){clearNotice();modal.close();page=where;render();window.scrollTo(0,0)}
function clearNotice(){
 clearTimeout(toastTimer);
 document.getElementById('toast').classList.remove('show')
}
function tell(text){
 if(modal.open){
  let note=modal.querySelector('.note');
  if(!note){note=document.createElement('div');note.className='note';note.setAttribute('role','alert');modal.append(note)}
  note.textContent=text;
  return
 }
 const box=document.getElementById('toast');
 box.textContent=text;box.classList.add('show');clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>box.classList.remove('show'),2600)
}
function show(title,body,lock=false){
 clearNotice();modal.innerHTML=`${lock?'':btn('close',icon('close',25),'x','Закрыть')}<h2 id="dialog-title">${title}</h2>${body}`;
 modal.dataset.lock=String(lock);if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
modal.addEventListener('cancel',e=>{if(modal.dataset.lock==='true')e.preventDefault()})
modal.addEventListener('click',e=>{
 if(e.target===modal&&modal.dataset.lock!=='true'){
  const b=modal.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()
 }
})
function chooseMode(i){
 mode=i;save('mode',i);
 document.querySelectorAll('.mode').forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
}
render()

const teamNames=['Синие','Красные'];
const full=(action,label)=>btn(action,label,'btn primary full');
const submit=label=>`<button class="btn primary full">${label}</button>`;
const joinCode=()=>String(Math.floor(1000+Math.random()*9000));
const nameField=(value='')=>`<label>Имя в игре<input name="nickname" required maxlength="16" autocomplete="off" placeholder="Как вас называть?" value="${safe(value)}"></label>`;
function profiles(){
 draftFace=profile.face;
 show('Ваш профиль',`<form id="guest">
 <div class="faces">${[0,1,2,3,4,5].map(i=>btn('face:'+i,avatar(i),i===profile.face?'chosen':'','Аватар '+(i+1))).join('')}</div>
 ${nameField(profile.name)}<p>Вы играете как гость. Имя и аватар останутся до закрытия вкладки.</p>
 ${submit('Сохранить')}</form>`)
}
function rules(){
 if(wave)return waveRules()
 show('Как играть',`<div class="guide">
 <p>Помогите своей команде первой открыть шесть слов своего цвета.</p>
 <h3>1. Выберите капитанов</h3>
 <p>Только капитаны видят цвета всех карточек. Если делите телефон, передавайте его по подсказкам на экране.</p>
 <h3>2. Назовите ассоциацию</h3>
 <p>Капитан даёт одно слово на пару своих карточек. Например, «Море» связывает «Маяк» и «Волну». Слова с поля использовать нельзя.</p>
 <h3>3. Найдите пару</h3>
 <p>Команда открывает до двух карточек. Чужой цвет приносит очко соперникам. Серая карточка не даёт очков. При ошибке ход переходит к другой команде.</p>
 </div>${full('close','Всё понятно')}`)
}
function join(){
 show('Войти по коду',`<form id="join"><label>Код комнаты<input class="digits" name="code" required inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="0000" autocomplete="off"></label>
 ${nameField(profile.name)}<p>Без регистрации. Для демо подойдут любые четыре цифры.</p>${submit('Войти в комнату'+icon('arrow'))}</form>`)
}
function createRoom(code){
 const member=(name,face,me=false,near=false)=>({name,face,me,local:me||mode===1||mode===2&&near});
 room={code:code||joinCode(),mic:false,
  teams:[[member('Маша',3),member(profile.name,profile.face,true),member('Макс',2,false,true)],
  [member('Лёша',1),member('Лера',5),member('Никита',4)]]};
 go('lobby')
}
function playerRow(p,t,i){
 return btn('person:'+t+':'+i,`${avatar(p.face)}<span class="player-name"><strong>${safe(p.name)}${p.me?' <em>вы</em>':''}</strong>
 <small>${i?'Игрок':'Капитан'}${p.local&&mode===2?' · здесь':''}</small></span>
 ${!i?icon('crown',23):''}${icon('edit',18)}`,'player')
}
function group(t){
 return `<section class="team side${t}">
 <div class="team-head row">${avatar(t===0?0:1)}<h2>${teamNames[t]}</h2><span>${icon('users',19)} ${room.teams[t].length}</span></div>
 <div class="members">${room.teams[t].map((p,i)=>playerRow(p,t,i)).join('')}
 ${room.teams[t].length<6?btn('person:'+t+':new',icon('plus',18)+(mode===2?'Добавить на устройство':'Добавить игрока'),'add'):''}</div></section>`
}
function editPerson(t,i){
 const person=room.teams[t][i];
 show(person?'Игрок':'Новый игрок',`<form id="person" data-team="${t}" data-id="${i}">
 ${nameField(person?.name)}
 <div class="fields"><label>Команда<select name="side">${teamNames.map((n,j)=>`<option value="${j}" ${j===t?'selected':''} ${room.teams[j].length>=6&&j!==t?'disabled':''}>${n}</option>`).join('')}</select></label>
 <label>Роль<select name="role"><option value="player">Игрок</option><option value="captain" ${i==='0'?'selected':''}>Капитан</option></select></label></div>
 ${mode===2&&!person?.me?`<label class="local"><input type="checkbox" name="local" ${person?.local!==false?'checked':''}> Играет с этого устройства</label>`:''}
 ${submit(person?'Сохранить':'Добавить')}
 ${person&&!person.me?btn('remove:'+t+':'+i,'Убрать из комнаты','remove'):''}
 </form>`)
}
function chat(){
 return `<div class="voice row">
 ${btn('mic',icon(room.mic?'mic':'mute',23),'round '+(room.mic?'live':''),'Переключить микрофон')}
 ${btn('video',icon('video',22),'round future','Видео · скоро')}
 <div><strong>Голосовой чат</strong><small>Микрофон ${room.mic?'включён':'выключен'} · демо</small></div>
 </div>`
}
function lobby(){
 return `<main class="room">
 <div class="topline row">${btn('home',icon('back',18)+'На главную')}${btn('mode-picker',modes[mode][0]+icon('down',16))}</div>
 <div class="room-title row"><h1>Комната</h1>
 ${mode!==1?btn('copy','<span>Код</span> '+room.code+icon('copy',20),'code','Скопировать код комнаты'):''}</div>
 <p class="hint">${mode===1?'Укажите имена игроков и передавайте устройство по очереди.':mode===2?'Укажите, кто делит с вами экран. Остальные могут войти по коду.':'Передайте друзьям код комнаты. Нажмите на игрока, чтобы сменить команду или роль.'}</p>
 <div class="groups">${group(0)}${group(1)}</div>
 <div class="control row">${mode!==1?chat():`<div class="row shared">${deviceArt(1)}<strong>Телефон подскажет, кому передать ход</strong></div>`}
 ${btn('play','Начать игру'+icon('arrow',24),'btn primary')}</div>
 <p class="demo">Демо-комната · Имена игроков можно менять</p></main>`
}
function changeMode(){
 show('Как играем?',modes.map(([n,d],i)=>btn('switch:'+i,deviceArt(i)+`<span>${n}<small>${d}</small></span>`+(mode===i?icon('check'):''),'option-row')).join(''))
}
function savePerson(form,data,name){
 const t=+form.dataset.team,i=form.dataset.id,dest=+data.get('side');
 const p=room.teams[t][i]||{face:(room.teams.flat().length+1)%6};
 const wasCaptain=i==='0';
 const captain=data.get('role')==='captain';
 if(wasCaptain&&(dest!==t||!captain)&&room.teams[t].length===1)return tell('Сначала добавьте ещё одного игрока');
 if(p.me){profile.name=name;save('guest',profile)}
 p.name=name;
 p.local=p.me||mode===1||mode===2&&data.has('local');
 if(i!=='new')room.teams[t].splice(+i,1);
 let pos=captain?0:(dest===t&&i!=='new'?Math.max(1,+i):room.teams[dest].length);
 room.teams[dest].splice(pos,0,p);
 modal.close();render()
}
function leave(){
 if(page==='home')return window.scrollTo({top:0,behavior:'smooth'});
 show('Выйти из комнаты?',`<p>Текущая партия и состав команд не сохранятся.</p>${full('exit','Выйти')}${btn('close','Остаться','cancel')}`)
}
async function copyCode(){
 try{await navigator.clipboard.writeText(room.code);tell('Код '+room.code+' скопирован')}
 catch{show('Код комнаты',`<input class="digits" aria-label="Код" readonly value="${room.code}"><p>Выделите и скопируйте код для друзей.</p>${full('close','Готово')}`)}
}

// A fixed deal makes it possible to compare the same screen on several devices.
const words=['Маяк','Сыр','Парк','Ключ','Снег','Роза','Луна','Мост','Шар','Волна','Кот','Очки','Лёд','Поезд','Печь','Лес'];
const colors=[0,1,1,2,0,1,0,2,1,0,2,0,0,1,1,2];
const examples=[
 [['Море',0,9],['Зима',4,12],['Телескоп',6,11]],
 [['Сад',2,5],['Выпечка',1,14],['Путешествие',8,13]]
];
function onDevice(role){
 const team=room.teams[game.turn];
 return role==='captain'?team[0]:team.slice(1).find(p=>p.local)
}
function beginTurn(){
 game.guesses=0;
 const captain=onDevice('captain');
 if(captain.local){
  if(room.teams.flat().filter(p=>p.local).length===1){game.phase='captain';go('game')}
  else handoff('captain')
  return
 }
 const clue=examples[game.turn].find(([,a,b])=>!game.opened.includes(a)||!game.opened.includes(b));
 game.clue=clue[0];beginGuesses()
}
function beginGuesses(){
 const player=onDevice('guess');
 if(player&&mode!==0&&room.teams.flat().filter(p=>p.local).length>1)return handoff('guess');
 game.phase=player?'guess':'watch';go('game')
}
function demoTurn(){
 const remaining=colors.map((c,i)=>i).filter(i=>colors[i]===game.turn&&!game.opened.includes(i));
 const example=examples[game.turn].find(([clue])=>clue===game.clue);
 const targets=example?example.slice(1).filter(i=>remaining.includes(i)):remaining.slice(0,2);
 targets.forEach(n=>{if(game.phase==='watch')uncover(n)});
 if(game.phase==='watch'&&targets.length<2)finishTurn()
}
function finishTurn(){
 show('Ход окончен','<p>Дальше играют '+teamNames[1-game.turn].toLowerCase()+'.</p>'+full('next','Следующий ход'+icon('arrow')),true)
}
function start(){
 if(room.teams.some(team=>team.length<2))return tell('В каждой команде нужно хотя бы два игрока');
 if(wave)return startWave();
 game={turn:0,scores:[0,0],opened:[],guesses:0,phase:'covered',clue:''};
 beginTurn()
}
function handoff(next){
 if(wave)return wavePass(next);
 game.phase='covered';go('game');
 const t=game.turn, captain=next==='captain',who=onDevice(next);
 show(mode===0?'Поле скрыто':'Передайте экран',`<div class="pass side${t}">${avatar(who.face)}<h3>${safe(who.name)}</h3><strong>${teamNames[t]} · ${captain?'Капитан':'Игрок'}</strong></div>
 <p>${captain?'Только капитан должен видеть цвета карточек. Остальные, отвернитесь!':'Карта капитана скрыта. Теперь команда может обсуждать подсказку.'}</p>
 ${full('reveal:'+next,captain?icon('eye')+'Я капитан, открыть карту':'Показать подсказку')}
 ${btn('backroom','Вернуться в комнату','cancel')}`,true)
}
function board(){
 const t=game.turn,captain=game.phase==='captain',hidden=game.phase==='covered',watch=game.phase==='watch';
 return `<main class="table">
 <div class="topline row">${btn('return',icon('back',18)+'В комнату')}
 ${mode===1?'Одно на всех':btn('mic',icon(room.mic?'mic':'mute',18)+(room.mic?'Микрофон вкл.':'Микрофон выкл.'))}</div>
 <div class="scoreboard row">${teamNames.map((n,i)=>`<div class="row score side${i} ${t===i?'active':''}">${avatar(i)}<strong>${n}</strong><b>${game.scores[i]} / 6</b></div>`).join('')}</div>
 <section class="turn">
 <small>${teamNames[t]} · ${captain?'Ход капитана':hidden?'Смена игрока':watch?'Ход команды · демо':'Угадывайте слова'}</small>
 <h2>${captain?'Придумайте подсказку':hidden?'Поле скрыто':safe(game.clue)+' <span>× '+(2-game.guesses)+'</span>'}</h2>
 </section>
 <div class="grid">${words.map((word,i)=>{
  const open=game.opened.includes(i);
  return `<button data-act="card:${i}" class="word ${open||captain?'side'+colors[i]:''} ${open?'open':''}" ${open||captain||hidden||watch?'disabled':''}>
  ${hidden?'• • •':word}${open?icon('check',17):''}${captain&&!open?`<small>${['Синие','Красные','Нейтр.'][colors[i]]}</small>`:''}</button>`
 }).join('')}</div>
 ${captain?`<form id="clue" class="clue row"><input aria-label="Подсказка" required maxlength="18" name="clue" placeholder="Одно слово" autocomplete="off">${submit('Передать ход'+icon('arrow'))}</form>`:
 `<div class="bottom row">${btn('roster',icon('users')+'Команды','btn')}${watch?btn('demo-turn','Показать ход'+icon('arrow'),'btn primary'):btn('skip','Завершить ход'+icon('arrow'),'btn primary')}</div>`}
 </main>`
}
function confirmWord(n){
 if(game.phase!=='guess'||game.opened.includes(n))return;
 show('Открыть слово?',`<div class="sample">${words[n]}</div>${full('open:'+n,'Открыть')}${btn('close','Выбрать другое','cancel')}`)
}
function uncover(n){
 modal.close();
 game.opened.push(n);game.guesses++;
 const side=colors[n];
 if(side<2)game.scores[side]++;
 render();
 if(game.scores[side]===6){
  game.phase='finished';
  show(teamNames[side]+' победили!',`<p>Все шесть слов найдены. Счёт ${game.scores.join(' — ')}.</p>${full('backroom','В комнату')}`,true)
 }else if(side!==game.turn||game.guesses===2){
  show('Ход окончен',`<p>«${words[n]}» — ${side===2?'нейтральная карточка':side===game.turn?'второе верное слово':'слово соперников'}. Дальше играют ${teamNames[1-game.turn].toLowerCase()}.</p>${full('next','Передать ход'+icon('arrow'))}`,true)
 }else tell('Есть! Осталось найти второе слово')
}
function action(key){
 const [op,a,b]=key.split(':'),i=Number(a);
 if(op.startsWith('wave-'))return waveAction(op,a)
 switch(op){
  case 'game':
   wave=a==='wave';render();
   root.querySelector('[data-act="game:'+a+'"]').focus({preventScroll:true});break;
  case 'home':leave();break;
  case 'exit':go('home');break;
  case 'rules':rules();break;
  case 'profile':profiles();break;
  case 'mode':chooseMode(i);break;
  case 'join':join();break;
  case 'create':createRoom();break;
  case 'close':modal.close();break;
  case 'copy':copyCode();break;
  case 'face':draftFace=i;modal.querySelectorAll('.faces button').forEach((el,j)=>el.classList.toggle('chosen',j===i));break;
  case 'mode-picker':changeMode();break;
  case 'switch':
   if(i!==mode){chooseMode(i);room.teams.flat().forEach(p=>p.local=p.me||i===1);room.mic=false}
   modal.close();render();break;
  case 'person':editPerson(i,b);break;
  case 'remove':if(room.teams[i].length<=1)return tell('В команде нужен капитан');
   room.teams[i].splice(+b,1);modal.close();render();break;
  case 'mic':room.mic=!room.mic;render();tell('Макет · звук не передаётся');break;
  case 'video':tell('Видеочат появится позже');break;
  case 'play':start();break;
  case 'return':show('Вернуться в комнату?',`<p>Счёт текущей партии сбросится.</p>${full('backroom','Вернуться')}${btn('close','Продолжить игру','cancel')}`);break;
  case 'backroom':go('lobby');break;
  case 'roster':show('Команды',room.teams.map((team,t)=>`<div class="lineup side${t}"><strong>${teamNames[t]}</strong><p>Капитан — ${safe(team[0].name)}</p>${team.slice(1).map(p=>safe(p.name)).join(', ')}</div>`).join('')+full('close','К игре'));break;
  case 'reveal':game.phase=a;go('game');break;
  case 'card':confirmWord(i);break;
  case 'open':uncover(i);break;
  case 'skip':show('Закончить ход?',`<p>Следующую подсказку даст капитан другой команды.</p>${full('next','Завершить ход')}${btn('close','Продолжить','cancel')}`);break;
  case 'next':game.turn=1-game.turn;game.clue='';beginTurn();break;
  case 'demo-turn':demoTurn();break;
 }
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-act]');
 if(button&&!button.disabled)action(button.dataset.act)
})
document.addEventListener('submit',e=>{
 e.preventDefault();
 const form=e.target,data=new FormData(form),name=data.get('nickname')?.trim();
 if(data.has('nickname')&&!name){form.elements.nickname.focus();return tell('Укажите имя')}
 switch(form.id){
  case 'join':profile.name=name;save('guest',profile);if(mode===1)chooseMode(0);createRoom(data.get('code'));break;
  case 'guest':
   profile={name,face:draftFace};save('guest',profile);
   if(page!=='home')Object.assign(room.teams.flat().find(p=>p.me),profile);
   modal.close();render();break;
  case 'person':savePerson(form,data,name);break;
  case 'broadcast':submitBroadcast(data);break;
  case 'clue':{
   const clue=data.get('clue').trim();
   if(!/^\p{L}+(?:-\p{L}+)?$/u.test(clue)||words.some(w=>clue.toLowerCase()===w.toLowerCase()))return tell('Выберите одно слово, которого нет на поле');
   game.clue=clue;beginGuesses();break;
  }
 }
})
// Cover private information when a captain switches away.
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&page==='game'&&game.phase==='captain')handoff('captain')
})
