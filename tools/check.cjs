const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const base = process.env.PREVIEW || 'http://127.0.0.1:4178/'
const {copy}=require('../site/content.js')
const {font}=require('../site/type.js')
const chosenFont=font.file.replace(/\.woff2$/,'')
const preview='previews/'
require('node:fs').mkdirSync(preview,{recursive:true})
async function run(){
 const browser = await chromium.launch({channel:'chrome',headless:true})
 try {
 const errors=[]
 async function check(width,height,fontName,mode,dpr=1){
   const page = await browser.newPage({viewport:{width,height},hasTouch:mode==='tap',isMobile:mode==='tap', deviceScaleFactor:dpr,reducedMotion:mode==='drag'?'no-preference':'reduce'})
   page.on('pageerror',e=>errors.push(e.message))
   page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   if(mode==='missing') await page.route(/\.(woff2|mp3)$/,r=>r.abort())
   if(mode==='slow') await page.route(/\.(woff2|mp3)$/,async r=>{await new Promise(resolve=>setTimeout(resolve,900));await r.continue()})
   await page.addInitScript(()=>{
     const orig=AudioBufferSourceNode.prototype.start
     window.sounds=[]
     AudioBufferSourceNode.prototype.start=function(...args){
       window.sounds.push({context:this.context,bgm:this.loop})
       return orig.apply(this,args)
     }
   })
   await page.goto(base)
   if(mode!=='missing')await page.waitForFunction(file=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('/fonts/'+file)),font.small||font.file)
   const action=page.locator('#action'), music=page.locator('#music')
   const state=()=>page.locator('#card').getAttribute('data-state')
   const hint=page.locator('#hint')
   async function guide(text, target) {
     await hint.waitFor({state:'visible',timeout:3000})
     assert.equal(await hint.textContent(),text)
     assert(await page.locator(target).evaluate(node=>{
       const box=node.getBoundingClientRect()
       return getComputedStyle(node).visibility==='visible' &&
         document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)?.id==='action'
     }))
   }
   const shot=async name=>{
    await page.evaluate(()=>document.fonts.ready)
    const size=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,document.body.scrollHeight,[...document.fonts].map(f=>f.status)])
    console.log(fontName,width,mode,name,size)
    assert.equal(size[0],size[1])
    if(mode!=='missing')assert.equal(size[3][0],'loaded')
    const path=preview+(width===390&&mode==='tap'?fontName:width+'-'+mode)+'-'+name+'.png'
    await page.screenshot({path,fullPage:true})
   }
   const wait=ms=>page.waitForTimeout(ms)
   const stroke=async (x,y)=>{
     const b=await action.boundingBox(), left=b.x+b.width/2,top=b.y+b.height/2
     await page.mouse.move(left,top)
     await page.mouse.down()
     await page.mouse.move(left+x,top+y,{steps:6})
     await page.mouse.up()
   }
   const mobile=mode==='tap', drag=mode==='drag'
   assert.equal(await page.locator('h1').textContent(),copy.title)
   await guide(copy.hints[0],'.bowCue')
   if(mode!=='slow') await shot('gift')
   assert.equal(await state(),'wrapped')
   assert.equal(await page.locator("#cake").evaluate(node=>getComputedStyle(node).opacity),"0")
   assert.equal(await page.evaluate(()=>sounds.length),0)
   if(mode==='offline')await page.context().setOffline(true)
   if(drag) {
     await stroke(18,0)
     assert.equal(await state(),'wrapped')
   assert.equal(await page.locator("#cake").evaluate(node=>getComputedStyle(node).opacity),"0")
     await stroke(-59,11)
   } else if(mobile) {
     if(width===430)await hint.tap()
     else await action.tap()
     await action.tap()
   } else {
     await action.focus()
     await page.keyboard.press('Enter')
   }
   assert.equal(await state(),'ribbon-loose')
   if(drag)assert(await hint.isHidden())
   await wait(drag?1300:375)
   await guide(copy.hints[1],'.lidCue')
   if(drag)await shot('loose')
   const song=page.locator('audio')
   assert.equal(await song.count(),1)
   if(mode==='missing') {
     await page.waitForFunction(text=>document.querySelector('#music').textContent===text,copy.music[2])
   } else {
     await page.waitForFunction(()=>document.querySelector('audio').currentTime>.05,null,{timeout:5500})
     assert(await song.evaluate(s=>s.loop&&!s.paused))
     await music.click()
     assert(await song.evaluate(s=>s.paused))
     await music.click()
     await page.waitForFunction(()=>!document.querySelector('audio').paused)
   }
   if(drag) await stroke(88,-12)
   else if(width===430)await hint.tap()
   else if(mobile)await action.tap()
   else await action.press('Space')
   if(drag)assert(await hint.isHidden())
   await wait(drag?2600:400)
   await guide(copy.hints[2],'.shine3')
   assert.equal(await page.locator('h1').textContent(),copy.cakeTitle)
   assert.equal(await state(),'cake-lit')
   assert.equal(await page.locator('#cake').evaluate(node=>getComputedStyle(node).opacity),'1')
   await shot('cake')
   if(width===430)await hint.tap()
   else if(mobile) await action.tap()
   else if(drag) await action.click()
   else await action.press('Enter')
   await wait(drag?1400:200)
   assert.equal(await state(),'cake-out')
   assert(await hint.isHidden())
   assert.equal(await page.locator('#wish').textContent(),copy.wish)
   if(mode!=='missing'){
     assert(await song.evaluate(s=>s.currentTime>.1&&!s.paused))
     if(drag)assert.equal(await page.evaluate(()=>sounds.length),3)
   }
   await shot('wish')
   await page.close()
 }
 await check(390,844,chosenFont,'tap',2)
 await check(390,844,chosenFont,'drag',2)
 for (const args of [[320,568,'keys'],[430,932,'tap'],[1440,900,'keys'],[375,667,'missing'],[360,640,'slow'],[393,852,'offline']])await check(args[0],args[1],chosenFont,args[2])
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
