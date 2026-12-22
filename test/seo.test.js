import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { projects } from '../projects/catalog.js'

const origin = 'https://francescovampa.it'
const read = path => readFileSync('dist' + path, 'utf8')
const sitemap = read('/sitemap.xml')
const personId = origin + '/#francesco-vampa'

function getPage(path, lang) {
  const html = read(path + 'index.html')
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  assert.equal(blocks.length, 1, path)
  const data = JSON.parse(blocks[0][1])
  assert.equal(data['@context'], 'https://schema.org')
  assert.equal(data.url, origin + path)
  assert.equal(data.inLanguage, lang)
  assert.ok(html.includes('rel="canonical" href="' + data.url + '"'))
  assert.ok(html.includes('property="og:url" content="' + data.url + '"'))
  assert.doesNotMatch(html, /noindex/i)
  assert.ok(sitemap.includes('<loc>' + data.url + '</loc>'))
  return { html, data }
}

for (const [lang, home, folder] of [['it', '/', '/progetti/'], ['en', '/en/', '/en/projects/']]) {
  test(lang + ' — profilo pubblico coerente con pagina e anteprima social', () => {
    const { html, data } = getPage(home, lang)
    assert.equal(data['@type'], 'ProfilePage')
    assert.ok(html.includes('<title>' + data.name + '</title>'))
    assert.ok(html.includes('property="og:title" content="' + data.name + '"'))
    assert.ok(html.includes('name="description" content="' + data.description + '"'))
    assert.ok(html.includes('property="og:description" content="' + data.description + '"'))
    const person = data.mainEntity
    assert.equal(person['@type'], 'Person')
    assert.equal(person['@id'], personId)
    assert.equal(person.name, 'Francesco Vampa')
    assert.match(person.jobTitle, /software/i)
    assert.equal(person.url, origin + '/')
    assert.equal(person.alumniOf.url, 'https://www.univaq.it/')
    assert.ok(person.knowsAbout.includes('Spring Boot'))
    assert.equal(person.image, origin + '/francesco-vampa.webp')
    assert.ok(html.includes('src="' + new URL(person.image).pathname + '"'))
    assert.deepEqual(person.sameAs, [...new Set(Array.from(html.matchAll(/rel="me" href="([^"]+)"/g), m => m[1]))])
    assert.equal(person.sameAs.length, 2)
  })

  test(lang + ' — le schede collegano autore e repository al profilo', () => {
    for (const project of projects) {
      const { html, data } = getPage(folder + project.slug + '/', lang)
      const source = data.mainEntity
      assert.equal(source['@type'], 'SoftwareSourceCode')
      assert.equal(source.name, project[lang].name)
      assert.equal(source.description, project[lang].intro)
      assert.equal(source.contributor['@id'], personId)
      assert.deepEqual(source.keywords, project.stack)
      assert.equal(source.codeRepository, 'https://github.com/VampaFrancesco/' + project.repo)
      assert.ok(html.includes('href="' + source.codeRepository + '"'))
    }
  })
}

test('solo estratto di laurea e vCard ricevono noindex su Vercel', () => {
  const config = JSON.parse(readFileSync('vercel.json', 'utf8'))
  const rules = config.headers.filter(rule =>
    rule.headers.some(({ key, value }) => key.toLowerCase() === 'x-robots-tag' && value === 'noindex'))
  assert.deepEqual(rules.map(rule => rule.source).sort(), ['/card/francesco-vampa.vcf', '/laurea-informatica.webp'])
  for (const { source } of rules) assert.ok(!sitemap.includes(source))
  const robots = read('/robots.txt')
  assert.ok(robots.includes('Sitemap: ' + origin + '/sitemap.xml'))
  assert.doesNotMatch(robots, /^Disallow:\s*\//im)
})
