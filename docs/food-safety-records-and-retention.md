# Voedselveiligheidsregistraties en bewaartermijnen

Dit document legt de eerste functionele afspraken vast voor de keukenapp. Het is een ontwerpuitgangspunt, geen vervanging van het voedselveiligheidsplan, de toepasselijke hygiënecode of beoordeling door de verantwoordelijke voor voedselveiligheid.

## 1. Gegevenssoorten en levensduur

| Gegevenssoort | Eerste afspraak | Gedrag |
| --- | --- | --- |
| MEP-lijstjes | Maximaal 7 dagen bewaren | Automatisch verlopen en verwijderen na de afgesproken periode |
| Keukenbord-taken | Medewerker kan één bullet verwijderen | Hele bord wissen vraagt een aparte bevestiging |
| HACCP-registraties | 24 maanden als voorlopige standaard | Archiveren; niet wissen via het gewone gebruikersscherm |
| HACCP-correcties | Bewaren bij de oorspronkelijke registratie | Correctie als nieuwe gebeurtenis vastleggen, niet stil overschrijven |

De exacte bewaartermijn voor HACCP-gegevens moet per registratietype worden getoetst aan de toepasselijke hygiënecode, producthoudbaarheid en traceerbaarheidsbehoefte. EU-regels vragen om een passende termijn die rekening houdt met aard en omvang van het levensmiddelenbedrijf; er is geen universele wettelijke termijn van precies twee jaar voor alle HACCP-registraties. Documentatie moet bovendien lang genoeg beschikbaar blijven voor traceerbaarheid en officiële controle. Zie Verordening (EG) nr. 852/2004, artikel 5 en bijlage I, deel III, en de Commissie-mededeling over HACCP-documentatie.

## 2. HACCP-registraties

Voor de gegevensstructuur houden we in ieder geval rekening met:

- Koelkast- en vriezertemperaturen per apparaat.
- Registratiedatum en -tijd.
- Gemeten waarde en ingestelde grenswaarde of controle-instructie.
- Wie de controle heeft uitgevoerd (bij de start bijvoorbeeld naam of initialen).
- Afwijking, genomen corrigerende actie en afronding.
- Schoonmaak- en desinfectieregistraties.
- Ontvangst, etikettering, bereiding, terugkoeling en andere relevante productcontroles.
- Wijzigingsgeschiedenis van procedures en recept-/productinformatie.

De app mag geen kritische grenswaarden of bewaartermijnen verzinnen. Deze worden samen met de verantwoordelijke keukenmedewerker vastgesteld op basis van de actuele NVWA-informatie en de hygiënecode die voor de onderneming geldt.

## 3. Bewaar- en wijzigingsgedrag

- MEP-runs verlopen uiterlijk zeven dagen na aanmaak; een actieve databasejob controleert iedere 15 minuten op verlopen runs en verwijdert bijbehorende taken.
- Keukenborditems kunnen afzonderlijk worden verwijderd. De actie 'Wis het hele bord' vereist een expliciete tweede bevestiging.
- HACCP-registraties in `haccp_records` zijn auditgegevens. Een fout wordt gecorrigeerd met een aanvullende registratie met reden, tijdstip en verantwoordelijke; de oorspronkelijke registratie blijft terugvindbaar.
- De standaardwaarde van 24 maanden is een interne startinstelling. Een registratietype kan een langere termijn krijgen. Er vindt geen automatische verwijdering van HACCP-gegevens plaats totdat de definitieve bewaartermijnen per registratietype zijn vastgesteld.

## 4. Toegangscode en verantwoordelijkheid

De eerste versie gebruikt één gedeelde viercijferige toegangscode. Dit is een eenvoudige toegangsdrempel voor dagelijks gebruik, geen individuele gebruikersidentiteit en geen volwaardige authenticatie.

HACCP-registraties moeten daarom ook een naam of initialen van de uitvoerende medewerker vastleggen. Een gedeelde pincode kan op zichzelf niet bewijzen wie een registratie heeft gedaan. Individuele accounts kunnen later worden toegevoegd als de organisatie daar klaar voor is.

## 5. Bronnen voor de functionele uitwerking

- Verordening (EG) nr. 852/2004: https://eur-lex.europa.eu/eli/reg/2004/852/oj?locale=nl
- Commissie-mededeling 2022/C 355/01 over voedselveiligheidsbeheersystemen en HACCP-documentatie: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A52022XC0916%2801%29
- NVWA – HACCP-regels in de keuken en andere ruimten: https://www.nvwa.nl/onderwerpen/voedselveiligheid/voedselveilig-werken-in-horeca-ambacht-en-retail/hoe-werk-ik-veilig/schoon-en-veilig
