const dark = '#0c0b10'
const duration = 4750
const waveTime = 1350

// Distance from the glove to the furthest corner, in viewport pixels.
export function waveRadius(x, y, width, height) {
  return Math.hypot(Math.max(x, width - x), Math.max(y, height - y))
}

function disintegrate(canvas, origin) {
  const ctx = canvas.getContext('2d')
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  const x = origin.left + origin.width / 2
  const y = origin.top + origin.height / 2
  const radius = waveRadius(x, y, width, height)
  const arrival = (cx, cy) => Math.hypot(cx - x, cy - y) / radius * waveTime
  // Bound memory and work on high resolution screens. A separate layer keeps
  // already dissolved pixels in place while the embers drift independently.
  const scale = Math.min(1, 1800 / Math.max(width, height))
  canvas.width = Math.ceil(width * scale)
  canvas.height = Math.ceil(height * scale)
  ctx.scale(scale, scale)
  const layer = document.createElement('canvas')
  const size = Math.max(5, Math.ceil(Math.sqrt(width * height / 30000)))
  layer.width = Math.ceil(width / size)
  layer.height = Math.ceil(height / size)
  const grid = layer.getContext('2d')
  if (!grid) return
  grid.fillStyle = dark
  ctx.imageSmoothingEnabled = false

  const cells = []
  const sparks = []
  const colors = ['#ffe2ac', '#ffaf46', '#ff602c', '#f8f8f1', '#928476']
  for (let row = 0; row < layer.height; row++) {
    for (let col = 0; col < layer.width; col++) {
      const px = col * size
      const py = row * size
      const ripple = 28 * Math.sin(row * .32 + Math.sin(col * .25)) + 15 * Math.cos(col * .67)
      const at = arrival(px, py) + ripple + 100 * Math.random()
      cells.push({ row, col, at })
      if (Math.random() < .09) {
        sparks.push({
          x: px, y: py, at: at - 35, life: 480 + Math.random() * 2100,
          drift: Math.random() * 240 - 75, rise: 45 + Math.random() * 280,
          size: 1 + Math.random() ** 3 * 7, color: colors[Math.floor(Math.random() * colors.length)],
        })
      }
    }
  }
  cells.sort((a, b) => a.at - b.at)

  // Move only visible pieces. Cancelling these animations restores the real
  // elements, including their focus, event handlers and any unsaved state.
  const pieces = document.querySelectorAll('main > section:not(#social), #social > *, footer > *')
  const effects = []
  for (const piece of pieces) {
    const rect = piece.getBoundingClientRect()
    if (rect.top >= height || rect.bottom <= 0) continue
    const delay = arrival(rect.left + rect.width / 2, rect.top + rect.height / 2)
    effects.push(piece.animate([
      { transform: 'none', opacity: 1 },
      { transform: 'translate(25px,-48px) rotate(5deg)', opacity: 0 },
    ], { duration: 480, delay: Math.max(0, delay - 260), fill: 'forwards', easing: 'ease-in' }))
  }

  function restorePieces() {
    for (const effect of effects) effect.cancel()
    effects.length = 0
  }

  let next = 0
  let frame
  const start = performance.now()
  function draw(now) {
    const elapsed = now - start
    while (next < cells.length && cells[next].at <= elapsed) {
      const cell = cells[next++]
      grid.fillRect(cell.col, cell.row, 1, 1)
    }
    if (next === cells.length && effects.length) restorePieces()
    ctx.clearRect(0, 0, width, height)
    ctx.drawImage(layer, 0, 0, layer.width * size, layer.height * size)
    if (next < cells.length) {
      const edge = Math.max(1, radius * (elapsed + 50) / waveTime)
      const glow = ctx.createRadialGradient(x, y, Math.max(0, edge - 85), x, y, edge + 45)
      glow.addColorStop(0, '#ff531000')
      glow.addColorStop(.64, '#ff873b99')
      glow.addColorStop(1, '#ffcb5c00')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, width, height)
    }
    for (const spark of sparks) {
      const t = (elapsed - spark.at) / spark.life
      if (t <= 0 || t >= 1) continue
      const side = spark.size * (1 - t)
      ctx.fillStyle = spark.color
      ctx.globalAlpha = 1 - t
      ctx.fillRect(spark.x + spark.drift * t + 14 * Math.sin(t * 7),
        spark.y - spark.rise * t + 64 * t * t, side, side)
    }
    ctx.globalAlpha = 1
    if (elapsed < 4000) frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)
  return () => {
    cancelAnimationFrame(frame)
    restorePieces()
    canvas.width = canvas.height = 0
  }
}

export function setupSnap() {
  const glove = document.querySelector('#gauntlet')
  const scene = document.querySelector('#snap')
  if (!scene?.showModal) return
  const canvas = scene.querySelector('canvas')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  glove.hidden = false
  let timer
  let stop
  function finish() {
    clearTimeout(timer)
    stop?.()
    stop = undefined
    scene.classList.remove('playing')
    scene.close()
  }
  glove.addEventListener('click', () => {
    if (scene.open) return
    const origin = glove.querySelector('img').getBoundingClientRect()
    scene.showModal()
    const play = !reduced.matches && canvas.getContext('2d') && Element.prototype.animate
    timer = setTimeout(finish, play ? duration : 2400)
    if (play) {
      stop = disintegrate(canvas, origin)
      if (stop) scene.classList.add('playing')
    }
  })
  scene.addEventListener('click', finish)
  scene.addEventListener('cancel', finish)
  reduced.addEventListener('change', finish)
  window.addEventListener('pagehide', finish)
}
