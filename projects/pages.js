import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { projects } from './catalog.js'

const origin = 'https://francescovampa.it'
const route = (slug, lang) => lang === 'it' ? `/progetti/${slug}/` : `/en/projects/${slug}/`
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M5 5h14v14"/></svg>'

function render(project, lang) {
  const local = (it, en) => lang === 'it' ? it : en
  const home = local('/', '/en/')
  const list = home + local('#progetti', '#projects')
  const url = origin + route(project.slug, lang)
  const repo = 'https://github.com/VampaFrancesco/' + project.repo
  const p = project[lang]
  const title = escape(p.title) + ' | Francesco Vampa'
  const description = escape(p.intro)
  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    url,
    inLanguage: lang,
    name: p.title,
    mainEntity: {
      '@type': 'SoftwareSourceCode',
      '@id': repo + '#source',
      name: p.name,
      description: p.intro,
      codeRepository: repo,
      image: origin + '/' + project.cover + '.webp',
      keywords: project.stack,
      contributor: {
        '@type': 'Person',
        '@id': origin + '/#francesco-vampa',
        name: 'Francesco Vampa',
        url: origin + '/',
      },
    },
  }).replaceAll('<', '\\u003c')
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="it" href="${origin + route(project.slug, 'it')}">
  <link rel="alternate" hreflang="en" href="${origin + route(project.slug, 'en')}">
  <link rel="alternate" hreflang="x-default" href="${origin + route(project.slug, 'it')}">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="${local('it_IT','en_GB')}">
  <meta property="og:locale:alternate" content="${local('en_GB','it_IT')}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${origin}/${project.cover}.webp">
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${schema}</script>
  <link rel="icon" href="/favicon.svg">
  <link rel="stylesheet" href="/src/style.css">
</head>
<body class="min-h-screen flex flex-col">
  <a class="skip" href="#main">${local('Vai al contenuto','Skip to content')}</a>
  <header class="wrap flex items-center justify-between">
    <a class="logo" href="${home}" aria-label="Francesco Vampa, home">fv<span>.</span></a>
    <a href="${list}">← ${local('Tutti i progetti','All projects')}</a>
    <div class="languages" role="group" aria-label="${local('Lingua','Language')}">
      <a lang="it" hreflang="it" aria-label="IT — Italiano" href="${route(project.slug,'it')}"${local(' aria-current="page"', '')}>IT</a>
      <span aria-hidden="true">/</span>
      <a lang="en" hreflang="en" aria-label="EN — English" href="${route(project.slug,'en')}"${local('', ' aria-current="page"')}>EN</a>
    </div>
  </header>
  <main id="main" class="wrap project">
    <div>
      <h1>${escape(p.name)}<span>.</span></h1>
      <p class="intro">${description}</p>
      <h2 class="label">${local('Tecnologie e strumenti','Tools and technologies')}</h2>
      <ul>${project.stack.map(tool => '<li>' + escape(tool) + '</li>').join('')}</ul>
      <a class="pill green" href="${repo}">${local('Apri su GitHub','View on GitHub')} ${arrow}</a>
    </div>
    <img src="/${project.cover}.webp" width="970" height="536" fetchpriority="high" alt="">
  </main>
  <footer class="wrap flex flex-wrap items-center justify-between gap-4">
    <span>© 2026 Francesco Vampa</span><a href="${home}privacy/">${local('Privacy e cookie','Privacy and cookies')}</a><a href="${home}#social">${local('Contatti','Contact')} ↗</a>
  </footer>
</body>
</html>
`
}

// Generate ordinary HTML entries before Vite resolves the multi-page build.
export function projectPages(root) {
  const inputs = {}
  for (const project of projects) {
    for (const lang of ['it', 'en']) {
      const file = resolve(root, '.' + route(project.slug, lang), 'index.html')
      const html = render(project, lang)
      if (!existsSync(file) || readFileSync(file, 'utf8') !== html) {
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, html)
      }
      inputs[lang + '-' + project.slug] = file
    }
  }
  return inputs
}
