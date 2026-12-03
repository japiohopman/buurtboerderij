# Buurtboerderij – Keukenassistent

Een mobile-first keukenapp voor de Buurtboerderij. De app is ontworpen voor telefoons, tablets en computers.

## Eerste basis

- React + TypeScript + Vite.
- PWA-manifest en service-worker via `vite-plugin-pwa`.
- Mobiele hoofdnavigatie: Vandaag, Keukenbord, MEP, Recepten en Voorraad.
- Eerste voorbeelden van de keuken, koelwerkbank, MEP, recepten en opslaglocaties.
- De welkomstillustratie staat in `public/images/welkom.webp`.
- Een gedeelde viercijferige toegangscode wordt server-side gecontroleerd.

## Vereisten

- Node.js 22.12 of hoger.
- npm.

## Lokaal starten met Node

Maak eerst een lokale omgevingsconfiguratie:

```powershell
Copy-Item .env.example .env
```

Pas `APP_ACCESS_PIN`, `APP_SESSION_SECRET`, `APP_PIN_LIMITER_SECRET` en `SUPABASE_SECRET_KEY` aan in `.env`. Haal de secret key uit Supabase → Project Settings → API Keys. Gebruik alleen de `sb_secret_...`-sleutel en commit `.env` nooit. Genereer twee onafhankelijke willekeurige secrets (één voor sessies en één voor de PIN-limiter) met:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Installeer daarna de dependencies en start de app:

```powershell
npm install
npm run dev
```

De ontwikkelserver serveert zowel de API voor de pincode als Vite. Voor een Node-productiebuild:

```powershell
npm run build
npm start
```

## Cloudflare Workers (gratis hosting)

De productievariant gebruikt Cloudflare Workers met Static Assets. De React/Vite-build wordt als statische PWA geleverd; alleen `/api/*` gaat naar de Express-API op Workers. De lokale Node/Express-start blijft beschikbaar via `npm run dev`.

De PIN-blokkade gebruikt in Cloudflare een SQLite Durable Object. Dit bewaart dezelfde regel als de lokale server: vijf mislukte pogingen binnen 15 minuten blokkeren het betreffende publieke IP-adres 15 minuten. Medewerkers op hetzelfde wifi-netwerk delen dus die teller. Het Durable Object slaat alleen een HMAC-afgeleide clientsleutel en tijdelijke pogingteller op, geen rauw IP-adres, PIN of sessie. De Free-laag ondersteunt SQLite Durable Objects; de app gebruikt deze alleen bij PIN-controles, niet bij gewone API-polling.

### Eerst lokaal op Cloudflare testen

Zorg dat `.env` de echte `APP_ACCESS_PIN`, `APP_SESSION_SECRET`, `APP_PIN_LIMITER_SECRET` en `SUPABASE_SECRET_KEY` bevat. De PIN-limiter-secret moet onafhankelijk zijn en stabiel blijven wanneer de sessiesleutel wordt vervangen. Start daarna:

```powershell
npm run cf:dev
```

Wrangler gebruikt de lokale `.env`-waarden voor de Worker. De Node-ontwikkelserver blijft apart beschikbaar met `npm run dev`.

### Eenmalig Cloudflare koppelen en deployen

Open eerst in het Cloudflare-dashboard de pagina Workers & Pages. Bij de eerste keer opent Cloudflare daarmee automatisch de gratis `workers.dev`-subdomeininstelling voor het account.

1. Meld Wrangler aan bij het Cloudflare-account:

```powershell
npx --yes wrangler@4.170.0 login
```

2. Controleer dat de echte productiegegevens in je lokale `.env` staan. Het deployscript maakt eerst `.wrangler/secrets.json` met alleen de vijf vereiste geheimen. `APP_SESSION_HOURS` blijft een gewone Worker-variabele en wordt dus niet per ongeluk als secret geüpload. Het gegenereerde bestand staat in de genegeerde `.wrangler/`-map.
3. Deploy de Worker en de gebouwde PWA:

```powershell
npm run cf:deploy
```

Cloudflare geeft de Worker een adres onder `workers.dev`. Een eigen domeinnaam is niet nodig. De Worker en assets zijn publiek bereikbaar via internet; de PIN blijft daarom ingeschakeld.

