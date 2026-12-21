import { test } from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync, verify } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { googleLink, createPasses } from '../wallet/passes.js'
import { walletLinks } from '../wallet/plugin.js'

test('il biglietto resta utilizzabile senza credenziali', () => {
  assert.deepEqual(createPasses({}), {})
  assert.equal(walletLinks(createPasses({ APPLE_PASS_KEY_B64: 'incomplete' }), false), '')
  for (const file of ['index.html', 'en/index.html']) {
    const html = readFileSync('dist/' + file, 'utf8')
    assert.ok(html.includes('class="photo-hint"'))
    assert.ok(html.includes('/card/francesco-vampa.vcf'))
    assert.ok(html.includes('/card/francesco-vampa.png'))
    assert.doesNotMatch(html, /PRIVATE KEY|APPLE_PASS_KEY|GOOGLE_WALLET_SAVE_URL/)
  }
  const vcard = readFileSync('dist/card/francesco-vampa.vcf', 'utf8').replaceAll('\r\n ', '')
  assert.ok(vcard.includes('https://www.linkedin.com/in/francesco-vampa-523653211/'))
  assert.ok(vcard.includes('URL:https://francescovampa.it/'))
})

test('Google Wallet usa un pass condiviso, firmato e senza scadenza', () => {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const link = googleLink('1234567890123456789', {
    client_email: 'demo@wallet-portfolio.iam.gserviceaccount.com',
    private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
  })
  const jwt = link.split('/').at(-1)
  assert.ok(jwt.length <= 1800)
  const [header, payload, signature] = jwt.split('.')
  assert.ok(verify('RSA-SHA256', Buffer.from(header + '.' + payload), publicKey, Buffer.from(signature, 'base64url')))
  const claims = JSON.parse(Buffer.from(payload, 'base64url'))
  assert.equal(claims.typ, 'savetowallet')
  assert.equal(claims.exp, undefined)
  const [card] = claims.payload.genericObjects
  assert.equal(card.classId, claims.payload.genericClasses[0].id)
  assert.equal(card.validTimeInterval, undefined)
  assert.equal(card.barcode.value, 'https://francescovampa.it/')
  assert.equal(card.hexBackgroundColor, '#D6EEDC')
  assert.equal(card.textModulesData[0].body, 'francescovampa@gmail.com')
  assert.match(walletLinks(createPasses({ GOOGLE_WALLET_SAVE_URL: link }), true), /Add to Google Wallet/)
})

test('i due pulsanti sono indipendenti e il link deve appartenere a Google', () => {
  const html = walletLinks({ apple: Buffer.from('test') }, false)
  assert.match(html, /francesco-vampa\.pkpass/)
  assert.match(html, /Aggiungi a Apple Wallet/)
  assert.doesNotMatch(html, /Google Wallet/)
  assert.throws(() => createPasses({ GOOGLE_WALLET_SAVE_URL: 'https://example.org/' }))
})
