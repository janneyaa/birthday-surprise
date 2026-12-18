// Export only the requested illustration crops. Source art stays untouched.
// Coordinates use the 1086 × 1448 approved sheets, never the generated titles.
const sharp = require('sharp')
const fs = require('node:fs')
const root = 'birthday_assets/'
const out = 'site/art/'
const read = name => sharp(root + name + '.png').removeAlpha().raw().toBuffer()
async function exportArt() {
  const gift = await read('reference/scene_01_wrapped')
  const cake = await read('reference/scene_02_cake')
  const layers = {}
  function crop(source, name, x0, y0, w, h, sample = (x,y) => [x,y]) {
    const data = Buffer.alloc(w*h*4)
    for (let j=0; j<h; ++j) for (let i=0; i<w; ++i) {
      const pos = sample(i+x0,j+y0)
      if (!pos) continue
      const [x,y] = pos, p=3*(1086*y+x), q=4*(w*j+i)
      const r=source[p], g=source[p+1], b=source[p+2]
      // Transparent outside the wax and warm paper. Keep the edge pixels of the strokes.
      if (b-r>23 && b-g<24 && g>215) continue
      data[q]=r; data[q+1]=g; data[q+2]=b; data[q+3]=255
    }
    layers[name]=[x0,y0,w,h]
    return sharp(data,{raw:{width:w,height:h,channels:4}}).webp({lossless:true}).toFile(out+name+'.webp')
  }
  const jobs=[]
  const cut=(...args)=>jobs.push(crop(...args))
  // Use a blank piece of the same box paper behind the live tag lettering.
  function blankTag(x,y) {
    if ((x>=636 && x<693 && y>=893 && y<933) ||
        (x>=644 && x<734 && y>=926 && y<982)) return [x-268,y+93]
    return [x,y]
  }
  const tree = (x,y)=> x<274 || (x<370 && y<740) || x<294 && y>969 || y>1138 || x>820 && y>1000 || x<300 && y>853 && y<990
  const isSnow = (x,y)=>x<145&&y<697 || x>946&&y<1000 || y<507&&x>360&&x<475
  cut(gift,'winter',48,475,955,707,(x,y)=>tree(x,y)&&!isSnow(x,y)?[x,y]:null)
  cut(gift,'parcel',270,491,670,651,(x,y)=>!tree(x,y)&&!isSnow(x,y)?blankTag(x,y):null)
  cut(cake,'pine',79,500,269,399,(x,y)=>y>853 && x>205 || x>306 && y>771 || x<126&&y<726 ? null : [x,y])
  cut(cake,'dessert',44,604,968,677,(x,y)=>{
    if (x<348 && y<899 && !(y>853 && x>205 || x>306 && y>771)) return null
    if (y<620 && x<680 || x>990&&y>850 || x>988&&y<636 || x>305&&x<765&&y>1240) return null
    return [x,y]
  })
  for (const [name,x,y,w,h] of [
    ['light3',420,531,60,89],['light2',544,531,60,89],
    ['shine3',376,466,120,84],['shine2',580,484,76,106],
    ['spark',693,469,70,70],['starLeft',90,417,65,66],
    ['raysL',166,254,70,125],['raysR',878,255,66,124]
  ]) cut(cake,name,x,y,w,h,(i,j)=> (name==='shine3'&& (i<432&&j<506||i>420&&j>530))?null:[i,j])
  for (const [name,x,y,w,h] of [
    ['starTop',831,70,74,76],['starSide',118,397,67,64],
    ['marksL',196,305,57,69],['marksR',786,317,75,82],
    ['dashL',310,1257,49,54],['dashR',720,1253,55,59],['wave',386,1316,305,30],
    ['snow',310,89,31,30]
  ]) cut(gift,name,x,y,w,h)
  // S1 uses the original box outline. Blank paper and seam sections are sampled
  // from unprinted parts of the same parcel. Each flap has its own hinge.
  const seam = x => Math.round(850 - .042*x)
  const blank = (x,y) => [331+x%157,969+y%134]
  cut(gift,'lid',270,491,670,410,(x,y)=>{
    if(tree(x,y) || isSnow(x,y) || y>seam(x)+6 && x<853) return null
    const top = Math.round(749-(x-351)*.052)
    if (x>351 && x<619 && y<top+6) {
      if (x>548 && y<660 || x>608 && y<686 || x>=614&&y>699) return [x,y]
      if (y<top-5) return null
      return [302+(x-351)%51,749+y-top]
    }
    if(x>=346 && x<718 && y>=top+6 && y<seam(x)-6) return blank(x,y)
    if(x>=346 && x<718 && y>=seam(x)-6) return [738+x%49,817+y-seam(x)]
    return [x,y]
  })
  cut(gift,'paperBox',290,802,554,341,(x,y)=>{
    if(tree(x,y) || y<seam(x) || x<300 && y<995) return null
    if(x>332 && x<786 && y<1070) return blank(x,y)
    if(x>496 && x<602 && y>=1070) return [x+114,y+3]
    return [x,y]
  })
  for(const [name,path,rect] of [
    ['loose','gift/ribbon_loose',[97,1035,457,151]],
    ['scrap','gift/paper_fragment_small_1',[340,832,115,94]],
    ['strip','gift/paper_fragment_large',[478,878,169,116]],
    ['chip','gift/paper_fragment_small_2',[650,859,98,65]],
    ['smoke3','cake/smoke_1',[424,500,48,114]],
    ['smoke2','cake/smoke_2',[533,507,74,111]],
    ['gold','decor/star_gold',[502,496,45,44]]
  ]){
    layers[name]=rect
    jobs.push(sharp(root+path+'.png').webp({lossless:true}).toFile(out+name+'.webp'))
  }
  await Promise.all(jobs)
  fs.writeFileSync('site/art/positions.js','export const positions = '+JSON.stringify(layers,null,0).replaceAll('],','],\n  ')+'\n')
  await sharp(root+'background/paper_blue.png').webp({quality:94}).toFile(out+'paper.webp')
}
exportArt()
