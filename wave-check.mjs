import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{
 const page=await browser.newPage({hasTouch:true});
 page.setDefaultTimeout(2800)
 page.on('pageerror',e=>{console.error(e);process.exitCode=1})
 const open=()=>page.goto(pathToFileURL('wave.html').href);
 const click=act=>page.locator('[data-act="'+act+'"]').first().tap()
 const $=s=>page.locator(s)
 const snapshot=async(name,width=390,height=844)=>{
  await page.setViewportSize({width,height})
  await page.evaluate(()=>document.fonts.ready)
  await page.waitForTimeout(name==="result"?500:250)
  await page.screenshot({path:'previews/wave-'+name+'.png',fullPage:true})
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
 }
 const sweep=async()=>{
  for(const width of [320,360,375,390,425,540,760,768,950,951,1024,1121,1200,1366,1920]){
   await page.setViewportSize({width,height:800})
   const r=await page.evaluate(()=>[document.documentElement.scrollWidth,...Array.from(document.querySelectorAll('.hero h1,.receiver,header')).filter(n=>n.scrollWidth>n.offsetWidth).map(n=>n.className)])
   assert.deepEqual(r,[width])
  }
 }
 await open();await sweep()
 await snapshot('desktop',1366,900);await snapshot('mobile');await snapshot('tablet',768,1024)
 await click('game:words');assert.match(await $('h1').innerText(),/Кодовые/);await click('game:wave')
 await click('rules');await click('close')
 await click('create');await snapshot('lobby');await click('play')
 await snapshot('game',1366,900);await snapshot('small',320,640);await snapshot('game-mobile')
 await page.locator('#tune').focus()
 await page.keyboard.press('End');assert.equal(await $('#tune').inputValue(),'100')
 await page.keyboard.press('Home');assert.equal(await $('#tune').inputValue(),'0')
 const track=await $('.tuner').boundingBox()
 await page.touchscreen.tap(track.x+track.width*.7,track.y+20)
 assert.equal(await $('#tune').inputValue(),'70')
 await click('wave-step:1');assert.equal(await $('#tune').inputValue(),'71')
 await click('wave-lock');await snapshot('result');assert.equal(await $('.score b').first().textContent(),'94')
 for(let i=1;i<6;i++){await click('wave-next');await click('wave-lock')}
 await click('wave-next');assert.equal(await $('.totals').count(),1)
 await click('backroom');await click('mode-picker');await click('switch:1');await click('play')
 await snapshot('pass');await click('reveal:captain');await snapshot('captain');await sweep();
 await page.setViewportSize({width:390,height:844})
 await $('input[name=broadcast]').fill('Чай с мятой');await $('#broadcast button').tap()
 assert.equal(await $('.tuner').count(),0)
 await click('reveal:guess');assert.equal(await $('.target').count(),0)
 assert.equal(await $('.turn h2').textContent(),'Чай с мятой')
 await click('wave-lock');await click('wave-next');await click('reveal:captain')
 await click('return');await click('backroom');await click('mode-picker');await click('switch:2')
 await click('person:0:new');await $('input[name=nickname]').fill('Юра');await $('#person button:not([type])').tap()
 await click('play');await click('reveal:guess');await click('wave-lock')
 await click('return');await click('backroom');await click('home');await click('exit')
 await click('join');await $('input[name=code]').fill('7777');await $('#join button').tap()
 assert.match(await $('.code').innerText(),/7777/)
 await page.goto(pathToFileURL('wave-phone.html').href)
 assert.match(await page.frameLocator('iframe').locator('h1').innerText(),/На одной/)
 console.log('Checked both games, all three modes, touch input, scoring, handoff, join and mobile wrapper.')
 await page.setViewportSize({width:1410,height:850})
 await page.setContent(`<style>
 body{margin:0;background:#ede8dc;display:flex;align-items:center;justify-content:center;gap:36px;height:100vh}
 img{display:block;border-radius:18px;box-shadow:0 0 0 1px #19181522,0 15px 45px #19181529}
 img:last-child{border-radius:30px;box-shadow:0 0 0 7px #191815,0 25px 45px #19181533}
 </style><img width="978" src="previews/wave-desktop.png"><img width="322" src="previews/wave-game-mobile.png">`)
 await page.screenshot({path:'previews/wave-overview.png'})
}finally{await browser.close()}
