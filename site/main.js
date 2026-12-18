import { positions } from './art/positions.js'
import { copy } from './content.js'
import { loadFont } from './type.js'
import { soundtrack } from './sound.js'
import { timing } from './timing.js'
loadFont()
const el = id => document.getElementById(id)
const card = el('card'), sky = el('sky'), gift = el('gift'), cake = el('cake')
const music = el('music'), heading = document.querySelector('h1'), hint = el('hint')
document.title = copy.cakeTitle.replace('\n','')
const action = el('action'), wish = el('wish')
const audio = soundtrack(music,copy.music)

function layer(parent, name, rect=positions[name]) {
  const img = document.createElement('img')
  const [x,y,w,h] = rect
  img.className = 'layer '+name
  img.alt = ''
  img.src = './art/'+name+'.webp'
  img.style.cssText = `left:${x/10.86}%;top:${y/14.48}%;width:${w/10.86}%;height:${h/14.48}%`
  parent.append(img)
  return img
}
layer(sky,'starTop')
for (const [x,y] of [[324,102],[144,193],[975,421],[423,486],[998,599],[111,654],[1010,938],[236,1212]]) {
  layer(sky,'snow',[x-15,y-15,30,30]).style.animationDelay = '-'+(x%11)+'s'
}
layer(gift,'winter')
layer(gift,'paperBox').classList.add('left')
layer(gift,'paperBox').classList.add('right')
for (const name of ['lid','loose','parcel','starSide','marksL','marksR','dashL','dashR','wave']) layer(gift,name)
const tag = document.createElement('span')
tag.id = 'tag'
tag.textContent = copy.tag
gift.append(tag)
// Reuse the birthday title's crayon strokes to point at the bow and lid.
layer(gift,'raysL',[407,537,60,108]).classList.add('cue','bowCue')
layer(gift,'raysL',[431,630,60,108]).classList.add('cue','lidCue')
for (const name of ['pine','dessert','spark','starLeft','raysL','raysR','shine2','shine3','light2','light3','smoke2','smoke3','gold']) layer(cake,name)
for (const name of ['dashL','dashR','wave']) {
  const [x,y,w,h]=positions[name]
  layer(cake,name,[x,y+61,w,h])
}

const pieces = ['scrap','strip','chip'].map(name=>layer(gift,name))
const states = ['wrapped','ribbon-loose','cake-lit','cake-out']
const quiet = matchMedia('(prefers-reduced-motion: reduce)')
const lowPower = navigator.hardwareConcurrency <= 2 || navigator.deviceMemory <= 2
const reduced = () => quiet.matches
for (const [name,value] of Object.entries(timing)) card.style.setProperty('--'+name,value+'ms')
card.classList.toggle('simple',lowPower)

let step = 0, locked = false, drag = null
function guide() {
  const ready = !locked && step < 3
  card.classList.toggle('ready',ready)
  hint.textContent = ready ? copy.hints[step] : ''
  action.setAttribute('aria-busy',String(locked))
}
function render() {
  card.dataset.scene = step<2 ? 'gift' : 'cake'
  card.dataset.state = states[step]
  const title = step<2 ? copy.title : copy.cakeTitle
  if (heading.textContent !== title) heading.textContent = title
  guide()
  action.hidden = step === 3
  if (!action.hidden) action.setAttribute('aria-label',copy.actions[step])
}
render()

function advance() {
  if (locked || step>=3) return
  locked = true
  audio.unlock()
  step++
  render()
  if (step===1) audio.effect('ribbon')
  if (step===2) {
    audio.effect('paper')
    setTimeout(()=>audio.effect('open'), reduced()?0:timing.lift*.65)
  }
  if (step===3) {
    setTimeout(()=>{
      wish.textContent = copy.wish
      wish.classList.add('visible')
      if (document.activeElement === music) return
      wish.focus({preventScroll:true})
      const box = wish.getBoundingClientRect()
      if (box.bottom > innerHeight) {
        wish.scrollIntoView({block:box.height>innerHeight?'start':'end',behavior:reduced()?'instant':'smooth'})
      }
    }, reduced()?0:timing.smoke*.76)
  }
  const duration = step===1 ? timing.untie : timing.reveal+timing.lift*.65
  setTimeout(()=>{
    locked=false
    guide()
  },reduced()?timing.guard:Math.max(duration,timing.guard))
}

// A tap on the caption has the same effect as tapping the illustration.
hint.addEventListener('click',event=>{
  event.preventDefault()
  if (!drag) advance()
})

// The browser still owns scroll and zoom everywhere outside the active object.
function preview(x=0,y=0,progress=0) {
  if (reduced()) return
  if (step===0) {
    card.style.setProperty('--pull',x*.56+'px')
    card.style.setProperty('--tug',y*.56+'px')
    card.style.setProperty('--unwind',progress*.85)
  }
  if (step===1) {
    pieces.forEach((piece,i)=>{
      piece.style.opacity=progress
      piece.style.transform=`translate(${x*(i+1)*.31}px,${y*.5-progress*(i===1?13:4)}px) rotate(${(i-1)*progress*21}deg)`
    })
    card.style.setProperty('--tear',progress*2.6+'%')
    card.style.setProperty('--lifted',-progress*4+'%')
  }
}
function pointerDown(event) {
  if (locked || drag || !event.isPrimary || event.button!==0 || step>=3) return
  try { action.setPointerCapture(event.pointerId) } catch {return}
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,extent:0}
  card.classList.add('dragging')
}
action.addEventListener('pointerdown',pointerDown)
action.addEventListener('touchend',audio.retryGesture,{passive:true})
action.addEventListener('click',audio.retryGesture)
function measure(event) {
  const x=event.clientX-drag.x, y=event.clientY-drag.y
  const distance=Math.hypot(x,y)
  drag.extent=Math.max(drag.extent,distance)
  const ratio=Math.min(1,timing.drag*1.7/(distance||1))
  preview(x*ratio,y*ratio,Math.min(1,distance/timing.drag))
}
action.addEventListener('pointermove',event=>{
  if (drag?.id===event.pointerId) measure(event)
})
function endDrag(event) {
  if (drag?.id!==event.pointerId) return
  if (event.type==='pointerup') measure(event)
  const commit = event.type==='pointerup' &&
    (drag.extent<=12 || (step!==2 && drag.extent>=timing.drag))
  drag=null
  card.classList.remove('dragging')
  preview()
  if (commit) advance()
}
for (const type of ['pointerup','pointercancel','lostpointercapture']) action.addEventListener(type,endDrag)
// Native button activation covers Enter, Space and screen-reader clicks.
action.addEventListener('keydown',e=>{if(e.repeat) e.preventDefault()})
action.addEventListener('click',event=>{
  if (!drag && (event.detail===0 || !window.PointerEvent)) advance()
})
