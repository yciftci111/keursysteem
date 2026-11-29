/* Northguard Inspection – stamgegevens: normen, producttypen en controlepunten.
   Normedities zijn in de app aan te passen via het tabblad "Normen". */
(function () {
  'use strict';

  // Vigerende edities, gecontroleerd op 29-11-2026 (zie README, "Normen bijhouden").
  var NORMS = [
    { id: 'en361', code: 'NEN-EN 361', edition: '2002', title: 'Persoonlijke beschermingsmiddelen tegen vallen – Harnasgordels' },
    { id: 'en358', code: 'NEN-EN 358', edition: '2018', title: 'Gordels en lijnen voor werkplekpositionering of bewegingsbeperking' },
    { id: 'en813', code: 'NEN-EN 813', edition: '2024', title: 'Persoonlijke valbeveiligingsmiddelen – Zitgordels' },
    { id: 'en354', code: 'NEN-EN 354', edition: '2010', title: 'Persoonlijke valbeveiligingsmiddelen – Veiligheidslijnen (verbindingslijnen)' },
    { id: 'en355', code: 'NEN-EN 355', edition: '2002', title: 'Persoonlijke beschermingsmiddelen tegen vallen – Schokdempers' },
    { id: 'en360', code: 'NEN-EN 360', edition: '2023', title: 'Persoonlijke valbeveiligingsmiddelen – Valstopapparaten met automatische lijnspanner' },
    { id: 'en3531', code: 'NEN-EN 353-1', edition: '2014+A1:2017', title: 'Meelopende valbeveiliging met starre ankerlijn' },
    { id: 'en3532', code: 'NEN-EN 353-2', edition: '2024', title: 'Meelopende valbeveiliging met flexibele ankerlijn' },
    { id: 'en362', code: 'NEN-EN 362', edition: '2004', title: 'Persoonlijke beschermingsmiddelen tegen vallen – Koppelingen (connectoren)' },
    { id: 'en795', code: 'NEN-EN 795', edition: '2012', title: 'Persoonlijke valbeveiligingsmiddelen – Ankervoorzieningen' },
    { id: 'en363', code: 'NEN-EN 363', edition: '2018', title: 'Persoonlijke valbeveiligingsmiddelen – Persoonlijke valbeveiligingssystemen' },
    { id: 'en365', code: 'NEN-EN 365', edition: '2004', title: 'Algemene eisen voor gebruiksaanwijzingen, onderhoud, periodiek onderzoek, reparatie, merken en verpakking' }
  ];

  // Kader dat op elk rapport en certificaat wordt vermeld.
  var FRAMEWORK = [
    'Verordening (EU) 2016/425 – persoonlijke beschermingsmiddelen, categorie III',
    'Arbeidsomstandighedenbesluit, artikel 8.3 – keuze, beschikbaarheid en onderhoud van PBM',
    'Gebruiks- en inspectie-instructies van de fabrikant'
  ];

  // Herbruikbare groepen controlepunten
  var G_ID = { title: 'Identificatie en documentatie', items: [
    ['id1', 'Markering en label aanwezig en leesbaar', 'fabrikant, type, serienummer, productiedatum, norm, CE-markering met nummer aangemelde instantie'],
    ['id2', 'Maximale levensduur volgens fabrikant niet overschreden', 'productiedatum plus opgegeven levensduur'],
    ['id3', 'Gebruiksaanwijzing en registratiekaart beschikbaar', 'NEN-EN 365: documentatie hoort bij het product']
  ]};
  var G_CONN = { title: 'Connectoren (NEN-EN 362)', items: [
    ['cn1', 'Conditie haken en karabijnhaken', 'vervorming, scheuren, groeven, corrosie, scherpe randen'],
    ['cn2', 'Sluiting sluit en vergrendelt zelfstandig', 'veer, vergrendeling, schroef- of draaisluiting'],
    ['cn3', 'Scharnierpen en klinknagels vast en onbeschadigd', '']
  ]};

  var TYPES = [
    {
      id: 'harnas', name: 'Harnasgordel', short: 'Harnas',
      norms: ['en361', 'en365', 'en363'], optional: ['en358', 'en813'],
      groups: [
        G_ID,
        { title: 'Bandmateriaal', items: [
          ['b1', 'Conditie van de banden', 'insnijdingen, rafels, slijtage, losse vezels'],
          ['b2', 'Hitte- en brandschade', 'brandplekken, smeltplekken, glazige of verharde plekken'],
          ['b3', 'Chemische aantasting en veroudering', 'verkleuring, verharding, UV-schade, contact met chemicaliën'],
          ['b4', 'Vervuiling', 'verf, olie, vet, cement of ander vuil dat inspectie belemmert']
        ]},
        { title: 'Stiksels', items: [
          ['s1', 'Conditie van dragende stiksels', 'ingesneden, gebroken, losse of doorgesleten steken'],
          ['s2', 'Valindicator niet geactiveerd', 'opengescheurde indicatorstiksels of -lussen']
        ]},
        { title: 'Metalen en kunststof onderdelen', items: [
          ['m1', 'Conditie aanhaakpunten', 'D-ringen rug en borst: vervorming, scheuren, corrosie'],
          ['m2', 'Conditie verstelbare gespen', 'vervorming, corrosie, scherpe randen'],
          ['m3', 'Conditie snelsluitingen', 'vervorming, vervuiling, beschadigde veren'],
          ['m4', 'Conditie overige componenten', 'rugplaat, bandhouders, lussen, gereedschapsogen']
        ]},
        { title: 'Comfortcomponenten', items: [
          ['c1', 'Conditie beenlussen, vulling bij middel en benen, jas', 'scheuren, slijtage, losse bevestiging']
        ]},
        { title: 'Functiecontrole', items: [
          ['f1', 'Banden lopen op de juiste wijze door de gespen', ''],
          ['f2', 'Werking van verstelbare gespen', 'verstellen en borgen onder lichte belasting'],
          ['f3', 'Werking van snelsluitingen', 'sluiten, vergrendelen en openen']
        ]}
      ]
    },
    {
      id: 'vanglijn', name: 'Vanglijn met schokdemper', short: 'Vanglijn',
      norms: ['en354', 'en355', 'en362', 'en365', 'en363'], optional: [],
      groups: [
        G_ID,
        { title: 'Lijn (band of touw)', items: [
          ['l1', 'Conditie van band of touw', 'insnijdingen, rafels, slijtage, kernbreuk, verdikkingen'],
          ['l2', 'Hitte- en brandschade', 'brandplekken, smeltplekken, verharde plekken'],
          ['l3', 'Chemische aantasting en veroudering', 'verkleuring, verharding, UV-schade'],
          ['l4', 'Eindverbindingen', 'stiksels, splitsen, kousen en beschermhulzen'],
          ['l5', 'Totale lengte inclusief connectoren en schokdemper maximaal 2 m', '']
        ]},
        { title: 'Schokdemper', items: [
          ['d1', 'Schokdemper niet geactiveerd', 'geen uitgescheurd of uitgetrokken bandpakket'],
          ['d2', 'Beschermhoes intact en gesloten', 'scheuren, gaten, ontbrekende hoes']
        ]},
        G_CONN,
        { title: 'Functiecontrole', items: [
          ['f1', 'Werking lengteverstelling (indien aanwezig)', ''],
          ['f2', 'Connectoren draaien en scharnieren vrij', '']
        ]}
      ]
    },
    {
      id: 'poslijn', name: 'Positioneringslijn', short: 'Positioneringslijn',
      norms: ['en358', 'en362', 'en365', 'en363'], optional: [],
      groups: [
        G_ID,
        { title: 'Lijn (band of touw)', items: [
          ['l1', 'Conditie van band of touw', 'insnijdingen, rafels, slijtage, kernbreuk'],
          ['l2', 'Hitte-, brand- en chemische schade', 'brandplekken, verharding, verkleuring'],
          ['l3', 'Eindverbindingen en eindstop', 'stiksels, splitsen, knoop of eindstop aanwezig'],
          ['l4', 'Beschermhoes', 'aanwezig, verschuifbaar, niet doorgesleten']
        ]},
        { title: 'Lijnsteller', items: [
          ['a1', 'Conditie lijnsteller', 'vervorming, scheuren, corrosie, slijtage van de klem'],
          ['a2', 'Lijnsteller klemt en lost correct', '']
        ]},
        G_CONN
      ]
    },
    {
      id: 'valstop', name: 'Valstopapparaat met automatische lijnspanner', short: 'Valstopapparaat',
      norms: ['en360', 'en362', 'en365', 'en363'], optional: ['en355'],
      groups: [
        G_ID,
        { title: 'Behuizing en ophanging', items: [
          ['h1', 'Conditie behuizing', 'scheuren, deuken, vervorming, ontbrekende of losse bouten'],
          ['h2', 'Conditie ophangoog en draaiwartel', 'vervorming, corrosie, speling'],
          ['h3', 'Onderhouds- of revisietermijn fabrikant niet overschreden', 'indien door de fabrikant voorgeschreven']
        ]},
        { title: 'Lijn (band of staalkabel), volledig uitgetrokken', items: [
          ['l1', 'Conditie van band of kabel', 'insnijdingen, rafels, knikken, draadbreuk, corrosie'],
          ['l2', 'Hitte-, brand- en chemische schade', ''],
          ['l3', 'Eindverbinding', 'stiksels, persklem, kous'],
          ['l4', 'Valindicator niet geactiveerd', 'indicator op haak, wartel of band']
        ]},
        { title: 'Schokdemper (indien uitwendig)', items: [
          ['d1', 'Schokdemper niet geactiveerd, hoes intact', '']
        ]},
        G_CONN,
        { title: 'Functiecontrole', items: [
          ['f1', 'Lijn loopt soepel uit en trekt volledig in', 'over de volle lengte, zonder haperen'],
          ['f2', 'Blokkeerfunctie werkt', 'blokkeert direct bij een korte, krachtige ruk; herhaald getest'],
          ['f3', 'Draaiwartel van de haak draait vrij', '']
        ]}
      ]
    },
    {
      id: 'meelopend', name: 'Meelopend valstopapparaat met flexibele ankerlijn', short: 'Meelopend valstop',
      norms: ['en3532', 'en362', 'en365', 'en363'], optional: [],
      groups: [
        G_ID,
        { title: 'Ankerlijn', items: [
          ['l1', 'Conditie van het touw over de volle lengte', 'insnijdingen, mantelschade, kernbreuk, verdikkingen, verharding'],
          ['l2', 'Hitte-, brand- en chemische schade', ''],
          ['l3', 'Eindverbindingen en eindstop', 'gestikt of gesplitst oog, kous, eindstop aanwezig']
        ]},
        { title: 'Lijnklem', items: [
          ['k1', 'Conditie lijnklem', 'vervorming, scheuren, corrosie, slijtage van de nok'],
          ['k2', 'Lijnklem past bij ankerlijn', 'type en diameter volgens fabrikant'],
          ['k3', 'Schokdemper niet geactiveerd (indien aanwezig)', '']
        ]},
        G_CONN,
        { title: 'Functiecontrole', items: [
          ['f1', 'Lijnklem loopt vrij mee in beide richtingen', ''],
          ['f2', 'Lijnklem blokkeert bij neerwaartse ruk', ''],
          ['f3', 'Openingsbeveiliging werkt', 'klem kan niet onbedoeld van de lijn']
        ]}
      ]
    },
    {
      id: 'connector', name: 'Connector (karabijnhaak of steigerhaak)', short: 'Connector',
      norms: ['en362', 'en365'], optional: [],
      groups: [
        { title: 'Identificatie', items: [
          ['id1', 'Markering aanwezig en leesbaar', 'fabrikant, type, serie- of batchnummer, norm, CE-markering']
        ]},
        G_CONN,
        { title: 'Functiecontrole', items: [
          ['f1', 'Sluiting opent en sluit soepel over de volle slag', '']
        ]}
      ]
    },
    {
      id: 'anker', name: 'Mobiele ankervoorziening (ankerstrop, type B)', short: 'Ankervoorziening',
      norms: ['en795', 'en365', 'en363'], optional: ['en362'],
      groups: [
        G_ID,
        { title: 'Band of kabel', items: [
          ['b1', 'Conditie van band of kabel', 'insnijdingen, rafels, slijtage, draadbreuk, knikken'],
          ['b2', 'Hitte-, brand- en chemische schade', ''],
          ['b3', 'Stiksels en eindverbindingen', ''],
          ['b4', 'Beschermhoes (indien aanwezig)', '']
        ]},
        { title: 'Metalen onderdelen', items: [
          ['m1', 'Conditie ringen en ogen', 'vervorming, scheuren, corrosie']
        ]}
      ]
    }
  ];

  var RESULTS = {
    G:   { label: 'Goed', color: '#1E8A6E' },
    O:   { label: 'Opmerking', color: '#C8901A' },
    TC:  { label: 'Te controleren', color: '#2F6DB5' },
    A:   { label: 'Afgekeurd', color: '#C8302C' },
    NVT: { label: 'N.v.t.', color: '#5A6A72' }
  };

  var HISTORY_TEXT = {
    intro: 'De resultaten van deze keuring gelden onder de voorwaarde dat het gekeurde persoonlijke beschermingsmiddel in het verleden niet is blootgesteld aan een of meer van de volgende omstandigheden:',
    points: [
      'aanpassingen of reparaties zonder toestemming van de fabrikant;',
      'belasting door een val of een andere grote kracht;',
      'temperaturen buiten het door de fabrikant opgegeven bereik;',
      'gebruik na het verstrijken van de door de fabrikant opgegeven levensduur;',
      'contact met chemicaliën of andere agressieve stoffen.'
    ],
    outro: 'De keurmeester is niet aansprakelijk voor gebreken die tijdens de keuring niet waarneembaar waren en die het gevolg zijn van blootstelling aan een van bovengenoemde omstandigheden. Het is de verantwoordelijkheid van de opdrachtgever om de gebruikshistorie van het middel inzichtelijk te maken. De keuring geeft de toestand weer op het moment van onderzoek; de gebruiker controleert het middel vóór elk gebruik.'
  };

  window.NG_DATA = { NORMS: NORMS, FRAMEWORK: FRAMEWORK, TYPES: TYPES, RESULTS: RESULTS, HISTORY_TEXT: HISTORY_TEXT };
})();
