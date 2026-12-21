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
