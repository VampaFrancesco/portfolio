import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { projects as catalog } from '../projects/catalog.js'

const projectRoutes = catalog.map(({ slug }) => ['/progetti/' + slug + '/', '/en/projects/' + slug + '/'])
const routes = [['/', '/en/'], ['/privacy/', '/en/privacy/'], ...projectRoutes]
const pages = routes.flat().map(route => route.slice(1) + 'index.html')

for (const page of [...pages, '404.html']) {
  test(page + ' — asset locali e collegamenti interni validi', () => {
    const html = readFileSync('dist/' + page, 'utf8')
    assert.ok(html.includes(page.startsWith('en/') ? '<html lang="en">' : '<html lang="it">'))
    assert.equal(html.match(/<h1[ >]/g)?.length, 1)
    for (const [,url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (url.startsWith('#')) assert.ok(html.includes('id="' + url.slice(1) + '"'), url)
      if (url.startsWith('/')) {
        const [path, anchor] = url.split('#')
        const file = 'dist' + path + (path.endsWith('/') ? 'index.html' : '')
        assert.ok(existsSync(file), url)
        if (anchor) assert.ok(readFileSync(file, 'utf8').includes('id="' + anchor + '"'), url)
      }
    }
    for (const [,url] of html.matchAll(/<(?:img|script|link rel="stylesheet")[^>]*?(?:src|href)="([^"]+)"/g)) {
      assert.match(url, /^\/(?!\/)/)
    }
  })
}
test('nessun file di configurazione o script di prova nella build', () => {
  for (const name of readdirSync('dist',{recursive:true})) {
    assert.doesNotMatch(name, /(^|\/)\.|\.pem$|\.key$|preview\.html|axe\.min\.js/)
  }
})

test('le due lingue hanno gli stessi progetti e il percorso di studi completo', () => {
  const sources = ['dist/index.html','dist/en/index.html'].map(path => readFileSync(path, 'utf8'))
  const projects = html => Array.from(html.matchAll(/<h3><a href="([^"]+)"/g), match => match[1])
  for (const [i, html] of sources.entries()) {
    assert.deepEqual(projects(html), projectRoutes.map(pair => pair[i]))
  }
  for (const html of sources) {
    assert.match(html, /IIS Alessandro Volta/)
    assert.equal(html.match(/<p class="period">/g).length, 3)
  }
})

test('il selettore conserva il tipo di pagina e gli indirizzi sono nella sitemap', () => {
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
  assert.equal(sitemap.match(/<loc>/g).length, pages.length)
  for (const paths of routes) {
    for (const route of paths) {
      const html = readFileSync('dist' + route.replace(/\/$/, '') + '/index.html','utf8')
      assert.ok(html.includes('rel="canonical" href="https://francescovampa.it' + route + '"'))
      assert.ok(sitemap.includes('<loc>https://francescovampa.it' + route + '</loc>'))
      for (const dest of paths) assert.ok(html.includes('href="' + dest + '"' + (dest === route ? ' aria-current="page"' : '') + '>'))
    }
  }
})

test('la triennale apre soltanto l’estratto pubblico in entrambe le lingue', () => {
  for (const page of ['index.html', 'en/index.html']) {
    const html = readFileSync('dist/' + page, 'utf8')
    assert.match(html, /<a id="degree" href="\/laurea-informatica.webp" aria-controls="certificate">\s*(Laurea triennale|Bachelor’s degree)/)
    assert.match(html, /<dialog id="certificate"[\s\S]*?<img src="\/laurea-informatica.webp"/)
    assert.doesNotMatch(html, /\.pdf\b/i)
  }
  const image = readFileSync('dist/laurea-informatica.webp')
  assert.equal(image.toString('ascii', 8, 16), 'WEBPVP8L')
  // Only one lossless bitmap, no EXIF, XMP, or appended data.
  const length = image.readUInt32LE(16)
  assert.equal(image.length, 20 + length + length % 2)
  assert.equal(readdirSync('dist', { recursive: true }).some(name => /\.(pdf|p7m)$/i.test(name)), false)
})

test('le schede presentano una descrizione, gli strumenti e il solo link alla repository nella lingua scelta', () => {
  for (const [i, project] of catalog.entries()) {
    const repo = 'https://github.com/VampaFrancesco/' + project.repo
    for (const [j, route] of projectRoutes[i].entries()) {
      const html = readFileSync('dist' + route + 'index.html', 'utf8')
      const content = project[j === 0 ? 'it' : 'en']
      assert.ok(html.includes('<title>' + content.title + ' | Francesco Vampa</title>'))
      assert.ok(html.includes('<meta name="description" content="' + content.intro + '"'))
      const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1]
      assert.ok(main.includes(content.intro))
      for (const tool of project.stack) assert.ok(main.includes('<li>' + tool + '</li>'))
      assert.deepEqual(Array.from(main.matchAll(/href="([^"]+)"/g), match => match[1]), [repo])
      assert.doesNotMatch(main, /<pre>|<code>|<figure>|\/screens\/|\.java\b|\/swa\/api\//)
      for (const [k, lang] of ['it', 'en'].entries()) {
        assert.ok(html.includes('hreflang="' + lang + '" href="https://francescovampa.it' + projectRoutes[i][k] + '"'))
      }
    }
  }
})
