# Francesco Vampa

Portfolio personale in italiano e inglese, generato con Node.js, Vite e Tailwind CSS.
Le pagine sono statiche. I link e i contenuti restano accessibili anche senza JavaScript.

## Sviluppo

Con Node.js 24 LTS e npm, eseguire `npm ci`, poi `npm run dev`.
`npm test` compila e verifica la build. `npm run preview` serve la cartella dist in locale.

## Contenuti e pubblicazione

- `index.html` e `en/index.html` contengono progetti, profilo, formazione e recapiti. Aggiornare entrambe le versioni e le rispettive pagine privacy. `src/main.js` gestisce le battute sulla foto.
- `public/` contiene la foto LinkedIn in WebP, le copertine illustrative in pixel art create con ImageGen e le licenze dei font distribuiti localmente.
- Vercel usa il preset Vite, il comando `npm run build` e la directory `dist`. Le intestazioni HTTP sono in `vercel.json`. Non occorrono segreti o variabili di ambiente.
- Il sito non integra analytics o strumenti di profilazione. Prima di aggiungere servizi esterni, riesaminare `privacy/index.html`, la policy CSP e le eventuali necessità di consenso. Verificare periodicamente le condizioni dei fornitori.
