import { createPrivateKey, sign, X509Certificate } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { PKPass } from 'passkit-generator'

const name = 'Francesco Vampa'
const role = 'Software Developer'
const email = 'francescovampa@gmail.com'
const domain = 'francescovampa.it'
const site = `https://${domain}/`
const encode = data => Buffer.from(JSON.stringify(data)).toString('base64url')
const localized = value => ({ defaultValue: { language: 'it', value } })
const image = file => ({ sourceUri: { uri: site + 'card/' + file } })

// A shared, public business card. Only the issuer signs it. No visitor IDs.
export function googleLink(issuer, account) {
  if (!/^\d+$/.test(issuer) || !account.client_email?.endsWith('.gserviceaccount.com')) {
    throw new Error('Invalid Google Wallet issuer or service account')
  }
  const key = createPrivateKey(account.private_key)
  if (key.asymmetricKeyType !== 'rsa') throw new Error('Google Wallet requires RSA')
  const classId = issuer + '.portfolio'
  const claims = {
    iss: account.client_email, aud: 'google', typ: 'savetowallet',
    iat: Math.floor(Date.now() / 1000), origins: [domain],
    payload: {
      genericClasses: [{ id: classId, multipleDevicesAndHoldersAllowedStatus: 'MULTIPLE_HOLDERS' }],
      genericObjects: [{
        classId, id: issuer + '.francesco', state: 'ACTIVE',
        cardTitle: localized(domain), header: localized(name), subheader: localized(role),
        hexBackgroundColor: '#D6EEDC', logo: image('face.jpg'), heroImage: image('lake.png'),
        textModulesData: [{ id: 'row2left', header: 'Email', body: email }],
        barcode: { type: 'QR_CODE', value: site },
      }],
    },
  }
  const data = encode({ alg: 'RS256', typ: 'JWT' }) + '.' + encode(claims)
  const jwt = data + '.' + sign('RSA-SHA256', Buffer.from(data), key).toString('base64url')
  if (jwt.length > 1800) throw new Error('Google Wallet JWT exceeds 1800 characters')
  return 'https://pay.google.com/gp/v/save/' + jwt
}

export function applePass({ signerCert, signerKey, wwdr, signerKeyPassphrase }) {
  const cert = new X509Certificate(signerCert)
  const intermediate = new X509Certificate(wwdr)
  const { UID: passTypeIdentifier, OU: teamIdentifier } = cert.toLegacyObject().subject
  const key = createPrivateKey({ key: signerKey, passphrase: signerKeyPassphrase })
  if (!passTypeIdentifier?.startsWith('pass.') || !teamIdentifier ||
      !cert.checkPrivateKey(key) || !cert.verify(intermediate.publicKey) ||
      [cert, intermediate].some(c => Date.now() < c.validFromDate || Date.now() >= c.validToDate)) {
    throw new Error('Check Apple Pass Type ID certificate, private key and WWDR intermediate')
  }
  const files = {}
  for (const asset of ['logo', 'icon', 'thumbnail']) {
    for (const scale of ['', '@2x', '@3x']) {
      const file = asset + scale + '.png'
      files[file] = readFileSync(new URL('./apple/' + file, import.meta.url))
    }
  }
  const pass = new PKPass(files, { signerCert, signerKey, wwdr, signerKeyPassphrase }, {
    formatVersion: 1, serialNumber: 'francesco-vampa', passTypeIdentifier, teamIdentifier,
    organizationName: name, description: name + ' · ' + role,
    backgroundColor: 'rgb(214, 238, 220)', foregroundColor: 'rgb(16, 47, 37)',
    labelColor: 'rgb(47, 86, 70)',
  })
  pass.type = 'generic'
  pass.headerFields.push({ key: 'site', value: domain })
  pass.primaryFields.push({ key: 'name', label: role, value: name })
  pass.secondaryFields.push({ key: 'email', label: 'Email', value: email })
  pass.backFields.push(
    { key: 'portfolio', label: 'Portfolio', value: site },
    { key: 'contact', label: 'Email', value: email },
    { key: 'github', label: 'GitHub', value: 'https://github.com/VampaFrancesco' },
    { key: 'linkedin', label: 'LinkedIn', value: 'https://www.linkedin.com/in/francesco-vampa-523653211/' },
  )
  pass.setBarcodes({ format: 'PKBarcodeFormatQR', message: site, messageEncoding: 'iso-8859-1' })
  return pass.getAsBuffer()
}

export function createPasses(env) {
  const decode = key => Buffer.from(env[key], 'base64').toString('utf8')
  const passes = {}
  if (env.APPLE_PASS_CERT_B64 && env.APPLE_PASS_KEY_B64 && env.APPLE_WWDR_B64) {
    passes.apple = applePass({
      signerCert: decode('APPLE_PASS_CERT_B64'), signerKey: decode('APPLE_PASS_KEY_B64'),
      wwdr: decode('APPLE_WWDR_B64'), signerKeyPassphrase: env.APPLE_PASS_KEY_PASSWORD,
    })
  }
  if (env.GOOGLE_WALLET_SAVE_URL) {
    const url = env.GOOGLE_WALLET_SAVE_URL.trim()
    if (!/^https:\/\/pay\.google\.com\/gp\/v\/save\/[\w-]+\.[\w-]+\.[\w-]+$/.test(url)) {
      throw new Error('Invalid Google Wallet save link')
    }
    passes.google = url
  }
  return passes
}
