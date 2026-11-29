# Northguard Inspection – Keuringssysteem valbeveiliging

Losstaand keuringssysteem voor harnasgordels, lijnen en valstopapparaten. Het draait volledig in de browser:
geen server, database of build-tool nodig. Geschikt voor GitHub Pages en ook lokaal te openen door op
`index.html` te dubbelklikken.

## Wat het doet

- Keuring vastleggen per middel: opdrachtgever, object, normen, controlepunten (G / O / TC / A / N.v.t.), eindoordeel.
- Zeven soorten middelen, elk met eigen controlepunten en normen: harnasgordel, vanglijn met schokdemper,
  positioneringslijn, valstopapparaat met automatische lijnspanner, meelopend valstopapparaat, connector en
  mobiele ankervoorziening.
- Documenten downloaden: keuringsrapport (PDF, Word, Excel), certificaat of verklaring van afkeur (PDF),
  keuringssticker (PNG, 60 × 40 mm) en stickervel (PDF, A4, 3 × 6 stickers).
- Digitaal register met zoekfunctie, geldigheidsstatus en export van meerdere keuringen tegelijk.
- Automatisch registratienummer (`NGI-JJJJ-0001`), QR-code met keuringsgegevens en handtekening van de keurmeester.

## Controles die het systeem afdwingt

- Afronden kan pas als alle controlepunten zijn beoordeeld en elk punt met O, TC of A een toelichting heeft.
- Eén afgekeurd punt betekent eindoordeel "afgekeurd"; openstaande TC-punten blokkeren goedkeuring.
- Is de levensduur volgens fabrikant verstreken, dan kan het middel niet worden goedgekeurd.
- Certificaat en sticker zijn alleen beschikbaar voor afgeronde keuringen; concepten krijgen een watermerk.

## QR-code en controlepagina

De QR-code op sticker en certificaat opent `v.html`, de controlepagina, met registratienummer, middel, serienummer,
oordeel en datums. Die gegevens zitten in de link zelf; er is geen server of database nodig.

- Staat het systeem online, dan wordt het webadres automatisch herkend. Lokaal geopend (dubbelklik) is er geen
  webadres: vul het dan in bij **Instellingen → QR-code en controlepagina**, anders bevat de QR-code alleen tekst.
- Stickers die al zijn afgedrukt blijven verwijzen naar het adres van dat moment. Verander het webadres dus niet meer
  nadat er stickers zijn uitgegeven.
- De controlepagina toont wat in de QR-code staat. Het keuringsregister blijft leidend; de pagina vermeldt dat ook.

## Ondertekenen

Bij elke keuring staat een blok **Ondertekening** met twee tekenvelden: keurmeester en opdrachtgever (voor ontvangst).
Tekenen kan met vinger, pen of muis. Laat de keurmeester het vak leeg, dan wordt de standaardhandtekening uit
Instellingen gebruikt. Dit is een getekende (gewone elektronische) handtekening, geen gekwalificeerde digitale
handtekening met certificaat.

## Engels

Met de knop **EN / NL** rechtsboven schakelt u het scherm én de documenten om. Rapport, certificaat, sticker, Word,
Excel en de controlepagina volgen de gekozen taal. In het Engels worden de resultaatcodes P (pass), O (observation),
TC (to check) en F (fail). Vertalingen staan in `lang.js`.

## Online zetten met GitHub Pages

1. Maak op GitHub een nieuwe repository aan, bijvoorbeeld `northguard-keuringen`.
2. Upload alle bestanden uit deze map naar de hoofdmap (*Add file → Upload files*). Er zijn bewust geen submappen.
3. Ga naar *Settings → Pages*, kies **Deploy from a branch**, branch **main**, map **/ (root)** en klik *Save*.
4. Het systeem staat daarna op `https://GEBRUIKERSNAAM.github.io/northguard-keuringen/`.

Let op: een gratis GitHub Pages-site is openbaar bereikbaar. De keuringsgegevens zelf staan niet in de repository
maar in de browser van de keurmeester (zie hieronder). De pagina is voorzien van `noindex`.

## Gegevens en back-up

Keuringen en instellingen worden bewaard in de lokale opslag van de browser op het apparaat waarop u werkt.
Ze worden niet verzonden en zijn niet zichtbaar voor anderen. Dat betekent ook:

- een ander apparaat of een andere browser heeft een eigen, leeg register;
- het wissen van browsergegevens wist ook het register.

Maak daarom regelmatig een back-up via **Instellingen → Back-up downloaden** en bewaar het JSON-bestand veilig.
Met **Back-up terugzetten** zet u het register over naar een ander apparaat.

## Eerste gebruik

1. Open **Instellingen** en vul de naam en kwalificatie van de keurmeester in.
2. Zet de handtekening in het tekenveld of laad een afbeelding.
3. Controleer de bedrijfsgegevens en het voorvoegsel van het registratienummer.

## Normen bijhouden

De standaardedities staan in `data.js` en zijn in de app aan te passen onder **Normen**. Stand per 29-11-2026:

| Norm | Editie | Onderwerp |
|---|---|---|
| NEN-EN 361 | 2002 | Harnasgordels |
| NEN-EN 358 | 2018 | Werkplekpositionering |
| NEN-EN 813 | 2024 | Zitgordels |
| NEN-EN 354 | 2010 | Veiligheidslijnen |
| NEN-EN 355 | 2002 | Schokdempers |
| NEN-EN 360 | 2023 | Valstopapparaten met automatische lijnspanner |
| NEN-EN 353-1 | 2014+A1:2017 | Meelopende valbeveiliging, starre ankerlijn |
| NEN-EN 353-2 | 2024 | Meelopende valbeveiliging, flexibele ankerlijn |
| NEN-EN 362 | 2004 | Connectoren |
| NEN-EN 795 | 2012 | Ankervoorzieningen |
| NEN-EN 363 | 2018 | Persoonlijke valbeveiligingssystemen |
| NEN-EN 365 | 2004 | Gebruiksaanwijzing, onderhoud, periodiek onderzoek |

Een middel blijft gecertificeerd volgens de editie die op het productlabel staat. Pas de editie daarom per keuring
aan als het label een oudere editie noemt (bijvoorbeeld EN 360:2002 bij een valstopapparaat van vóór 2024).

Kader op elk document: Verordening (EU) 2016/425, Arbeidsomstandighedenbesluit artikel 8.3 en de instructies
van de fabrikant. De controlepunten zijn een hulpmiddel voor de deskundige keurmeester; de gebruiksaanwijzing
van de fabrikant blijft leidend voor inspectiecriteria, levensduur en revisietermijnen.

## Bestanden

| Bestand | Inhoud |
|---|---|
| `index.html`, `app.css` | Pagina en huisstijl (kleuren en lettertypen van northguardbv.nl, divisie Inspection) |
| `app.js` | Formulier, register, normen, instellingen |
| `data.js` | Normen, soorten middelen en controlepunten |
| `export.js` | PDF, Word, Excel, certificaat en sticker |
| `lang.js` | Engelse vertaling van scherm en documenten |
| `v.html` | Controlepagina die de QR-code opent |
| `assets.js`, `shield-inspection.png`, `favicon.png` | Logo |
| `vendor-*.js` | Bibliotheken: jsPDF, jsPDF-AutoTable, docx, ExcelJS, qrcode-generator (MIT-licenties) |
| `*.woff2` | Lettertypen Barlow Condensed, Source Sans 3, JetBrains Mono (SIL OFL) |
