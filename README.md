# Buurtboerderij – Keukenassistent

Een mobile-first keukenapp voor de Buurtboerderij. De app wordt ontworpen voor dagelijks gebruik op telefoons, tablets en computers.

## Eerste basis

- React + TypeScript + Vite.
- PWA-manifest en service-worker via `vite-plugin-pwa`.
- Mobiele hoofdnavigatie: Vandaag, Keukenbord, MEP, Recepten en Voorraad.
- Eerste voorbeeldschermen voor taken, mise-en-place, recepten en opslaglocaties.
- De bestaande foto van het broodje oude kaas staat onder `public/images/recipes/lunch/`.

## Vereisten

- Node.js 22.12 of hoger.
- npm.

## Lokaal starten

```bash
npm install
npm run dev
```

Productiebuild en TypeScript-controle:

```bash
npm run build
npm run preview
```

## Belangrijk: proefopzet

De gegevens in `src/data/demoData.ts` zijn voorbeeldgegevens op basis van de eerste inventarisatie. Interacties zoals taken afvinken en toevoegen werken alleen tijdelijk in het geopende scherm. Wisselen van scherm of vernieuwen zet deze demo-acties terug. Er is nog geen database, login, gedeelde realtime opslag of definitieve voedselveiligheidslogica aangesloten.

Vertrouw deze proefgegevens dus niet als actuele voorraad-, allergenen- of bewaarregistratie.

## Voorgestelde vervolgstappen

1. Mobiele schermen met de keuken testen.
2. De complete opslaginventaris en recepten verzamelen.
3. Datamodel en gebruikersrollen ontwerpen.
4. Supabase toevoegen met expliciete toegangsregels (RLS).
5. Realtime gedeelde taken, voorraad en MEP implementeren.
6. Recepten, allergenen, bewaarinformatie en productieplanning gecontroleerd uitwerken.

## Structuur

- `src/components/`: gedeelde interfacecomponenten.
- `src/data/`: tijdelijke voorbeeldgegevens.
- `src/features/`: ruimte voor afzonderlijke keukenmodules.
- `public/images/recipes/`: recept- en gerechtfoto's.
- `public/icons/`: PWA-iconen.
- `supabase/migrations/`: toekomstige databasewijzigingen.
- `tests/`: toekomstige geautomatiseerde tests.
