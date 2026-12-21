import { createPasses } from './passes.js'

const applePath = 'card/francesco-vampa.pkpass'

export function walletLinks(passes, english) {
  const add = english ? 'Add to ' : 'Aggiungi a '
  const link = (url, label) => `<a class="pill dark" rel="noreferrer" href="${url}">${add}${label}</a>`
  const links = []
  if (passes.apple) links.push(link('/' + applePath, 'Apple Wallet'))
  if (passes.google) links.push(link(passes.google, 'Google Wallet'))
  return links.length ? `<div class="wallet-links">${links.join('')}</div>` : ''
}

export function walletPlugin() {
  let passes
  return {
    name: 'portfolio-wallet',
    apply: 'build',
    buildStart() {
      passes = createPasses(process.env)
      if (passes.apple) this.emitFile({ type: 'asset', fileName: applePath, source: passes.apple })
    },
    transformIndexHtml(html) {
      return html.replace('<!-- wallet-links -->', walletLinks(passes, html.includes('<html lang="en">')))
    },
  }
}
