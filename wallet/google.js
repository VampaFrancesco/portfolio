import { readFileSync } from 'node:fs'
import { googleLink } from './passes.js'

const [, , issuer, path] = process.argv
if (!issuer || !path) {
  console.error('Uso: npm run wallet:google -- ISSUER_ID /percorso/account.json')
  process.exit(1)
}
try {
  const account = JSON.parse(readFileSync(path, 'utf8'))
  console.log(googleLink(issuer, account))
} catch {
  console.error('Verifica Issuer ID e file JSON dell’account di servizio Google Wallet.')
  process.exitCode = 1
}
