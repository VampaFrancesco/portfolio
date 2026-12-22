import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { waveRadius } from '../src/snap.js'

for (const lang of ['it', 'en']) {
  const page = readFileSync(lang === 'it' ? 'dist/index.html' : 'dist/en/index.html', 'utf8')
  test(lang + ' — il biglietto si apre in un dialogo, con download separato', () => {
    assert.match(page, /<button class="business-card"[^>]+aria-controls="card-viewer"[^>]+aria-haspopup="dialog"/)
    assert.match(page, /<dialog id="card-viewer"[^>]+>\s*<button[^>]+aria-label="(Chiudi|Close)"[^>]+autofocus/)
    const pngLinks = page.match(/<a [^>]*href="\/card\/francesco-vampa\.png"[^>]*>/g)
    assert.equal(pngLinks.length, 1)
    assert.match(pngLinks[0], / download/)
    assert.ok(page.includes('href="/card/francesco-vampa.vcf"'))
  })
  test(lang + ' — il guanto attiva una scena con un pulsante di uscita', () => {
    assert.match(page, /<button id="gauntlet"[^>]+aria-controls="snap"[^>]+hidden>/)
    const scene = page.match(/<dialog id="snap"[^>]*>([\s\S]*?)<\/dialog>/)[1]
    assert.match(scene.replace(/<[^>]*>/g, ''), /I am Iron Man/)
    assert.ok(scene.includes(lang === 'it' ? 'Torna al sito' : 'Return to the site'))
  })
}

test('la dissolvenza raggiunge ogni angolo dal punto di attivazione', () => {
  for (const [width, height] of [[320, 680], [844, 390], [1920, 1080]]) {
    for (const [x, y] of [[0, 0], [width / 2, height / 2], [80, height - 90], [width - 30, 30]]) {
      const corners = [[0, 0], [0, height], [width, 0], [width, height]]
      assert.equal(waveRadius(x, y, width, height), Math.max(...corners.map(([a, b]) => Math.hypot(x - a, y - b))))
    }
  }
})
