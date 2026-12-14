// На одной волне. A radio tuner for finding a shared association.
Object.assign(paths,{
 cards:'<path d="M7 18 5 19 1.5 5l9-2.5 1.2 4"/><rect x="9" y="6" width="11" height="15" rx="2" transform="rotate(12 14.5 13.5)"/><path d="M12.5 13.5h4m-2-2v4"/>',
 radio:'<path stroke-width="2.6" d="M2 10v4m4-7v10m4-14v18m4-14v10m4-12v14m4-9v4"/>',
 minus:'<path stroke-width="2.5" d="M4 12h16"/>',
 antenna:'<circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M8 8q-4 4 0 8m8-8q4 4 0 8M5 5q-7 7 0 14M19 5q7 7 0 14"/>',
 snow:'<g stroke="#285dd9"><path d="M12 1v22M2.5 6.5l19 11m0-11-19 11M9 3l3 3 3-3m-6 18 3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M3 14l4 1-1 4m12-14-1 4 4 1"/></g>',
 sun:'<circle cx="12" cy="12" r="5.7" stroke="#e9441d" fill="#ffcc43"/><path stroke="#e9441d" d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.7 1.7m12.6 12.6L20 20M4 20l1.7-1.7M18.3 5.7 20 4"/>'
})
const broadcasts=[
 ['Холодно','Горячо','Какао с зефирками',77,70],
 ['Тихо','Громко','Мурчание кота',18,28],
 ['Порядок','Хаос','Кухня после вечеринки',87,69],
 ['Будни','Праздник','Пицца в пятницу',64,55],
 ['Просто','Сложно','Собрать шкаф',57,63],
 ['Рано','Поздно','Завтрак в полдень',68,54]
]
function waveRules(){
 show('На одной волне',`<div class="guide">
 <p>Угадайте секретную частоту по подсказке капитана. У каждой команды три раунда.</p>
 <h3>1. Капитан видит частоту</h3>
 <p>На шкале от 0 до 100 отмечена секретная точка между двумя понятиями. Придумайте пример для этого места, не называя число. Например, «какао» между «холодно» и «горячо».</p>
 <h3>2. Команда ловит волну</h3>
 <p>Обсудите подсказку и передвиньте бегунок. Кнопки «−» и «+» меняют значение на один шаг.</p>
 <h3>3. Проверьте совпадение</h3>
 <p>За точное попадание вы получаете 100 очков. Каждый шаг от цели вычитает одно очко. За шесть раундов победит команда с большей суммой.</p>
 </div>${full('close','Всё понятно')}`)
}
function startWave(){
 game={scores:[0,0],round:0,turn:0};
 nextBroadcast()
}
function nextBroadcast(){
 const [left,right,example,target,automated]=broadcasts[game.round];
 Object.assign(game,{left,right,target,automated,clue:'',draft:'',guess:50,turn:game.round%2,points:0});
 if(onDevice('captain').local){
  if(sharedRadio())return wavePass('captain')
  game.phase='captain';go('game')
 }else{
  game.clue=example;
  receiveSignal()
 }
}
function sharedRadio(){return room.teams.flat().filter(p=>p.local).length>1}
function receiveSignal(){
 if(onDevice('guess')&&sharedRadio())return wavePass('guess');
 game.phase=onDevice('guess')?'guess':'watch';go('game')
}
function wavePass(role){
 const who=onDevice(role),captain=role==='captain';
 game.phase='covered';go('game')
 show(sharedRadio()?'Передайте экран':'Частота скрыта',`<div class="pass side${game.turn}">${avatar(who.face)}
 <h3>${safe(who.name)}</h3><strong>${teamNames[game.turn]} · ${captain?'Капитан':'Игрок'}</strong></div>
 <p>${captain?'Только капитан видит секретную частоту. Спрячьте экран от остальных.':'Частота скрыта. Покажите подсказку команде и настройте приёмник вместе.'}</p>
 ${full('reveal:'+role,captain?icon('eye')+'Открыть частоту':'Показать подсказку')}
 ${btn('backroom','Вернуться в комнату','cancel')}`,true)
}
function submitBroadcast(data){
 const clue=data.get('broadcast').trim()
 if(!clue||/\d/.test(clue))return tell('Напишите подсказку без цифр')
 game.clue=clue;game.draft='';receiveSignal()
}
function waveAction(op,a){
 if(page!=='game'||!wave)return
 if(op==='wave-step'&&game.phase==='guess')setFrequency(game.guess+Number(a))
 if(op==='wave-lock'&&['guess','watch'].includes(game.phase)){
  if(game.phase==='watch')game.guess=game.automated
  game.points=100-Math.abs(game.guess-game.target)
  game.scores[game.turn]+=game.points
  game.phase='result';render()
 }
 if(op==='wave-next'&&game.phase==='result'){
  if(game.round===broadcasts.length-1){
   const [blue,red]=game.scores
   const headline=blue===red?'Ничья!':teamNames[blue>red?0:1]+' победили!'
   show(headline,`<div class="totals">${game.scores.map((s,t)=>`<div class="score side${t} row">${avatar(t)}${teamNames[t]}<b>${s}</b></div>`).join('')}</div>
    ${full('play','Сыграть ещё раз')}${btn('backroom','В комнату','cancel')}`,true)
  }else{game.round++;nextBroadcast()}
 }
}
function setFrequency(value){
 game.guess=Math.min(100,Math.max(0,value))
 const face=document.querySelector('.tuner')
 face.querySelector('input').value=game.guess
 face.style.setProperty('--position',game.guess+'%')
 face.querySelector('output').value=game.guess
 hideCrowdedLabels()
}
function hideCrowdedLabels(){
 const box=document.querySelector('.needle output')?.getBoundingClientRect()
 if(!box)return
 document.querySelectorAll('.scale span').forEach(label=>{
  const tick=label.getBoundingClientRect()
  label.style.visibility=tick.right+4>box.left&&tick.left-4<box.right?'hidden':'visible'
 })
}
window.addEventListener('resize',hideCrowdedLabels)
document.addEventListener('input',e=>{
 if(e.target.name==='broadcast')game.draft=e.target.value
 if(e.target.id==='tune')setFrequency(+e.target.value)
})
function audioBars(){
 const values=Array.from({length:89},(_,i)=>{
  const wave=Math.abs(Math.sin(i*.18+.6))*.5+.5
  const h=Math.round((7+Math.abs(Math.cos(i*.5)*30)+Math.sin(i*2.6)*7)*wave)
  return `<path d="M${i*10+5} ${50-h}v${2*h}" stroke="hsl(${218+157*i/88} 86% ${65-i*.07}%)" stroke-width="6.4" stroke-linecap="round"/>`
 })
 return `<svg class="audio-bars" aria-hidden="true" viewBox="0 0 890 100" preserveAspectRatio="none">${values.join('')}</svg>`
}
function tuner(){
 const captain=game.phase==='captain', result=game.phase==='result',active=game.phase==='guess'
 const value=captain?game.target:game.guess
 return `<div class="receiver ${result?'unveiled':''}">
  <div class="bezel row"><span><i></i>${captain?'Секрет':result?'Итоги':'В эфире'}</span><div class="grille"></div><b>Раунд ${game.round+1} / ${broadcasts.length}</b></div>
  <div class="display">
   <div class="poles row"><strong>${game.round===0?icon('snow',27):'<i></i>'}${game.left}</strong><strong>${game.right}${game.round===0?icon('sun',27):'<i></i>'}</strong></div>
   <div class="tuner" style="--position:${value}%">
    ${audioBars()}<div class="ruler"></div>
    <div class="scale row" aria-hidden="true"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>
    ${result?`<div class="target" style="left:${game.target}%"><b>${game.target}</b></div>`:''}
    <div class="needle"><output for="tune">${value}</output></div>
    ${active?'<input type="range" id="tune" min="0" max="100" value="'+value+'" aria-label="Частота от '+game.left+' до '+game.right+'">':''}
   </div>
  </div>
  <div class="radio-controls row">
   ${active?btn('wave-step:-1',icon('minus',24),'round','Уменьшить частоту')+'<span>Передвиньте бегунок</span>'+btn('wave-step:1',icon('plus',24),'round','Увеличить частоту'):
   result?`<span class="key answer">Ответ · ${game.guess}</span><span class="key goal">Цель · ${game.target}</span>`:
   captain?icon('eye')+'Только для капитана':icon('antenna')+'Команда обсуждает ответ'}
  </div>
 </div>`
}
function waveBoard(){
 const {turn:t,phase,clue,round,points}=game
 const active=phase==='guess',watch=phase==='watch',captain=phase==='captain',result=phase==='result'
 const last=round===broadcasts.length-1
 const heading=captain?'Дайте подсказку':result?`<span>+${points}</span> Совпадение ${points}%`:safe(clue)
 const subtitle=captain?'Придумайте пример для отмеченной частоты':result?safe(clue):watch?'Ход команды · демо':'Подсказка капитана'
 return `<main class="table studio">
 <div class="topline row">${btn('return',icon('back',18)+'В комнату')}
 ${mode===1?'Одно на всех':btn('mic',icon(room.mic?'mic':'mute',18)+(room.mic?'Микрофон вкл.':'Микрофон выкл.'))}</div>
 <div class="scoreboard row">${teamNames.map((n,i)=>`<div class="row score side${i} ${t===i?'active':''}">${avatar(i)}<strong>${n}</strong><b>${game.scores[i]}</b></div>`).join('')}</div>
 ${phase==='covered'?'':`<section class="turn" aria-live="polite">
 <small>${teamNames[t]} · ${subtitle}</small><h2>${heading}</h2>
 </section>${tuner()}
 ${captain?`<form class="clue row" id="broadcast"><input aria-label="Подсказка капитана" name="broadcast" value="${safe(game.draft)}" required maxlength="40" placeholder="Ваша подсказка" autocomplete="off">${submit('Передать ход'+icon('arrow'))}</form>`:
 `<div class="bottom row">${btn('roster',icon('users')+'Команды','btn')}
 ${result?btn('wave-next',(last?'Итоги игры':'Следующий раунд')+icon('arrow'),'btn primary'):
 btn('wave-lock',active?'Проверить'+icon('check'):'Показать ход'+icon('arrow'),'btn primary')}</div>`}`}
 </main>`
}
