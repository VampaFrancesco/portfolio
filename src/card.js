const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

// Measure the fixed hit area rather than the rotating face, to avoid feedback at the edges.
function tilt(stage, enlarged) {
  const face = stage.querySelector('.card-face')
  function reset() {
    face.removeAttribute('style')
    face.classList.remove('tilting')
  }
  stage.addEventListener('pointermove', event => {
    if (reducedMotion.matches || (!enlarged && event.pointerType === 'touch')) return
    const box = stage.getBoundingClientRect()
    const offset = ratio => Math.max(-1, Math.min(1, ratio * 2 - 1))
    const x = offset((event.clientX - box.left) / box.width)
    const y = offset((event.clientY - box.top) / box.height)
    face.classList.add('tilting')
    face.style.setProperty('--pitch', -y * 9 + 'deg')
    face.style.setProperty('--yaw', x * 13 + 'deg')
    face.style.setProperty('--shine-x', 50 + x * 55 + '%')
    face.style.setProperty('--shine-y', 50 + y * 55 + '%')
  })
  stage.addEventListener('pointerleave', reset)
  stage.addEventListener('pointercancel', reset)
  stage.addEventListener('pointerup', event => {
    if (event.pointerType !== 'mouse') reset()
  })
  reducedMotion.addEventListener('change', reset)
  return reset
}

export function setupCard() {
  const button = document.querySelector('.business-card')
  const viewer = document.querySelector('#card-viewer')
  if (!viewer?.showModal) return
  const rest = tilt(button, false)
  const restLarge = tilt(viewer.querySelector('.card-stage'), true)
  button.disabled = false
  button.addEventListener('click', () => {
    rest()
    viewer.showModal()
  })
  viewer.querySelector('.dismiss').addEventListener('click', () => viewer.close())
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close()
  })
  viewer.addEventListener('close', restLarge)
}
