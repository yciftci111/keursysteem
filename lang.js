/* Northguard Inspection – taal. Nederlands is de brontaal; hieronder staat de Engelse vertaling per tekst.
   T('tekst') geeft de vertaling in de gekozen taal; NG_LANG.apply(element) vertaalt vaste teksten in de pagina. */
(function () {
  'use strict';
  var EN = {
    /* ---- navigatie en algemeen ---- */
    'Keuring': 'Inspection', 'Register': 'Register', 'Normen': 'Standards', 'Instellingen': 'Settings',
    'Hoofdmenu': 'Main menu',
    'Gegevens worden lokaal in deze browser bewaard. Maak regelmatig een back-up via Instellingen.': 'Data is stored locally in this browser. Make regular backups via Settings.',
    'Nieuwe keuring': 'New inspection', 'Keuring bewerken': 'Edit inspection', 'Concept': 'Draft',
    'Definitief – goedgekeurd': 'Final – passed', 'Definitief – afgekeurd': 'Final – failed',
    'optioneel': 'optional', 'Wissen': 'Clear', 'Openen': 'Open', 'Verwijderen': 'Delete', 'Open': 'Open',

    /* ---- formulier ---- */
    'Opdrachtgever': 'Client', 'Bedrijfsnaam': 'Company name', 'Adres': 'Address', 'Postcode en plaats': 'Postcode and city',
    'Contactpersoon': 'Contact person', 'Locatie keuring': 'Inspection location', 'Set of referentie': 'Set or reference', 'bijv. SET 4': 'e.g. SET 4',
    'Keuringsobject': 'Equipment inspected', 'Soort middel': 'Type of equipment', 'Merk': 'Brand', 'Model of type': 'Model or type',
    'Serienummer': 'Serial number', 'Intern nummer': 'Internal number', 'Productiedatum': 'Date of manufacture', 'maand en jaar': 'month and year',
    'Levensduur fabrikant': 'Manufacturer lifespan', 'jaren': 'years', 'zie gebruiksaanwijzing': 'see user instructions',
    'In gebruik sinds': 'In use since', 'Gebruiker': 'User', 'wordt geregistreerd bij uitgifte': 'registered upon issue',
    'Wordt geregistreerd bij uitgifte': 'Registered upon issue',
    'Soort keuring': 'Type of inspection', 'Keuringsdatum': 'Inspection date', 'Volgende keuring vóór': 'Next inspection before', 'Keurmeester': 'Inspector',
    'Periodieke keuring': 'Periodic examination', 'Keuring vóór eerste ingebruikname': 'Pre-use inspection (first use)',
    'Herkeuring na herstel': 'Re-inspection after repair', 'Buitengewone keuring na incident': 'Exceptional inspection after incident',
    'Neem de editie over van het productlabel als die afwijkt van de vigerende editie.': 'Use the edition on the product label if it differs from the current edition.',
    'Editie': 'Edition', 'Titel': 'Title', 'Toelichting': 'Comment',
    'Bevindingen': 'Findings', 'Alles goed': 'All pass',
    'Opmerkingen en advies': 'Remarks and advice', 'Bevindingen, herstel- of vervangingsadvies': 'Findings, repair or replacement advice',
    'Eindoordeel': 'Final verdict', 'Goedgekeurd': 'Passed', 'Afgekeurd': 'Failed',
    'Dit product is geschikt voor gebruik': 'This product is fit for use', 'Dit product is niet geschikt voor gebruik': 'This product is not fit for use',
    'Nog te doen voordat u kunt afronden': 'To do before you can finalise',
    'Alle gegevens zijn compleet. U kunt de keuring afronden.': 'All data is complete. You can finalise the inspection.',
    'Ondertekening': 'Signatures', 'Teken met vinger, pen of muis in het vak.': 'Sign in the box with a finger, stylus or mouse.',
    'Opdrachtgever, voor ontvangst': 'Client, for receipt', 'Naam ondertekenaar': 'Name of signatory',
    'Opgeslagen handtekening gebruiken': 'Use saved signature',
    'Laat u het vak leeg, dan wordt bij afronden de handtekening uit Instellingen gebruikt.': 'If you leave the box empty, the signature from Settings is used when finalising.',
    'Tekenveld handtekening keurmeester': 'Signature pad inspector', 'Tekenveld handtekening opdrachtgever': 'Signature pad client', 'Tekenveld handtekening': 'Signature pad',
    'Documenten': 'Documents', 'Registratienummer': 'Registration number',
    'Concept: documenten krijgen een watermerk. Certificaat en sticker komen beschikbaar na afronden.': 'Draft: documents carry a watermark. Certificate and label become available after finalising.',
    'Keuringsrapport': 'Inspection report', 'Volledig rapport met alle controlepunten, normen en eindoordeel.': 'Full report with all checkpoints, standards and final verdict.',
    'Certificaat': 'Certificate', 'Verklaring van afkeur': 'Notice of rejection',
    'Eén pagina met oordeel, normen, sticker, QR-code en ondertekening.': 'One page with verdict, standards, label, QR code and signature.',
    'Certificaat PDF': 'Certificate PDF', 'Keuringssticker': 'Inspection label',
    'Sticker van 60 × 40 mm met registratienummer, datum en QR-code.': 'Label of 60 × 40 mm with registration number, date and QR code.',
    'Sticker PNG': 'Label PNG', 'Stickervel PDF': 'Label sheet PDF', 'Voorbeeld van de keuringssticker': 'Preview of the inspection label',
    'Concept opslaan': 'Save draft', 'Keuring afronden': 'Finalise inspection', 'Heropenen voor wijziging': 'Reopen for changes',
    'Volgend middel, zelfde klant': 'Next item, same client', 'Nieuwe keuring met dezelfde opdrachtgever, set en datum': 'New inspection with the same client, set and date',

    /* ---- meldingen ---- */
    'Bedrijfsnaam van de opdrachtgever ontbreekt.': 'Client company name is missing.',
    'Merk of model van het middel ontbreekt.': 'Brand or model of the equipment is missing.',
    'Serienummer ontbreekt.': 'Serial number is missing.', 'Keuringsdatum ontbreekt.': 'Inspection date is missing.',
    'Naam van de keurmeester ontbreekt.': 'Inspector name is missing.', 'Er is geen norm geselecteerd.': 'No standard has been selected.',
    'Nog niet beoordeelde controlepunten: {0}.': 'Checkpoints not yet assessed: {0}.',
    'Punten met een opmerking, te controleren of afgekeurd zonder toelichting: {0}.': 'Points marked observation, to check or fail without a comment: {0}.',
    'Er staan nog punten op "te controleren". Handel die eerst af voordat u goedkeurt.': 'Some points are still marked "to check". Resolve these before passing the item.',
    'Er is een controlepunt afgekeurd; het eindoordeel kan dan niet "goedgekeurd" zijn.': 'A checkpoint has failed; the final verdict cannot be "passed".',
    'Het eindoordeel is nog niet gekozen.': 'The final verdict has not been selected.',
    'De levensduur volgens fabrikant is verstreken ({0}). Het middel moet worden afgekeurd.': 'The manufacturer lifespan has expired ({0}). The item must be rejected.',
    'De levensduur eindigt in {0}, vóór de volgende keuringsdatum. Vermeld dit in de opmerkingen of vervroeg de datum.': 'The lifespan ends in {0}, before the next inspection date. Mention this in the remarks or bring the date forward.',
    'Datum volgende keuring ontbreekt.': 'Next inspection date is missing.',
    'Keuring opgeslagen.': 'Inspection saved.', 'Keuring afgerond:': 'Inspection finalised:',
    'De keuring is nog niet compleet. Zie de lijst bij Eindoordeel.': 'The inspection is not complete yet. See the list under Final verdict.',
    'Er is nog geen handtekening van de keurmeester gezet. Toch afronden zonder handtekening?': 'The inspector has not signed yet. Finalise without a signature?',
    'Keuring {0} heropenen? Het registratienummer blijft behouden; eerder gedownloade documenten zijn daarna mogelijk niet meer actueel.': 'Reopen inspection {0}? The registration number is kept; documents downloaded earlier may no longer be up to date.',
    'Nieuwe keuring voor dezelfde opdrachtgever.': 'New inspection for the same client.',
    'Selecteer eerst een of meer keuringen.': 'Select one or more inspections first.',
    'Document is aangemaakt.': 'Document created.', 'Het document kon niet worden aangemaakt:': 'The document could not be created:',
    'Opslaan in deze browser is niet gelukt. Maak een back-up via Instellingen.': 'Saving in this browser failed. Make a backup via Settings.',
    'Certificaten en stickers zijn alleen beschikbaar voor afgeronde keuringen.': 'Certificates and labels are only available for finalised inspections.',
    'Concepten zijn overgeslagen.': 'Drafts were skipped.',
    'Keuring {0} van {1} definitief verwijderen? Dit kan niet ongedaan worden gemaakt.': 'Permanently delete inspection {0} of {1}? This cannot be undone.',
    'Norm bijgewerkt.': 'Standard updated.', 'Alle normen terugzetten naar de standaardlijst?': 'Reset all standards to the default list?',
    'Handtekening opgeslagen.': 'Signature saved.', 'Instelling opgeslagen.': 'Setting saved.', 'Back-up teruggezet.': 'Backup restored.',
    'Back-up met {0} keuringen terugzetten? De huidige {1} keuringen in deze browser worden vervangen.': 'Restore backup with {0} inspections? The current {1} inspections in this browser will be replaced.',
    'Terugzetten is mislukt:': 'Restore failed:',
    'Alle {0} keuringen en instellingen in deze browser wissen? Dit kan niet ongedaan worden gemaakt.': 'Erase all {0} inspections and settings in this browser? This cannot be undone.',
    'Weet u het zeker? Zonder back-up zijn de gegevens definitief weg.': 'Are you sure? Without a backup the data is permanently lost.',

    /* ---- register ---- */
    'Digitaal keuringsregister': 'Digital inspection register', 'Zoek op nummer, klant, serienummer…': 'Search by number, client, serial number…',
    'Zoeken in register': 'Search register', 'geselecteerd': 'selected', 'Rapporten PDF': 'Reports PDF', 'Certificaten PDF': 'Certificates PDF',
    'Nog geen keuringen vastgelegd. Start met': 'No inspections recorded yet. Start with', 'Alles selecteren': 'Select all',
    'Registratienr.': 'Reg. no.', 'Datum': 'Date', 'Middel': 'Equipment', 'Serienr.': 'Serial no.', 'Volgende keuring': 'Next inspection', 'Status': 'Status',
    'Geen keuringen gevonden voor deze zoekopdracht.': 'No inspections found for this search.',
    'Verlopen': 'Expired', 'Verloopt binnen 1 maand': 'Expires within 1 month', 'Geldig': 'Valid',

    /* ---- normen en instellingen ---- */
    'Stamgegevens': 'Master data', 'Standaard herstellen': 'Restore defaults', 'Norm': 'Standard',
    'Deze edities worden als standaard ingevuld bij een nieuwe keuring. Per keuring kunt u de editie nog aanpassen aan het productlabel: een middel blijft gecertificeerd volgens de editie die gold toen het in de handel werd gebracht.': 'These editions are filled in by default for a new inspection. Per inspection you can adjust the edition to the product label: equipment remains certified to the edition that applied when it was placed on the market.',
    'Standaardlijst gecontroleerd op 29-11-2026 aan de hand van de geharmoniseerde normen onder Verordening (EU) 2016/425 en de NEN-catalogus. Controleer de lijst periodiek en pas een editie hier aan zodra een norm wordt herzien.': 'Default list checked on 29 Nov 2026 against the harmonised standards under Regulation (EU) 2016/425 and the NEN catalogue. Review the list periodically and update an edition here when a standard is revised.',
    'Kader op elk document': 'Framework on every document',
    'Beheer': 'Administration', 'Keuringsinstantie': 'Inspection body', 'Naam': 'Name', 'KvK-nummer': 'Chamber of Commerce no.', 'Telefoon': 'Phone', 'E-mail': 'E-mail',
    'Naam keurmeester': 'Inspector name', 'Kwalificatie': 'Qualification', 'bijv. deskundige PBM valbeveiliging': 'e.g. competent person fall protection PPE',
    'Keuringsinterval': 'Inspection interval', 'maanden': 'months', 'Voorvoegsel registratienummer': 'Registration number prefix',
    'Standaardhandtekening': 'Default signature',
    'Teken hieronder of laad een afbeelding. Deze handtekening wordt gebruikt als de keurmeester bij de keuring zelf niet tekent.': 'Sign below or load an image. This signature is used when the inspector does not sign the inspection itself.',
    'Afbeelding laden': 'Load image',
    'QR-code en controlepagina': 'QR code and verification page',
    'De QR-code op sticker en certificaat opent de controlepagina van dit systeem met de keuringsgegevens. Daarvoor moet het webadres bekend zijn waarop dit systeem online staat.': 'The QR code on label and certificate opens the verification page of this system with the inspection data. This requires the web address where this system is online.',
    'Webadres van het systeem': 'Web address of the system', 'bijv. https://gebruikersnaam.github.io/northguard-keuringen/': 'e.g. https://username.github.io/northguard-keuringen/',
    'De QR-code verwijst naar:': 'The QR code links to:',
    'Er is nog geen webadres bekend, omdat het systeem lokaal is geopend. De QR-code bevat nu alleen tekst. Vul het webadres in zodra het systeem online staat.': 'No web address is known yet because the system was opened locally. The QR code currently contains text only. Enter the web address once the system is online.',
    'Back-up en gegevens': 'Backup and data',
    'Alle keuringen staan alleen in deze browser op dit apparaat (aantal: {0}). Download regelmatig een back-up en bewaar die op een veilige plek. Met een back-up zet u het register ook over naar een ander apparaat.': 'All inspections are stored only in this browser on this device (count: {0}). Download a backup regularly and keep it in a safe place. A backup also lets you move the register to another device.',
    'Back-up downloaden': 'Download backup', 'Back-up terugzetten': 'Restore backup', 'Alles wissen': 'Erase everything',
    'Deze browser staat lokaal opslaan niet toe. Keuringen gaan verloren bij het sluiten van de pagina; exporteer documenten direct.': 'This browser does not allow local storage. Inspections are lost when the page is closed; export documents immediately.',

    /* ---- documenten ---- */
    'KEURINGSRAPPORT': 'INSPECTION REPORT', 'CERTIFICAAT VAN KEURING': 'CERTIFICATE OF INSPECTION', 'VERKLARING VAN AFKEUR': 'NOTICE OF REJECTION',
    'Periodiek onderzoek persoonlijke valbeveiliging': 'Periodic examination of personal fall protection equipment',
    'Keuringsrapport valbeveiliging': 'Fall protection inspection report',
    'GOEDGEKEURD': 'PASSED', 'AFGEKEURD': 'FAILED', 'NOG NIET BEOORDEELD': 'NOT YET ASSESSED', 'GEKEURD': 'INSPECTED', 'CONCEPT': 'DRAFT',
    'Dit product is niet geschikt voor gebruik en moet buiten gebruik worden gesteld': 'This product is not fit for use and must be withdrawn from service',
    'NIET GEBRUIKEN': 'DO NOT USE', 'BUITEN GEBRUIK STELLEN': 'WITHDRAW FROM SERVICE', 'n.v.t.': 'n/a', 'niet van toepassing': 'not applicable',
    'Pagina': 'Page', 'van': 'of', 'KvK': 'CoC', 'Nr.': 'No.', 'Soort': 'Type', 'Merk / model': 'Brand / model', 'Gekeurd op': 'Inspected',
    'Postcode / plaats': 'Postcode / city', 'Set / referentie': 'Set / reference', 'Model / type': 'Model / type',
    'Levensduur': 'Lifespan', 'jaar (opgave fabrikant)': 'years (manufacturer statement)', 'volgens fabrikant': 'per manufacturer',
    'Toegepaste normen en kader': 'Standards and framework applied', 'Controlepunt': 'Checkpoint', 'Resultaat': 'Result', 'Opmerking': 'Remark',
    'Opnieuw keuren vóór': 'Re-inspect before', 'Opdrachtgever en keuring': 'Client and inspection', 'Beoordeeld volgens': 'Assessed against',
    'Voorwaarden en gebruikshistorie': 'Conditions and usage history',
    'Keuringssticker op het middel': 'Inspection label on the equipment', 'Scan voor keuringsgegevens': 'Scan for inspection data', 'Ondertekening keurmeester': 'Inspector signature',
    'verklaart dat het hieronder omschreven persoonlijke beschermingsmiddel op': 'declares that the personal protective equipment described below was subjected on',
    'is onderworpen aan een periodiek onderzoek volgens NEN-EN 365 en de instructies van de fabrikant.': 'to a periodic examination in accordance with EN 365 and the manufacturer\'s instructions.',
    'Het middel voldeed op het moment van onderzoek niet aan de gestelde eisen en is afgekeurd.': 'At the time of examination the equipment did not meet the requirements and has been rejected.',
    'Het middel verkeerde op het moment van onderzoek in goede staat en is geschikt bevonden voor gebruik.': 'At the time of examination the equipment was in good condition and was found fit for use.',
    'Dit document geeft de toestand van het middel weer op het moment van onderzoek en hoort bij keuringsrapport': 'This document reflects the condition of the equipment at the time of examination and belongs to inspection report',
    'De gebruiker controleert het middel vóór elk gebruik. Na een val, beschadiging of twijfel over de veilige staat moet het middel direct buiten gebruik worden gesteld. Het oordeel vervalt bij wijziging of reparatie zonder toestemming van de fabrikant.': 'The user checks the equipment before each use. After a fall, damage or doubt about its safe condition, the equipment must be withdrawn from service immediately. The verdict lapses if the equipment is modified or repaired without the manufacturer\'s consent.',
    'Periodiek onderzoek volgens NEN-EN 365 vindt ten minste eens per 12 maanden plaats, of vaker wanneer de fabrikant of de gebruiksomstandigheden dat vereisen.': 'Periodic examination in accordance with EN 365 takes place at least once every 12 months, or more often where the manufacturer or the conditions of use so require.',
    'Keuringsregister': 'Inspection register', 'Keuringsregister persoonlijke valbeveiliging': 'Inspection register personal fall protection equipment',
    'Bevindingen per controlepunt': 'Findings per checkpoint', 'Normen en kader': 'Standards and framework', 'Kader': 'Framework',
    'Set / ref.': 'Set / ref.', 'Model': 'Model', 'Productie': 'Manufactured', 'Oordeel': 'Verdict', 'Opmerkingen': 'Remarks', 'Onderdeel': 'Section',
    'Definitief': 'Final', 'Stickervel': 'Label_sheet', 'keuringen': 'inspections',

    /* ---- resultaten ---- */
    'Goed': 'Pass', 'Te controleren': 'To check', 'N.v.t.': 'N/A',

    /* ---- kader en historie ---- */
    'Verordening (EU) 2016/425 – persoonlijke beschermingsmiddelen, categorie III': 'Regulation (EU) 2016/425 – personal protective equipment, category III',
    'Arbeidsomstandighedenbesluit, artikel 8.3 – keuze, beschikbaarheid en onderhoud van PBM': 'Dutch Working Conditions Decree, article 8.3 – selection, availability and maintenance of PPE',
    'Gebruiks- en inspectie-instructies van de fabrikant': 'Manufacturer\'s instructions for use and inspection',
    'De resultaten van deze keuring gelden onder de voorwaarde dat het gekeurde persoonlijke beschermingsmiddel in het verleden niet is blootgesteld aan een of meer van de volgende omstandigheden:': 'The results of this inspection apply on condition that the personal protective equipment inspected has not previously been exposed to one or more of the following:',
    'aanpassingen of reparaties zonder toestemming van de fabrikant;': 'modifications or repairs without the manufacturer\'s consent;',
    'belasting door een val of een andere grote kracht;': 'loading by a fall or another large force;',
    'temperaturen buiten het door de fabrikant opgegeven bereik;': 'temperatures outside the range specified by the manufacturer;',
    'gebruik na het verstrijken van de door de fabrikant opgegeven levensduur;': 'use after expiry of the lifespan specified by the manufacturer;',
    'contact met chemicaliën of andere agressieve stoffen.': 'contact with chemicals or other aggressive substances.',
    'De keurmeester is niet aansprakelijk voor gebreken die tijdens de keuring niet waarneembaar waren en die het gevolg zijn van blootstelling aan een van bovengenoemde omstandigheden. Het is de verantwoordelijkheid van de opdrachtgever om de gebruikshistorie van het middel inzichtelijk te maken. De keuring geeft de toestand weer op het moment van onderzoek; de gebruiker controleert het middel vóór elk gebruik.': 'The inspector is not liable for defects that were not detectable during the inspection and that result from exposure to any of the above. It is the client\'s responsibility to disclose the usage history of the equipment. The inspection reflects the condition at the time of examination; the user checks the equipment before each use.',

    /* ---- normtitels ---- */
    'Persoonlijke beschermingsmiddelen tegen vallen – Harnasgordels': 'Personal protective equipment against falls from a height – Full body harnesses',
    'Gordels en lijnen voor werkplekpositionering of bewegingsbeperking': 'Belts and lanyards for work positioning or restraint',
    'Persoonlijke valbeveiligingsmiddelen – Zitgordels': 'Personal fall protection equipment – Sit harnesses',
    'Persoonlijke valbeveiligingsmiddelen – Veiligheidslijnen (verbindingslijnen)': 'Personal fall protection equipment – Lanyards',
    'Persoonlijke beschermingsmiddelen tegen vallen – Schokdempers': 'Personal protective equipment against falls from a height – Energy absorbers',
    'Persoonlijke valbeveiligingsmiddelen – Valstopapparaten met automatische lijnspanner': 'Personal fall protection equipment – Retractable type fall arresters',
    'Meelopende valbeveiliging met starre ankerlijn': 'Guided type fall arresters including a rigid anchor line',
    'Meelopende valbeveiliging met flexibele ankerlijn': 'Guided type fall arresters including a flexible anchor line',
    'Persoonlijke beschermingsmiddelen tegen vallen – Koppelingen (connectoren)': 'Personal protective equipment against falls from a height – Connectors',
    'Persoonlijke valbeveiligingsmiddelen – Ankervoorzieningen': 'Personal fall protection equipment – Anchor devices',
    'Persoonlijke valbeveiligingsmiddelen – Persoonlijke valbeveiligingssystemen': 'Personal fall protection equipment – Personal fall protection systems',
    'Algemene eisen voor gebruiksaanwijzingen, onderhoud, periodiek onderzoek, reparatie, merken en verpakking': 'General requirements for instructions for use, maintenance, periodic examination, repair, marking and packaging',

    /* ---- soorten middelen ---- */
    'Harnasgordel': 'Full body harness', 'Harnas': 'Harness',
    'Vanglijn met schokdemper': 'Energy-absorbing lanyard', 'Vanglijn': 'Lanyard',
    'Positioneringslijn': 'Work positioning lanyard',
    'Valstopapparaat met automatische lijnspanner': 'Retractable type fall arrester', 'Valstopapparaat': 'Retractable arrester',
    'Meelopend valstopapparaat met flexibele ankerlijn': 'Guided type fall arrester with flexible anchor line', 'Meelopend valstop': 'Guided arrester',
    'Connector (karabijnhaak of steigerhaak)': 'Connector (karabiner or scaffold hook)', 'Connector': 'Connector',
    'Mobiele ankervoorziening (ankerstrop, type B)': 'Portable anchor device (anchor sling, type B)', 'Ankervoorziening': 'Anchor device',

    /* ---- controlepunten ---- */
    'Identificatie en documentatie': 'Identification and documentation', 'Identificatie': 'Identification',
    'Markering en label aanwezig en leesbaar': 'Marking and label present and legible',
    'fabrikant, type, serienummer, productiedatum, norm, CE-markering met nummer aangemelde instantie': 'manufacturer, type, serial number, date of manufacture, standard, CE marking with notified body number',
    'Maximale levensduur volgens fabrikant niet overschreden': 'Maximum lifespan per manufacturer not exceeded',
    'productiedatum plus opgegeven levensduur': 'date of manufacture plus stated lifespan',
    'Gebruiksaanwijzing en registratiekaart beschikbaar': 'User instructions and record card available',
    'NEN-EN 365: documentatie hoort bij het product': 'EN 365: documentation belongs with the product',
    'Connectoren (NEN-EN 362)': 'Connectors (EN 362)',
    'Conditie haken en karabijnhaken': 'Condition of hooks and karabiners',
    'vervorming, scheuren, groeven, corrosie, scherpe randen': 'deformation, cracks, grooves, corrosion, sharp edges',
    'Sluiting sluit en vergrendelt zelfstandig': 'Gate closes and locks automatically',
    'veer, vergrendeling, schroef- of draaisluiting': 'spring, locking mechanism, screw or twist gate',
    'Scharnierpen en klinknagels vast en onbeschadigd': 'Hinge pin and rivets secure and undamaged',
    'Bandmateriaal': 'Webbing', 'Conditie van de banden': 'Condition of the webbing',
    'insnijdingen, rafels, slijtage, losse vezels': 'cuts, fraying, abrasion, loose fibres',
    'Hitte- en brandschade': 'Heat and burn damage',
    'brandplekken, smeltplekken, glazige of verharde plekken': 'burn marks, melted spots, glazed or hardened areas',
    'Chemische aantasting en veroudering': 'Chemical attack and ageing',
    'verkleuring, verharding, UV-schade, contact met chemicaliën': 'discolouration, hardening, UV damage, contact with chemicals',
    'Vervuiling': 'Contamination', 'verf, olie, vet, cement of ander vuil dat inspectie belemmert': 'paint, oil, grease, cement or other dirt that hinders inspection',
    'Stiksels': 'Stitching', 'Conditie van dragende stiksels': 'Condition of load-bearing stitching',
    'ingesneden, gebroken, losse of doorgesleten steken': 'cut, broken, loose or worn stitches',
    'Valindicator niet geactiveerd': 'Fall indicator not activated', 'opengescheurde indicatorstiksels of -lussen': 'torn indicator stitching or loops',
    'Metalen en kunststof onderdelen': 'Metal and plastic parts', 'Conditie aanhaakpunten': 'Condition of attachment points',
    'D-ringen rug en borst: vervorming, scheuren, corrosie': 'dorsal and sternal D-rings: deformation, cracks, corrosion',
    'Conditie verstelbare gespen': 'Condition of adjustable buckles', 'vervorming, corrosie, scherpe randen': 'deformation, corrosion, sharp edges',
    'Conditie snelsluitingen': 'Condition of quick-release buckles', 'vervorming, vervuiling, beschadigde veren': 'deformation, contamination, damaged springs',
    'Conditie overige componenten': 'Condition of other components', 'rugplaat, bandhouders, lussen, gereedschapsogen': 'back plate, strap keepers, loops, tool eyes',
    'Comfortcomponenten': 'Comfort components', 'Conditie beenlussen, vulling bij middel en benen, jas': 'Condition of leg loops, waist and leg padding, jacket',
    'scheuren, slijtage, losse bevestiging': 'tears, wear, loose attachment',
    'Functiecontrole': 'Function check', 'Banden lopen op de juiste wijze door de gespen': 'Straps are routed correctly through the buckles',
    'Werking van verstelbare gespen': 'Operation of adjustable buckles', 'verstellen en borgen onder lichte belasting': 'adjust and hold under light load',
    'Werking van snelsluitingen': 'Operation of quick-release buckles', 'sluiten, vergrendelen en openen': 'close, lock and open',
    'Lijn (band of touw)': 'Lanyard (webbing or rope)', 'Conditie van band of touw': 'Condition of webbing or rope',
    'insnijdingen, rafels, slijtage, kernbreuk, verdikkingen': 'cuts, fraying, abrasion, core damage, lumps',
    'brandplekken, smeltplekken, verharde plekken': 'burn marks, melted spots, hardened areas',
    'verkleuring, verharding, UV-schade': 'discolouration, hardening, UV damage',
    'Eindverbindingen': 'Terminations', 'stiksels, splitsen, kousen en beschermhulzen': 'stitching, splices, thimbles and protective sleeves',
    'Totale lengte inclusief connectoren en schokdemper maximaal 2 m': 'Total length including connectors and energy absorber maximum 2 m',
    'Schokdemper': 'Energy absorber', 'Schokdemper niet geactiveerd': 'Energy absorber not deployed',
    'geen uitgescheurd of uitgetrokken bandpakket': 'no torn or extended webbing pack',
    'Beschermhoes intact en gesloten': 'Protective cover intact and closed', 'scheuren, gaten, ontbrekende hoes': 'tears, holes, missing cover',
    'Werking lengteverstelling (indien aanwezig)': 'Operation of length adjuster (if fitted)', 'Connectoren draaien en scharnieren vrij': 'Connectors swivel and hinge freely',
    'insnijdingen, rafels, slijtage, kernbreuk': 'cuts, fraying, abrasion, core damage',
    'Hitte-, brand- en chemische schade': 'Heat, burn and chemical damage', 'brandplekken, verharding, verkleuring': 'burn marks, hardening, discolouration',
    'Eindverbindingen en eindstop': 'Terminations and end stop', 'stiksels, splitsen, knoop of eindstop aanwezig': 'stitching, splices, knot or end stop present',
    'Beschermhoes': 'Protective sleeve', 'aanwezig, verschuifbaar, niet doorgesleten': 'present, slides freely, not worn through',
    'Lijnsteller': 'Rope adjuster', 'Conditie lijnsteller': 'Condition of rope adjuster',
    'vervorming, scheuren, corrosie, slijtage van de klem': 'deformation, cracks, corrosion, wear of the cam',
    'Lijnsteller klemt en lost correct': 'Rope adjuster grips and releases correctly',
    'Behuizing en ophanging': 'Housing and suspension', 'Conditie behuizing': 'Condition of housing',
    'scheuren, deuken, vervorming, ontbrekende of losse bouten': 'cracks, dents, deformation, missing or loose bolts',
    'Conditie ophangoog en draaiwartel': 'Condition of anchorage eye and swivel', 'vervorming, corrosie, speling': 'deformation, corrosion, play',
    'Onderhouds- of revisietermijn fabrikant niet overschreden': 'Manufacturer service or overhaul interval not exceeded',
    'indien door de fabrikant voorgeschreven': 'if prescribed by the manufacturer',
    'Lijn (band of staalkabel), volledig uitgetrokken': 'Lifeline (webbing or wire rope), fully extracted', 'Conditie van band of kabel': 'Condition of webbing or cable',
    'insnijdingen, rafels, knikken, draadbreuk, corrosie': 'cuts, fraying, kinks, broken wires, corrosion',
    'Eindverbinding': 'Termination', 'stiksels, persklem, kous': 'stitching, ferrule, thimble',
    'indicator op haak, wartel of band': 'indicator on hook, swivel or webbing',
    'Schokdemper (indien uitwendig)': 'Energy absorber (if external)', 'Schokdemper niet geactiveerd, hoes intact': 'Energy absorber not deployed, cover intact',
    'Lijn loopt soepel uit en trekt volledig in': 'Lifeline extracts smoothly and retracts fully', 'over de volle lengte, zonder haperen': 'over the full length, without hesitation',
    'Blokkeerfunctie werkt': 'Locking function works', 'blokkeert direct bij een korte, krachtige ruk; herhaald getest': 'locks immediately on a short, sharp pull; tested repeatedly',
    'Draaiwartel van de haak draait vrij': 'Hook swivel rotates freely',
    'Ankerlijn': 'Anchor line', 'Conditie van het touw over de volle lengte': 'Condition of the rope over its full length',
    'insnijdingen, mantelschade, kernbreuk, verdikkingen, verharding': 'cuts, sheath damage, core damage, lumps, hardening',
    'gestikt of gesplitst oog, kous, eindstop aanwezig': 'sewn or spliced eye, thimble, end stop present',
    'Lijnklem': 'Rope grab', 'Conditie lijnklem': 'Condition of rope grab', 'vervorming, scheuren, corrosie, slijtage van de nok': 'deformation, cracks, corrosion, wear of the cam',
    'Lijnklem past bij ankerlijn': 'Rope grab matches anchor line', 'type en diameter volgens fabrikant': 'type and diameter per manufacturer',
    'Schokdemper niet geactiveerd (indien aanwezig)': 'Energy absorber not deployed (if fitted)',
    'Lijnklem loopt vrij mee in beide richtingen': 'Rope grab travels freely in both directions', 'Lijnklem blokkeert bij neerwaartse ruk': 'Rope grab locks on a downward pull',
    'Openingsbeveiliging werkt': 'Opening safeguard works', 'klem kan niet onbedoeld van de lijn': 'grab cannot come off the line unintentionally',
    'Markering aanwezig en leesbaar': 'Marking present and legible', 'fabrikant, type, serie- of batchnummer, norm, CE-markering': 'manufacturer, type, serial or batch number, standard, CE marking',
    'Sluiting opent en sluit soepel over de volle slag': 'Gate opens and closes smoothly over its full travel',
    'Band of kabel': 'Webbing or cable', 'insnijdingen, rafels, slijtage, draadbreuk, knikken': 'cuts, fraying, abrasion, broken wires, kinks',
    'Stiksels en eindverbindingen': 'Stitching and terminations', 'Beschermhoes (indien aanwezig)': 'Protective sleeve (if fitted)',
    'Metalen onderdelen': 'Metal parts', 'Conditie ringen en ogen': 'Condition of rings and eyes', 'vervorming, scheuren, corrosie': 'deformation, cracks, corrosion'
  };

  var cur = 'nl', miss = {};
  try { cur = localStorage.getItem('ngi.taal') === 'en' ? 'en' : 'nl'; } catch (e) {}
  function T(s) { if (cur !== 'en' || s == null || s === '') return s; var e = EN[s]; if (e === undefined) { miss[s] = 1; return s; } return e; }
  function TF(s) { var a = arguments; return String(T(s)).replace(/\{(\d)\}/g, function (m, i) { return a[+i + 1]; }); }
  function quiet(s) { return cur === 'en' && EN[s] !== undefined ? EN[s] : s; }
  function tr(orig) { var t = orig.trim(); if (!t) return orig; var e = EN[t]; if (e === undefined) { if (/[A-Za-zÀ-ÿ]{4}/.test(t)) miss['DOM: ' + t] = 1; return orig; } return orig.replace(t, e); }
  // Vaste teksten in een deel van de pagina vertalen. Gebruikersgegevens staan in [data-u] en blijven ongemoeid.
  function apply(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (node) {
      var p = node.parentElement; if (!p || p.closest('[data-u],script,style,textarea,datalist')) return;
      if (node.__nl === undefined) node.__nl = node.nodeValue;
      node.nodeValue = cur === 'en' ? tr(node.__nl) : node.__nl;
    });
    ['placeholder', 'title', 'aria-label'].forEach(function (attr) {
      Array.prototype.forEach.call(root.querySelectorAll('[' + attr + ']'), function (el) {
        el.__nlAttr = el.__nlAttr || {}; if (el.__nlAttr[attr] === undefined) el.__nlAttr[attr] = el.getAttribute(attr);
        el.setAttribute(attr, cur === 'en' ? quiet(el.__nlAttr[attr]) : el.__nlAttr[attr]);
      });
    });
  }
  var L = { set: function (l) { cur = l === 'en' ? 'en' : 'nl'; try { localStorage.setItem('ngi.taal', cur); } catch (e) {} }, quiet: quiet, apply: apply, miss: miss, EN: EN };
  Object.defineProperty(L, 'cur', { get: function () { return cur; } });
  window.T = T; window.TF = TF; window.NG_LANG = L;
})();
