const {chromium,webkit,devices}=require('playwright')
const assert = require('node:assert/strict')
const url=process.argv[2]||'http://127.0.0.1:4179/'
const safari=process.argv[3]==='webkit'
const edgeCases=process.argv[4]==='extra'
async function run(){
 const browser=await (safari?webkit:chromium).launch({headless:true,timeout:20000,...(safari?{executablePath:process.env.TEST_WEBKIT}:{channel:'chrome'})})
 try{
 const page=await browser.newPage({...devices['iPhone 13'],reducedMotion:'no-preference'})
 const errors=[]
 page.setDefaultTimeout(12000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400) errors.push([r.url(),r.status()])})
 const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:35000})
 console.log('GET',response.status(),page.url())
 assert.equal(response.status(),200)
 const button=page.locator('#music')
 const action=page.locator('#action')
 const song=page.locator('audio')
 const wait=ms=>page.waitForTimeout(ms)
 await page.locator('#tag').waitFor({state:'attached'})
 assert.equal(await song.count(),1)
 assert(await song.evaluate(s=>s.paused))
 await action.tap()
 await page.waitForFunction(()=>document.querySelector('audio').currentTime>.1,null,{timeout:20000})
 console.log('Playing',await song.evaluate(s=>[s.currentTime,s.duration,s.volume,s.loop]))
 await wait(1250)
 await button.tap()
 assert(await song.evaluate(s=>s.paused))
 const t=await song.evaluate(s=>s.currentTime)
 await button.tap()
 await page.waitForFunction(last=>document.querySelector('audio').currentTime>last+.08,t)
 await action.tap()
 await wait(1100)
 assert.equal(await page.locator('#card').getAttribute('data-state'),'cake-lit')
 assert(await page.locator('#cake').evaluate(n=>+getComputedStyle(n).opacity<1))
 await wait(1550)
 await action.tap()
 await wait(1350)
 assert(await page.locator('#wish').isVisible())
 await page.evaluate(()=>document.fonts.ready)
 assert(await page.evaluate(()=>[...document.fonts][0].status==='loaded'&&Array.from(document.images).every(i=>i.naturalWidth>0)))
 assert(await song.evaluate(s=>s.currentTime>3&&!s.paused))
 console.log('Full interaction passed, elapsed playback', await song.evaluate(s=>s.currentTime))
 if(edgeCases){
  await page.addInitScript(()=>{
    const play=HTMLMediaElement.prototype.play
    window.blocked=true
    HTMLMediaElement.prototype.play=function(){
      if(window.blocked)return Promise.reject(new DOMException('Gesture required','NotAllowedError'))
      return play.call(this)
    }
    window.AudioContext=window.webkitAudioContext=undefined
  })
  await page.reload({waitUntil:'domcontentloaded'})
  await action.tap()
  await page.waitForFunction(()=>document.querySelector('#music').textContent==='点此播放')
  await page.evaluate(()=>{window.blocked=false})
  await button.tap()
  await page.waitForFunction(()=>document.querySelector('audio').currentTime>.1)
  assert.equal(await button.textContent(),'音乐开')
  await button.tap()
  await wait(1200)
  await action.tap()
  await wait(500)
  assert(await song.evaluate(s=>s.paused))
  console.log('Blocked playback, tap retry, no Web Audio and manual mute passed')
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
const timer=setTimeout(()=>{console.error('Timed out');process.exit(1)},65000)
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>clearTimeout(timer))
