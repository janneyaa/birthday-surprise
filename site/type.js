// D 款清松手写体 9。换字体时同步修改 file，未制作对应小字库时将 small 留空。
export const font = {file:'jason9.woff2', small:'jason9-card.woff2', scale:0.80}

export function loadFont() {
  document.documentElement.style.setProperty('--scale', font.scale || 1)
  // Full face is only requested for missing glyphs, including future copy edits.
  if (!window.FontFace) return
  for(const [family,file] of [['Birthday',font.small],['Extended',font.file]]) {
    if (!file) continue
    try {
      document.fonts.add(new FontFace(family,'url("./fonts/'+file+'")',{display:'swap'}))
    } catch { /* fall through to the system face */ }
  }
}
