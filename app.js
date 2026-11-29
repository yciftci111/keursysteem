/* Northguard Inspection – keuringssysteem valbeveiliging (formulier, register, instellingen). */
(function () {
  'use strict';
  var D = window.NG_DATA, X = window.NGX, KEY = 'ngi.keuringssysteem.v1', T = window.T, TF = window.TF, L = window.NG_LANG;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function addMonths(iso, n) {
    if (!iso) return ''; var p = iso.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1 + n, 1));
    var last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + Math.min(p[2], last)).slice(-2);
  }
  function get(o, path) { return path.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function set(o, path, v) { var ks = path.split('.'), l = ks.pop(); ks.reduce(function (a, k) { return a[k] = a[k] || {}; }, o)[l] = v; }

  /* ---------- opslag ---------- */
  var DEFAULTS = {
    org: { name: 'Northguard Inspection B.V.', address: 'Hongkongstraat 47', zipcity: '3047 BR Rotterdam', phone: '+31 10 313 89 10', email: 'info@northguardbv.nl', kvk: '42164007', web: 'www.northguardbv.nl' },
    inspector: '', inspectorQual: '', signature: '', interval: 12, prefix: 'NGI', publicUrl: ''
  };
  var db = { settings: clone(DEFAULTS), inspections: [], normOverrides: {}, seq: {} };
  var storageOk = true;
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) { var p = JSON.parse(raw); db.settings = Object.assign(clone(DEFAULTS), p.settings || {}); db.settings.org = Object.assign(clone(DEFAULTS.org), (p.settings || {}).org || {}); db.inspections = p.inspections || []; db.normOverrides = p.normOverrides || {}; db.seq = p.seq || {}; }
  } catch (e) { storageOk = false; }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
    catch (e) { storageOk = false; toast('Opslaan in deze browser is niet gelukt. Maak een back-up via Instellingen.', true); return false; }
  }
  function norms() { return D.NORMS.map(function (n) { return Object.assign({}, n, db.normOverrides[n.id] || {}); }); }
  function publicUrl() { // basisadres voor de QR-link naar de controlepagina (v.html)
    var u = (db.settings.publicUrl || '').trim();
    if (!u && /^https?:$/.test(location.protocol)) u = location.href.replace(/[#?].*$/, '').replace(/[^\/]*$/, '');
    if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u;
    if (u && !/\/$/.test(u)) u += '/';
    return u;
  }
  function env() { return { settings: db.settings, norms: norms(), publicUrl: publicUrl() }; }
  function typeById(id) { return D.TYPES.filter(function (t) { return t.id === id; })[0] || D.TYPES[0]; }

  function toast(msg, err) { var t = $('#toast'); t.textContent = L.quiet(msg); t.className = 'show' + (err ? ' err' : ''); clearTimeout(toast.t); toast.t = setTimeout(function () { t.className = ''; }, err ? 6000 : 3200); }

  /* ---------- keuring (model) ---------- */
  var cur = null;
  function defaultNorms(typeId) { var cat = {}; norms().forEach(function (n) { cat[n.id] = n; }); return typeById(typeId).norms.map(function (id) { return { id: id, edition: cat[id].edition }; }); }
  function newRecord(base) {
    var s = db.settings, d = today();
    var r = {
      id: uid(), status: 'concept', certNo: '', setNo: '', kind: 'Periodieke keuring',
      customer: { name: '', address: '', zipcity: '', contact: '', location: '' },
      item: { typeId: 'harnas', brand: '', model: '', serial: '', internalId: '', prodDate: '', lifeYears: '', firstUse: '', user: '' },
      norms: defaultNorms('harnas'), checks: {}, remarks: '', verdict: '',
      inspDate: d, nextDate: addMonths(d, s.interval), inspector: s.inspector, inspectorQual: s.inspectorQual, signature: '', custSigName: '', custSignature: '', custSigDate: ''
    };
    if (base) { r.customer = clone(base.customer); r.setNo = base.setNo; r.kind = base.kind; r.inspDate = base.inspDate; r.nextDate = base.nextDate; r.inspector = base.inspector; r.inspectorQual = base.inspectorQual; }
    return r;
  }
  function nextCertNo(dateIso) {
    var y = (dateIso || today()).slice(0, 4); db.seq[y] = (db.seq[y] || 0) + 1;
    return db.settings.prefix + '-' + y + '-' + ('000' + db.seq[y]).slice(-4);
  }
  function lifeEnd(r) { // laatste maand van de levensduur, als "JJJJ-MM"
    var y = parseFloat(r.item.lifeYears); if (!r.item.prodDate || !y) return '';
    var p = r.item.prodDate.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1 + Math.round(y * 12), 1));
    return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2);
  }
  function assess(r) {
    var v = X.view(r, env()), c = v.counts, issues = [], warns = [];
    if (!r.customer.name) issues.push(T('Bedrijfsnaam van de opdrachtgever ontbreekt.'));
    if (!r.item.brand && !r.item.model) issues.push(T('Merk of model van het middel ontbreekt.'));
    if (!r.item.serial) issues.push(T('Serienummer ontbreekt.'));
    if (!r.inspDate) issues.push(T('Keuringsdatum ontbreekt.'));
    if (!r.inspector) issues.push(T('Naam van de keurmeester ontbreekt.'));
    if (!r.norms.length) issues.push(T('Er is geen norm geselecteerd.'));
    if (c.open) issues.push(TF('Nog niet beoordeelde controlepunten: {0}.', c.open));
    var noNote = 0; v.groups.forEach(function (g) { g.items.forEach(function (i) { if ((i.r === 'O' || i.r === 'TC' || i.r === 'A') && !i.note.trim()) noNote++; }); });
    if (noNote) issues.push(TF('Punten met een opmerking, te controleren of afgekeurd zonder toelichting: {0}.', noNote));
    if (c.TC && r.verdict === 'OK') issues.push(T('Er staan nog punten op "te controleren". Handel die eerst af voordat u goedkeurt.'));
    if (c.A && r.verdict === 'OK') issues.push(T('Er is een controlepunt afgekeurd; het eindoordeel kan dan niet "goedgekeurd" zijn.'));
    if (!r.verdict) issues.push(T('Het eindoordeel is nog niet gekozen.'));
    var end = lifeEnd(r), endTxt = end ? end.split('-').reverse().join('-') : '';
    if (end && r.inspDate && r.inspDate.slice(0, 7) > end) {
      (r.verdict === 'OK' ? issues : warns).push(TF('De levensduur volgens fabrikant is verstreken ({0}). Het middel moet worden afgekeurd.', endTxt));
    } else if (end && r.nextDate && r.verdict !== 'AFKEUR' && r.nextDate.slice(0, 7) > end) {
      warns.push(TF('De levensduur eindigt in {0}, vóór de volgende keuringsdatum. Vermeld dit in de opmerkingen of vervroeg de datum.', endTxt));
    }
    if (r.verdict === 'OK' && !r.nextDate) issues.push(T('Datum volgende keuring ontbreekt.'));
    return { v: v, issues: issues, warns: warns, suggest: c.A ? 'AFKEUR' : (!c.open && !c.TC ? 'OK' : '') };
  }

  /* ---------- formulier ---------- */
  function field(label, path, o) {
    o = o || {}; var v = get(cur, path), t = o.type || 'text';
    var attrs = ' data-k="' + path + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.list ? ' list="' + o.list + '"' : '') + (o.extra || '');
    var inp = t === 'select'
      ? '<select' + attrs + '>' + o.options.map(function (op) { return '<option value="' + esc(op[0]) + '"' + (op[0] === v ? ' selected' : '') + '>' + esc(op[1]) + '</option>'; }).join('') + '</select>'
      : t === 'textarea' ? '<textarea' + attrs + '>' + esc(v) + '</textarea>'
      : '<input type="' + t + '"' + attrs + ' value="' + esc(v) + '">';
    return '<label class="f' + (o.cls ? ' ' + o.cls : '') + '"><span>' + esc(label) + (o.opt ? ' <em>' + esc(o.opt) + '</em>' : '') + '</span>' + inp + '</label>';
  }

  function renderForm() {
    if (!cur) cur = newRecord();
    if (cur.status !== 'final' && !cur.inspector) { cur.inspector = db.settings.inspector; cur.inspectorQual = db.settings.inspectorQual; }
    var r = cur, type = typeById(r.item.typeId), locked = r.status === 'final', saved = db.inspections.some(function (i) { return i.id === r.id; });
    var cat = norms(), sel = {}; r.norms.forEach(function (n) { sel[n.id] = n; });
    var normIds = type.norms.concat(type.optional);
    cat.forEach(function (n) { if (sel[n.id] && normIds.indexOf(n.id) < 0) normIds.push(n.id); });
    var byId = {}; cat.forEach(function (n) { byId[n.id] = n; });
    var customers = {}; db.inspections.forEach(function (i) { if (i.customer.name) customers[i.customer.name] = i.customer; });

    var h = '';
    h += '<div class="page-head"><div><span class="eyebrow">' + esc(type.name) + '</span><h1>' + (locked ? T('Keuring') + ' ' + esc(r.certNo) : saved ? 'Keuring bewerken' : 'Nieuwe keuring') + '</h1></div>' +
      '<div class="actions"><span class="status-pill ' + (locked ? (r.verdict === 'AFKEUR' ? 'rejected' : 'final') : '') + '">' + (locked ? (r.verdict === 'AFKEUR' ? 'Definitief – afgekeurd' : 'Definitief – goedgekeurd') : T('Concept') + (r.certNo ? ' ' + esc(r.certNo) : '')) + '</span>' +
      '<button class="btn small" type="button" data-act="new">Nieuwe keuring</button></div></div>';
    h += '<fieldset id="formFs"' + (locked ? ' disabled' : '') + '>';

    h += '<div class="cols"><div class="card"><h2>Opdrachtgever</h2><div class="grid">' +
      field('Bedrijfsnaam', 'customer.name', { cls: 'span2', list: 'dlCustomers' }) +
      field('Adres', 'customer.address', { cls: 'span2' }) +
      field('Postcode en plaats', 'customer.zipcity') + field('Contactpersoon', 'customer.contact', { opt: 'optioneel' }) +
      field('Locatie keuring', 'customer.location', { opt: 'optioneel' }) + field('Set of referentie', 'setNo', { opt: 'optioneel', ph: 'bijv. SET 4' }) +
      '</div><datalist id="dlCustomers">' + Object.keys(customers).map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist></div>';

    h += '<div class="card"><h2>Keuringsobject</h2><div class="grid">' +
      field('Soort middel', 'item.typeId', { type: 'select', cls: 'span2', options: D.TYPES.map(function (t) { return [t.id, t.name]; }) }) +
      field('Merk', 'item.brand') + field('Model of type', 'item.model') +
      field('Serienummer', 'item.serial') + field('Intern nummer', 'item.internalId', { opt: 'optioneel' }) +
      field('Productiedatum', 'item.prodDate', { type: 'month', opt: 'maand en jaar' }) + field('Levensduur fabrikant', 'item.lifeYears', { type: 'number', opt: 'jaren', extra: ' min="1" max="30" step="1"', ph: 'zie gebruiksaanwijzing' }) +
      field('In gebruik sinds', 'item.firstUse', { type: 'date', opt: 'optioneel' }) + field('Gebruiker', 'item.user', { opt: 'optioneel', ph: 'wordt geregistreerd bij uitgifte' }) +
      '</div></div></div>';

    h += '<div class="card"><h2>Keuring</h2><div class="grid g4">' +
      field('Soort keuring', 'kind', { type: 'select', options: ['Periodieke keuring', 'Keuring vóór eerste ingebruikname', 'Herkeuring na herstel', 'Buitengewone keuring na incident'].map(function (k) { return [k, k]; }) }) +
      field('Keuringsdatum', 'inspDate', { type: 'date' }) + field('Volgende keuring vóór', 'nextDate', { type: 'date' }) + field('Keurmeester', 'inspector') +
      '</div></div>';

    h += '<div class="card"><h2>Normen <small>Neem de editie over van het productlabel als die afwijkt van de vigerende editie.</small></h2><div class="normlist">' +
      normIds.map(function (id) {
        var n = byId[id], on = !!sel[id];
        return '<div class="normrow' + (on ? ' on' : '') + '"><input type="checkbox" data-norm="' + id + '"' + (on ? ' checked' : '') + ' aria-label="' + esc(n.code) + '">' +
          '<span class="code">' + esc(n.code) + '</span><input type="text" data-normed="' + id + '" value="' + esc(on ? sel[id].edition : n.edition) + '" aria-label="' + T('Editie') + ' ' + esc(n.code) + '"' + (on ? '' : ' disabled') + '>' +
          '<span class="ttl">' + esc(n.title) + '</span></div>';
      }).join('') + '</div><ul class="framework">' + D.FRAMEWORK.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div>';

    h += '<div class="card"><h2>Bevindingen <span class="legend">' + ['G', 'O', 'TC', 'A'].map(function (k) { return '<span><b>' + X.code(k) + '</b> ' + X.resLabel(k).toLowerCase() + '</span>'; }).join('') + '<span><b>' + X.code('NVT') + '</b></span></span></h2>';
    type.groups.forEach(function (g, gi) {
      h += '<div class="chkgroup"><h3><span>' + (gi + 1) + '. ' + esc(T(g.title)) + '</span><button type="button" data-allgood="' + gi + '">Alles goed</button></h3>';
      g.items.forEach(function (it) {
        var c = r.checks[it[0]] || {};
        h += '<div class="chk" data-row="' + it[0] + '"><div class="q"><b>' + esc(it[1]) + '</b>' + (it[2] ? '<small>' + esc(it[2]) + '</small>' : '') + '</div>' +
          '<div class="seg" role="radiogroup" aria-label="' + esc(it[1]) + '">' + ['G', 'O', 'TC', 'A', 'NVT'].map(function (k) {
            return '<label><input type="radio" name="r_' + it[0] + '" value="' + k + '" data-chk="' + it[0] + '"' + (c.r === k ? ' checked' : '') + '><span title="' + D.RESULTS[k].label + '">' + X.code(k) + '</span></label>';
          }).join('') + '</div>' +
          '<input type="text" data-note="' + it[0] + '" value="' + esc(c.note) + '" placeholder="Toelichting" aria-label="' + T('Toelichting') + ': ' + esc(T(it[1])) + '"></div>';
      });
      h += '</div>';
    });
    h += '</div>';

    h += '<div class="card"><h2>Opmerkingen en advies</h2>' + field('Bevindingen, herstel- of vervangingsadvies', 'remarks', { type: 'textarea', opt: 'optioneel' }) + '</div>';
    h += '<div class="card"><h2>Eindoordeel</h2><div id="verdictBox"></div></div>';
    h += '<div class="card"><h2>Ondertekening <small>Teken met vinger, pen of muis in het vak.</small></h2><div class="sigcols">' +
      '<div><h3>Keurmeester</h3><canvas class="sigpad" id="padInsp" width="840" height="300" aria-label="Tekenveld handtekening keurmeester"></canvas>' +
      '<div class="actions"><button type="button" class="btn small" data-sig="clearInsp">Wissen</button>' + (db.settings.signature ? '<button type="button" class="btn small" data-sig="useSaved">Opgeslagen handtekening gebruiken</button>' : '') + '</div>' +
      (db.settings.signature ? '<p class="muted small">Laat u het vak leeg, dan wordt bij afronden de handtekening uit Instellingen gebruikt.</p>' : '') + '</div>' +
      '<div><h3>Opdrachtgever, voor ontvangst</h3><canvas class="sigpad" id="padCust" width="840" height="300" aria-label="Tekenveld handtekening opdrachtgever"></canvas>' +
      '<div class="actions"><button type="button" class="btn small" data-sig="clearCust">Wissen</button></div>' + field('Naam ondertekenaar', 'custSigName', { opt: 'optioneel' }) + '</div>' +
      '</div></div>';
    h += '</fieldset>';

    if (saved) {
      h += '<div class="card"><h2>Documenten <small>' + (locked ? T('Registratienummer') + ' ' + esc(r.certNo) : 'Concept: documenten krijgen een watermerk. Certificaat en sticker komen beschikbaar na afronden.') + '</small></h2><div class="exports">' +
        '<div class="x"><h3>Keuringsrapport</h3><p>Volledig rapport met alle controlepunten, normen en eindoordeel.</p><div class="actions"><button class="btn small dark" data-exp="report">PDF</button><button class="btn small" data-exp="word">Word</button><button class="btn small" data-exp="excel">Excel</button></div></div>' +
        '<div class="x"><h3>' + (r.verdict === 'AFKEUR' ? 'Verklaring van afkeur' : 'Certificaat') + '</h3><p>Eén pagina met oordeel, normen, sticker, QR-code en ondertekening.</p><div class="actions"><button class="btn small primary" data-exp="certificate"' + (locked ? '' : ' disabled') + '>Certificaat PDF</button></div></div>' +
        '<div class="x"><h3>Keuringssticker</h3>' + (locked ? '<img class="sticker-prev" id="stickerPrev" alt="Voorbeeld van de keuringssticker">' : '<p>Sticker van 60 × 40 mm met registratienummer, datum en QR-code.</p>') + '<div class="actions"><button class="btn small primary" data-exp="stickerFile"' + (locked ? '' : ' disabled') + '>Sticker PNG</button><button class="btn small" data-exp="stickerSheet"' + (locked ? '' : ' disabled') + '>Stickervel PDF</button></div></div>' +
        '</div></div>';
    }

    h += '<div class="actionbar"><div class="actions">' +
      (locked ? '<button class="btn" data-act="reopen">Heropenen voor wijziging</button>' : '<button class="btn" data-act="save">Concept opslaan</button><button class="btn primary" data-act="finalize">Keuring afronden</button>') +
      '</div><div class="actions"><button class="btn" data-act="nextitem" title="Nieuwe keuring met dezelfde opdrachtgever, set en datum">Volgend middel, zelfde klant</button></div></div>';

    $('#view-form').innerHTML = h;
    L.apply($('#view-form'));
    makePad($('#padInsp'), r.signature, function (u) { cur.signature = u; }, locked);
    makePad($('#padCust'), r.custSignature, function (u) { cur.custSignature = u; cur.custSigDate = u ? today() : ''; }, locked);
    refreshVerdict();
    if (locked && saved) X.stickerPng(r, env()).then(function (u) { var i = $('#stickerPrev'); if (i) i.src = u; });
  }

  function refreshVerdict() {
    var a = assess(cur), c = a.v.counts, r = cur, locked = r.status === 'final';
    var h = '<div class="summary">' + ['G', 'O', 'TC', 'A', 'NVT'].map(function (k) { return '<span>' + X.code(k) + ' ' + c[k] + '</span>'; }).join('') + '<span>' + T('Open') + ' ' + c.open + '</span></div>';
    h += '<div class="verdict">' +
      '<label class="ok"><input type="radio" name="verdict" value="OK" data-verdict' + (r.verdict === 'OK' ? ' checked' : '') + (c.A ? ' disabled' : '') + '><b>Goedgekeurd</b><small>Dit product is geschikt voor gebruik</small></label>' +
      '<label class="nok"><input type="radio" name="verdict" value="AFKEUR" data-verdict' + (r.verdict === 'AFKEUR' ? ' checked' : '') + '><b>Afgekeurd</b><small>Dit product is niet geschikt voor gebruik</small></label></div>';
    if (!locked) {
      if (a.issues.length) h += '<div class="notice"><b>Nog te doen voordat u kunt afronden</b><ul>' + a.issues.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></div>';
      else h += '<div class="notice ok">Alle gegevens zijn compleet. U kunt de keuring afronden.</div>';
    }
    a.warns.forEach(function (w) { h += '<div class="notice err">' + esc(w) + '</div>'; });
    $('#verdictBox').innerHTML = h; L.apply($('#verdictBox'));
    $$('.chk').forEach(function (row) { var ch = r.checks[row.dataset.row] || {}; row.classList.toggle('need-note', (ch.r === 'O' || ch.r === 'TC' || ch.r === 'A') && !(ch.note || '').trim()); });
  }

  function saveCur(silent) {
    var i = db.inspections.findIndex(function (x) { return x.id === cur.id; });
    cur.updated = new Date().toISOString();
    if (i < 0) db.inspections.unshift(clone(cur)); else db.inspections[i] = clone(cur);
    var ok = persist(); updateCount();
    if (ok && !silent) toast('Keuring opgeslagen.');
    return ok;
  }

  $('#view-form').addEventListener('input', function (e) {
    var t = e.target, r = cur;
    if (t.dataset.k) {
      set(r, t.dataset.k, t.value);
      if (t.dataset.k === 'inspDate') { r.nextDate = addMonths(r.inspDate, db.settings.interval); var nd = $('[data-k="nextDate"]'); if (nd) nd.value = r.nextDate; }
      if (t.dataset.k === 'customer.name') { var known = db.inspections.filter(function (i) { return i.customer.name === t.value; })[0]; if (known && !r.customer.address) { r.customer = clone(known.customer); renderForm(); return; } }
    } else if (t.dataset.note) { (r.checks[t.dataset.note] = r.checks[t.dataset.note] || {}).note = t.value; }
    else if (t.dataset.normed) { var n = r.norms.filter(function (x) { return x.id === t.dataset.normed; })[0]; if (n) n.edition = t.value; }
    else return;
    refreshVerdict();
  });
  $('#view-form').addEventListener('change', function (e) {
    var t = e.target, r = cur;
    if (t.dataset.k === 'item.typeId') { r.norms = defaultNorms(t.value); r.checks = {}; r.verdict = ''; renderForm(); return; }
    if (t.dataset.chk) { (r.checks[t.dataset.chk] = r.checks[t.dataset.chk] || {}).r = t.value; if (t.value === 'A') r.verdict = 'AFKEUR'; refreshVerdict(); return; }
    if (t.dataset.verdict != null) { r.verdict = t.value; refreshVerdict(); return; }
    if (t.dataset.norm) {
      var id = t.dataset.norm, row = t.closest('.normrow'), ed = $('[data-normed]', row);
      if (t.checked) r.norms.push({ id: id, edition: ed.value }); else r.norms = r.norms.filter(function (x) { return x.id !== id; });
      ed.disabled = !t.checked; row.classList.toggle('on', t.checked); refreshVerdict();
    }
  });
  $('#view-form').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var r = cur;
    if (b.dataset.allgood != null) {
      typeById(r.item.typeId).groups[+b.dataset.allgood].items.forEach(function (it) { var c = r.checks[it[0]] = r.checks[it[0]] || {}; if (!c.r) c.r = 'G'; });
      renderForm(); return;
    }
    if (b.dataset.sig) {
      if (b.dataset.sig === 'clearInsp') r.signature = '';
      else if (b.dataset.sig === 'clearCust') { r.custSignature = ''; r.custSigDate = ''; }
      else if (b.dataset.sig === 'useSaved') r.signature = db.settings.signature;
      renderForm(); $('#padInsp').scrollIntoView({ block: 'center' }); return;
    }
    var act = b.dataset.act;
    if (act === 'new') { cur = newRecord(); renderForm(); window.scrollTo(0, 0); }
    else if (act === 'save') { if (saveCur()) renderForm(); }
    else if (act === 'finalize') {
      var a = assess(r);
      if (a.issues.length) { toast('De keuring is nog niet compleet. Zie de lijst bij Eindoordeel.', true); $('#verdictBox').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      if (!r.signature && !db.settings.signature && !confirm(T('Er is nog geen handtekening van de keurmeester gezet. Toch afronden zonder handtekening?'))) return;
      if (!r.certNo) r.certNo = nextCertNo(r.inspDate);
      r.status = 'final'; r.signature = r.signature || db.settings.signature || ''; r.inspectorQual = r.inspectorQual || db.settings.inspectorQual; r.finalized = new Date().toISOString();
      if (r.verdict === 'AFKEUR') r.nextDate = '';
      if (saveCur(true)) { toast(T('Keuring afgerond:') + ' ' + r.certNo); renderForm(); }
    }
    else if (act === 'reopen') { if (confirm(TF('Keuring {0} heropenen? Het registratienummer blijft behouden; eerder gedownloade documenten zijn daarna mogelijk niet meer actueel.', r.certNo))) { r.status = 'concept'; saveCur(true); renderForm(); } }
    else if (act === 'nextitem') { if (r.status !== 'final' && (r.customer.name || r.item.serial)) saveCur(true); cur = newRecord(r); renderForm(); window.scrollTo(0, 0); toast('Nieuwe keuring voor dezelfde opdrachtgever.'); }
    else if (b.dataset.exp) { if (r.status !== 'final') saveCur(true); runExport(b.dataset.exp, [clone(r)], b); }
  });

  function runExport(kind, list, btn) {
    if (!list.length) { toast('Selecteer eerst een of meer keuringen.', true); return; }
    if (btn) btn.disabled = true;
    var p;
    try { p = kind === 'stickerFile' ? X.stickerFile(list[0], env()) : X[kind](list, env()); } catch (err) { p = Promise.reject(err); }
    p.then(function () { toast('Document is aangemaakt.'); }).catch(function (err) { console.error(err); toast(T('Het document kon niet worden aangemaakt:') + ' ' + (err && err.message || err), true); }).then(function () { if (btn) btn.disabled = false; });
  }

  /* ---------- register ---------- */
  var regSel = {}, regQuery = '';
  function expiry(r) {
    if (r.status !== 'final') return '<span class="tag">Concept</span>';
    if (r.verdict === 'AFKEUR') return '<span class="tag nok">Afgekeurd</span>';
    var t = today(); if (r.nextDate < t) return '<span class="tag nok">Verlopen</span>';
    if (r.nextDate < addMonths(t, 1)) return '<span class="tag warn">Verloopt binnen 1 maand</span>';
    return '<span class="tag ok">Geldig</span>';
  }
  function regRows() {
    var q = regQuery.toLowerCase();
    return db.inspections.filter(function (r) { return !q || [r.certNo, r.customer.name, r.setNo, r.item.brand, r.item.model, r.item.serial, r.item.user, r.inspector].join(' ').toLowerCase().indexOf(q) >= 0; });
  }
  function renderRegister() {
    var rows = regRows(), n = Object.keys(regSel).filter(function (k) { return regSel[k]; }).length;
    var h = '<div class="page-head"><div><span class="eyebrow">Digitaal keuringsregister</span><h1>Register</h1></div><div class="actions"><button class="btn primary" data-reg="new">Nieuwe keuring</button></div></div>';
    h += '<div class="toolbar"><input type="search" id="regSearch" placeholder="Zoek op nummer, klant, serienummer…" value="' + esc(regQuery) + '" aria-label="Zoeken in register">' +
      '<span class="muted" id="selCount">' + n + ' ' + T('geselecteerd') + '</span>' +
      '<button class="btn small dark" data-bulk="report">Rapporten PDF</button><button class="btn small" data-bulk="word">Word</button><button class="btn small" data-bulk="excel">Excel</button>' +
      '<button class="btn small primary" data-bulk="certificate">Certificaten PDF</button><button class="btn small" data-bulk="stickerSheet">Stickervel PDF</button></div>';
    if (!db.inspections.length) h += '<div class="card empty">Nog geen keuringen vastgelegd. Start met <b>Nieuwe keuring</b>.</div>';
    else {
      h += '<div class="tablewrap"><table class="reg"><thead><tr><th><input type="checkbox" id="regAll" aria-label="Alles selecteren"></th><th>Registratienr.</th><th>Datum</th><th>Opdrachtgever</th><th>Middel</th><th>Serienr.</th><th>Volgende keuring</th><th>Status</th><th></th></tr></thead><tbody>';
      rows.forEach(function (r) {
        var t = typeById(r.item.typeId);
        h += '<tr><td><input type="checkbox" data-sel="' + r.id + '"' + (regSel[r.id] ? ' checked' : '') + ' aria-label="' + esc(r.certNo || 'concept') + '"></td>' +
          '<td class="mono">' + esc(r.certNo || '–') + '</td><td class="nw">' + X.fmtDate(r.inspDate) + '</td><td data-u>' + esc(r.customer.name) + (r.setNo ? ' <span class="muted">· ' + esc(r.setNo) + '</span>' : '') + '</td>' +
          '<td>' + esc(T(t.short)) + ' <span class="muted" data-u>' + esc([r.item.brand, r.item.model].filter(Boolean).join(' ')) + '</span></td><td class="mono" data-u>' + esc(r.item.serial) + '</td>' +
          '<td class="nw">' + (r.verdict === 'AFKEUR' ? '–' : X.fmtDate(r.nextDate)) + '</td><td>' + expiry(r) + '</td>' +
          '<td><div class="actions"><button class="btn small" data-open="' + r.id + '">Openen</button><button class="btn small danger" data-del="' + r.id + '" aria-label="' + T('Verwijderen') + ' ' + esc(r.certNo || 'concept') + '">Verwijderen</button></div></td></tr>';
      });
      h += '</tbody></table>' + (rows.length ? '' : '<div class="empty">Geen keuringen gevonden voor deze zoekopdracht.</div>') + '</div>';
    }
    $('#view-register').innerHTML = h; L.apply($('#view-register'));
  }
  $('#view-register').addEventListener('input', function (e) { if (e.target.id === 'regSearch') { regQuery = e.target.value; renderRegister(); var s = $('#regSearch'); s.focus(); s.setSelectionRange(s.value.length, s.value.length); } });
  $('#view-register').addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'regAll') { regRows().forEach(function (r) { regSel[r.id] = t.checked; }); renderRegister(); $('#regAll').checked = t.checked; }
    else if (t.dataset.sel) { regSel[t.dataset.sel] = t.checked; $('#selCount').textContent = Object.keys(regSel).filter(function (k) { return regSel[k]; }).length + ' ' + T('geselecteerd'); }
  });
  $('#view-register').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.reg === 'new') { cur = newRecord(); show('form'); }
    else if (b.dataset.open) { cur = clone(db.inspections.filter(function (r) { return r.id === b.dataset.open; })[0]); show('form'); }
    else if (b.dataset.del) {
      var r = db.inspections.filter(function (x) { return x.id === b.dataset.del; })[0];
      if (confirm(TF('Keuring {0} van {1} definitief verwijderen? Dit kan niet ongedaan worden gemaakt.', r.certNo || '(concept)', r.customer.name || '?'))) {
        db.inspections = db.inspections.filter(function (x) { return x.id !== r.id; }); delete regSel[r.id]; if (cur && cur.id === r.id) cur = null; persist(); updateCount(); renderRegister();
      }
    }
    else if (b.dataset.bulk) {
      var list = db.inspections.filter(function (r) { return regSel[r.id]; }).map(clone), kind = b.dataset.bulk;
      if ((kind === 'certificate' || kind === 'stickerSheet') && list.some(function (r) { return r.status !== 'final'; })) {
        list = list.filter(function (r) { return r.status === 'final'; });
        if (!list.length) { toast('Certificaten en stickers zijn alleen beschikbaar voor afgeronde keuringen.', true); return; }
        toast('Concepten zijn overgeslagen.');
      }
      runExport(kind, list, b);
    }
  });

  /* ---------- normen ---------- */
  function renderNorms() {
    var h = '<div class="page-head"><div><span class="eyebrow">Stamgegevens</span><h1>Normen</h1></div><div class="actions"><button class="btn" data-nact="reset">Standaard herstellen</button></div></div>';
    h += '<div class="card"><p>Deze edities worden als standaard ingevuld bij een nieuwe keuring. Per keuring kunt u de editie nog aanpassen aan het productlabel: een middel blijft gecertificeerd volgens de editie die gold toen het in de handel werd gebracht.</p>' +
      '<p class="muted">Standaardlijst gecontroleerd op 29-11-2026 aan de hand van de geharmoniseerde normen onder Verordening (EU) 2016/425 en de NEN-catalogus. Controleer de lijst periodiek en pas een editie hier aan zodra een norm wordt herzien.</p>' +
      '<table class="plain"><thead><tr><th style="width:150px">Norm</th><th style="width:170px">Editie</th><th>Titel</th></tr></thead><tbody>' +
      norms().map(function (n) { return '<tr><td class="mono">' + esc(n.code) + '</td><td><input type="text" data-ned="' + n.id + '" value="' + esc(n.edition) + '" aria-label="Editie ' + esc(n.code) + '"></td><td><input type="text" data-ntitle="' + n.id + '" value="' + esc(n.title) + '" aria-label="Titel ' + esc(n.code) + '"></td></tr>'; }).join('') +
      '</tbody></table></div>';
    h += '<div class="card"><h2>Kader op elk document</h2><ul class="framework" style="margin-top:0">' + D.FRAMEWORK.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div>';
    $('#view-norms').innerHTML = h; L.apply($('#view-norms'));
  }
  $('#view-norms').addEventListener('change', function (e) {
    var t = e.target, id = t.dataset.ned || t.dataset.ntitle; if (!id) return;
    var o = db.normOverrides[id] = db.normOverrides[id] || {}; if (t.dataset.ned) o.edition = t.value.trim(); else o.title = t.value.trim();
    persist(); toast('Norm bijgewerkt.');
  });
  $('#view-norms').addEventListener('click', function (e) { var b = e.target.closest('[data-nact]'); if (b && confirm(T('Alle normen terugzetten naar de standaardlijst?'))) { db.normOverrides = {}; persist(); renderNorms(); } });

  /* ---------- instellingen ---------- */
  function renderSettings() {
    var s = db.settings, o = s.org;
    function f(label, key, val, opt) { return '<label class="f"><span>' + label + (opt ? ' <em>' + opt + '</em>' : '') + '</span><input type="text" data-s="' + key + '" value="' + esc(val) + '"></label>'; }
    var h = '<div class="page-head"><div><span class="eyebrow">Beheer</span><h1>Instellingen</h1></div></div>';
    if (!storageOk) h += '<div class="notice err">Deze browser staat lokaal opslaan niet toe. Keuringen gaan verloren bij het sluiten van de pagina; exporteer documenten direct.</div>';
    h += '<div class="cols"><div class="card"><h2>Keuringsinstantie</h2><div class="grid">' + f('Naam', 'org.name', o.name) + f('KvK-nummer', 'org.kvk', o.kvk) + f('Adres', 'org.address', o.address) + f('Postcode en plaats', 'org.zipcity', o.zipcity) + f('Telefoon', 'org.phone', o.phone) + f('E-mail', 'org.email', o.email) + '</div></div>';
    h += '<div class="card"><h2>Keurmeester</h2><div class="grid">' + f('Naam keurmeester', 'inspector', s.inspector) + f('Kwalificatie', 'inspectorQual', s.inspectorQual, 'bijv. deskundige PBM valbeveiliging') +
      f('Keuringsinterval', 'interval', s.interval, 'maanden') + f('Voorvoegsel registratienummer', 'prefix', s.prefix) + '</div>' +
      '<h3 style="margin-top:16px">Standaardhandtekening</h3>' +
      '<p class="muted" style="margin-top:6px">Teken hieronder of laad een afbeelding. Deze handtekening wordt gebruikt als de keurmeester bij de keuring zelf niet tekent.</p>' +
      '<canvas class="sigpad" id="sigpad" width="840" height="300" aria-label="Tekenveld handtekening"></canvas>' +
      '<div class="actions" style="margin-top:10px"><button class="btn small" data-sact="sigclear">Wissen</button><label class="btn small">Afbeelding laden<input type="file" id="sigfile" accept="image/png,image/jpeg" hidden></label></div></div></div>';
    var auto = publicUrl();
    h += '<div class="card"><h2>QR-code en controlepagina</h2><p>De QR-code op sticker en certificaat opent de controlepagina van dit systeem met de keuringsgegevens. Daarvoor moet het webadres bekend zijn waarop dit systeem online staat.</p>' +
      '<div class="grid"><label class="f span2"><span>Webadres van het systeem <em>bijv. https://gebruikersnaam.github.io/northguard-keuringen/</em></span><input type="text" data-s="publicUrl" value="' + esc(s.publicUrl) + '" placeholder="' + esc(auto || 'https://') + '"></label></div>' +
      '<div class="notice ' + (auto ? 'ok' : 'err') + '" style="margin:12px 0 0">' + (auto ? T('De QR-code verwijst naar:') + ' <span class="mono" data-u>' + esc(auto) + 'v.html</span>' : 'Er is nog geen webadres bekend, omdat het systeem lokaal is geopend. De QR-code bevat nu alleen tekst. Vul het webadres in zodra het systeem online staat.') + '</div></div>';
    h += '<div class="card"><h2>Back-up en gegevens</h2><p>' + TF('Alle keuringen staan alleen in deze browser op dit apparaat (aantal: {0}). Download regelmatig een back-up en bewaar die op een veilige plek. Met een back-up zet u het register ook over naar een ander apparaat.', db.inspections.length) + '</p>' +
      '<div class="actions"><button class="btn dark" data-sact="backup">Back-up downloaden</button><label class="btn">Back-up terugzetten<input type="file" id="restorefile" accept="application/json,.json" hidden></label><button class="btn danger" data-sact="wipe">Alles wissen</button></div></div>';
    $('#view-settings').innerHTML = h; L.apply($('#view-settings'));
    makePad($('#sigpad'), db.settings.signature, function (u) { db.settings.signature = u; persist(); if (u) toast('Handtekening opgeslagen.'); }, false);
  }
  // Tekenveld voor een handtekening (muis, vinger of pen). Geeft het resultaat door als PNG-data-URL.
  function makePad(cv, value, onChange, readOnly) {
    if (!cv) return;
    var x = cv.getContext('2d'), drawing = false, dirty = false;
    x.lineWidth = 4; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#141B1F';
    if (value) { var im = new Image(); im.onload = function () { var k = Math.min(cv.width / im.width, cv.height / im.height, 1.6); x.drawImage(im, (cv.width - im.width * k) / 2, (cv.height - im.height * k) / 2, im.width * k, im.height * k); }; im.src = value; }
    if (readOnly) { cv.classList.add('locked'); return; }
    function pos(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
    cv.addEventListener('pointerdown', function (e) { e.preventDefault(); drawing = true; try { cv.setPointerCapture(e.pointerId); } catch (err) {} var p = pos(e); x.beginPath(); x.moveTo(p[0], p[1]); });
    cv.addEventListener('pointermove', function (e) { if (!drawing) return; var p = pos(e); x.lineTo(p[0], p[1]); x.stroke(); dirty = true; });
    function end() { if (!drawing) return; drawing = false; if (dirty) { onChange(trimCanvas(cv)); dirty = false; } }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  }
  function trimCanvas(cv) { // transparante randen wegknippen
    var x = cv.getContext('2d'), d = x.getImageData(0, 0, cv.width, cv.height).data, l = cv.width, t = cv.height, r = 0, b = 0;
    for (var yy = 0; yy < cv.height; yy++) for (var xx = 0; xx < cv.width; xx++) if (d[(yy * cv.width + xx) * 4 + 3] > 8) { if (xx < l) l = xx; if (xx > r) r = xx; if (yy < t) t = yy; if (yy > b) b = yy; }
    if (r <= l || b <= t) return '';
    var o = document.createElement('canvas'); o.width = r - l + 16; o.height = b - t + 16; o.getContext('2d').drawImage(cv, l - 8, t - 8, o.width, o.height, 0, 0, o.width, o.height);
    return o.toDataURL('image/png');
  }
  $('#view-settings').addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.s) {
      var v = t.value.trim(); if (t.dataset.s === 'interval') { v = Math.max(1, Math.min(12, parseInt(v, 10) || 12)); t.value = v; }
      set(db.settings, t.dataset.s, v); persist(); $('#footOrg').textContent = db.settings.org.name; toast('Instelling opgeslagen.'); if (t.dataset.s === 'publicUrl') renderSettings();
    } else if (t.id === 'sigfile' && t.files[0]) {
      var fr = new FileReader(); fr.onload = function () { var im = new Image(); im.onload = function () { var c = document.createElement('canvas'), k = Math.min(1, 840 / im.width); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); db.settings.signature = c.toDataURL('image/png'); persist(); renderSettings(); toast('Handtekening opgeslagen.'); }; im.src = fr.result; }; fr.readAsDataURL(t.files[0]);
    } else if (t.id === 'restorefile' && t.files[0]) {
      var fr2 = new FileReader(); fr2.onload = function () {
        try {
          var p = JSON.parse(fr2.result); if (!p || !Array.isArray(p.inspections)) throw new Error('geen geldig back-upbestand');
          if (!confirm(TF('Back-up met {0} keuringen terugzetten? De huidige {1} keuringen in deze browser worden vervangen.', p.inspections.length, db.inspections.length))) return;
          db.inspections = p.inspections; db.seq = p.seq || {}; db.normOverrides = p.normOverrides || {}; if (p.settings) { db.settings = Object.assign(clone(DEFAULTS), p.settings); db.settings.org = Object.assign(clone(DEFAULTS.org), p.settings.org || {}); }
          cur = null; persist(); updateCount(); renderSettings(); toast('Back-up teruggezet.');
        } catch (err) { toast(T('Terugzetten is mislukt:') + ' ' + err.message, true); }
      }; fr2.readAsText(t.files[0]);
    }
  });
  $('#view-settings').addEventListener('click', function (e) {
    var b = e.target.closest('[data-sact]'); if (!b) return;
    if (b.dataset.sact === 'sigclear') { db.settings.signature = ''; persist(); renderSettings(); }
    else if (b.dataset.sact === 'backup') { X.download(new Blob([JSON.stringify(db, null, 1)], { type: 'application/json' }), 'Northguard_keuringsregister_backup_' + today() + '.json'); }
    else if (b.dataset.sact === 'wipe') { if (confirm(TF('Alle {0} keuringen en instellingen in deze browser wissen? Dit kan niet ongedaan worden gemaakt.', db.inspections.length)) && confirm(T('Weet u het zeker? Zonder back-up zijn de gegevens definitief weg.'))) { localStorage.removeItem(KEY); location.reload(); } }
  });

  /* ---------- navigatie ---------- */
  var renderers = { form: renderForm, register: renderRegister, norms: renderNorms, settings: renderSettings }, curView = 'form';
  function chrome() { L.apply(document.querySelector('.site-header')); L.apply(document.querySelector('.site-footer')); $('#langBtn').textContent = L.cur === 'en' ? 'NL' : 'EN'; $('#langBtn').setAttribute('aria-label', L.cur === 'en' ? 'Schakel naar Nederlands' : 'Switch to English'); document.documentElement.lang = L.cur; }
  $('#langBtn').addEventListener('click', function () { L.set(L.cur === 'en' ? 'nl' : 'en'); chrome(); renderers[curView](); });
  function show(view) {
    curView = view;
    ['form', 'register', 'norms', 'settings'].forEach(function (v) { $('#view-' + v).hidden = v !== view; });
    $$('.tabs button').forEach(function (b) { if (b.dataset.view === view) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    renderers[view](); window.scrollTo(0, 0);
  }
  function updateCount() { $('#regCount').textContent = db.inspections.length || ''; }
  document.querySelector('.site-header').addEventListener('click', function (e) { var b = e.target.closest('[data-view]'); if (b) { e.preventDefault(); show(b.dataset.view); } });

  $('#footOrg').textContent = db.settings.org.name;
  chrome(); updateCount(); show('form');
  window.NGApp = { db: db, env: env, show: show, open: function (r) { cur = r; show('form'); } };
})();
