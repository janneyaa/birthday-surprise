import { music, effects } from './media.js'

// Keep the song on a native media element so it can start in the gesture itself.
// Web Audio is optional and used only for the short, overlapping effects.
export function soundtrack(button, labels) {
  const song = document.createElement('audio')
  song.loop = true
  song.preload = 'auto'
  song.setAttribute('playsinline', '')
  song.setAttribute('webkit-playsinline', '')
  song.setAttribute('aria-hidden','true')
  song.hidden = true
  if (music.file) song.src = music.file
  try { song.volume = music.volume } catch { /* The device may control volume. */ }
  document.body.append(song)

  let enabled = true, requested = false, attempt = 0, timer
  let context, output
  const clips = new Map()
  function preload(file) {
    if (!clips.has(file)) {
      clips.set(file,fetch(file).then(r=>r.ok ? r.arrayBuffer() : null).catch(()=>null))
    }
    return clips.get(file)
  }
  for (const {file} of Object.values(effects)) if (file) preload(file)

  function display(label) {
    button.textContent = label
    button.setAttribute('aria-pressed', String(label === labels[1]))
    button.setAttribute('aria-label',label)
  }
  function retry() {
    if (enabled && requested) display(labels[2])
  }
  song.addEventListener('playing', ()=>{
    clearTimeout(timer)
    if (enabled) display(labels[1])
    else song.pause()
  })
  song.addEventListener('pause', ()=>{if (song.paused) retry()})
  song.addEventListener('error',retry)
  function playSong() {
    if (!enabled || !music.file || !song.paused && !song.error) return
    const id = ++attempt
    clearTimeout(timer)
    requested = true
    try {
      if (song.error) song.load()
      // Do not await a fetch, decoder, bridge callback or animation before play().
      const playing = song.play()
      playing?.catch(()=>{if(id===attempt) retry()})
      timer = setTimeout(()=>{
        if (id===attempt && (song.paused || !song.currentTime)) retry()
      },3500)
    } catch {retry()}
  }
  function unlock() {
    if (!enabled) return
    try {
      if (!context) {
        context = new (window.AudioContext || window.webkitAudioContext)()
        output = context.createGain()
        output.connect(context.destination)
      }
      output.gain.value = 1
      if (context.state !== 'running') context.resume().catch(()=>{})
    } catch { /* Effects are optional. */ }
    playSong()
  }
  // Some embedded views accept touchend/click but do not accept pointerup.
  // Only retry after a committed action. Never override an explicit mute.
  function retryGesture() {
    if (enabled && requested && song.paused) playSong()
  }
  async function playEffect(track) {
    const started = performance.now()
    const data = await preload(track.file)
    if (!data || !enabled) return
    const clip = await context.decodeAudioData(data.slice(0))
    if (!enabled || performance.now()-started > 450) return
    const source = context.createBufferSource()
    const gain = context.createGain()
    source.buffer = clip
    gain.gain.value = track.volume
    source.connect(gain).connect(output)
    source.start()
  }
  button.onclick = () => {
    if (!enabled || (requested && (song.paused || button.textContent === labels[2]))) {
      enabled = true
      if (!song.paused) song.pause()
      unlock()
      if (!music.file) display(labels[1])
      return
    }
    enabled = false
    ++attempt
    clearTimeout(timer)
    song.pause()
    if (output) output.gain.value = 0
    context?.suspend().catch(()=>{})
    display(labels[0])
  }
  display(labels[1])
  return {unlock, retryGesture, effect(key) {
    if (enabled && output && effects[key]?.file) playEffect(effects[key]).catch(()=>{})
  }}
}
