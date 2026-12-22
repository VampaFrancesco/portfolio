import { setupCard } from './card.js'
import { setupSnap } from './snap.js'

const photo = document.querySelector('#photo')
const caption = photo.querySelector('span')
const jokes = {
  it: ['È una feature, giuro.', 'Ultimo commit, poi dormo.', 'Il bug era un punto e virgola.'],
  en: ['It’s a feature, I swear.', 'One last commit, then bed.', 'It was a semicolon.'],
}
const captions = [caption.textContent, ...jokes[document.documentElement.lang], 'git commit -m "fix fix"']
let index = 0

photo.disabled = false
photo.addEventListener('click', () => {
  photo.querySelector('.photo-hint').hidden = true
  index = (index + 1) % captions.length
  caption.textContent = captions[index]
})

const degree = document.querySelector('#degree')
const certificate = document.querySelector('#certificate')
if (certificate?.showModal) {
  const sheet = certificate.querySelector('.certificate-sheet')
  const zoom = certificate.querySelector('.zoom')
  const enlarge = zoom.textContent
  degree.setAttribute('aria-haspopup', 'dialog')
  degree.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    certificate.showModal()
  })
  certificate.querySelector('.dismiss').addEventListener('click', () => certificate.close())
  certificate.addEventListener('click', event => {
    if (event.target === certificate) certificate.close()
  })
  zoom.addEventListener('click', () => {
    const expanded = sheet.classList.toggle('expanded')
    zoom.textContent = expanded ? zoom.dataset.reset : enlarge
    sheet.tabIndex = expanded ? 0 : -1
    if (expanded) sheet.focus({ preventScroll: true })
  })
  certificate.addEventListener('close', () => {
    sheet.classList.remove('expanded')
    sheet.tabIndex = -1
    sheet.scrollTo(0, 0)
    zoom.textContent = enlarge
  })
}

setupCard()
setupSnap()