De Wrangler-versie is bewust vastgezet op `4.170.0` voor reproduceerbare lokale builds. De secret-voorbereiding gebruikt de bestaande `dotenv`-dependency en toont nooit de waarden. De Cloudflare-accountconfiguratie en secrets worden niet vanuit GitHub aangemaakt; de eerste login en deploy gebeuren lokaal met Wrangler.

## Toegangscode

- De standaard lokale voorbeeldcode in `.env.example` is `1122`.
- De code wordt alleen door de server gelezen en staat niet in de browserbundle.
- De server maakt een HttpOnly, SameSite-cookie voor de sessie en begrenst mislukte pogingen.
- De code is gedeeld en is alleen een eenvoudige toegangsdrempel; geen individuele gebruikerslogin of sterke beveiliging voor vertrouwelijke gegevens.
- Stel de code en sessiesleutel ook in als server-side environment variables bij de hostingprovider. Commit nooit het echte `.env`-bestand.

## Omgevingsvariabelen en database

- `APP_ACCESS_PIN`, `APP_SESSION_SECRET` en `APP_PIN_LIMITER_SECRET` zijn servergeheimen. De PIN-limiter-secret blijft stabiel bij sessiesleutelrotatie.
- `SUPABASE_URL` en `SUPABASE_SECRET_KEY` worden uitsluitend server-side gebruikt. De URL is voor het Buurtboerderij-project ingevuld; vul zelf de `sb_secret_...`-sleutel in.
- Er komen geen Supabase-sleutels of directe databaseverbindingen in de browser.
- De server controleert de PIN-sessie en voert daarna toegestane databasebewerkingen uit.
- Het aparte Supabase-project voor Buurtboerderij is actief in `eu-west-1` (Ierland).
- De databasefundering is vastgelegd in vier Supabase-migraties.
- De server-API haalt ruimtes, apparaten en opslaglocaties op uit Supabase via een PIN-beveiligde serverroute.
- Het keukenbord is gedeeld: taken en bijna-op-meldingen worden opgeslagen in Supabase en andere telefoons halen wijzigingen iedere 10 seconden op.
- Gebruik nooit een database van een ander project voor deze keukenapp.

## Bewaarafspraken en voedselveiligheid

Zie [docs/food-safety-records-and-retention.md](docs/food-safety-records-and-retention.md) en [docs/kitchen-database-model.md](docs/kitchen-database-model.md).

- MEP-lijstjes: maximaal 7 dagen.
- Keukenbord: per bullet wissen of het hele bord wissen na bevestiging.
- HACCP: 24 maanden als voorlopige standaard, met langere bewaartermijnen waar nodig. Geen automatische verwijdering totdat de termijn per registratietype is vastgesteld.
- HACCP-correcties worden als extra gebeurtenis vastgelegd; bestaande registraties worden niet stil overschreven.
- De gedeelde pincode identificeert geen medewerker. HACCP-controles moeten daarom ook naam of initialen vastleggen.

## Belangrijk: proefopzet

Voorbeeldtaken en voorraadgegevens zijn geen live keukenregistratie. De opslaginventaris is gekoppeld aan Supabase. MEP, recepten, voorraadpartijen en HACCP-invoerschermen gebruiken nog geen live opslag. MEP-expiratie is wel op databaseniveau ingepland. Gebruik de proefgegevens niet voor actuele voorraad-, allergenen- of voedselveiligheidsbeslissingen.

## Structuur

- `src/components/`: gedeelde interfacecomponenten.
- `src/data/`: tijdelijke voorbeeldgegevens.
- `src/worker.js`: Cloudflare Workers-productie-entrypoint.
- `src/pin-attempt-limiter.js`: SQLite Durable Object voor mislukte PIN-pogingen.
- `server/`: gedeelde server-side API en lokale Node-startup.
- `docs/`: functionele en bewaartermijnafspraken.
- `public/images/`: welkomst- en receptafbeeldingen.
- `public/icons/`: PWA-iconen.
- `wrangler.jsonc`: Cloudflare Worker, Static Assets en Durable Object-configuratie.
- `supabase/migrations/`: toegepaste databasewijzigingen in versiebeheer.
- `src/lib/supabase/database.types.ts`: automatisch gegenereerde TypeScript-types voor het actuele schema.
