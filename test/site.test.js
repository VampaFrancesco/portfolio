import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'

for (const page of ['index.html','privacy/index.html','404.html']) {
  test(page + ' — asset locali e collegamenti interni validi', () => {
    const html = readFileSync('dist/' + page, 'utf8')
    assert.match(html, /<html lang="it">/)
    assert.equal(html.match(/<h1[ >]/g)?.length, 1)
    for (const [,url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (url.startsWith('#')) assert.ok(html.includes('id="' + url.slice(1) + '"'), url)
      if (url.startsWith('/')) assert.ok(existsSync('dist' + url), url)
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
