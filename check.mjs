import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{
 const page=await browser.newPage();
 page.on('pageerror', e=>{console.error(e);process.exitCode=1})
 const load=()=>page.goto(pathToFileURL(path.resolve(process.argv[2]||'index.html')).href);
 const shot=async (name,width,height=900)=>{
  await page.setViewportSize({width,height});
  await page.evaluate(()=>document.fonts.ready)
  await page.mouse.move(0,0);await page.waitForTimeout(260)
  await page.screenshot({path:'previews/'+name+'.png',fullPage:true})
  console.log(name,await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight]))
 }
 await load();
 await shot('desktop',1366);await shot('mobile',390,844);await shot('tablet',768,1024);

 const click=act=>page.locator('[data-act="'+act+'"]').first().click({timeout:2500})
 const form=id=>page.locator('#'+id+' button:not([type])').click({timeout:2500})
 await click('create');await shot('room',1366);await shot('room-mobile',390,844);
 await click('play');await shot('board',1366);await shot('board-mobile',390,844);
 await click('card:0');await click('open:0');await click('card:9');await click('open:9');
 await click('next');await click('demo-turn');await click('next');
 await click('return');await click('backroom');await click('mode-picker');await click('switch:1');await click('play');
 await shot('handoff',390,844);await click('reveal:captain');
 await shot('captain',390,844);await shot('narrow',320,640);
 await page.locator('[name=clue]').fill('Море');await form('clue');await click('reveal:guess');
 await click('return');await click('backroom');await click('home');await click('exit');
 await click('mode:1');await click('create');await click('play');await click('reveal:captain');
 await click('return');await click('backroom');await click('mode-picker');await click('switch:2');
 await click('person:0:new');await page.fill('[name=nickname]','Оля');await form('person');await click('mic')
 await click('play');await click('reveal:guess');await click('skip');await click('next');await click('demo-turn');await click('next');
 await click('reveal:guess');await click('return');await click('backroom');await shot('mixed',390,844)
 await click('home');await click('exit');await click('join');await page.fill('[name=code]','4321');await form('join');
 await click('profile');await click('face:5');await page.fill('[name=nickname]','Женя');await form('guest');await page.reload();
 console.log('Guest:',await page.textContent('.profile'));
 await click('rules');await click('close');
 for(let width of [320,360,375,414,540,760,761,820,920,951,1024,1120,1121,1200,1280,1440,1920]){
  await page.setViewportSize({width,height:850})
  const dims=await page.evaluate(()=>{
   const b=s=>document.querySelector(s).getBoundingClientRect()
   return [document.documentElement.scrollWidth,b('.agents').top-b('.hero').top,b('.agents').left-b('[data-act=join]').right].map(Math.round)
  })
  console.log(width,dims)
 }
 await page.setViewportSize({width:1410,height:940});
 await page.setContent(`<style>
 body{margin:0;background:#ede8dc;display:flex;align-items:center;justify-content:center;gap:36px;height:100vh}
 img{display:block;border-radius:18px;box-shadow:0 0 0 1px #19181522,0 15px 45px #19181529}
 img:last-child{border-radius:30px;box-shadow:0 0 0 7px #191815,0 15px 45px #19181533}
 </style><img width="978" src="previews/desktop.png"><img width="316" src="previews/mobile.png">`)
 await page.screenshot({path:'previews/overview.png'})
}finally{await browser.close()}
