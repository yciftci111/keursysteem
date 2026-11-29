/* Northguard Inspection – documentgeneratie: PDF-rapport, certificaat, keuringssticker, Word en Excel.
   Alles wordt in de browser opgebouwd; er gaat niets naar een server. */
(function () {
  'use strict';
  var D = window.NG_DATA;

  var C = {
    ink: [20, 27, 31], slate: [46, 58, 64], steel: [90, 106, 114], line: [214, 220, 223], paper: [242, 244, 245],
    acc: [30, 138, 110], accLt: [63, 191, 151], accBg: [230, 243, 239], red: [200, 48, 44], redBg: [251, 234, 234],
    gold: [200, 144, 26], blue: [47, 109, 181], white: [255, 255, 255]
  };
  var HEX = { ink: '141B1F', slate: '2E3A40', steel: '5A6A72', line: 'D6DCDF', paper: 'F2F4F5', acc: '1E8A6E', accBg: 'E6F3EF', red: 'C8302C', redBg: 'FBEAEA', gold: 'C8901A', blue: '2F6DB5' };
  var RES_RGB = { G: C.acc, O: C.gold, TC: C.blue, A: C.red, NVT: C.steel };
  var RES_HEX = { G: HEX.acc, O: HEX.gold, TC: HEX.blue, A: HEX.red, NVT: HEX.steel };

  /* ---------- helpers ---------- */
  var T = window.T, EN = function () { return window.NG_LANG.cur === 'en'; };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDate(iso) { if (!iso) return ''; var p = iso.split('-'); if (p.length !== 3) return iso; return EN() ? p[2] + ' ' + MON[+p[1] - 1] + ' ' + p[0] : p[2] + '-' + p[1] + '-' + p[0]; }
  function fmtMonth(iso) { if (!iso) return ''; var p = iso.split('-'); return EN() ? MON[+p[1] - 1] + ' ' + p[0] : p[1] + '-' + p[0]; }
  var CODE_EN = { G: 'P', O: 'O', TC: 'TC', A: 'F', NVT: 'N/A' };
  function code(k) { return EN() ? CODE_EN[k] : (k === 'NVT' ? 'N.v.t.' : k); }
  function resLabel(k) { return EN() && k === 'O' ? 'Observation' : T(D.RESULTS[k].label); }
  function resText(k) { return !k ? '-' : k === 'NVT' ? code(k) : code(k) + '  ' + resLabel(k); }
  function normCode(c) { return EN() ? c.replace(/^NEN-/, '') : c; }
  function legend() { return ['G', 'O', 'TC', 'A'].map(function (k) { return code(k) + ' = ' + resLabel(k); }).join('   |   ') + '   |   ' + code('NVT') + ' = ' + T('niet van toepassing'); }
  function typeOf(rec) { return D.TYPES.filter(function (t) { return t.id === rec.item.typeId; })[0] || D.TYPES[0]; }
  function safeName(s) { return String(s || '').replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^_+|_+$/g, ''); }
  function initials(name) { return String(name || '').split(/[\s.]+/).filter(Boolean).map(function (w) { return w[0].toUpperCase() + '.'; }).join(''); }

  // Afgeleide weergave van één keuring, gedeeld door alle exportvormen.
  function view(rec, env) {
    var type = typeOf(rec);
    var cat = {}; env.norms.forEach(function (n) { cat[n.id] = n; });
    var norms = (rec.norms || []).filter(function (n) { return cat[n.id]; }).map(function (n) {
      var c = cat[n.id]; var ed = n.edition || c.edition;
      return { ref: normCode(c.code) + ':' + ed, title: T(c.title) };
    });
    var counts = { G: 0, O: 0, TC: 0, A: 0, NVT: 0, open: 0 };
    var nr = 0;
    var groups = type.groups.map(function (g, gi) {
      return { title: T(g.title), items: g.items.map(function (it, ii) {
        var c = (rec.checks || {})[it[0]] || {};
        if (c.r) counts[c.r]++; else counts.open++;
        nr++;
        return { nr: (gi + 1) + '.' + (ii + 1), id: it[0], label: T(it[1]), hint: it[2] ? T(it[2]) : '', r: c.r || '', note: c.note || '' };
      }) };
    });
    var ok = rec.verdict === 'OK', nok = rec.verdict === 'AFKEUR';
    return {
      rec: rec, type: type, typeName: T(type.name), typeShort: T(type.short), kind: T(rec.kind), norms: norms, groups: groups, counts: counts, ok: ok, nok: nok,
      final: rec.status === 'final',
      certNo: rec.certNo || 'CONCEPT',
      verdictText: T(ok ? 'GOEDGEKEURD' : nok ? 'AFGEKEURD' : 'NOG NIET BEOORDEELD'),
      verdictSub: ok ? T('Dit product is geschikt voor gebruik') : nok ? T('Dit product is niet geschikt voor gebruik en moet buiten gebruik worden gesteld') : '',
      object: [rec.item.brand, rec.item.model].filter(Boolean).join(' '),
      inspDate: fmtDate(rec.inspDate), nextDate: nok ? T('n.v.t.') : fmtDate(rec.nextDate),
      org: env.settings.org, base: env.publicUrl || ''
    };
  }

  function ymd(iso) { return iso ? iso.replace(/-/g, '').slice(2) : ''; }
  function qrText(v) {
    var r = v.rec, ti = D.TYPES.indexOf(v.type);
    if (v.base) {
      return v.base + 'v.html#' + ['1', v.certNo, ti, r.item.brand, r.item.model, r.item.serial, v.ok ? 1 : v.nok ? 0 : 2, ymd(r.inspDate), v.nok ? '' : ymd(r.nextDate), EN() ? 'e' : 'n', v.final ? '' : 'c']
        .map(function (x) { return encodeURIComponent(x == null ? '' : x); }).join('~').replace(/~+$/, '');
    }
    return [v.certNo, v.object, 'SN ' + (r.item.serial || '-'), v.verdictText + ' ' + v.inspDate, v.nok ? T('NIET GEBRUIKEN') : T('Volgende keuring') + ' ' + v.nextDate].join('\n');
  }
  // Zo weinig mogelijk modules: grotere blokjes scannen beter op een kleine sticker.
  function qrMatrix(text) {
    var q = window.qrcode(0, 'M'); q.addData(text, 'Byte'); q.make();
    if (q.getModuleCount() > 41) { var l = window.qrcode(0, 'L'); l.addData(text, 'Byte'); l.make(); if (l.getModuleCount() < q.getModuleCount()) q = l; }
    return q;
  }
  function drawQR(ctx, text, x, y, size) {
    var q = qrMatrix(unescape(encodeURIComponent(text))), n = q.getModuleCount(), quiet = 3, cell = Math.floor(size / (n + 2 * quiet)), off = Math.floor((size - cell * n) / 2);
    ctx.fillStyle = '#fff'; ctx.fillRect(x, y, size, size); ctx.fillStyle = '#000';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect(x + off + c * cell, y + off + r * cell, cell, cell);
  }
  function qrDataUrl(text, px) { var cv = document.createElement('canvas'); cv.width = cv.height = px || 600; drawQR(cv.getContext('2d'), text, 0, 0, px); return cv.toDataURL('image/png'); }

  var logoPromise;
  function logoImg() {
    if (!logoPromise) logoPromise = new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = window.NG_LOGO; });
    return logoPromise;
  }
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(['700 40px "Barlow Condensed"', '600 40px "Barlow Condensed"', '500 40px "JetBrains Mono"'].map(function (f) { return document.fonts.load(f).catch(function () {}); }));
  }
  function dataUrlBytes(url) { var b = atob(url.split(',')[1]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function imgSize(url) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res({ w: i.naturalWidth, h: i.naturalHeight }); }; i.onerror = function () { res(null); }; i.src = url; }); }
  function download(blob, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function fileBase(list, env, kind) {
    if (list.length === 1) { var v = view(list[0], env); return [v.certNo, safeName(kind), safeName(v.rec.item.brand), safeName(v.rec.item.serial)].filter(Boolean).join('_'); }
    return 'Northguard_' + safeName(kind) + '_' + list.length + '_' + T('keuringen') + '_' + new Date().toISOString().slice(0, 10);
  }

  /* ---------- keuringssticker (canvas, 60 x 40 mm) ---------- */
  function sticker(rec, env) {
    return Promise.all([logoImg(), fontsReady()]).then(function (a) {
      var img = a[0], v = view(rec, env), W = 1200, H = 800;
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var x = cv.getContext('2d');
      var col = v.nok ? '#C8302C' : '#1E8A6E';
      function rr(px, py, w, h, r) { x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); }
      x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
      rr(8, 8, W - 16, H - 16, 44); x.fillStyle = '#fff'; x.fill();
      x.save(); rr(8, 8, W - 16, H - 16, 44); x.clip();
      x.fillStyle = '#141B1F'; x.fillRect(0, 0, W, 196);
      x.fillStyle = col; x.fillRect(0, 196, W, 14);
      x.restore();
      rr(8, 8, W - 16, H - 16, 44); x.lineWidth = 14; x.strokeStyle = col; x.stroke();
      x.drawImage(img, 44, 30, 135, 144);
      x.textBaseline = 'alphabetic'; x.fillStyle = '#fff';
      if ('letterSpacing' in x) x.letterSpacing = '8px';
      x.font = '700 122px "Barlow Condensed", "Arial Narrow", sans-serif';
      x.fillText(T(v.nok ? 'AFGEKEURD' : 'GEKEURD'), 206, 146);
      x.textAlign = 'right';
      if ('letterSpacing' in x) x.letterSpacing = '5px';
      x.font = '700 50px "Barlow Condensed", "Arial Narrow", sans-serif'; x.fillText('NORTHGUARD', W - 40, 98);
      x.fillStyle = v.nok ? '#F0706A' : '#3FBF97';
      if ('letterSpacing' in x) x.letterSpacing = '12px';
      x.font = '600 34px "Barlow Condensed", "Arial Narrow", sans-serif'; x.fillText('INSPECTION', W - 46, 142);
      if ('letterSpacing' in x) x.letterSpacing = '0px';
      x.textAlign = 'left';

      var rows = [
        [T('Registratienr.'), v.certNo],
        [T('Soort'), v.typeShort],
        [T('Merk / model'), v.object || '-'],
        [T('Serienr.'), rec.item.serial || '-'],
        [T('Gekeurd op'), v.inspDate + '  ' + initials(rec.inspector)],
        v.nok ? [T('Status'), T('NIET GEBRUIKEN')] : [T('Volgende keuring'), v.nextDate]
      ];
      var y = 272;
      rows.forEach(function (r, i) {
        x.font = '500 27px "JetBrains Mono", Consolas, monospace'; x.fillStyle = '#5A6A72'; x.fillText(r[0], 50, y);
        var last = i === rows.length - 1;
        x.font = '500 ' + (i === 0 || last ? 42 : 36) + 'px "JetBrains Mono", Consolas, monospace';
        x.fillStyle = last ? col : '#1E272C'; x.fillText(r[1], 328, y, 478);
        y += 64;
      });
      drawQR(x, qrText(v), 822, 228, 336);

      // maandbalk: maand van de volgende keuring gemarkeerd
      var nextM = (!v.nok && rec.nextDate) ? parseInt(rec.nextDate.split('-')[1], 10) : 0;
      var gap = 8, cw = (W - 100 - 11 * gap) / 12, my = 672, mh = 72;
      if (v.nok) {
        rr(50, my, W - 100, mh, 8); x.fillStyle = col; x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center';
        if ('letterSpacing' in x) x.letterSpacing = '6px';
        x.font = '700 50px "Barlow Condensed", "Arial Narrow", sans-serif'; x.fillText(T('BUITEN GEBRUIK STELLEN'), W / 2, my + 53);
        if ('letterSpacing' in x) x.letterSpacing = '0px';
      }
      for (var m = 1; !v.nok && m <= 12; m++) {
        var mx = 50 + (m - 1) * (cw + gap), on = m === nextM;
        rr(mx, my, cw, mh, 8); x.fillStyle = on ? col : '#fff'; x.fill(); x.lineWidth = 3; x.strokeStyle = on ? col : '#B9C3C8'; x.stroke();
        x.font = '500 34px "JetBrains Mono", Consolas, monospace'; x.fillStyle = on ? '#fff' : '#5A6A72'; x.textAlign = 'center';
        x.fillText(String(m), mx + cw / 2, my + 49);
      }
      x.textAlign = 'left';
      if (!v.final) {
        x.save(); x.translate(W / 2, H / 2 + 40); x.rotate(-0.35); x.globalAlpha = 0.16; x.fillStyle = '#141B1F'; x.textAlign = 'center';
        x.font = '700 240px "Barlow Condensed", "Arial Narrow", sans-serif'; x.fillText(T('CONCEPT'), 0, 80); x.restore();
      }
      return cv;
    });
  }
  function stickerPng(rec, env) { return sticker(rec, env).then(function (cv) { return cv.toDataURL('image/png'); }); }

  /* ---------- PDF ---------- */
  function P(s) { return String(s == null ? '' : s).replace(/[–—]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/≥/g, '>=').replace(/≤/g, '<='); }
  function newDoc() { return new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }); }

  function pageHeader(doc, title, sub, accent) {
    doc.setFillColor.apply(doc, C.ink); doc.rect(0, 0, 210, 26, 'F');
    doc.setFillColor.apply(doc, accent); doc.rect(0, 26, 210, 1.2, 'F');
    doc.addImage(window.NG_LOGO, 'PNG', 14, 4.4, 16.2, 17.3);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.setTextColor(255); doc.setCharSpace(0.6); doc.text('NORTHGUARD', 34, 13.2);
    doc.setFontSize(7.5); doc.setTextColor.apply(doc, accent === C.red ? [240, 112, 106] : C.accLt); doc.setCharSpace(1.9); doc.text('INSPECTION', 34.2, 18.4);
    doc.setCharSpace(0.4); doc.setFontSize(12.5); doc.setTextColor(255); doc.text(P(title), 196, 12.6, { align: 'right' });
    doc.setCharSpace(0); doc.setFont('courier', 'bold'); doc.setFontSize(9.5); doc.setTextColor(201, 210, 214); doc.text(P(sub), 196, 18.4, { align: 'right' });
  }
  function pageFooter(doc, org, certNo, page, total) {
    doc.setDrawColor.apply(doc, C.line); doc.setLineWidth(0.3); doc.line(14, 283, 196, 283);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor.apply(doc, C.steel);
    doc.text(P([org.name, org.address, org.zipcity, org.phone, org.kvk ? T('KvK') + ' ' + org.kvk : ''].filter(Boolean).join('  |  ')), 14, 287.5);
    doc.text(P(certNo + '  |  ' + T('Pagina') + ' ' + page + ' ' + T('van') + ' ' + total), 196, 287.5, { align: 'right' });
  }
  function centerSpaced(doc, t, cx, y, sp) { doc.setCharSpace(sp); var w = doc.getTextWidth(t) + sp * (t.length - 1); doc.text(t, cx - w / 2, y); doc.setCharSpace(0); }
  function watermark(doc) {
    doc.saveGraphicsState(); doc.setGState(new doc.GState({ opacity: 0.1 }));
    doc.setFont('helvetica', 'bold'); doc.setFontSize(110); doc.setTextColor.apply(doc, C.ink);
    doc.text(T('CONCEPT'), 105, 175, { align: 'center', angle: 45 }); doc.restoreGraphicsState();
  }
  function secTitle(doc, text, y) {
    doc.setFillColor.apply(doc, C.acc); doc.rect(14, y - 3.1, 1.4, 4, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor.apply(doc, C.ink); doc.setCharSpace(0.4);
    doc.text(P(T(text)).toUpperCase(), 17.5, y); doc.setCharSpace(0);
    return y + 2.6;
  }
  function kvTable(doc, rows, x, w, y) {
    doc.autoTable({
      startY: y, margin: { left: x, right: 210 - x - w, top: 34, bottom: 22 }, tableWidth: w, theme: 'plain', body: rows.map(function (r) { return [P(T(r[0])), P(r[1] || '-')]; }),
      styles: { font: 'helvetica', fontSize: 8.6, cellPadding: { top: 1.25, bottom: 1.25, left: 2, right: 2 }, textColor: C.ink, lineColor: C.line, lineWidth: { bottom: 0.2 } },
      columnStyles: { 0: { cellWidth: Math.min(36, w * 0.4), textColor: C.steel }, 1: { fontStyle: 'bold' } }
    });
    return doc.lastAutoTable.finalY;
  }
  function objectRows(v) {
    var r = v.rec, it = r.item;
    return [
      ['Soort middel', v.typeName], ['Merk', it.brand], ['Model / type', it.model], ['Serienummer', it.serial],
      ['Intern nummer', it.internalId], ['Productiedatum', fmtMonth(it.prodDate)],
      ['Levensduur', it.lifeYears ? it.lifeYears + ' ' + T('jaar (opgave fabrikant)') : T('volgens fabrikant')],
      ['In gebruik sinds', it.firstUse ? fmtDate(it.firstUse) : ''], ['Gebruiker', it.user === 'Wordt geregistreerd bij uitgifte' ? T(it.user) : it.user]
    ].filter(function (x) { return x[1]; });
  }
  function customerRows(v) {
    var c = v.rec.customer;
    return [['Bedrijfsnaam', c.name], ['Adres', c.address], ['Postcode / plaats', c.zipcity], ['Contactpersoon', c.contact], ['Locatie keuring', c.location], ['Set / referentie', v.rec.setNo]].filter(function (x) { return x[1]; });
  }

  function reportPages(doc, v, env) {
    var r = v.rec, y = 36;
    secTitle(doc, 'Opdrachtgever', y);
    doc.setFillColor.apply(doc, C.acc); doc.rect(107, y - 3.1, 1.4, 4, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setCharSpace(0.4); doc.text(T('Keuringsobject').toUpperCase(), 110.5, y); doc.setCharSpace(0);
    var p0 = doc.internal.getNumberOfPages();
    var yA = kvTable(doc, customerRows(v).concat([['Soort keuring', v.kind], ['Keuringsdatum', v.inspDate], ['Volgende keuring', v.nextDate], ['Keurmeester', r.inspector]]), 14, 89, y + 2.6);
    doc.setPage(p0);
    var yB = kvTable(doc, objectRows(v), 107, 89, y + 2.6);
    y = Math.max(yA, yB) + 8;

    y = secTitle(doc, 'Toegepaste normen en kader', y);
    doc.autoTable({
      startY: y, margin: { left: 14, right: 14, top: 34, bottom: 22 }, theme: 'plain',
      body: v.norms.map(function (n) { return [P(n.ref), P(n.title)]; }).concat(D.FRAMEWORK.map(function (f) { return [{ content: P(T(f)), colSpan: 2, styles: { textColor: C.slate, fontStyle: 'normal', font: 'helvetica' } }]; })),
      styles: { font: 'helvetica', fontSize: 8.4, cellPadding: { top: 1.1, bottom: 1.1, left: 2, right: 2 }, textColor: C.ink, lineColor: C.line, lineWidth: { bottom: 0.2 } },
      columnStyles: { 0: { cellWidth: 44, font: 'courier', fontStyle: 'bold' } }
    });
    y = doc.lastAutoTable.finalY + 8;

    y = secTitle(doc, 'Bevindingen', y);
    var body = [];
    v.groups.forEach(function (g, gi) {
      body.push([{ content: P((gi + 1) + '  ' + g.title).toUpperCase(), colSpan: 4, styles: { fillColor: C.paper, fontStyle: 'bold', textColor: C.slate, fontSize: 8 } }]);
      g.items.forEach(function (it) {
        body.push([it.nr, { content: P(it.label) + (it.hint ? '\n' + P(it.hint) : ''), label: P(it.label) }, { content: resText(it.r), res: it.r }, P(it.note)]);
      });
    });
    doc.autoTable({
      startY: y, margin: { left: 14, right: 14, top: 34, bottom: 22 }, theme: 'grid', rowPageBreak: 'avoid',
      head: [[T('Nr.'), T('Controlepunt'), T('Resultaat'), T('Opmerking')]], body: body,
      styles: { font: 'helvetica', fontSize: 8.3, cellPadding: 1.7, textColor: C.ink, lineColor: C.line, lineWidth: 0.2, valign: 'middle' },
      headStyles: { fillColor: C.ink, textColor: 255, fontStyle: 'bold', fontSize: 8.3 },
      columnStyles: { 0: { cellWidth: 11, textColor: C.steel }, 1: { cellWidth: 86 }, 2: { cellWidth: 31, fontStyle: 'bold' }, 3: { cellWidth: 'auto' } },
      didParseCell: function (d) { if (d.section === 'body' && d.column.index === 2 && d.cell.raw && d.cell.raw.res) d.cell.styles.textColor = RES_RGB[d.cell.raw.res]; },
      willDrawCell: function (d) {
        // controlepunt zelf tekenen: omschrijving donker, toelichting lichter
        if (d.section === 'body' && d.column.index === 1 && d.cell.raw && d.cell.raw.label) { d.cell.ngLines = d.cell.text; d.cell.text = []; }
      },
      didDrawCell: function (d) {
        if (!d.cell.ngLines) return;
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8.3);
        var n = doc.splitTextToSize(d.cell.raw.label, d.cell.width - 3.4).length, lines = d.cell.ngLines;
        var lh = 8.3 * 0.3528 * 1.15, top = d.cell.y + (d.cell.height - lines.length * lh) / 2 + 0.3;
        doc.setTextColor.apply(doc, C.ink); doc.text(lines.slice(0, n), d.cell.x + 1.7, top, { baseline: 'top' });
        if (lines.length > n) { doc.setTextColor.apply(doc, C.steel); doc.text(lines.slice(n), d.cell.x + 1.7, top + n * lh, { baseline: 'top' }); }
      }
    });
    y = doc.lastAutoTable.finalY + 3.5;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.2); doc.setTextColor.apply(doc, C.steel);
    doc.text(P(legend()), 14, y);
    y += 7;

    function need(h) { if (y + h > 272) { doc.addPage(); y = 38; } }
    if (r.remarks) {
      var lines = doc.setFontSize(8.6).splitTextToSize(P(r.remarks), 178);
      need(lines.length * 3.9 + 10);
      y = secTitle(doc, 'Opmerkingen en advies', y) + 2.4;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.6); doc.setTextColor.apply(doc, C.ink); doc.text(lines, 14, y);
      y += lines.length * 3.9 + 5;
    }

    need(70);
    y = secTitle(doc, 'Eindoordeel', y) + 1;
    var col = v.ok ? C.acc : v.nok ? C.red : C.steel;
    doc.setFillColor.apply(doc, col); doc.rect(14, y, 182, 15, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(255); doc.setCharSpace(0.8); doc.text(P(v.verdictText), 19, y + 6.8); doc.setCharSpace(0);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.6); doc.text(P(v.verdictSub), 19, y + 11.8);
    if (v.ok) { doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.text(P(T('Opnieuw keuren vóór') + ' ' + v.nextDate), 191, y + 9, { align: 'right' }); }
    y += 21;

    // ondertekening: keurmeester links, opdrachtgever rechts
    function sigBox(x0, title, sig, dim, lines) {
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor.apply(doc, C.steel); doc.text(P(title), x0, y);
      if (sig && dim) { var sw = 52, sh = sw * dim.h / dim.w; if (sh > 17) { sh = 17; sw = sh * dim.w / dim.h; } doc.addImage(sig, 'PNG', x0, y + 1.5, sw, sh); }
      doc.setDrawColor.apply(doc, C.steel); doc.setLineWidth(0.2); doc.line(x0, y + 20, x0 + 80, y + 20);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor.apply(doc, C.ink); doc.text(P(lines[0] || ''), x0, y + 24.4);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.8); doc.setTextColor.apply(doc, C.steel);
      lines.slice(1).filter(Boolean).forEach(function (t, i) { doc.text(P(t), x0, y + 28.2 + i * 3.5); });
    }
    sigBox(14, T('Keurmeester'), r.signature, r.sigDim, [r.inspector, r.inspectorQual, v.org.name, T('Datum') + ': ' + v.inspDate]);
    sigBox(112, T('Opdrachtgever, voor ontvangst'), r.custSignature, r.custSigDim, [r.custSigName || '', r.customer.name, r.custSignature ? T('Datum') + ': ' + fmtDate(r.custSigDate || r.inspDate) : '']);
    y += 42;

    var H = D.HISTORY_TEXT;
    doc.setFontSize(7.1);
    var txt = [T(H.intro)].concat(H.points.map(function (p) { return '  -  ' + T(p); })).concat([T(H.outro), T('Periodiek onderzoek volgens NEN-EN 365 vindt ten minste eens per 12 maanden plaats, of vaker wanneer de fabrikant of de gebruiksomstandigheden dat vereisen.')]);
    var tl = []; txt.forEach(function (t) { tl = tl.concat(doc.splitTextToSize(P(t), 182)); });
    need(tl.length * 3.05 + 8);
    y = secTitle(doc, 'Voorwaarden en gebruikshistorie', y) + 2;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.1); doc.setTextColor.apply(doc, C.steel); doc.text(tl, 14, y, { lineHeightFactor: 1.22 });
  }

  function finishPages(doc, meta, env) {
    var total = doc.internal.getNumberOfPages();
    for (var p = 1; p <= total; p++) {
      var m = meta[p]; doc.setPage(p);
      if (m.header) pageHeader(doc, m.title, m.certNo, m.accent);
      pageFooter(doc, env.settings.org, m.certNo, p - m.first + 1, m.count);
      if (m.draft) watermark(doc);
    }
  }

  function buildReport(list, env) {
    var doc = newDoc(), meta = {};
    list.forEach(function (rec, i) {
      if (i) doc.addPage();
      var v = view(rec, env), first = doc.internal.getNumberOfPages();
      reportPages(doc, v, env);
      var last = doc.internal.getNumberOfPages();
      for (var p = first; p <= last; p++) meta[p] = { header: true, title: T('KEURINGSRAPPORT'), certNo: v.certNo, accent: v.nok ? C.red : C.acc, first: first, count: last - first + 1, draft: !v.final };
    });
    finishPages(doc, meta, env);
    return doc;
  }

  function certPage(doc, v, stickerUrl) {
    var r = v.rec, col = v.nok ? C.red : C.acc;
    doc.setDrawColor.apply(doc, C.ink); doc.setLineWidth(0.9); doc.rect(9, 9, 192, 268);
    doc.setDrawColor.apply(doc, col); doc.setLineWidth(0.35); doc.rect(11.2, 11.2, 187.6, 263.6);
    doc.setFillColor.apply(doc, C.ink); doc.rect(11.2, 11.2, 187.6, 34, 'F');
    doc.setFillColor.apply(doc, col); doc.rect(11.2, 45.2, 187.6, 1.4, 'F');
    doc.addImage(window.NG_LOGO, 'PNG', 20, 15.2, 24.4, 26);
    doc.setFont('helvetica', 'bold'); doc.setTextColor(255); doc.setFontSize(23); doc.setCharSpace(1.1); doc.text('NORTHGUARD', 50, 28);
    doc.setFontSize(10.5); doc.setCharSpace(3.3); doc.setTextColor.apply(doc, v.nok ? [240, 112, 106] : C.accLt); doc.text('INSPECTION', 50.4, 35);
    doc.setCharSpace(0); doc.setFont('helvetica', 'normal'); doc.setFontSize(7.8); doc.setTextColor(201, 210, 214);
    [v.org.address, v.org.zipcity, v.org.phone, v.org.email, v.org.kvk ? T('KvK') + ' ' + v.org.kvk : ''].filter(Boolean).forEach(function (t, i) { doc.text(P(t), 191, 19 + i * 4.1, { align: 'right' }); });

    doc.setFont('helvetica', 'bold'); doc.setTextColor.apply(doc, C.ink); doc.setFontSize(22);
    centerSpaced(doc, T(v.nok ? 'VERKLARING VAN AFKEUR' : 'CERTIFICAAT VAN KEURING'), 105, 59.5, 1);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor.apply(doc, C.steel);
    doc.text(T('Periodiek onderzoek persoonlijke valbeveiliging'), 105, 65.5, { align: 'center' });
    doc.setFillColor.apply(doc, C.paper); doc.roundedRect(70, 69, 70, 8.4, 1, 1, 'F');
    doc.setFont('courier', 'bold'); doc.setFontSize(12); doc.setTextColor.apply(doc, C.ink); doc.text(P(T('Nr.') + ' ' + v.certNo), 105, 74.8, { align: 'center' });

    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.6); doc.setTextColor.apply(doc, C.ink);
    var decl = v.org.name + ' ' + T('verklaart dat het hieronder omschreven persoonlijke beschermingsmiddel op') + ' ' + v.inspDate + ' ' + T('is onderworpen aan een periodiek onderzoek volgens NEN-EN 365 en de instructies van de fabrikant.') + ' ' +
      T(v.nok ? 'Het middel voldeed op het moment van onderzoek niet aan de gestelde eisen en is afgekeurd.' : 'Het middel verkeerde op het moment van onderzoek in goede staat en is geschikt bevonden voor gebruik.');
    var dl = doc.splitTextToSize(P(decl), 166); doc.text(dl, 22, 85, { lineHeightFactor: 1.35 });
    var y = 85 + dl.length * 4.6 + 3.5;

    var p0 = doc.internal.getCurrentPageInfo().pageNumber;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor.apply(doc, col); doc.setCharSpace(0.4);
    doc.text(T('Keuringsobject').toUpperCase(), 22, y); doc.text(T('Opdrachtgever en keuring').toUpperCase(), 110, y); doc.setCharSpace(0);
    var yA = kvTable(doc, objectRows(v), 20, 84, y + 1.5); doc.setPage(p0);
    var yB = kvTable(doc, [['Bedrijfsnaam', r.customer.name], ['Adres', r.customer.address], ['Postcode / plaats', r.customer.zipcity], ['Set / referentie', r.setNo], ['Soort keuring', v.kind], ['Keuringsdatum', v.inspDate], ['Keurmeester', r.inspector]].filter(function (x) { return x[1]; }), 108, 82, y + 1.5);
    y = Math.max(yA, yB) + 7;

    doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor.apply(doc, col); doc.setCharSpace(0.4); doc.text(T('Beoordeeld volgens').toUpperCase(), 22, y); doc.setCharSpace(0);
    y += 4.6;
    v.norms.forEach(function (n) {
      doc.setFont('courier', 'bold'); doc.setFontSize(8.6); doc.setTextColor.apply(doc, C.ink); doc.text(P(n.ref), 22, y);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.2); doc.setTextColor.apply(doc, C.slate); doc.text(doc.splitTextToSize(P(n.title), 118)[0], 68, y);
      y += 4.1;
    });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.8); doc.setTextColor.apply(doc, C.steel);
    D.FRAMEWORK.forEach(function (f) { doc.text(P(T(f)), 22, y + 0.6); y += 3.7; });
    y += 3;

    doc.setFillColor.apply(doc, col); doc.rect(20, y, 170, 19, 'F');
    doc.setFont('helvetica', 'bold'); doc.setTextColor(255); doc.setFontSize(19); doc.setCharSpace(1.2); doc.text(P(v.verdictText), 26, y + 9); doc.setCharSpace(0);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.4); doc.text(doc.splitTextToSize(P(v.verdictSub), 122), 26, y + 14.2);
    if (v.ok) {
      doc.setFontSize(8); doc.text(P(T('Opnieuw keuren vóór')), 184, y + 6.6, { align: 'right' });
      doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text(v.nextDate, 184, y + 13.6, { align: 'right' });
    } else { doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text(T('NIET GEBRUIKEN'), 184, y + 11.4, { align: 'right' }); }
    y += 24;

    // onderblok: sticker, QR, ondertekening
    var by = Math.max(y, 216);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.4); doc.setTextColor.apply(doc, C.steel);
    doc.text(T('Keuringssticker op het middel'), 20, by); doc.text(T('Scan voor keuringsgegevens'), 82, by); doc.text(T('Ondertekening keurmeester'), 122, by);
    doc.addImage(stickerUrl, 'PNG', 20, by + 2, 54, 36);
    doc.addImage(qrDataUrl(qrText(v), 600), 'PNG', 80, by + 1, 34, 34);
    if (r.signature && r.sigDim) { var sw = 54, sh = sw * r.sigDim.h / r.sigDim.w; if (sh > 19) { sh = 19; sw = sh * r.sigDim.w / r.sigDim.h; } doc.addImage(r.signature, 'PNG', 122, by + 3, sw, sh); }
    doc.setDrawColor.apply(doc, C.steel); doc.setLineWidth(0.2); doc.line(122, by + 23.5, 190, by + 23.5);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.4); doc.setTextColor.apply(doc, C.ink); doc.text(P(r.inspector || ''), 122, by + 27.8);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.6); doc.setTextColor.apply(doc, C.steel);
    var ql = [r.inspectorQual, T('Keurmeester') + ' ' + v.org.name, (v.org.zipcity ? v.org.zipcity.replace(/^\d{4}\s?[A-Z]{2}\s*/, '') + ', ' : '') + v.inspDate].filter(Boolean);
    ql.forEach(function (t, i) { doc.text(P(t), 122, by + 31.6 + i * 3.4); });

    doc.setFontSize(6.4); doc.setTextColor.apply(doc, C.steel);
    var fine = T('Dit document geeft de toestand van het middel weer op het moment van onderzoek en hoort bij keuringsrapport') + ' ' + v.certNo + '. ' + T('De gebruiker controleert het middel vóór elk gebruik. Na een val, beschadiging of twijfel over de veilige staat moet het middel direct buiten gebruik worden gesteld. Het oordeel vervalt bij wijziging of reparatie zonder toestemming van de fabrikant.');
    doc.text(doc.splitTextToSize(P(fine), 170), 20, Math.max(by + 43, 265), { lineHeightFactor: 1.2 });
  }

  function buildCertificates(list, env) {
    return Promise.all(list.map(function (r) { return stickerPng(r, env); })).then(function (urls) {
      var doc = newDoc(), meta = {};
      list.forEach(function (rec, i) {
        if (i) doc.addPage();
        var v = view(rec, env); certPage(doc, v, urls[i]);
        meta[doc.internal.getNumberOfPages()] = { header: false, certNo: v.certNo, first: doc.internal.getNumberOfPages(), count: 1, draft: !v.final };
      });
      finishPages(doc, meta, env);
      return doc;
    });
  }

  function buildStickerSheet(list, env) {
    return Promise.all(list.map(function (r) { return stickerPng(r, env); })).then(function (urls) {
      var doc = newDoc(), cols = 3, rows = 6, w = 60, h = 40, gx = 5, gy = 4, mx = (210 - cols * w - (cols - 1) * gx) / 2, my = (297 - rows * h - (rows - 1) * gy) / 2;
      urls.forEach(function (u, i) {
        var k = i % (cols * rows); if (i && k === 0) doc.addPage();
        doc.addImage(u, 'PNG', mx + (k % cols) * (w + gx), my + Math.floor(k / cols) * (h + gy), w, h);
      });
      return doc;
    });
  }

  /* ---------- Word ---------- */
  function buildDocx(list, env) {
    var X = window.docx, FONT = 'Arial', TW = 9638;
    function run(t, o) { o = o || {}; return new X.TextRun({ text: String(t == null ? '' : t), bold: o.bold, color: o.color || HEX.ink, size: o.size || 18, font: o.font || FONT, characterSpacing: o.spacing, allCaps: o.caps, break: o.br }); }
    function para(children, o) { o = o || {}; return new X.Paragraph({ children: [].concat(children), alignment: o.align, spacing: { before: o.before || 0, after: o.after == null ? 60 : o.after }, keepNext: o.keepNext }); }
    var thin = { style: X.BorderStyle.SINGLE, size: 4, color: HEX.line }, none = { style: X.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
    function cell(children, o) {
      o = o || {};
      return new X.TableCell({
        width: { size: o.w, type: X.WidthType.DXA }, columnSpan: o.span, verticalAlign: X.VerticalAlign.CENTER,
        shading: o.fill ? { type: X.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined,
        borders: o.noBorder ? { top: none, bottom: none, left: none, right: none } : { top: thin, bottom: thin, left: thin, right: thin },
        margins: { top: 60, bottom: 60, left: 110, right: 110 },
        children: [].concat(children).map(function (c) { return c instanceof X.Paragraph ? c : para(c, { after: 0 }); })
      });
    }
    function table(widths, rows) { return new X.Table({ width: { size: TW, type: X.WidthType.DXA }, columnWidths: widths, layout: X.TableLayoutType.FIXED, rows: rows }); }
    function heading(t) { return new X.Paragraph({ children: [run(T(t), { bold: true, size: 20, caps: true, spacing: 12 })], spacing: { before: 260, after: 100 }, keepNext: true, border: { bottom: { style: X.BorderStyle.SINGLE, size: 12, color: HEX.acc, space: 2 } } }); }
    function kv(rows, wl, wr) { return rows.map(function (r) { return new X.TableRow({ children: [cell(run(T(r[0]), { color: HEX.steel }), { w: wl }), cell(run(r[1] || '-', { bold: true }), { w: wr })] }); }); }

    var sections = list.map(function (rec) {
      var v = view(rec, env), r = rec, kids = [];
      var colHex = v.ok ? HEX.acc : v.nok ? HEX.red : HEX.steel;
      kids.push(para([run(T('KEURINGSRAPPORT'), { bold: true, size: 40, spacing: 20 })], { after: 20 }));
      kids.push(para([run(T('Periodiek onderzoek persoonlijke valbeveiliging') + '  |  ', { color: HEX.steel, size: 20 }), run(v.certNo + (v.final ? '' : '  (' + T('CONCEPT') + ')'), { bold: true, size: 20, font: 'Courier New' })], { after: 120 }));

      kids.push(heading('Opdrachtgever en keuring'));
      kids.push(table([2800, 6838], kv(customerRows(v).concat([['Soort keuring', v.kind], ['Keuringsdatum', v.inspDate], ['Volgende keuring', v.nextDate], ['Keurmeester', r.inspector], ['Keuringsinstantie', v.org.name]]), 2800, 6838)));
      kids.push(heading('Keuringsobject'));
      kids.push(table([2800, 6838], kv(objectRows(v), 2800, 6838)));
      kids.push(heading('Toegepaste normen en kader'));
      kids.push(table([2800, 6838], v.norms.map(function (n) { return new X.TableRow({ children: [cell(run(n.ref, { bold: true, font: 'Courier New' }), { w: 2800 }), cell(run(n.title), { w: 6838 })] }); })
        .concat(D.FRAMEWORK.map(function (f) { return new X.TableRow({ children: [cell(run(T(f), { color: HEX.slate }), { w: TW, span: 2 })] }); }))));

      kids.push(heading('Bevindingen'));
      var W = [640, 4700, 1500, 2798];
      var rows = [new X.TableRow({ tableHeader: true, children: ['Nr.', 'Controlepunt', 'Resultaat', 'Opmerking'].map(function (h, i) { return cell(run(T(h), { bold: true, color: 'FFFFFF' }), { w: W[i], fill: HEX.ink }); }) })];
      v.groups.forEach(function (g, gi) {
        rows.push(new X.TableRow({ cantSplit: true, children: [cell(run((gi + 1) + '  ' + g.title, { bold: true, caps: true, color: HEX.slate, size: 17 }), { w: TW, span: 4, fill: HEX.paper })] }));
        g.items.forEach(function (it) {
          var q = [run(it.label)]; if (it.hint) q.push(run(it.hint, { color: HEX.steel, size: 15, br: 1 }));
          rows.push(new X.TableRow({ cantSplit: true, children: [
            cell(run(it.nr, { color: HEX.steel }), { w: W[0] }), cell(para(q, { after: 0 }), { w: W[1] }),
            cell(run(resText(it.r), { bold: true, color: it.r ? RES_HEX[it.r] : HEX.steel }), { w: W[2] }),
            cell(run(it.note), { w: W[3] })
          ] }));
        });
      });
      kids.push(table(W, rows));
      kids.push(para(run(legend(), { color: HEX.steel, size: 15 }), { before: 80 }));

      if (r.remarks) { kids.push(heading('Opmerkingen en advies')); String(r.remarks).split(/\n+/).forEach(function (t) { kids.push(para(run(t))); }); }

      kids.push(heading('Eindoordeel'));
      kids.push(table([TW], [new X.TableRow({ cantSplit: true, children: [cell([
        para(run(v.verdictText, { bold: true, color: 'FFFFFF', size: 32, spacing: 20 }), { after: 40 }),
        para(run(v.verdictSub + (v.ok ? '  |  ' + T('Opnieuw keuren vóór') + ' ' + v.nextDate : ''), { color: 'FFFFFF' }), { after: 0 })
      ], { w: TW, fill: colHex })] })]));

      function sigRun(sig, dim) { if (!sig || !dim) return []; var sw = 170, sh = Math.round(sw * dim.h / dim.w); if (sh > 60) { sh = 60; sw = Math.round(sh * dim.w / dim.h); } return [new X.ImageRun({ type: 'png', data: dataUrlBytes(sig), transformation: { width: sw, height: sh } })]; }
      function sigCell(title, sig, dim, lines) {
        return cell([para(run(title, { color: HEX.steel, size: 16 }), { after: 40 }), new X.Paragraph({ children: sigRun(sig, dim), spacing: { before: 0, after: 40 }, border: { bottom: { style: X.BorderStyle.SINGLE, size: 4, color: HEX.steel, space: 2 } } }),
          para(run(lines[0] || ' ', { bold: true, size: 20 }), { after: 20 })].concat(lines.slice(1).filter(Boolean).map(function (t) { return para(run(t, { color: HEX.steel, size: 16 }), { after: 0 }); })), { w: 4819, noBorder: true });
      }
      kids.push(para([], { before: 160, after: 0 }));
      kids.push(table([4819, 4819], [new X.TableRow({ cantSplit: true, children: [
        sigCell(T('Keurmeester'), r.signature, r.sigDim, [r.inspector || '-', r.inspectorQual, v.org.name, T('Datum') + ': ' + v.inspDate]),
        sigCell(T('Opdrachtgever, voor ontvangst'), r.custSignature, r.custSigDim, [r.custSigName || '', r.customer.name, r.custSignature ? T('Datum') + ': ' + fmtDate(r.custSigDate || r.inspDate) : ''])
      ] })]));

      kids.push(heading('Voorwaarden en gebruikshistorie'));
      var H = D.HISTORY_TEXT;
      kids.push(para(run(T(H.intro), { color: HEX.steel, size: 15 })));
      H.points.forEach(function (p) { kids.push(para(run('–  ' + T(p), { color: HEX.steel, size: 15 }), { after: 20 })); });
      kids.push(para(run(T(H.outro), { color: HEX.steel, size: 15 }), { before: 60 }));
      kids.push(para(run(T('Periodiek onderzoek volgens NEN-EN 365 vindt ten minste eens per 12 maanden plaats, of vaker wanneer de fabrikant of de gebruiksomstandigheden dat vereisen.'), { color: HEX.steel, size: 15 })));

      var o = v.org;
      var header = new X.Header({ children: [table([1000, 5200, 3438], [new X.TableRow({ children: [
        cell(para(new X.ImageRun({ type: 'png', data: dataUrlBytes(window.NG_LOGO), transformation: { width: 41, height: 44 } }), { after: 0 }), { w: 1000, fill: HEX.ink, noBorder: true }),
        cell([para(run('NORTHGUARD', { bold: true, color: 'FFFFFF', size: 34, spacing: 30 }), { after: 0 }), para(run('INSPECTION', { bold: true, color: '3FBF97', size: 15, spacing: 80 }), { after: 0 })], { w: 5200, fill: HEX.ink, noBorder: true }),
        cell([para(run(v.certNo, { bold: true, color: 'FFFFFF', font: 'Courier New', size: 20 }), { after: 0, align: X.AlignmentType.RIGHT }), para(run([o.phone, o.email].filter(Boolean).join('  |  '), { color: 'C9D2D6', size: 14 }), { after: 0, align: X.AlignmentType.RIGHT })], { w: 3438, fill: HEX.ink, noBorder: true })
      ] })]), para([], { after: 120 })] });
      var footer = new X.Footer({ children: [new X.Paragraph({ alignment: X.AlignmentType.CENTER, children: [
        run([o.name, o.address, o.zipcity, o.kvk ? T('KvK') + ' ' + o.kvk : ''].filter(Boolean).join('  |  ') + '  |  ' + T('Pagina') + ' ', { color: HEX.steel, size: 14 }),
        new X.TextRun({ children: [X.PageNumber.CURRENT], color: HEX.steel, size: 14, font: FONT })
      ].concat(list.length === 1 ? [run(' ' + T('van') + ' ', { color: HEX.steel, size: 14 }), new X.TextRun({ children: [X.PageNumber.TOTAL_PAGES], color: HEX.steel, size: 14, font: FONT })] : []) })] });
      return {
        properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, right: 1134, bottom: 1021, left: 1134, header: 454, footer: 454 }, pageNumbers: { start: 1 } } },
        headers: { default: header }, footers: { default: footer }, children: kids
      };
    });
    var d = new X.Document({ creator: env.settings.org.name, title: T('Keuringsrapport valbeveiliging'), styles: { default: { document: { run: { font: FONT, size: 18 } } } }, sections: sections });
    return X.Packer.toBlob(d);
  }

  /* ---------- Excel ---------- */
  function buildXlsx(list, env) {
    var wb = new window.ExcelJS.Workbook(); wb.creator = env.settings.org.name; wb.created = new Date();
    var o = env.settings.org;
    function sheet(name, title, cols) {
      var ws = wb.addWorksheet(T(name), { views: [{ state: 'frozen', ySplit: 5, showGridLines: false }], pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
      ws.columns = cols.map(function (c) { return { width: c[1] }; });
      for (var r = 1; r <= 3; r++) for (var c = 1; c <= cols.length; c++) ws.getCell(r, c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + HEX.ink } };
      ws.getRow(1).height = 22; ws.getRow(2).height = 16; ws.getRow(3).height = 16; ws.getRow(4).height = 6;
      ws.getCell('B1').value = 'NORTHGUARD INSPECTION'; ws.getCell('B1').font = { name: 'Arial', bold: true, size: 15, color: { argb: 'FFFFFFFF' } };
      ws.getCell('B2').value = T(title); ws.getCell('B2').font = { name: 'Arial', bold: true, size: 10, color: { argb: 'FF3FBF97' } };
      ws.getCell('B3').value = [o.name, o.address, o.zipcity, o.phone, o.email, o.kvk ? T('KvK') + ' ' + o.kvk : ''].filter(Boolean).join('  |  '); ws.getCell('B3').font = { name: 'Arial', size: 8, color: { argb: 'FFC9D2D6' } };
      for (var c2 = 1; c2 <= cols.length; c2++) ws.getCell(4, c2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + HEX.acc } };
      var img = wb.addImage({ base64: window.NG_LOGO, extension: 'png' });
      ws.addImage(img, { tl: { col: 0.12, row: 0.12 }, ext: { width: 46, height: 49 } });
      var hr = ws.getRow(5); hr.height = 20;
      cols.forEach(function (c, i) { var cl = hr.getCell(i + 1); cl.value = c[2] ? c[0] : T(c[0]); cl.font = { name: 'Arial', bold: true, size: 9, color: { argb: 'FFFFFFFF' } }; cl.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + HEX.slate } }; cl.alignment = { vertical: 'middle', wrapText: true }; });
      ws.autoFilter = { from: { row: 5, column: 1 }, to: { row: 5, column: cols.length } };
      return ws;
    }
    function addRow(ws, vals, colorAt, hex) {
      var row = ws.addRow(vals);
      row.eachCell({ includeEmpty: true }, function (cl, i) {
        cl.font = { name: 'Arial', size: 9 }; cl.alignment = { vertical: 'top', wrapText: true };
        cl.border = { bottom: { style: 'thin', color: { argb: 'FF' + HEX.line } } };
        if (i === colorAt && hex) cl.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FF' + hex } };
      });
      return row;
    }
    function d(iso) { if (!iso) return null; var p = iso.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }

    var ws1 = sheet('Keuringsregister', 'Keuringsregister persoonlijke valbeveiliging', [['Registratienr.', 9], ['Status', 11], ['Opdrachtgever', 24], ['Set / ref.', 11], ['Soort middel', 22], ['Merk', 12], ['Model', 18], ['Serienummer', 14], ['Productie', 10], ['Gebruiker', 18], ['Normen', 34], ['Keuringsdatum', 13], ['Oordeel', 14], ['Volgende keuring', 13], ['Keurmeester', 16], [code('G'), 5, 1], [code('O'), 5, 1], [code('TC'), 5, 1], [code('A'), 5, 1], ['Opmerkingen', 40]]);
    ws1.getColumn(1).width = 16;
    var ws2 = sheet('Bevindingen', 'Bevindingen per controlepunt', [['Registratienr.', 16], ['Serienummer', 14], ['Soort middel', 22], ['Onderdeel', 28], ['Nr.', 6], ['Controlepunt', 52], ['Resultaat', 16], ['Opmerking', 44]]);
    list.forEach(function (rec) {
      var v = view(rec, env), it = rec.item;
      var row = addRow(ws1, [v.certNo, T(v.final ? 'Definitief' : 'Concept'), rec.customer.name, rec.setNo, v.typeName, it.brand, it.model, it.serial, fmtMonth(it.prodDate), it.user,
        v.norms.map(function (n) { return n.ref; }).join(', '), d(rec.inspDate), v.ok ? T('Goedgekeurd') : v.nok ? T('Afgekeurd') : '', v.nok ? null : d(rec.nextDate), rec.inspector,
        v.counts.G, v.counts.O, v.counts.TC, v.counts.A, rec.remarks], 13, v.ok ? HEX.acc : HEX.red);
      row.getCell(12).numFmt = 'dd-mm-yyyy'; row.getCell(14).numFmt = 'dd-mm-yyyy'; row.getCell(12).alignment = row.getCell(14).alignment = { horizontal: 'left', vertical: 'top' };
      v.groups.forEach(function (g) { g.items.forEach(function (c) {
        addRow(ws2, [v.certNo, it.serial, v.typeName, g.title, c.nr, c.label, c.r ? resLabel(c.r) : '', c.note], 7, RES_HEX[c.r]);
      }); });
    });
    var ws3 = sheet('Normen', 'Normen en kader', [['Norm', 16], ['Editie', 16], ['Titel', 90]]);
    env.norms.forEach(function (n) { addRow(ws3, [normCode(n.code), n.edition, T(n.title)]); });
    D.FRAMEWORK.forEach(function (f) { addRow(ws3, [T('Kader'), '', T(f)]); });
    return wb.xlsx.writeBuffer().then(function (buf) { return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); });
  }

  /* ---------- publieke API ---------- */
  // Handtekening-afmetingen vooraf bepalen (jsPDF en Word hebben de verhouding nodig).
  function prep(list) {
    return Promise.all(list.map(function (r) {
      var c = Object.assign({}, r);
      return Promise.all([r.signature ? imgSize(r.signature) : null, r.custSignature ? imgSize(r.custSignature) : null]).then(function (d) { c.sigDim = d[0]; c.custSigDim = d[1]; return c; });
    }));
  }
  window.NGX = {
    view: view, fmtDate: fmtDate, stickerPng: stickerPng, code: code, resLabel: resLabel, qrText: qrText,
    report: function (list, env) { return prep(list).then(function (l) { buildReport(l, env).save(fileBase(l, env, T('Keuringsrapport')) + '.pdf'); }); },
    certificate: function (list, env) { return prep(list).then(function (l) { return buildCertificates(l, env).then(function (doc) { doc.save(fileBase(l, env, T('Certificaat')) + '.pdf'); }); }); },
    stickerFile: function (rec, env) { return sticker(rec, env).then(function (cv) { return new Promise(function (res) { cv.toBlob(function (b) { download(b, fileBase([rec], env, T('Keuringssticker')) + '.png'); res(); }, 'image/png'); }); }); },
    stickerSheet: function (list, env) { return buildStickerSheet(list, env).then(function (doc) { doc.save(fileBase(list, env, T('Stickervel')) + '.pdf'); }); },
    word: function (list, env) { return prep(list).then(function (l) { return buildDocx(l, env).then(function (b) { download(b, fileBase(l, env, T('Keuringsrapport')) + '.docx'); }); }); },
    excel: function (list, env) { return buildXlsx(list, env).then(function (b) { download(b, fileBase(list, env, T('Keuringsregister')) + '.xlsx'); }); },
    download: download
  };
})();
