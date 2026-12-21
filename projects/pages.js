import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { projects } from './catalog.js'

const origin = 'https://francescovampa.it'
const route = (slug, lang) => lang === 'it' ? `/progetti/${slug}/` : `/en/projects/${slug}/`
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const number = index => String(index + 1).padStart(2, '0')
const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M5 5h14v14"/></svg>'

function render(project, index, lang) {
  const local = (it, en) => lang === 'it' ? it : en
  const home = local('/', '/en/')
  const list = home + local('#progetti', '#projects')
  const url = origin + route(project.slug, lang)
  const repo = 'https://github.com/VampaFrancesco/' + project.repo
  const screen = '/screens/' + project.slug + '.webp'
  const next = projects[(index + 1) % projects.length]
  const p = project[lang]
  const title = escape(p.title) + ' | Francesco Vampa'
  const description = escape(p.intro)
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
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${origin}/${project.cover}.webp">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg">
  <link rel="stylesheet" href="/src/style.css">
</head>
<body>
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
    <div class="project-lead">
      <div>
        <p class="label">${number(index)} / ${number(projects.length - 1)} · ${escape(p.category)}</p>
        <h1>${escape(p.name)}<span>.</span></h1>
        <p class="intro">${description}</p>
        <a class="pill green" href="${repo}">${local('Codice su GitHub','Code on GitHub')} ${arrow}</a>
      </div>
      <img src="/${project.cover}.webp" width="970" height="536" fetchpriority="high" alt="">
    </div>
    <div class="project-story">
      <aside>
        <h2 class="label">${local('Tecnologie','Technology')}</h2>
        <ul>${project.stack.map(tool => '<li>' + escape(tool) + '</li>').join('')}</ul>
        <h2 class="label">${local('Nel codice','In the code')}</h2>
        <a class="source" href="${repo}/blob/main/${project.file}">${basename(project.file)} ${arrow}</a>
      </aside>
      <div class="prose">
        <h2>${escape(p.heading)}<span>.</span></h2>
        <p>${escape(p.story)}</p>
        <p>${escape(p.architecture)}</p>
        <figure>
          <a href="${screen}" aria-label="${local('Apri a dimensione intera','View at full size')} — ${escape(p.alt)}">
            <img src="${screen}" width="${project.size[0]}" height="${project.size[1]}" alt="${escape(p.alt)}" loading="lazy">
          </a>
          <figcaption>${escape(p.caption)}</figcaption>
        </figure>
        <h2>${escape(p.decision)}${p.decision.endsWith('?') ? '' : '<span>.</span>'}</h2>
        <p>${escape(p.detail)}</p>
        <pre><code>${escape(p.example)}</code></pre>
        <p>${escape(p.takeaway)}</p>
      </div>
    </div>
    <a class="next-project" href="${route(next.slug,lang)}">
      <img src="/${next.cover}.webp" alt="" width="970" height="536" loading="lazy">
      <div><p class="label">${local('Prossimo progetto', 'Next project')}</p>${escape(next[lang].name)}</div>
      <span aria-hidden="true">→</span>
    </a>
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
  for (const [index, project] of projects.entries()) {
    for (const lang of ['it', 'en']) {
      const file = resolve(root, '.' + route(project.slug, lang), 'index.html')
      const html = render(project, index, lang)
      if (!existsSync(file) || readFileSync(file, 'utf8') !== html) {
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, html)
      }
      inputs[lang + '-' + project.slug] = file
    }
  }
  return inputs
}
