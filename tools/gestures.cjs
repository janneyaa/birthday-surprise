// Exercise the built files on a subpath, including touch, custom copy and a muted start.
const {chromium} = require('playwright')
const assert=require('node:assert/strict')
const {readFileSync,mkdirSync} = require('node:fs')
mkdirSync('previews',{recursive:true})
const {createServer}=require('node:http')
const types={html:'text/html',css:'text/css',js:'text/javascript',woff2:'font/woff2',mp3:'audio/mpeg',webp:'image/webp'}
const server=createServer((req,res)=>{
  let file=new URL(req.url,'http://localhost').pathname
  if(file==='/card/')file+='index.html'
  if(!/^\/card\/[\w/-]+\.[a-z0-9]+$/i.test(file)){res.writeHead(404).end();return}
  try{
    const data=readFileSync(file.replace('/card/','dist/'))
    res.setHeader('Content-Type',types[file.split('.').pop()]+'; charset=utf-8')
    res.end(data)
  }catch{res.writeHead(404).end()}
})
async function run(repetitions){
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:320,height:480},isMobile:true,hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 const client=await page.context().newCDPSession(page)
 const touch=(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y,id:1}]:[]})
 const wait=ms=>page.waitForTimeout(ms)
 const state=()=>page.locator('#card').getAttribute('data-state')
 await page.route('**/content.js',async r=>{
  const src=await r.fetch()
  const sample='愿你永远自由，去看更远的风景。'.repeat(repetitions)
  await r.fulfill({response:src,body:(await src.text())+'\ncopy.wish += '+JSON.stringify(sample)})
 })
 await page.goto('http://127.0.0.1:'+server.address().port+'/card/')
 const music=page.locator('#music')
 await music.tap()
 const action=page.locator('#action')
 const drag=async (endType)=>{
   const b=await action.boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2
   await touch('touchStart',x,y)
   await touch('touchMove',x+15,y)
   await touch('touchMove',x+52,y+10)
   if(endType==='touchEnd')await page.screenshot({path:'previews/touch-'+await state()+'.png'})
   await touch(endType)
 }
 await drag('touchCancel')
 assert.equal(await state(),'wrapped')
 await drag('touchEnd')
 assert.equal(await state(),'ribbon-loose')
 await wait(1300)
 await drag('touchEnd')
 assert.equal(await state(),'cake-lit')
 await wait(2600)
 assert.equal(await music.getAttribute('aria-pressed'),'false')
 await action.tap()
 await wait(1530)
 assert.equal(await state(),'cake-out')
 await page.evaluate(()=>document.fonts.ready)
 const result=await page.evaluate(()=>({
  noOverflow:document.documentElement.scrollWidth===innerWidth,scrollHeight:document.documentElement.scrollHeight,
  start:document.querySelector('#wish').getBoundingClientRect().top,fonts:[...document.fonts].map(f=>f.status)
 }))
 console.log(result)
 assert(result.noOverflow && result.scrollHeight>480 && result.start>=0 && result.start<200)
 assert.equal(result.fonts[1],'loaded')
 await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight))
 // The smaller type may let the entire note fit. Check its end, not the
 // position of the first line relative to the top of the viewport.
 const end=await page.evaluate(()=>{
  const p=document.querySelector('#wish')
  const range=document.createRange()
  range.selectNodeContents(p)
  return {bottom:range.getBoundingClientRect().bottom,top:p.getBoundingClientRect().top,viewport:innerHeight}
 })
 console.log({repetitions,...end})
 assert(end.bottom>0 && end.bottom<=end.viewport+1)
 if(repetitions>14) assert(end.top<0)
 assert.deepEqual(errors,[])
 console.log('Touch cancel, touch drags, muted flow, long copy, scroll and subpath passed')
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>run(14).then(()=>run(32)).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))
