const {cpSync,existsSync,readdirSync,readFileSync}=require('node:fs')
const path = require('node:path')
const root=path.resolve(__dirname,'..')
const site=path.join(root,'site')
const dist=path.join(root,'dist')
const allowed=['.css','.html','.js','.mp3','.woff2','.webp','.txt']
for(const entry of readdirSync(site,{recursive:true,withFileTypes:true})){
  if(!entry.isFile())continue
  const item=path.join(entry.parentPath,entry.name)
  if(item!==path.join(site,'_headers') && !allowed.includes(path.extname(entry.name)))throw Error('Unexpected asset '+entry.name)
  if(/\.(js|css|html)$/.test(item)&&/https?:\/\//.test(readFileSync(item,'utf8')))throw Error('External URL in '+item)
}
for (const name of ['_headers','index.html','page.css','main.js','content.js','type.js','media.js','timing.js','sound.js','art','audio','fonts']) {
  if (!existsSync(path.join(site,name)))throw Error('Missing '+name)
  cpSync(path.join(site,name),path.join(dist,name),{recursive:true})
}
console.log('Built '+dist)
