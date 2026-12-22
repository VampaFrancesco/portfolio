# Francesco Vampa

[Portfolio personale](https://francescovampa.it/) in italiano e inglese, generato con Node.js, Vite e Tailwind CSS.
Le pagine sono statiche. I link e i contenuti restano accessibili anche senza JavaScript.

## Progetti

- [SoccorsoWeb](https://francescovampa.it/progetti/soccorsoweb/)
- [Smart Farm IoT](https://francescovampa.it/progetti/smart-farm-iot/)
- [Architect Council](https://francescovampa.it/progetti/architect-council/)
- [Scacchi](https://francescovampa.it/progetti/scacchi/)

## Sviluppo

Con Node.js 24 LTS e npm, eseguire `npm ci`, poi `npm run dev`.
`npm test` compila e verifica la build. `npm run preview` serve la cartella dist in locale.

## Contenuti e pubblicazione

- `index.html` e `en/index.html` contengono progetti, profilo, formazione e recapiti. Aggiornare entrambe le versioni e le rispettive pagine privacy. `src/main.js` gestisce le battute sulla foto.
- `projects/catalog.js` contiene le schede in italiano e inglese. A ogni avvio di Vite, `projects/pages.js` genera gli HTML in `progetti/` e `en/projects/`. Per un nuovo progetto aggiornare anche le due home e `public/sitemap.xml`.
- `public/` contiene la foto di laurea in WebP, le copertine illustrative in pixel art create con ImageGen e le licenze dei font distribuiti localmente.
- Vercel usa il preset Vite, il comando `npm run build` e la directory `dist`. Le intestazioni HTTP sono in `vercel.json`. Il sito funziona anche senza configurare i pass.
- Il sito non integra analytics o strumenti di profilazione. Prima di aggiungere servizi esterni, riesaminare `privacy/index.html`, la policy CSP e le eventuali necessità di consenso. Verificare periodicamente le condizioni dei fornitori.

## Indicizzazione

Le due home descrivono lo stesso profilo in JSON-LD. Quando si aggiornano i dati personali, allineare anche i blocchi `ProfilePage` e `Person`. Le schede generano i dati `SoftwareSourceCode` dal catalogo.
Vercel invia `X-Robots-Tag: noindex` per l’estratto pubblico della laurea e la vCard. I due file restano pubblici e accessibili ai crawler perché possano leggere l’intestazione.

## Biglietto da visita

Il biglietto in PNG e la vCard in `public/card/` sono disponibili anche senza account emittente. Per uso personale su Android, scarica il PNG e scegli **Aggiungi a Wallet → Tutto il resto** in [Google Wallet](https://support.google.com/wallet/answer/12060038?hl=it). La grafica dell'importazione può variare.

Per la distribuzione nativa, `npm run build` attiva ogni pulsante separatamente. I pass hanno un identificativo stabile e non impostano una scadenza. La disposizione finale dipende dal dispositivo. Prima di pubblicare, provare su un dispositivo fisico.

### Google Wallet

1. Crea un [account emittente](https://developers.google.com/wallet/generic/getting-started/issuer-onboarding?hl=it) nella console Google Pay & Wallet. Annota l'Issuer ID. Anche i privati devono completare la verifica per distribuire pubblicamente.
2. In Google Cloud abilita Google Wallet API, crea un account di servizio dedicato, scarica la chiave JSON fuori dalla repository e aggiungi l'email dell'account con ruolo Developer nella console Wallet. Segui la [guida di configurazione](https://developers.google.com/wallet/generic/getting-started/auth/rest?hl=it).
3. Esegui sul Mac `npm run --silent wallet:google -- ISSUER_ID "/percorso/chiave.json"` sostituendo ID e percorso. Apri il link firmato con l'account di prova. Il primo salvataggio crea la classe e l'oggetto. Per modificare un oggetto già emesso usa la console o la REST API.
4. Richiedi [accesso alla pubblicazione](https://developers.google.com/wallet/generic/test-and-go-live/request-publishing-access?hl=it). Dopo l'approvazione, imposta su Vercel la variabile Production `GOOGLE_WALLET_SAVE_URL` con il solo link generato e rifai il deploy. La chiave JSON rimane in locale.

### Apple Wallet

1. Con un abbonamento Apple Developer attivo registra un [Pass Type ID](https://developer.apple.com/help/account/capabilities/create-wallet-identifiers-and-certificates) e richiedi il certificato tramite una CSR generata da Accesso Portachiavi. Conserva la chiave privata.
2. Esporta certificato, chiave RSA e [certificato intermedio WWDR](https://www.apple.com/certificateauthority/) corrispondente in formato PEM. Il codice legge Team ID e Pass Type ID dal certificato.
3. In Vercel imposta come variabili sensibili `APPLE_PASS_CERT_B64`, `APPLE_PASS_KEY_B64` e `APPLE_WWDR_B64` con i rispettivi PEM codificati in Base64. Sul Mac usa `base64 < file.pem | tr -d '\n' | pbcopy` per ciascun file. Se la chiave è cifrata imposta anche `APPLE_PASS_KEY_PASSWORD`. Non usare prefissi VITE_, non salvare segreti in Git o in public. Ripeti il deploy. Rinnova il certificato prima della scadenza per continuare a distribuire il pass.
4. Verifica da Safari su iPhone che il file `/card/francesco-vampa.pkpass` si apra in Wallet. Apple usa il layout generico, con il paesaggio nel logo e la foto nella miniatura.
