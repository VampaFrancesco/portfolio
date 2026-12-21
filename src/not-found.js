const english = location.pathname.startsWith('/en/')
document.documentElement.lang = english ? 'en' : 'it'
if (english) document.querySelector('h1').firstChild.textContent = 'It worked locally'
document.querySelector(english ? 'p[lang="it"]' : 'p[lang="en"]').hidden = true
