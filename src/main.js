const captions = [
  'Funziona in locale.',
  'È una feature, giuro.',
  'Ultimo commit, poi dormo.',
  'git commit -m "fix fix"',
  'Il bug era un punto e virgola.',
]
const photo = document.querySelector('#photo')
let index = 0

photo.addEventListener('click', () => {
  index = (index + 1) % captions.length
  photo.querySelector('span').textContent = captions[index]
})
