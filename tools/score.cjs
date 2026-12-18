// Original music box arrangement of Good Morning to All (Hill, 1893).
// Synthesized from oscillators and filtered noise. No samples.
const {execFileSync}=require('node:child_process')
const rate=44100, tau=2*Math.PI
const audio = seconds=>new Float32Array(Math.ceil(rate*seconds))
function exportTrack(name,track) {
  let peak=0
  for(const n of track) peak=Math.max(peak,Math.abs(n))
  for(let i=0;i<track.length;i++)track[i]*=.78/peak
  execFileSync('ffmpeg',['-loglevel','error','-y','-f','f32le','-ar',String(rate),'-ac','1','-i','pipe:0','-b:a','128k','site/audio/'+name+'.mp3'],{input:Buffer.from(track.buffer)})
}
function tine(track, start, note, gain, sustain=1) {
  const hz=440*2**((note-69)/12)
  const duration = Math.min(3.2*sustain,track.length/rate-start)
  const offset=Math.round(start*rate)
  for(let i=0;i<Math.floor(rate*duration);i++){
    const t=i/rate, x=t*tau*hz, decay=t/sustain
    const strike=1-Math.exp(-780*t)
    const sound=(Math.sin(x)+.18*Math.sin(x*1.002))*Math.exp(-2.75*decay)
      +.26*Math.sin(2.008*x)*Math.exp(-6*decay)
      +.16*Math.sin(3.97*x)*Math.exp(-11*decay)
      +.19*Math.sin(5.46*x)*Math.exp(-27*decay)
      +.07*Math.sin(8.68*x)*Math.exp(-53*decay)
    track[offset+i]+=gain*sound*strike
  }
}
const beat=.61, song=audio(27*beat+1.8)
const melody=[
  [0,67],[.69,67],[1,69],[2,67],[3,72],[4,71],
  [6,67],[6.69,67],[7,69],[8,67],[9,74],[10,72],
  [12,67],[12.69,67],[13,79],[14,76],[15,72],[16,71],[17,69],
  [18,77],[18.69,77],[19,76],[20,72],[21,74],[22,72]
]
for (const [k,n] of melody) tine(song,.07+k*beat,n+5,k%1?.62:.9,k===22?1.65:1)
const chords=[[48,55,64],[43,55,62],[43,53,59],[48,55,64],[48,55,64],[41,53,60],[43,55,62],[48,55,64]]
chords.forEach((chord,m)=>chord.forEach((note,i)=>tine(song,.08+(1+3*m+i)*beat,note+5,i===0?.34:.23,1.3)))
for(let i=song.length-1;i>rate*.108;i--)song[i]+=.105*song[i-Math.round(rate*.108)]
exportTrack('birthday',song)
const chime=audio(1.55)
;[72,76,79].forEach((n,i)=>tine(chime,i*.09,n+5,.52,.73))
exportTrack('open',chime)
let seed=18
const random=()=>((seed=seed*16807%2147483647)/2147483647-.5)
for(const [file,duration] of [['paper',.48],['ribbon',.36]]){
  const track=audio(duration)
  let slow=0,fast=0,burst=0
  for(let i=0;i<track.length;i++){
    const x=i/track.length, a=random()
    fast+=.44*(a-fast); slow+=.1*(a-slow)
    burst=burst*.986+(random()>.487?Math.abs(a)*2:0)
    const env=file==='paper'?.21+burst: .62+.24*Math.cos(11*x)
    track[i]=(fast-slow)*env*Math.sin(Math.PI*x)**1.3
  }
  exportTrack(file,track)
}
