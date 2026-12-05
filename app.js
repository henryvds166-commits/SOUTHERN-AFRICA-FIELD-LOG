(() => {
  'use strict';

  const CFG = window.APP_CONFIG || {};
  const STATUS_LABELS = {
    collection: 'In collection',
    propagating: 'Rooting',
    reference: 'Wishlist',
    deceased: 'Lost'
  };
  const DORMANCY_LABELS = {
    summer: 'Summer grower',
    winter: 'Winter grower',
    opportunistic: 'Opportunistic'
  };
  const LEGALITY_LABELS = {
    nursery: 'Nursery-propagated',
    permit: 'Wild-collected under permit',
    exchange: 'Collector exchange with paperwork',
    unknown: 'Unknown / no paperwork'
  };
  const POT_STATUSES = ['collection', 'propagating'];
  const MACRO_LABEL = 'Corona macro';

  const TAXONOMY_TYPOS = {
    'Stapelia bayllissii': 'Stapelia baylissii',
    'Stapelia longipedicelata': 'Stapelia longipedicellata',
    'Orbea abyensis': 'Orbea abayensis'
  };

  const SYNONYM_MAP = {
    'Caralluma frerei': 'Frerea indica',
    'Caralluma hexagona': 'Monolluma hexagona',
    'Caralluma vibratilis': 'Orbea vibratilis',
    'Huernia maccoyi': 'Huernia mccoyi',
    'Pectinaria asperiflora': 'Pectinaria articulata subsp. asperiflora',
    'Pectinaria borealis': 'Pectinaria articulata subsp. borealis',
    'Pectinaria namaquensis': 'Pectinaria articulata subsp. namaquensis',
    'Tromotriche longipes': 'Tromotriche pedunculata subsp. longipes',
    'Stapelia kougabergensis': 'Stapelia paniculata subsp. kougabergensis',
    'Stapelia scitula': 'Stapelia paniculata subsp. scitula',
    'Stapelia conformis': 'Stapelia grandiflora var. conformis',
    'Huernia echidnopsioides': 'Huernia longii subsp. echidnopsoides',
    'Huernia hystrix var. parvula': 'Huernia hystrix subsp. parvula'
  };

  const state = {
    plants: [],
    treatments: [],
    products: [],
    view: 'cards',
    favouritesOnly: false,
    hasPhotoOnly: false,
    treatmentsDueOnly: false,
    floweredThisYearOnly: false,
    showDuePanel: true,
    showLossPanel: false,
    expandedGenera: new Set(),
    lastUndo: null,
    db: null,
    waitingSw: null,
    codeSeq: 0,
    searchMode: 'exact',
    flowerTargetId: null,
    flowerShots: [],
    captureLabel: 'Flower face',
    eventPhotoTarget: null,
    labelPlants: [],
    labelOneId: null,
    scanStream: null,
    scanTimer: null
  };

  const $ = (id) => document.getElementById(id);

  // ---------- small utilities ----------
  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function uuid() {
    if (window.crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
  }

  const pad2 = (n) => String(n).padStart(2, '0');
  function localISO(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }
  // Local date (not UTC) so entries made after midnight in South Africa get the right day.
  function todayISO() { return localISO(new Date()); }
  function addDays(iso, days) {
    const d = iso ? new Date(iso + 'T12:00:00') : new Date();
    d.setDate(d.getDate() + Number(days));
    return localISO(d);
  }
  function fmtDate(iso) {
    if (!iso) return '';
    const d = new Date(iso + 'T12:00:00');
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(window.I18N && window.I18N.lang === 'af' ? 'af-ZA' : undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function parseBool(v) {
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0;
    return ['true', '1', 'yes', 'y', 'ja'].includes(String(v ?? '').trim().toLowerCase());
  }

  function safeImageUrl(url) {
    if (typeof url !== 'string') return '';
    return url.startsWith('data:image/') ? url : '';
  }

  function deriveGenus(name) {
    const first = String(name || '').trim().split(/\s+/)[0] || '';
    return first ? first[0].toUpperCase() + first.slice(1) : 'Unspecified';
  }

  const isPot = (p) => POT_STATUSES.includes(p.status);

  // ---------- fuzzy text matching ----------
  function normText(s) {
    return String(s ?? '')
      .toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/-/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\b(subsp|ssp|var|forma|cv)\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Optimal string alignment distance with an early exit when it exceeds max.
  function editDistance(a, b, max = 3) {
    if (a === b) return 0;
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const prev2 = new Array(b.length + 1).fill(0);
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let rowMin = i;
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
        cur[j] = v;
        if (v < rowMin) rowMin = v;
      }
      if (rowMin > max) return max + 1;
      for (let j = 0; j <= b.length; j++) prev2[j] = prev[j];
      prev = cur;
    }
    return prev[b.length];
  }

  function allowedTypos(token) {
    if (token.length <= 3) return 0;
    if (token.length <= 6) return 1;
    return 2;
  }

  function tokenFuzzyMatch(qTok, hayTokens) {
    const allowed = allowedTypos(qTok);
    for (const h of hayTokens) {
      if (h.includes(qTok)) return true;
      if (!allowed) continue;
      if (editDistance(qTok, h, allowed) <= allowed) return true;
      if (h.length > qTok.length && editDistance(qTok, h.slice(0, qTok.length), allowed) <= allowed) return true;
    }
    return false;
  }

  const hayCache = new WeakMap();
  function plantHay(p) {
    let h = hayCache.get(p);
    if (!h) {
      const text = normText([
        p.plantCode, p.scientificName, p.author, p.acceptedName, p.genus, p.family,
        p.siNumber, p.fieldNumber, p.tagNumber, p.locality, p.gps, p.colourForm, p.notes,
        p.acquiredFrom, p.floweringSeason, p.rootstock, p.permitNumber, p.lossCause
      ].join(' '));
      h = { text, tokens: [...new Set(text.split(' ').filter(Boolean))] };
      hayCache.set(p, h);
    }
    return h;
  }

  // ---------- normalisation ----------
  function normalizePlant(raw) {
    const p = { ...raw };
    const str = (v) => String(v ?? '').trim();
    p.id = String(p.id || uuid());
    p.scientificName = str(p.scientificName).replace(/\s+/g, ' ');
    p.genus = str(p.genus) || deriveGenus(p.scientificName);
    p.family = str(p.family) || 'Apocynaceae';
    ['author', 'acceptedName', 'siNumber', 'fieldNumber', 'tagNumber', 'propagationType', 'rootstock',
      'dormancy', 'floweringSeason', 'acquiredDate', 'acquiredFrom', 'locality', 'gps', 'colourForm', 'notes',
      'plantCode', 'codeName', 'labelPrintedName', 'labelPrintedCode', 'labelPrintedAt',
      'lossDate', 'lossCause', 'lossNotes', 'permitNumber', 'sourceLegality', 'citesAppendix',
      // legacy v1.1 pollination fields are preserved in JSON backups but no longer shown
      'pollinatedWith', 'podSetDate', 'seedHarvestDate'
    ].forEach((k) => { p[k] = str(p[k]); });
    p.plantCode = p.plantCode.toUpperCase();
    p.favourite = parseBool(p.favourite);
    p.sensitiveLocality = parseBool(p.sensitiveLocality);
    p.quantity = Math.min(999, Math.max(1, parseInt(p.quantity, 10) || 1));

    if (Array.isArray(p.photos)) {
      p.photos = p.photos
        .map((ph) => ({
          id: String(ph.id || uuid()),
          label: String(ph.label || 'General') === 'Seed pod / tag' ? 'Label / tag' : String(ph.label || 'General'),
          dataUrl: safeImageUrl(ph.dataUrl || ph.photo || ''),
          eventId: String(ph.eventId || ''),
          macro: Boolean(ph.macro),
          takenAt: String(ph.takenAt || '')
        }))
        .filter((ph) => ph.dataUrl);
    } else if (safeImageUrl(p.photo)) {
      p.photos = [{ id: uuid(), label: 'General', dataUrl: safeImageUrl(p.photo), eventId: '', macro: false, takenAt: '' }];
    } else {
      p.photos = [];
    }
    p.photo = p.photos[0]?.dataUrl || '';

    // Flowering log (v1.2). Migrate the single v1.1 "last flowered" date into the log once.
    p.floweringLog = Array.isArray(p.floweringLog)
      ? p.floweringLog
        .map((ev) => ({ id: String(ev.id || uuid()), date: str(ev.date), note: str(ev.note) }))
        .filter((ev) => ev.date)
      : [];
    if (!p.floweringLog.length && p.lastFlowered) {
      p.floweringLog.push({ id: uuid(), date: p.lastFlowered, note: 'Carried over from v1.1 "last flowered" date' });
    }
    p.lastFlowered = p.floweringLog.reduce((max, ev) => (ev.date > max ? ev.date : max), '');

    const validStatuses = ['collection', 'propagating', 'reference', 'deceased'];
    if (!validStatuses.includes(p.status)) {
      const hasDetails = Boolean(
        p.tagNumber || p.fieldNumber || p.locality || p.notes ||
        p.acquiredDate || p.acquiredFrom || p.photos.length || p.favourite
      );
      p.status = hasDetails ? 'collection' : 'reference';
    }
    delete p.demo;
    delete p.starter;
    return p;
  }

  function normalizeTreatment(raw) {
    const interval = parseInt(raw.intervalDays, 10);
    return {
      id: String(raw.id || uuid()),
      scope: ['specimen', 'genus', 'collection'].includes(raw.scope) ? raw.scope : 'genus',
      plantId: String(raw.plantId || '').trim(),
      genus: String(raw.genus || '').trim(),
      type: ['Pest', 'Fungus', 'Preventative'].includes(raw.type) ? raw.type : 'Pest',
      issue: String(raw.issue || '').trim(),
      product: String(raw.product || '').trim(),
      productId: String(raw.productId || '').trim(),
      group: String(raw.group || '').trim(),
      intervalDays: Number.isFinite(interval) && interval > 0 ? interval : '',
      dateTreated: String(raw.dateTreated || '').trim(),
      nextDue: String(raw.nextDue || '').trim(),
      notes: String(raw.notes || '').trim(),
      done: Boolean(raw.done)
    };
  }

  function normalizeProduct(raw) {
    return {
      id: String(raw.id || uuid()),
      name: String(raw.name || '').trim(),
      active: String(raw.active || '').trim(),
      group: String(raw.group || '').trim(),
      type: ['Pest', 'Fungus', 'Preventative'].includes(raw.type) ? raw.type : 'Pest',
      notes: String(raw.notes || '').trim()
    };
  }

  // ---------- IndexedDB ----------
  function openDB(name = CFG.dbName || 'stapeliads-research-explorer', version = CFG.dbVersion || 1) {
    return new Promise((resolve, reject) => {
      const req = version ? indexedDB.open(name, version) : indexedDB.open(name);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('plants')) db.createObjectStore('plants', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('treatments')) db.createObjectStore('treatments', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  // In-memory fallback when IndexedDB is unavailable (private mode, embedded viewers).
  const memDB = { plants: new Map(), treatments: new Map(), meta: new Map() };
  const memKey = (store, item) => (store === 'meta' ? item.key : item.id);

  function dbGetAll(storeName, db = state.db) {
    if (!db) return Promise.resolve([...memDB[storeName].values()].map((x) => JSON.parse(JSON.stringify(x))));
    return new Promise((resolve, reject) => {
      if (!db.objectStoreNames.contains(storeName)) { resolve([]); return; }
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  function dbPut(storeName, item) {
    if (!state.db) { memDB[storeName].set(memKey(storeName, item), JSON.parse(JSON.stringify(item))); return Promise.resolve(); }
    return new Promise((resolve, reject) => {
      const tx = state.db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  function dbPutMany(storeName, items) {
    if (!state.db) { items.forEach((it) => memDB[storeName].set(memKey(storeName, it), JSON.parse(JSON.stringify(it)))); return Promise.resolve(); }
    return new Promise((resolve, reject) => {
      const tx = state.db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      items.forEach((it) => store.put(it));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  function dbDelete(storeName, key) {
    if (!state.db) { memDB[storeName].delete(key); return Promise.resolve(); }
    return new Promise((resolve, reject) => {
      const tx = state.db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  function dbReplaceAll(storeName, items) {
    if (!state.db) { memDB[storeName].clear(); return dbPutMany(storeName, items); }
    return new Promise((resolve, reject) => {
      const tx = state.db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.clear();
      items.forEach((it) => store.put(it));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function saveMeta(key, value) { await dbPut('meta', { key, value }); }
  async function loadMeta(key, fallback = null) {
    const all = await dbGetAll('meta');
    const found = all.find((x) => x.key === key);
    return found ? found.value : fallback;
  }

  async function savePlant(p) {
    await dbPut('plants', p);
    const idx = state.plants.findIndex((x) => x.id === p.id);
    if (idx >= 0) state.plants[idx] = p; else state.plants.push(p);
  }

  // ---------- notices ----------
  let noticeTimer = null;
  function showNotice(msg, isSticky = false) {
    const el = $('notice');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(noticeTimer);
    if (!isSticky) noticeTimer = setTimeout(() => el.classList.add('hidden'), 7000);
  }

  let toastTimer = null;
  function showToast(msg, undoFn = null) {
    state.lastUndo = undoFn;
    $('toastMsg').textContent = msg;
    $('toastUndo').classList.toggle('hidden', !undoFn);
    $('toast').classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      $('toast').classList.add('hidden');
      state.lastUndo = null;
    }, 7000);
  }

  // ---------- plant ID codes ----------
  function codePrefix(name) {
    const parts = String(name || '').trim().split(/\s+/);
    const clean = (s) => String(s || '').normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase();
    const g = (clean(parts[0]) + 'XXX').slice(0, 3);
    const e = parts[1] ? (clean(parts[1]) + 'XXX').slice(0, 3) : 'SPP';
    return `${g}-${e}`;
  }

  function codeNumber(code) {
    const m = String(code || '').match(/(\d+)\s*$/);
    return m ? parseInt(m[1], 10) : 0;
  }

  async function issueCode(p, nameForCode = p.scientificName) {
    const maxExisting = state.plants.reduce((m, x) => Math.max(m, codeNumber(x.plantCode)), 0);
    state.codeSeq = Math.max(state.codeSeq, maxExisting) + 1;
    await saveMeta('codeSeq', state.codeSeq);
    p.plantCode = `${codePrefix(nameForCode)}-${String(state.codeSeq).padStart(4, '0')}`;
    p.codeName = nameForCode;
    return p.plantCode;
  }

  function labelStatus(p) {
    if (!p.plantCode) return 'none';
    if (!p.labelPrintedName) return 'unprinted';
    if (p.labelPrintedName !== p.scientificName || p.labelPrintedCode !== p.plantCode) return 'outdated';
    return 'ok';
  }

  function codeMatchesName(p) {
    return !p.plantCode || p.plantCode.startsWith(codePrefix(p.scientificName) + '-');
  }

  function findByCode(input) {
    const q = String(input || '').toUpperCase().replace(/\s+/g, '');
    if (!q) return null;
    const exact = state.plants.find((p) => p.plantCode && p.plantCode.replace(/\s+/g, '') === q);
    if (exact) return exact;
    const n = codeNumber(q);
    if (n) {
      const byNum = state.plants.filter((p) => codeNumber(p.plantCode) === n);
      if (byNum.length === 1) return byNum[0];
    }
    return null;
  }

  // ---------- treatments ----------
  function isTreatmentDue(t) {
    if (!t.nextDue || t.done) return false;
    return t.nextDue <= addDays(todayISO(), 7);
  }

  function isOverdue(t) {
    return Boolean(t.nextDue && !t.done && t.nextDue < todayISO());
  }

  function treatmentsForPlant(plant) {
    return state.treatments.filter((t) => {
      if (t.scope === 'collection') return true;
      if (t.scope === 'genus') return t.genus && plant.genus && t.genus.toLowerCase() === plant.genus.toLowerCase();
      return t.plantId === plant.id;
    });
  }

  function groupKey(group) {
    const g = String(group || '').trim().toUpperCase();
    if (!g) return null;
    if (/^FRAC\s*M/.test(g)) return null; // multi-site, low resistance risk
    if (/PHYSICAL|NOT CLASS|UN\b|NONE/.test(g)) return null;
    const m = g.match(/^(IRAC|FRAC)\s*([A-Z]?)(\d+)/);
    if (m) return `${m[1]} ${m[2]}${parseInt(m[3], 10)}`;
    return g;
  }

  // ---------- filtering & search ----------
  function baseFilter(p, { ignoreStatus = false } = {}) {
    const statusF = $('statusFilter').value;
    const genusF = $('genusFilter').value;
    const dormF = $('dormancyFilter').value;
    if (!ignoreStatus && statusF !== 'all' && p.status !== statusF) return false;
    if (genusF && p.genus !== genusF) return false;
    if (dormF && p.dormancy !== dormF) return false;
    if (state.favouritesOnly && !p.favourite) return false;
    if (state.hasPhotoOnly && !p.photos.length) return false;
    if (state.floweredThisYearOnly) {
      const yr = String(new Date().getFullYear());
      if (!p.floweringLog.some((ev) => ev.date.startsWith(yr))) return false;
    }
    if (state.treatmentsDueOnly) {
      const due = treatmentsForPlant(p).some(isTreatmentDue);
      if (!due) return false;
    }
    return true;
  }

  function searchPlants(list, rawQuery) {
    const q = normText(rawQuery);
    if (!q) return { results: list, mode: 'exact' };
    const tokens = q.split(' ').filter(Boolean);
    const exact = list.filter((p) => {
      const h = plantHay(p);
      return tokens.every((t) => h.text.includes(t));
    });
    if (exact.length) return { results: exact, mode: 'exact' };
    const fuzzy = list.filter((p) => {
      const h = plantHay(p);
      return tokens.every((t) => tokenFuzzyMatch(t, h.tokens));
    });
    return { results: fuzzy, mode: fuzzy.length ? 'fuzzy' : 'none' };
  }

  function getFilteredPlants() {
    const pre = state.plants.filter((p) => baseFilter(p));
    const { results, mode } = searchPlants(pre, $('search').value);
    state.searchMode = mode;
    return results;
  }

  function updateFilterControls() {
    const hasFilter = Boolean(
      $('search').value.trim() ||
      $('statusFilter').value !== 'collection' ||
      $('genusFilter').value ||
      $('dormancyFilter').value ||
      state.favouritesOnly ||
      state.hasPhotoOnly ||
      state.treatmentsDueOnly ||
      state.floweredThisYearOnly
    );
    $('clearFilters').classList.toggle('hidden', !hasFilter);
    const active = [
      $('statusFilter').value !== 'collection', Boolean($('genusFilter').value), Boolean($('dormancyFilter').value),
      state.favouritesOnly, state.hasPhotoOnly, state.treatmentsDueOnly, state.floweredThisYearOnly
    ].filter(Boolean).length;
    $('filterBadge').textContent = active;
    $('filterBadge').classList.toggle('hidden', !active);
  }

  function renderSearchHint(resultsCount) {
    const hint = $('searchHint');
    const q = $('search').value.trim();
    const parts = [];
    if (state.floweredThisYearOnly) {
      parts.push(`Showing plants that flowered in ${new Date().getFullYear()}. <button type="button" class="smallbtn" data-hint="clear-flowered">Show all</button>`);
    }
    if (q && state.searchMode === 'fuzzy') {
      parts.push(`No exact match for <strong>${esc(q)}</strong> — showing ${resultsCount} close spelling${resultsCount === 1 ? '' : 's'}.`);
    }
    if (q && resultsCount === 0 && $('statusFilter').value !== 'all') {
      const elsewhere = searchPlants(state.plants.filter((p) => baseFilter(p, { ignoreStatus: true })), q);
      if (elsewhere.results.length) {
        parts.push(`${elsewhere.results.length} match${elsewhere.results.length === 1 ? '' : 'es'} in other lists (wishlist, losses…). <button type="button" class="smallbtn" data-hint="search-all">Search all records</button>`);
      }
    }
    hint.innerHTML = parts.join('<br>');
    hint.classList.toggle('hidden', !parts.length);
  }

  function populateDropdowns() {
    const genera = [...new Set(state.plants.map((p) => p.genus).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const families = [...new Set(state.plants.map((p) => p.family).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const names = [...new Set(state.plants.flatMap((p) => [p.scientificName, p.acceptedName]).filter(Boolean))].sort((a, b) => a.localeCompare(b));

    const gf = $('genusFilter');
    const prevG = gf.value;
    gf.innerHTML = '<option value="">All genera</option>' + genera.map((g) => `<option value="${esc(g)}">${esc(g)}</option>`).join('');
    if (genera.includes(prevG)) gf.value = prevG;

    $('genusList').innerHTML = genera.map((g) => `<option value="${esc(g)}">`).join('');
    $('familyList').innerHTML = families.map((f) => `<option value="${esc(f)}">`).join('');
    $('nameList').innerHTML = names.map((n) => `<option value="${esc(n)}">`).join('');
  }

  const COLOUR_FORMS_EN = ['Typical colour', 'Yellow form', 'Red form', 'Dark maroon / almost black', 'Pale / cream form', 'Heavily spotted', 'Lightly spotted', 'Striped', 'Hairy form', 'Smooth (hairless) form', 'Unusual colour (locality form)'];
  const COLOUR_FORMS_AF = ['Tipiese kleur', 'Geel vorm', 'Rooi vorm', 'Donker maroen / byna swart', 'Bleek / roomkleurige vorm', 'Swaar gespikkel', 'Liggies gespikkel', 'Gestreep', 'Harige vorm', 'Gladde (haarlose) vorm', 'Ongewone kleur (lokaliteitsvorm)'];

  // ---------- rendering ----------
  function renderStats() {
    const inColl = state.plants.filter(isPot).reduce((sum, p) => sum + (p.quantity || 1), 0);
    const refs = state.plants.filter((p) => p.status === 'reference').length;
    const genera = new Set(state.plants.filter((p) => p.status !== 'reference').map((p) => p.genus).filter(Boolean)).size;
    const due = state.treatments.filter(isTreatmentDue).length;
    const yr = String(new Date().getFullYear());
    const flowered = state.plants.filter((p) => p.floweringLog.some((ev) => ev.date.startsWith(yr))).length;
    const losses = state.plants.filter((p) => p.status === 'deceased').length;
    const photos = state.plants.reduce((sum, p) => sum + p.photos.length, 0);

    $('collectionCount').textContent = inColl;
    $('referenceCount').textContent = refs;
    $('genusCount').textContent = genera;
    $('dueCount').textContent = due;
    $('flowerCount').textContent = flowered;
    $('lossCount').textContent = losses;
    $('statDueBtn').classList.toggle('has-due', due > 0);
    $('treatmentsDueOnly').classList.toggle('hidden', due === 0);
    $('storageInfo').textContent = `${state.plants.length} records · ${photos} photos · ${state.treatments.length} treatments stored offline${state.persisted ? ' · protected from automatic clearing' : ''}`;

    const pots = state.plants.filter(isPot);
    const noCode = pots.filter((p) => !p.plantCode).length;
    const needLabel = pots.filter((p) => ['unprinted', 'outdated'].includes(labelStatus(p))).length;
    $('codeInfo').textContent = pots.length
      ? `${pots.length - noCode} of ${pots.length} pots have codes · ${needLabel} label${needLabel === 1 ? '' : 's'} to print`
      : 'Codes are issued when a plant joins your collection.';
  }

  function plantName(id) {
    const p = state.plants.find((x) => x.id === id);
    return p ? `${p.scientificName}${state.advanced && p.plantCode ? ' · ' + p.plantCode : ''}` : 'Deleted plant';
  }

  function renderDuePanel() {
    const dueList = state.treatments
      .filter(isTreatmentDue)
      .sort((a, b) => (a.nextDue || '').localeCompare(b.nextDue || ''));

    const panel = $('duePanel');
    if (!dueList.length || !state.showDuePanel) {
      panel.classList.add('hidden');
      return;
    }
    panel.classList.remove('hidden');

    $('dueList').innerHTML = dueList.map((t) => {
      const target = t.scope === 'collection'
        ? 'Whole collection'
        : t.scope === 'genus' ? `Genus: ${t.genus || '—'}` : plantName(t.plantId);
      const badgeCls = t.type === 'Fungus' ? 'fungus' : t.type === 'Preventative' ? 'preventative' : 'pest';
      return `
        <div class="treat-row">
          <span class="badge ${badgeCls}">${esc(t.type)}</span>
          <div class="treat-main">
            <h3>${esc(t.issue || 'Follow-up treatment')} <em>(${esc(target)})</em></h3>
            <p>${esc(t.product || 'No product listed')}${t.intervalDays ? ` · every ${t.intervalDays} days` : ''}${t.notes ? ' — ' + esc(t.notes) : ''}</p>
          </div>
          <div class="treat-date">
            <small>${isOverdue(t) ? 'Overdue' : 'Due'}</small>
            <strong class="${isOverdue(t) ? 'overdue' : ''}">${esc(fmtDate(t.nextDue))}</strong>
            <button type="button" class="smallbtn" data-done-treat="${esc(t.id)}">Mark done</button>
          </div>
        </div>`;
    }).join('');
  }

  function renderLossPanel() {
    const panel = $('lossPanel');
    if (!state.showLossPanel || !state.advanced) { panel.classList.add('hidden'); return; }
    panel.classList.remove('hidden');
    const grown = state.plants.filter((p) => isPot(p) || p.status === 'deceased');
    const lost = grown.filter((p) => p.status === 'deceased');

    if (!lost.length) {
      $('lossSummary').innerHTML = '<span style="background:#e4f3e8;color:#175933">No losses recorded. When a plant dies, set its status to Deceased / Lost and record the cause.</span>';
      $('lossTableBody').innerHTML = '';
      return;
    }

    const causeCount = new Map();
    lost.forEach((p) => {
      const c = p.lossCause || 'Not recorded';
      causeCount.set(c, (causeCount.get(c) || 0) + 1);
    });
    $('lossSummary').innerHTML = [...causeCount.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([c, n]) => `<span>${esc(c)} × ${n}</span>`).join('');

    const byGenus = new Map();
    grown.forEach((p) => {
      const g = p.genus || 'Unspecified';
      if (!byGenus.has(g)) byGenus.set(g, { grown: 0, lost: 0, causes: new Map() });
      const r = byGenus.get(g);
      r.grown++;
      if (p.status === 'deceased') {
        r.lost++;
        const c = p.lossCause || 'Not recorded';
        r.causes.set(c, (r.causes.get(c) || 0) + 1);
      }
    });
    const rows = [...byGenus.entries()]
      .filter(([, r]) => r.lost > 0)
      .sort((a, b) => (b[1].lost / b[1].grown) - (a[1].lost / a[1].grown) || b[1].lost - a[1].lost);
    const noLoss = [...byGenus.values()].filter((r) => r.lost === 0).length;

    $('lossTableBody').innerHTML = rows.map(([g, r]) => {
      const rate = Math.round((r.lost / r.grown) * 100);
      const main = [...r.causes.entries()].sort((a, b) => b[1] - a[1])[0];
      return `<tr>
        <td>${esc(g)}</td><td>${r.grown}</td><td>${r.lost}</td>
        <td><span class="rate-bar" style="width:${Math.max(4, rate * 0.6)}px"></span>${rate}%</td>
        <td>${esc(main[0])}${main[1] > 1 ? ` (${main[1]})` : ''}</td>
      </tr>`;
    }).join('') + (noLoss ? `<tr><td colspan="5" style="font:12px Inter,sans-serif;color:var(--muted)">${noLoss} other genera with no losses.</td></tr>` : '');
  }

  function cardTags(p, dueCount) {
    const ls = labelStatus(p);
    return [
      state.advanced && p.plantCode ? `<span class="si-tag code-tag">${esc(p.plantCode)}</span>` : '',
      `<span class="si-tag status-${esc(p.status)}">${esc(STATUS_LABELS[p.status] || p.status)}</span>`,
      p.dormancy ? `<span class="si-tag ${p.dormancy === 'winter' ? 'winter-tag' : p.dormancy === 'summer' ? 'summer-tag' : ''}">${esc(DORMANCY_LABELS[p.dormancy] || p.dormancy)}</span>` : '',
      p.quantity > 1 ? `<span class="si-tag qty-tag">🪴 ×${p.quantity}</span>` : '',
      p.colourForm ? `<span class="si-tag colour-tag">🎨 ${esc(p.colourForm)}</span>` : '',
      p.lastFlowered ? `<span class="si-tag flower-tag">🌸 ${esc(fmtDate(p.lastFlowered))}</span>` : (p.floweringSeason ? `<span class="si-tag flower-tag">${esc(p.floweringSeason)}</span>` : ''),
      p.status === 'deceased' ? `<span class="si-tag status-deceased">✝ ${esc(p.lossCause || 'Cause not recorded')}</span>` : '',
      dueCount ? `<span class="si-tag status-deceased">⚠ ${dueCount} due</span>` : '',
      state.advanced && isPot(p) && ls === 'outdated' ? '<span class="si-tag warn-tag">🏷 Reprint label</span>' : '',
      state.advanced && isPot(p) && (ls === 'unprinted' || ls === 'none') ? '<span class="si-tag warn-tag">🏷 Needs label</span>' : '',
      p.sensitiveLocality ? '<span class="si-tag lock-tag">🔒 Place hidden</span>' : '',
      state.advanced && (p.citesAppendix === 'I' || p.citesAppendix === 'II') ? `<span class="si-tag lock-tag">CITES ${esc(p.citesAppendix)}</span>` : ''
    ].filter(Boolean).join('');
  }

  function renderCard(p) {
    const img = safeImageUrl(p.photos[0]?.dataUrl || '');
    const dueCount = treatmentsForPlant(p).filter(isTreatmentDue).length;
    const metaParts = [p.locality && !p.sensitiveLocality ? (window.t ? window.t(p.locality) : p.locality) : '', p.acquiredFrom].filter(Boolean).map(esc).join(' · ');

    return `
      <article class="plant-card">
        <div class="plant-image">
          ${img
            ? `<img src="${img}" alt="${esc(p.scientificName)}" data-zoom-plant="${esc(p.id)}">`
            : `<img class="ph-placeholder" src="brand-icon.jpg" alt="" aria-hidden="true">`}
          ${p.photos.length > 1 ? `<span class="photo-count-badge">${p.photos.length} photos</span>` : ''}
        </div>
        <div class="plant-body">
          <h3>${esc(p.scientificName)}</h3>
          ${p.acceptedName ? `<div class="plant-syn">→ ${esc(p.acceptedName)}</div>` : ''}
          <div class="tags">${cardTags(p, dueCount)}</div>
          ${metaParts ? `<div class="plant-meta">${metaParts}</div>` : ''}
          ${p.notes ? `<p class="plant-note">${esc(p.notes)}</p>` : ''}
          <div class="card-actions">
            <button type="button" class="smallbtn" data-edit="${esc(p.id)}">Edit</button>
            ${isPot(p) ? `<button type="button" class="smallbtn flowerbtn" data-flower="${esc(p.id)}">🌸 Flowering today</button>` : ''}
            ${p.status === 'reference' ? `<button type="button" class="smallbtn" data-add-bench="${esc(p.id)}">＋ To collection</button>` : ''}
            <button type="button" class="smallbtn star" data-fav="${esc(p.id)}" aria-label="Toggle favourite">${p.favourite ? '★' : '☆'}</button>
          </div>
        </div>
      </article>`;
  }

  function renderRow(p) {
    const dueCount = treatmentsForPlant(p).filter(isTreatmentDue).length;
    return `
      <div class="plant-row">
        <div class="row-main">
          <strong>${esc(p.scientificName)}</strong>
          ${cardTags(p, dueCount)}
          ${p.photos.length ? `<span class="si-tag">📷 ${p.photos.length}</span>` : ''}
          ${p.acceptedName ? `<span class="plant-meta">→ ${esc(p.acceptedName)}</span>` : ''}
        </div>
        <div class="card-actions">
          ${isPot(p) ? `<button type="button" class="smallbtn flowerbtn" data-flower="${esc(p.id)}" aria-label="Flowering today">🌸</button>` : ''}
          ${p.status === 'reference' ? `<button type="button" class="smallbtn" data-add-bench="${esc(p.id)}">＋ Collect</button>` : ''}
          <button type="button" class="smallbtn" data-edit="${esc(p.id)}">Edit</button>
          <button type="button" class="smallbtn star" data-fav="${esc(p.id)}" aria-label="Toggle favourite">${p.favourite ? '★' : '☆'}</button>
        </div>
      </div>`;
  }

  function renderCollection() {
    updateFilterControls();
    const list = getFilteredPlants().sort((a, b) => a.scientificName.localeCompare(b.scientificName) || a.plantCode.localeCompare(b.plantCode));
    renderSearchHint(list.length);
    const container = $('plantGrid');
    $('exampleNote').classList.toggle('hidden', CFG.demo || !(state.plants.length && state.plants.every((p) => String(p.id || '').startsWith('demo-'))));

    if (!list.length) {
      const hasAny = state.plants.length > 0;
      const statusVal = $('statusFilter').value;
      container.innerHTML = `<div class="empty">${
        !hasAny
          ? 'No plants yet. Tap <strong>＋ Add plant</strong> to record your first stapeliad, or <strong>Restore from a backup</strong> at the bottom of the page.'
          : statusVal === 'collection' && !$('search').value.trim() && state.plants.some((p) => p.status === 'reference')
            ? 'No plants in your collection yet. Tap <strong>＋ Add plant</strong> to record your first one.'
            : 'No plants match your current search and filters.'
      }</div>${!hasAny && !CFG.demo ? '<div class="empty-example"><button type="button" class="btn secondary" id="showExample">Show me an example</button></div>' : ''}`;
      return;
    }

    const byGenus = new Map();
    list.forEach((p) => {
      const g = p.genus || 'Unspecified';
      if (!byGenus.has(g)) byGenus.set(g, []);
      byGenus.get(g).push(p);
    });

    const sortedGenera = [...byGenus.keys()].sort((a, b) => a.localeCompare(b));
    const autoOpen = sortedGenera.length <= 3 || list.length <= 24 || Boolean($('search').value.trim()) || state.floweredThisYearOnly;

    container.innerHTML = sortedGenera.map((g) => {
      const items = byGenus.get(g);
      const isOpen = autoOpen || state.expandedGenera.has(g);
      const body = state.view === 'list'
        ? `<div class="plant-list">${items.map(renderRow).join('')}</div>`
        : `<div class="plant-grid">${items.map(renderCard).join('')}</div>`;
      return `
        <details class="genus-group" data-genus="${esc(g)}" ${isOpen ? 'open' : ''}>
          <summary class="genus-title">
            <span>${esc(g)}</span>
            <span class="fam-count">${items.length} ${items.length === 1 ? 'record' : 'records'}</span>
          </summary>
          ${body}
        </details>`;
    }).join('');
  }

  function refreshAll() {
    renderLicence();
    renderWelcome();
    renderLastBackup();
    populateDropdowns();
    renderStats();
    renderDuePanel();
    renderLossPanel();
    renderCollection();
  }

  // ---------- record dialog ----------
  let workingPhotos = [];
  let workingFlowerLog = [];

  function switchDialogTab(tabName) {
    document.querySelectorAll('#recordDialog .tab-btn').forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('#recordDialog .tab-panel').forEach((panel) => {
      panel.classList.toggle('hidden', panel.dataset.panel !== tabName);
    });
  }

  function photoThumb(ph, idx) {
    const ev = ph.eventId ? workingFlowerLog.find((e) => e.id === ph.eventId) : null;
    return `
      <div class="photo-item">
        <img src="${safeImageUrl(ph.dataUrl)}" alt="${esc(ph.label)}" data-zoom-working="${idx}">
        <div class="photo-item-foot">
          <span>${esc(ph.label)}${ev ? ` · 🌸 ${esc(fmtDate(ev.date))}` : ''}</span>
          <button type="button" class="smallbtn" data-remove-photo="${idx}" aria-label="Remove photo">×</button>
        </div>
      </div>`;
  }

  function renderPhotoGallery() {
    const gal = $('photoGallery');
    if (!workingPhotos.length) {
      gal.innerHTML = '<div class="empty small">No photos attached yet. Add a flower face, corona macro or stem photo above.</div>';
      return;
    }
    gal.innerHTML = workingPhotos.map(photoThumb).join('');
  }

  function renderFlowerLog() {
    const list = $('flowerLogList');
    if (!workingFlowerLog.length) {
      list.innerHTML = '<div class="empty small">No flowering recorded yet. Use <strong>🌸 Flowering today</strong> on the plant card, or log a date below.</div>';
      return;
    }
    const sorted = [...workingFlowerLog].sort((a, b) => b.date.localeCompare(a.date));
    list.innerHTML = sorted.map((ev) => {
      const thumbs = workingPhotos
        .map((ph, idx) => ({ ph, idx }))
        .filter(({ ph }) => ph.eventId === ev.id)
        .map(({ ph, idx }) => `<img src="${safeImageUrl(ph.dataUrl)}" alt="${esc(ph.label)}" title="${esc(ph.label)}" data-zoom-working="${idx}">`)
        .join('');
      return `
        <div class="flower-event">
          <div class="flower-event-head">
            <strong>🌸 ${esc(fmtDate(ev.date))}</strong>
            <span>${esc(ev.note)}</span>
            <span class="btn-row" style="margin:0;flex:none">
              <button type="button" class="smallbtn" data-event-photo="${esc(ev.id)}">＋ Photo</button>
              <button type="button" class="smallbtn" data-del-event="${esc(ev.id)}">Delete</button>
            </span>
          </div>
          ${thumbs ? `<div class="flower-thumbs">${thumbs}</div>` : ''}
        </div>`;
    }).join('');
  }


  // ---------- built-in checklist picker ----------
  const OTHER = '__other';
  function checklist() { return window.STAPELIAD_CHECKLIST || {}; }

  function pickerGenera() {
    const set = new Set(Object.keys(checklist()));
    state.plants.forEach((p) => { if (p.genus && p.genus !== 'Unspecified') set.add(p.genus); });
    return [...set].sort((a, b) => a.localeCompare(b));
  }

  function speciesFor(genus) {
    const set = new Set(checklist()[genus] || []);
    state.plants.forEach((p) => { if (p.genus === genus && p.scientificName) set.add(p.scientificName); });
    return [...set].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
  }

  function populateGenusPick(selected) {
    const genera = pickerGenera();
    $('genusPick').innerHTML = '<option value="">— choose genus —</option>'
      + genera.map((g) => `<option value="${esc(g)}">${esc(g)} (${speciesFor(g).length})</option>`).join('')
      + `<option value="${OTHER}">Other genus (type it)…</option>`;
    $('genusPick').value = selected || '';
  }

  function populateSpeciesPick(genus, selected) {
    const sel = $('speciesPick');
    if (!genus) {
      sel.innerHTML = '<option value="">— choose a genus first —</option>';
      sel.disabled = true;
      return;
    }
    sel.disabled = false;
    const list = genus === OTHER ? [] : speciesFor(genus);
    sel.innerHTML = (list.length ? '<option value="">— choose species —</option>' : '')
      + list.map((n) => `<option value="${esc(n)}">${esc(n.split(' ').slice(1).join(' '))}</option>`).join('')
      + `<option value="${OTHER}">Not in the list — type the name…</option>`;
    sel.value = selected || (list.length ? '' : OTHER);
  }

  // Set both pickers to match whatever is in the genus / name fields.
  function syncPickersFromFields() {
    const name = $('scientificName').value.trim();
    const genus = $('genus').value.trim() || (name ? deriveGenus(name) : '');
    const genera = pickerGenera();
    if (!genus) {
      populateGenusPick('');
      $('genus').classList.add('hidden');
      populateSpeciesPick('', '');
      return;
    }
    if (genera.includes(genus)) {
      populateGenusPick(genus);
      $('genus').classList.add('hidden');
      $('genus').value = genus;
      const list = speciesFor(genus);
      populateSpeciesPick(genus, list.includes(name) ? name : (name ? OTHER : ''));
    } else {
      populateGenusPick(OTHER);
      $('genus').classList.remove('hidden');
      $('genus').value = genus;
      populateSpeciesPick(OTHER, OTHER);
    }
  }

  function afterNameChange() {
    const name = $('scientificName').value.trim();
    if (name && !$('acceptedName').value.trim() && SYNONYM_MAP[name]) $('acceptedName').value = SYNONYM_MAP[name];
    updateNameCheck();
    updateCodeBox();
    updateCitesHint();
  }

  function knownNameIndex() {
    const map = new Map();
    Object.values(checklist()).flat().forEach((n) => {
      if (!map.has(normText(n))) map.set(normText(n), { name: n, plant: null });
    });
    state.plants.forEach((p) => {
      [p.scientificName, p.acceptedName].forEach((n) => {
        if (n && !map.has(normText(n))) map.set(normText(n), { name: n, plant: p });
      });
    });
    return map;
  }

  function closestNames(input, max = 3) {
    const q = normText(input);
    if (!q) return [];
    const idx = knownNameIndex();
    const scored = [];
    idx.forEach((v, key) => {
      const allowed = Math.min(4, Math.max(1, Math.floor(q.length / 5)));
      const d = editDistance(q, key, allowed);
      if (d <= allowed) scored.push({ name: v.name, d });
    });
    return scored.sort((a, b) => a.d - b.d || a.name.localeCompare(b.name)).slice(0, max).map((s) => s.name);
  }

  function updateNameCheck() {
    const el = $('nameCheck');
    const val = $('scientificName').value.trim();
    el.className = 'namecheck';
    if (!val) { el.innerHTML = ''; return; }
    const hit = knownNameIndex().get(normText(val));
    const ownId = $('recordId').value;
    if (hit) {
      const isSelf = Boolean(hit.plant && hit.plant.id === ownId && hit.plant.scientificName === val);
      const ref = state.plants.find((p) => p.status === 'reference' && normText(p.scientificName) === normText(val) && p.id !== ownId);
      el.classList.add('ok');
      el.innerHTML = `✓ In the checklist${hit.name !== val && !isSelf ? ` (<em>${esc(hit.name)}</em>)` : ''}.${ref ? ' This species is also on your wishlist.' : ''}`;
      return;
    }
    const sugg = closestNames(val);
    el.classList.add('warn');
    el.innerHTML = sugg.length
      ? `Not in your checklist. Did you mean: ${sugg.map((n) => `<button type="button" data-suggest="${esc(n)}">${esc(n)}</button>`).join('')}`
      : 'New name — not in your checklist. Check the spelling against a reference before printing a label.';
  }

  function updateCitesHint() {
    const genus = ($('genus').value.trim() || deriveGenus($('scientificName').value)).toLowerCase();
    const accepted = $('acceptedName').value.toLowerCase();
    const isHoodia = genus === 'hoodia' || accepted.includes('hoodia');
    if (isHoodia && !$('citesAppendix').value) $('citesAppendix').value = 'II';
    $('citesHint').textContent = isHoodia ? 'All Hoodia species are listed on CITES Appendix II.' : '';
    $('citesHint').className = isHoodia ? 'namecheck warn' : 'namecheck';
  }

  function updateLossBox() {
    const dead = $('status').value === 'deceased';
    $('lossBox').classList.toggle('hidden', !dead);
    if (dead && !$('lossDate').value) $('lossDate').value = todayISO();
  }

  function updateCodeBox() {
    const id = $('recordId').value;
    const p = id ? state.plants.find((x) => x.id === id) : null;
    const status = $('status').value;
    const potStatus = POT_STATUSES.includes(status) || status === 'deceased';
    const display = $('plantCodeDisplay');
    const hint = $('codeHint');
    $('printOneLabel').classList.toggle('hidden', !(p && p.plantCode));
    $('newCode').classList.toggle('hidden', !(p && p.plantCode));

    if (p && p.plantCode) {
      display.textContent = p.plantCode;
      const ls = labelStatus(p);
      const parts = [];
      if (ls === 'unprinted') parts.push('Label not printed yet.');
      if (ls === 'ok') parts.push(`Label printed ${fmtDate(p.labelPrintedAt)}.`);
      if (ls === 'outdated') parts.push('⚠ Name changed since the label was printed — reprint the label.');
      const typed = $('scientificName').value.trim();
      if (typed && !p.plantCode.startsWith(codePrefix(typed) + '-')) {
        parts.push(`Code was issued as ${p.codeName || 'an earlier name'}. Keep it (the number stays valid) or issue a new code that matches the new name.`);
      }
      hint.textContent = parts.join(' ');
    } else if (potStatus) {
      const typed = $('scientificName').value.trim();
      display.textContent = typed ? `${codePrefix(typed)}-····` : '—';
      hint.textContent = 'A permanent code is assigned when you save.';
    } else {
      display.textContent = '—';
      hint.textContent = 'Wishlist entries don\'t get codes. A code is issued when the plant joins your collection.';
    }
  }

  // ---------- treatment form ----------
  function populateProductSelect() {
    const names = [...new Set(state.products.map((p) => p.name).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    $('myProductsList').innerHTML = names.map((n) => `<option value="${esc(n)}">`).join('');
  }

  function relevantTreatmentHistory() {
    const scope = $('tScope').value;
    const type = $('tType').value;
    const editId = $('tEditId').value;
    const plantId = $('recordId').value;
    const genus = ($('genus').value.trim() || deriveGenus($('scientificName').value)).toLowerCase();
    let pool;
    if (scope === 'specimen' && plantId) {
      const p = state.plants.find((x) => x.id === plantId);
      pool = p ? treatmentsForPlant(p) : [];
    } else if (scope === 'genus') {
      pool = state.treatments.filter((t) => t.scope === 'collection' || (t.scope === 'genus' && t.genus.toLowerCase() === genus));
    } else {
      pool = state.treatments.filter((t) => t.scope === 'collection');
    }
    return pool
      .filter((t) => t.id !== editId && t.type === type && t.dateTreated)
      .sort((a, b) => b.dateTreated.localeCompare(a.dateTreated));
  }

  // Without resistance groups, remind the collector when the same product is used repeatedly.
  function updateRotationHint() {
    const el = $('rotationHint');
    const product = $('tProduct').value.trim();
    el.classList.remove('ok', 'warn', 'info');
    if (!product || $('tType').value === 'Preventative') { el.classList.add('hidden'); return; }
    const key = normText(product);
    const recent = relevantTreatmentHistory().filter((t) => t.product).slice(0, 2);
    const same = recent.filter((t) => normText(t.product) === key);
    if (recent.length === 2 && same.length === 2) {
      el.classList.remove('hidden');
      el.classList.add('warn');
      el.innerHTML = `⚠ This would be the <strong>third treatment in a row</strong> with ${esc(product)} (last used ${esc(fmtDate(recent[0].dateTreated))} and ${esc(fmtDate(recent[1].dateTreated))}). Pests can become resistant — consider alternating with a product that works differently (check the label for its chemical group).`;
    } else if (same.length && normText(recent[0].product) === key) {
      el.classList.remove('hidden');
      el.classList.add('info');
      el.innerHTML = `Same product as your last treatment (${esc(fmtDate(recent[0].dateTreated))}). Fine for a follow-up, but consider alternating next round.`;
    } else {
      el.classList.add('hidden');
    }
  }

  function autoNextDue() {
    const interval = $('tInterval').value;
    if (interval) $('tNext').value = addDays($('tDate').value || todayISO(), interval);
  }

  function renderDialogTreatments() {
    const plantId = $('recordId').value;
    const genus = $('genus').value.trim() || deriveGenus($('scientificName').value);
    $('treatGenusLabel').textContent = plantId
      ? `Showing treatments for this specimen, genus ${genus || '—'}, and whole collection.`
      : 'New unsaved record: choose Genus or Whole collection, or save the plant first for pot-specific treatments.';

    const specimenOpt = $('tScope').querySelector('option[value="specimen"]');
    specimenOpt.disabled = !plantId;
    if (!plantId && $('tScope').value === 'specimen') $('tScope').value = 'genus';

    const matching = state.treatments.filter((t) => {
      if (t.scope === 'collection') return true;
      if (t.scope === 'genus') return genus && t.genus.toLowerCase() === genus.toLowerCase();
      return plantId && t.plantId === plantId;
    }).sort((a, b) => (b.dateTreated || '').localeCompare(a.dateTreated || ''));

    if (!matching.length) {
      $('treatmentList').innerHTML = '<div class="empty small">No treatments recorded for this specimen or genus yet.</div>';
    } else {
      $('treatmentList').innerHTML = matching.map((t) => {
        const badgeCls = t.type === 'Fungus' ? 'fungus' : t.type === 'Preventative' ? 'preventative' : 'pest';
        const scopeLabel = t.scope === 'collection' ? 'Whole collection' : t.scope === 'genus' ? `Genus: ${t.genus}` : 'This specimen';
        return `
          <div class="treat-row">
            <span class="badge ${badgeCls}">${esc(t.type)}</span>
            <div class="treat-main">
              <h3>${esc(t.issue || 'Treatment')} <span class="badge scope">${esc(scopeLabel)}</span></h3>
              <p>${esc(t.product || 'No product specified')}${t.intervalDays ? ` · every ${t.intervalDays} days` : ''}${t.notes ? ' — ' + esc(t.notes) : ''}</p>
            </div>
            <div class="treat-date">
              <small>${esc(fmtDate(t.dateTreated) || 'No date')}</small>
              ${t.nextDue && !t.done ? `<strong class="${isOverdue(t) ? 'overdue' : ''}">Due ${esc(fmtDate(t.nextDue))}</strong>` : ''}
              ${t.done ? '<small>✓ done</small>' : ''}
            </div>
            <div class="treat-actions">
              <button type="button" class="smallbtn" data-edit-treat="${esc(t.id)}">Edit</button>
              <button type="button" class="smallbtn" data-del-treat="${esc(t.id)}">Del</button>
            </div>
          </div>`;
      }).join('');
    }
    updateRotationHint();
  }

  function resetTreatmentForm() {
    $('tEditId').value = '';
    $('tType').value = 'Pest';
    $('tIssue').value = '';
    $('tProduct').value = '';
    $('tInterval').value = '';
    $('tDate').value = todayISO();
    $('tNext').value = '';
    $('tNotes').value = '';
    $('saveTreat').textContent = '＋ Add treatment';
    $('cancelTreatEdit').classList.add('hidden');
  }

  function openPlantDialog(plant = null, cloneFrom = null) {
    const src = plant || cloneFrom;
    const isEdit = Boolean(plant);
    $('dialogTitle').textContent = isEdit ? `Edit: ${plant.scientificName}` : cloneFrom ? `Another pot of ${cloneFrom.scientificName}` : 'Add a plant';
    $('recordId').value = isEdit ? plant.id : '';
    $('status').value = src ? (cloneFrom ? 'collection' : src.status) : 'collection';
    $('scientificName').value = src?.scientificName || '';
    $('genus').value = src?.genus || '';
    $('family').value = src?.family || 'Apocynaceae';
    $('acceptedName').value = src?.acceptedName || '';
    $('propagationType').value = cloneFrom ? 'cutting' : (src?.propagationType || '');
    $('dormancy').value = src?.dormancy || '';
    $('floweringSeason').value = src?.floweringSeason || '';
    $('acquiredDate').value = cloneFrom || !src ? todayISO() : (src?.acquiredDate || '');
    $('acquiredFrom').value = cloneFrom ? 'Own propagation' : (src?.acquiredFrom || '');
    $('quantity').value = cloneFrom ? 1 : (src?.quantity || 1);
    $('colourForm').value = src?.colourForm || '';
    $('colourList').innerHTML = (isAf() ? COLOUR_FORMS_AF : COLOUR_FORMS_EN).map((c) => `<option value="${esc(c)}">`).join('');
    {
      const loc = $('locality'); const v = src?.locality || '';
      loc.querySelectorAll('option[data-old]').forEach((o) => o.remove());
      if (v && ![...loc.options].some((o) => o.value === v)) {
        const o = document.createElement('option'); o.value = v; o.textContent = v; o.dataset.old = '1';
        loc.insertBefore(o, loc.options[1]);
      }
      loc.value = v;
    }
    $('notes').value = isEdit ? (src?.notes || '') : '';
    $('lossDate').value = isEdit ? (src?.lossDate || '') : '';
    $('lossCause').value = isEdit ? (src?.lossCause || '') : '';
    $('lossNotes').value = isEdit ? (src?.lossNotes || '') : '';
    $('sourceLegality').value = src?.sourceLegality || '';
    $('permitNumber').value = src?.permitNumber || '';
    $('citesAppendix').value = src?.citesAppendix || '';
    $('sensitiveLocality').checked = Boolean(src?.sensitiveLocality);
    $('gps').value = src?.gps || '';
    $('gpsRow').classList.toggle('blurred', $('sensitiveLocality').checked);

    workingPhotos = isEdit ? src.photos.map((ph) => ({ ...ph })) : [];
    workingFlowerLog = isEdit ? src.floweringLog.map((ev) => ({ ...ev })) : [];
    $('fDate').value = todayISO();
    $('fNote').value = '';
    renderPhotoGallery();
    renderFlowerLog();

    $('deleteRecord').classList.toggle('hidden', !isEdit);
    $('cloneRecord').classList.toggle('hidden', !isEdit);
    resetTreatmentForm();
    populateProductSelect();
    $('tScope').value = isEdit ? 'specimen' : 'genus';
    renderDialogTreatments();
    syncPickersFromFields();
    updateLossBox();
    updateNameCheck();
    updateCitesHint();
    updateCodeBox();
    switchDialogTab('details');
    $('recordDialog').showModal();
  }

  // ---------- photos ----------
  function openLightbox(dataUrl, caption) {
    const clean = safeImageUrl(dataUrl);
    if (!clean) return;
    $('lightboxImg').src = clean;
    $('lightboxCaption').textContent = caption || 'Specimen photograph';
    $('lightboxBody').classList.remove('zoomed');
    $('photoLightbox').showModal();
  }

  function resizeImage(file, macro = false) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = macro ? (CFG.maxMacroDimension || 2400) : (CFG.maxPhotoDimension || 1200);
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          canvas.getContext('2d').drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', macro ? (CFG.macroQuality || 0.9) : (CFG.photoQuality || 0.82)));
        } catch (err) {
          reject(err);
        } finally {
          URL.revokeObjectURL(url);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Could not decode image'));
      };
      img.src = url;
    });
  }

  async function filesToPhotos(files, label, eventId = '') {
    const out = [];
    const macro = label === MACRO_LABEL;
    for (const f of files) {
      try {
        const dataUrl = await resizeImage(f, macro);
        out.push({ id: uuid(), label, dataUrl, eventId, macro, takenAt: todayISO() });
      } catch (err) {
        showNotice(`Could not process image ${f.name || 'from camera'}: ${err.message}`);
      }
    }
    return out;
  }


  // ---------- in-app camera with macro mode ----------
  const cam = { stream: null, track: null, caps: {}, label: 'Flower face', onPhotos: null, count: 0, torch: false, busy: false };

  function cameraSupported() { return Boolean(navigator.mediaDevices?.getUserMedia); }

  // Falls back to the phone's own camera app (must be called inside a tap).
  function openNativeCamera(label, onPhotos) {
    state.captureLabel = label;
    state.nativeOnPhotos = onPhotos;
    $('captureInput').value = '';
    $('captureInput').click();
  }

  function openCamera({ label = 'Flower face', title = 'Take photo', onPhotos }) {
    if (!cameraSupported()) { openNativeCamera(label, onPhotos); return; }
    cam.onPhotos = onPhotos;
    cam.count = 0;
    cam.torch = false;
    $('cameraTitle').textContent = title;
    $('camThumbs').innerHTML = '';
    $('cameraStatus').textContent = 'Starting camera…';
    $('camShutter').disabled = false;
    ['zoomWrap', 'focusWrap', 'camTorch'].forEach((id) => $(id).classList.add('hidden'));
    $('cameraDialog').showModal();
    setCamLabel(label, false);
    startCameraStream();
  }

  async function startCameraStream() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 } },
        audio: false
      });
      if (!$('cameraDialog').open) { stream.getTracks().forEach((t) => t.stop()); return; }
      cam.stream = stream;
      cam.track = stream.getVideoTracks()[0];
      const v = $('cameraVideo');
      v.srcObject = stream;
      await v.play().catch(() => {});
      cam.caps = typeof cam.track.getCapabilities === 'function' ? cam.track.getCapabilities() : {};
      setupCamControls();
      await applyCamMode();
    } catch (err) {
      $('camShutter').disabled = true;
      $('cameraStatus').innerHTML = `Could not start the camera (${esc(err.message || err.name)}). Tap <strong>Phone camera app</strong> to use your phone's own camera instead.`;
    }
  }

  function stopCamera() {
    if (cam.stream) cam.stream.getTracks().forEach((t) => t.stop());
    cam.stream = null;
    cam.track = null;
    $('cameraVideo').srcObject = null;
  }

  function setupCamControls() {
    const c = cam.caps;
    const settings = cam.track?.getSettings ? cam.track.getSettings() : {};
    if (c.zoom && c.zoom.max > c.zoom.min) {
      const z = $('camZoom');
      z.min = c.zoom.min; z.max = c.zoom.max; z.step = c.zoom.step || 0.1;
      z.value = settings.zoom || c.zoom.min;
      $('zoomWrap').classList.remove('hidden');
    }
    if (c.focusDistance && Array.isArray(c.focusMode) && c.focusMode.includes('manual')) {
      const f = $('camFocus');
      f.min = c.focusDistance.min; f.max = c.focusDistance.max; f.step = c.focusDistance.step || 0.001;
      f.value = settings.focusDistance || c.focusDistance.min;
    }
    $('camTorch').classList.toggle('hidden', !c.torch);
  }

  function setCamLabel(label, apply = true) {
    cam.label = label;
    document.querySelectorAll('[data-cam-label]').forEach((b) => b.classList.toggle('active', b.dataset.camLabel === label));
    const macro = label === MACRO_LABEL;
    $('cameraMode').textContent = macro ? '🔬 Macro — corona close-up' : label;
    $('macroGuide').classList.toggle('hidden', !macro);
    $('cameraStage').classList.toggle('macro', macro);
    if (apply) applyCamMode();
  }

  async function applyCamConstraint(adv) {
    if (!cam.track || !Object.keys(adv).length) return false;
    try { await cam.track.applyConstraints({ advanced: [adv] }); return true; } catch (_) { return false; }
  }

  async function applyCamMode() {
    if (!cam.track) return;
    const c = cam.caps;
    const macro = cam.label === MACRO_LABEL;
    const canManualFocus = Boolean(c.focusDistance && Array.isArray(c.focusMode) && c.focusMode.includes('manual'));
    const adv = {};
    const notes = [];
    if (macro) {
      if (canManualFocus) { adv.focusMode = 'manual'; adv.focusDistance = c.focusDistance.min; notes.push('closest focus'); }
      else if (Array.isArray(c.focusMode) && c.focusMode.includes('continuous')) adv.focusMode = 'continuous';
      if (c.zoom && c.zoom.max >= 2) { adv.zoom = Math.max(c.zoom.min, 2); notes.push('2× zoom'); }
    } else {
      if (Array.isArray(c.focusMode) && c.focusMode.includes('continuous')) adv.focusMode = 'continuous';
      if (c.zoom) adv.zoom = Math.max(c.zoom.min, 1);
    }
    await applyCamConstraint(adv);
    if (adv.zoom) $('camZoom').value = adv.zoom;
    if (adv.focusDistance !== undefined) $('camFocus').value = adv.focusDistance;
    $('focusWrap').classList.toggle('hidden', !(macro && canManualFocus));

    $('cameraStatus').innerHTML = macro
      ? (notes.length
        ? `<strong>Macro mode:</strong> ${notes.join(' + ')}. Hold the phone about 10 cm from the corona, slide <em>Focus</em> until the hairs and papillae are sharp, then hold still and tap ● Take photo. Saved at high resolution.`
        : '<strong>Macro mode:</strong> this browser can\'t control focus or zoom. Move back until the corona is sharp — the photo is saved at high resolution so you can zoom in later. For the sharpest close-up, tap <strong>Phone camera app</strong> and use its own macro mode.')
      : 'Tap ● Take photo. Choose <strong>🔬 Macro</strong> for close-ups of the corona.';
  }

  async function takeCamPhoto() {
    if (!cam.track || cam.busy) return;
    cam.busy = true;
    $('camShutter').disabled = true;
    try {
      let blob = null;
      if ('ImageCapture' in window) {
        try { blob = await new window.ImageCapture(cam.track).takePhoto(); } catch (_) { blob = null; }
      }
      if (!blob) {
        const v = $('cameraVideo');
        const canvas = document.createElement('canvas');
        canvas.width = v.videoWidth;
        canvas.height = v.videoHeight;
        canvas.getContext('2d').drawImage(v, 0, 0);
        blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.95));
      }
      const flash = $('cameraFlash');
      flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
      const photos = await filesToPhotos([blob], cam.label);
      if (photos.length) {
        if (typeof cam.onPhotos === 'function') cam.onPhotos(photos);
        cam.count += photos.length;
        $('camThumbs').insertAdjacentHTML('beforeend', photos.map((ph) => `<img src="${safeImageUrl(ph.dataUrl)}" alt="${esc(ph.label)}" title="${esc(ph.label)}">`).join(''));
        $('cameraStatus').innerHTML = `${cam.count} photo${cam.count === 1 ? '' : 's'} added (${esc(cam.label)}). Take another, switch type, or tap <strong>Done</strong>.`;
      }
    } catch (err) {
      $('cameraStatus').textContent = `Could not take the photo: ${err.message}`;
    } finally {
      cam.busy = false;
      $('camShutter').disabled = false;
    }
  }

  // ---------- flowering today ----------
  function openFlowerDialog(plant) {
    state.flowerTargetId = plant.id;
    state.flowerShots = [];
    $('flowerTitle').textContent = plant.scientificName + (state.advanced && plant.plantCode ? ` · ${plant.plantCode}` : '');
    $('flowerDate').value = todayISO();
    $('flowerNote').value = '';
    renderFlowerShots();
    $('flowerDialog').showModal();
  }

  function addFlowerShots(photos) {
    state.flowerShots.push(...photos);
    renderFlowerShots();
  }

  function renderFlowerShots() {
    const gal = $('flowerShots');
    gal.innerHTML = state.flowerShots.length
      ? state.flowerShots.map((ph, idx) => `
        <div class="photo-item">
          <img src="${safeImageUrl(ph.dataUrl)}" alt="${esc(ph.label)}" data-zoom-shot="${idx}">
          <div class="photo-item-foot"><span>${esc(ph.label)}</span>
          <button type="button" class="smallbtn" data-remove-shot="${idx}" aria-label="Remove photo">×</button></div>
        </div>`).join('')
      : '<div class="empty small">No photo yet — tap a button below to open the camera, or save without a photo.</div>';
  }


  async function saveFlowering() {
    const p = state.plants.find((x) => x.id === state.flowerTargetId);
    if (!p) { $('flowerDialog').close(); return; }
    const before = { ...p, photos: [...p.photos], floweringLog: [...p.floweringLog] };
    const ev = { id: uuid(), date: $('flowerDate').value || todayISO(), note: $('flowerNote').value.trim() };
    const shots = state.flowerShots.map((ph) => ({ ...ph, eventId: ev.id }));
    const updated = normalizePlant({ ...p, floweringLog: [...p.floweringLog, ev], photos: [...shots, ...p.photos] });
    await savePlant(updated);
    $('flowerDialog').close();
    refreshAll();
    showToast(`Flowering logged for ${p.scientificName}${shots.length ? ` with ${shots.length} photo${shots.length > 1 ? 's' : ''}` : ''}.`, async () => {
      await savePlant(normalizePlant(before));
      refreshAll();
    });
  }

  // ---------- labels ----------
  async function assignMissingCodes(list) {
    const missing = list.filter((p) => isPot(p) && !p.plantCode)
      .sort((a, b) => a.scientificName.localeCompare(b.scientificName));
    for (const p of missing) {
      await issueCode(p);
      await dbPut('plants', p);
      hayCache.delete(p);
    }
    return missing.length;
  }

  function labelHTML(p, opts) {
    const extra = '';
    return `<div class="plabel ${opts.size}">
      ${opts.qr ? window.QR.svg(p.plantCode, { quiet: 1 }) : ''}
      <div class="plabel-text">
        ${trialLocked() ? '<span class="plabel-demo">DEMO</span>' : ''}
        <span class="plabel-code">${esc(p.plantCode)}</span>
        <span class="plabel-name">${esc(p.scientificName)}</span>
        ${extra ? `<span class="plabel-extra">${esc(extra)}</span>` : ''}
      </div>
    </div>`;
  }

  function labelOptions() {
    return { size: $('labelSize').value, qr: $('labelQr').checked };
  }

  function computeLabelPlants() {
    const which = $('labelWhich').value;
    let list;
    if (which === 'one') list = state.plants.filter((p) => p.id === state.labelOneId && p.plantCode);
    else if (which === 'all') list = state.plants.filter((p) => isPot(p) && p.plantCode);
    else if (which === 'filtered') list = getFilteredPlants().filter((p) => p.plantCode && p.status !== 'reference');
    else list = state.plants.filter((p) => isPot(p) && ['unprinted', 'outdated'].includes(labelStatus(p)));
    return list.sort((a, b) => a.plantCode.localeCompare(b.plantCode));
  }

  function renderLabelPreview() {
    state.labelPlants = computeLabelPlants();
    const opts = labelOptions();
    $('labelCount').textContent = state.labelPlants.length
      ? `${state.labelPlants.length} label${state.labelPlants.length === 1 ? '' : 's'} ready. Shown at actual print size.`
      : 'No labels to print for this selection.';
    $('labelPreview').innerHTML = state.labelPlants.map((p) => labelHTML(p, opts)).join('');
    $('printLabels').disabled = !state.labelPlants.length;
  }

  async function openLabelDialog(oneId = null) {
    const assigned = await assignMissingCodes(state.plants);
    if (assigned) {
      refreshAll();
      showNotice(`Assigned ${assigned} new plant code${assigned === 1 ? '' : 's'} to pots that had none.`);
    }
    state.labelOneId = oneId;
    const oneOpt = $('labelWhich').querySelector('option[value="one"]');
    oneOpt.hidden = !oneId;
    if (oneId) {
      const p = state.plants.find((x) => x.id === oneId);
      oneOpt.textContent = `This plant only (${p?.plantCode || ''})`;
      $('labelWhich').value = 'one';
    } else if ($('labelWhich').value === 'one') {
      $('labelWhich').value = 'needed';
    }
    renderLabelPreview();
    $('labelDialog').showModal();
  }

  async function printLabels() {
    const list = state.labelPlants;
    if (!list.length) return;
    const opts = labelOptions();
    $('printRoot').innerHTML = list.map((p) => labelHTML(p, opts)).join('');
    const reopenRecord = $('recordDialog').open;
    $('labelDialog').close();
    if (reopenRecord) $('recordDialog').close();
    document.body.classList.add('printing');
    const cleanup = () => {
      document.body.classList.remove('printing');
      $('printRoot').innerHTML = '';
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 1500);

    const before = list.map((p) => ({ id: p.id, name: p.labelPrintedName, code: p.labelPrintedCode, at: p.labelPrintedAt }));
    const today = todayISO();
    for (const p of list) {
      p.labelPrintedName = p.scientificName;
      p.labelPrintedCode = p.plantCode;
      p.labelPrintedAt = today;
    }
    await dbPutMany('plants', list);
    refreshAll();
    showToast(`${list.length} label${list.length === 1 ? '' : 's'} sent to the printer and marked as printed.`, async () => {
      before.forEach((b) => {
        const p = state.plants.find((x) => x.id === b.id);
        if (p) { p.labelPrintedName = b.name; p.labelPrintedCode = b.code; p.labelPrintedAt = b.at; }
      });
      await dbPutMany('plants', state.plants.filter((p) => before.some((b) => b.id === p.id)));
      refreshAll();
    });
  }

  // ---------- scanning ----------
  async function openScanDialog() {
    $('scanManual').value = '';
    $('scanDialog').showModal();
    const video = $('scanVideo');
    const status = $('scanStatus');
    const canDetect = 'BarcodeDetector' in window && navigator.mediaDevices?.getUserMedia;
    if (!canDetect) {
      video.classList.add('hidden');
      status.textContent = 'This browser cannot read QR codes directly (for example Safari on iPhone). Point your phone\'s camera app at the label to read the code, then type it below.';
      $('scanManual').focus();
      return;
    }
    try {
      const formats = await window.BarcodeDetector.getSupportedFormats?.() || ['qr_code'];
      if (!formats.includes('qr_code')) throw new Error('QR not supported');
      const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
      state.scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      video.srcObject = state.scanStream;
      video.classList.remove('hidden');
      await video.play();
      status.textContent = 'Point the camera at the QR code on the plant label…';
      state.scanTimer = setInterval(async () => {
        try {
          const codes = await detector.detect(video);
          if (codes.length) handleScannedCode(codes[0].rawValue);
        } catch (_) { /* keep trying */ }
      }, 350);
    } catch (err) {
      video.classList.add('hidden');
      status.textContent = `Camera scanning is not available (${err.message}). Type the plant code below instead.`;
    }
  }

  function stopScan() {
    clearInterval(state.scanTimer);
    state.scanTimer = null;
    if (state.scanStream) state.scanStream.getTracks().forEach((t) => t.stop());
    state.scanStream = null;
  }

  function handleScannedCode(value) {
    const p = findByCode(value);
    if (!p) {
      $('scanStatus').textContent = `No plant found with code “${value}”.`;
      return;
    }
    stopScan();
    $('scanDialog').close();
    openPlantDialog(p);
  }

  // ---------- products ----------
  async function saveProducts() {
    await saveMeta('products', state.products);
    populateProductSelect();
  }

  function renderProductList() {
    const list = [...state.products].sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name));
    $('productList').innerHTML = list.length ? list.map((p) => `
      <div class="product-row">
        <span class="badge ${p.type === 'Fungus' ? 'fungus' : p.type === 'Preventative' ? 'preventative' : 'pest'}">${esc(p.type)}</span>
        <div class="pmain"><strong>${esc(p.name)}</strong>${p.notes ? `<small>${esc(p.notes)}</small>` : ''}</div>
        <button type="button" class="smallbtn" data-edit-product="${esc(p.id)}">Edit</button>
        <button type="button" class="smallbtn" data-del-product="${esc(p.id)}">Del</button>
      </div>`).join('') : '<div class="empty small">No products yet. Add the products you use, or just type one when you log a treatment.</div>';
  }

  function resetProductForm() {
    ['pEditId', 'pName', 'pNotes'].forEach((id) => { $(id).value = ''; });
    $('pType').value = 'Pest';
    $('saveProduct').textContent = '＋ Add product';
    $('cancelProductEdit').classList.add('hidden');
  }

  // ---------- CSV ----------
  function parseCSV(text) {
    const clean = text.replace(/^﻿/, '');
    const rows = [];
    let row = [];
    let cell = '';
    let inQuotes = false;

    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (inQuotes) {
        if (ch === '"' && clean[i + 1] === '"') {
          cell += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell);
        cell = '';
      } else if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && clean[i + 1] === '\n') i++;
        row.push(cell);
        if (row.some((v) => v !== '')) rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
    row.push(cell);
    if (row.some((v) => v !== '')) rows.push(row);
    if (!rows.length) return [];

    const headers = rows[0].map((h) => h.trim());
    return rows.slice(1).map((cols) => {
      const obj = {};
      headers.forEach((h, idx) => { obj[h] = cols[idx] ?? ''; });
      return obj;
    });
  }

  function toCSV(rows, cols) {
    const q = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const lines = [cols.join(',')];
    rows.forEach((r) => lines.push(cols.map((c) => q(r[c])).join(',')));
    return '﻿' + lines.join('\r\n');
  }

  const FULL_CSV_COLS = [
    'id', 'plantCode', 'status', 'family', 'genus', 'scientificName', 'author', 'acceptedName',
    'siNumber', 'fieldNumber', 'tagNumber', 'propagationType', 'rootstock', 'dormancy',
    'floweringSeason', 'lastFlowered', 'quantity', 'colourForm', 'acquiredDate', 'acquiredFrom', 'locality', 'gps', 'notes',
    'sourceLegality', 'permitNumber', 'citesAppendix', 'sensitiveLocality',
    'lossDate', 'lossCause', 'lossNotes', 'favourite'
  ];

  // Merge an imported row into an existing record: blank or missing values never overwrite data.
  function mergeIncoming(existing, raw) {
    const merged = { ...existing };
    Object.entries(raw).forEach(([k, v]) => {
      if (k === 'id') return;
      if (v === undefined || v === null) return;
      if (typeof v === 'string' && v.trim() === '') return;
      if (Array.isArray(v) && v.length === 0) return;
      merged[k] = v;
    });
    // Derived from the flowering log; let normalizePlant recompute it.
    if (Array.isArray(raw.floweringLog) && raw.floweringLog.length) merged.lastFlowered = '';
    return normalizePlant(merged);
  }

  async function ingest(incomingPlants, incomingTreatments, { emptyAsRef = true } = {}) {
    const byId = new Map(state.plants.map((p) => [p.id, p]));
    const byCode = new Map(state.plants.filter((p) => p.plantCode).map((p) => [p.plantCode.toUpperCase(), p]));
    const bySi = new Map(state.plants.filter((p) => p.siNumber).map((p) => [p.siNumber.toLowerCase(), p]));
    let added = 0;
    let updated = 0;
    const toSave = [];

    for (const raw of incomingPlants) {
      if (!raw || (!raw.scientificName && !raw.genus)) continue;
      const existing = (raw.id && byId.get(String(raw.id)))
        || (raw.plantCode && byCode.get(String(raw.plantCode).toUpperCase()))
        || (raw.siNumber && bySi.get(String(raw.siNumber).toLowerCase()))
        || null;
      if (existing) {
        const merged = mergeIncoming(existing, raw);
        byId.set(existing.id, merged);
        toSave.push(merged);
        updated++;
      } else {
        const cloned = { ...raw };
        if (!cloned.status && emptyAsRef) {
          const populated = Boolean(
            cloned.tagNumber || cloned.fieldNumber || cloned.locality || cloned.notes ||
            cloned.acquiredDate || cloned.acquiredFrom || cloned.photo ||
            (Array.isArray(cloned.photos) && cloned.photos.length) || parseBool(cloned.favourite)
          );
          cloned.status = populated ? 'collection' : 'reference';
        }
        const norm = normalizePlant(cloned);
        if (byId.has(norm.id)) norm.id = uuid();
        byId.set(norm.id, norm);
        toSave.push(norm);
        added++;
      }
    }
    await dbPutMany('plants', toSave);

    const treatMap = new Map(state.treatments.map((t) => [t.id, t]));
    let addedT = 0;
    const tSave = [];
    for (const rawT of incomingTreatments) {
      const nt = normalizeTreatment(rawT);
      if (!treatMap.has(nt.id)) addedT++;
      treatMap.set(nt.id, nt);
      tSave.push(nt);
    }
    if (tSave.length) await dbPutMany('treatments', tSave);

    state.plants = [...byId.values()];
    state.treatments = [...treatMap.values()];
    return { added, updated, addedT };
  }

  async function importPayload(rawText, fileName) {
    let incomingPlants = [];
    let incomingTreatments = [];
    let incomingProducts = [];

    if (fileName.toLowerCase().endsWith('.csv')) {
      incomingPlants = parseCSV(rawText);
    } else {
      const parsed = JSON.parse(rawText);
      if (Array.isArray(parsed)) {
        incomingPlants = parsed;
      } else {
        incomingPlants = Array.isArray(parsed.plants) ? parsed.plants : [];
        incomingTreatments = Array.isArray(parsed.treatments) ? parsed.treatments : [];
        incomingProducts = Array.isArray(parsed.products) ? parsed.products : [];
        if (parsed.codeSeq) state.codeSeq = Math.max(state.codeSeq, Number(parsed.codeSeq) || 0);
        if (parsed.ownerName && !state.ownerName) await saveOwner(parsed.ownerName);
        const backupCode = (parsed.licence && parsed.licence.code) || (typeof parsed.license === 'string' ? parsed.license : '');
        if (backupCode && trialLocked()) {
          const lic = await verifyUnlockCode(backupCode);
          if (lic) await applyLicence(lic);
        }
      }
    }

    const { added, updated, addedT } = await ingest(incomingPlants, incomingTreatments, { emptyAsRef: $('importEmptyAsRef').checked });

    if (incomingProducts.length) {
      const map = new Map(state.products.map((p) => [p.id, p]));
      incomingProducts.map(normalizeProduct).forEach((p) => map.set(p.id, p));
      state.products = [...map.values()];
      await saveProducts();
    }
    await saveMeta('codeSeq', state.codeSeq);

    if (added > 0 && !state.plants.some(isPot) && $('statusFilter').value === 'collection') {
      $('statusFilter').value = 'reference';
    }
    refreshAll();
    showNotice(`Imported ${added} new records, updated ${updated}, and loaded ${addedT} treatments.`);
    renderLastBackup();
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function exportJSON() {
    const payload = {
      format: 'stapeliads-offline-explorer',
      version: 4,
      appVersion: '1.6',
      ownerName: state.ownerName || '',
      exportedAt: new Date().toISOString(),
      codeSeq: state.codeSeq,
      plants: state.plants,
      treatments: state.treatments,
      products: state.products,
      licence: state.license ? { code: state.license.code } : null
    };
    const fileName = `stapeliad-collector-backup-${todayISO()}.json`;
    const json = JSON.stringify(payload, null, 2);
    let done = false;
    const onPhone = window.matchMedia?.('(pointer: coarse)').matches;
    if (onPhone && typeof File === 'function' && navigator.canShare) {
      try {
        const file = new File([json], fileName, { type: 'application/json' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'Stapeliad Collector backup', text: 'Backup of my stapeliad collection — save this file on your PC.' });
          done = true;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') {
          showNotice('Backup not sent. Tap Back up now again when you are ready.');
          return;
        }
      }
    }
    if (!done) {
      downloadFile(fileName, json, 'application/json');
      done = true;
    }
    await saveMeta('lastBackupAt', Date.now());
    $('backupBanner').classList.add('hidden');
    await renderLastBackup();
    showNotice(onPhone
      ? 'Backup made. Keep a copy on your PC — see “How do I get my backup onto my PC?”.'
      : `Backup saved as ${fileName}. Keep it somewhere safe, such as Documents › Stapeliad backups.`);
  }

  // ---------- Word (.docx) plant list, built offline ----------
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  // Minimal uncompressed ZIP writer (a .docx is a ZIP of XML files).
  function zipStore(files, mime) {
    const enc = new TextEncoder();
    const parts = [];
    const central = [];
    let offset = 0;
    const DOS_DATE = 33; // 1980-01-01
    files.forEach((f) => {
      const name = enc.encode(f.name);
      const data = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
      const crc = crc32(data);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true);
      lh.setUint16(8, 0, true); lh.setUint16(10, 0, true); lh.setUint16(12, DOS_DATE, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true);
      lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), name, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
      ch.setUint16(10, 0, true); ch.setUint16(12, 0, true); ch.setUint16(14, DOS_DATE, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true);
      ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + data.length;
    });
    const cdSize = central.reduce((sum, a) => sum + a.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: mime });
  }

  function xmlEsc(s) {
    return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  // Word paragraph; runs = [{ text, italic, bold, size (half-points), color }]
  function wPara(runs, { spaceBefore = 0, spaceAfter = 60, indent = 0, keepNext = false } = {}) {
    const pPr = `<w:pPr>${keepNext ? '<w:keepNext/>' : ''}<w:spacing w:before="${spaceBefore}" w:after="${spaceAfter}"/>${indent ? `<w:ind w:left="${indent}"/>` : ''}</w:pPr>`;
    const r = runs.map((run) => `<w:r><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia" w:cs="Georgia"/>${run.bold ? '<w:b/>' : ''}${run.italic ? '<w:i/>' : ''}${run.color ? `<w:color w:val="${run.color}"/>` : ''}<w:sz w:val="${run.size || 22}"/></w:rPr><w:t xml:space="preserve">${xmlEsc(run.text)}</w:t></w:r>`).join('');
    return `<w:p>${pPr}${r}</w:p>`;
  }

  // Botanical style: names in italics, rank words (subsp., var., f.) upright.
  function nameRuns(name, size = 22) {
    return String(name).split(' ').map((word, i, arr) => ({
      text: word + (i < arr.length - 1 ? ' ' : ''),
      italic: !/^(subsp\.|ssp\.|var\.|f\.|forma|cv\.|aff\.|cf\.|sp\.|spp\.)$/i.test(word),
      size
    }));
  }

  function buildPlantListDocx(groups, subtitle, note = '', topNote = '') {
    const body = [
      wPara([{ text: isAf() ? 'Stapeliad-versamelaar — Plantlys' : 'Stapeliad Collector — Plant list', bold: true, size: 36, color: '183D32' }], { spaceAfter: 60 }),
      wPara([{ text: subtitle, size: 20, color: '68766F' }], { spaceAfter: topNote ? 60 : 240 })
    ];
    if (topNote) body.push(wPara([{ text: topNote, bold: true, size: 18, color: '9A7A2A' }], { spaceAfter: 240 }));
    groups.forEach(([genus, names]) => {
      body.push(wPara([{ text: genus, bold: true, italic: true, size: 26, color: '183D32' }, { text: `  (${names.length})`, size: 20, color: '68766F' }], { spaceBefore: 200, spaceAfter: 60, keepNext: true }));
      names.forEach((n) => body.push(wPara(nameRuns(n), { spaceAfter: 20, indent: 360 })));
    });
    if (note) body.push(wPara([{ text: note, italic: true, size: 18, color: '68766F' }], { spaceBefore: 360 }));
    const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const types = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`;
    const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;
    return zipStore([
      { name: '[Content_Types].xml', data: types },
      { name: '_rels/.rels', data: rels },
      { name: 'word/document.xml', data: doc }
    ], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  }

  function exportShareList() {
    const collectionOnly = $('shareCollectionOnly').checked;
    const list = state.plants.filter((p) => (collectionOnly ? isPot(p) : p.status !== 'deceased'));
    if (!list.length) {
      showNotice(collectionOnly ? 'No plants in your collection yet — nothing to export.' : 'No plants to export.');
      return;
    }
    const byGenus = new Map();
    list.forEach((p) => {
      const g = p.genus || deriveGenus(p.scientificName);
      if (!byGenus.has(g)) byGenus.set(g, new Set());
      byGenus.get(g).add(p.scientificName);
    });
    const groups = [...byGenus.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([g, set]) => [g, [...set].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))]);
    const total = groups.reduce((sum, [, names]) => sum + names.length, 0);
    const subtitle = isAf()
      ? `${state.ownerName ? `Versameling van ${state.ownerName} · ` : ''}${total} ${total === 1 ? 'spesie' : 'spesies'} in ${groups.length} ${groups.length === 1 ? 'genus' : 'genera'} · ${fmtDate(todayISO())}`
      : `${state.ownerName ? `Collection of ${state.ownerName} · ` : ''}${total} species in ${groups.length} ${groups.length === 1 ? 'genus' : 'genera'} · ${fmtDate(todayISO())}`;
    const af = isAf();
    const topNote = trialLocked()
      ? (af ? 'DEMO-KOPIE — gemaak met die demo-weergawe van Stapeliad-versamelaar' : 'DEMO COPY — made with the demo version of Stapeliad Collector')
      : '';
    const note = state.license ? `${af ? 'Stapeliad-versamelaar · Gelisensieer aan' : 'Stapeliad Collector · Licensed to'} ${state.license.name}` : '';
    const blob = buildPlantListDocx(groups, subtitle, note, topNote);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stapeliad-collector-plant-list-${todayISO()}.docx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showNotice(`Plant list exported as a Word document: ${total} species in ${groups.length} genera (names only).`);
  }

  // ---------- taxonomy cleanup ----------
  function tidyRankNotation(name) {
    return name
      .replace(/\bssp\.?\s+/g, 'subsp. ')
      .replace(/\bsubsp\s+/g, 'subsp. ')
      .replace(/\bvar\s+/g, 'var. ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function hasUserContent(p) {
    return Boolean(
      p.status !== 'reference' || p.tagNumber || p.fieldNumber || p.locality || p.plantCode ||
      p.notes || p.acquiredDate || p.acquiredFrom || p.photos.length || p.favourite || p.floweringLog.length
    );
  }

  async function runTaxonomyCleanup() {
    if (!state.plants.length) {
      showNotice('No plants in the database to check.');
      return;
    }

    const snapshot = state.plants.map((p) => JSON.parse(JSON.stringify(p)));
    const working = state.plants.map((p) => normalizePlant(JSON.parse(JSON.stringify(p))));
    let fixedNames = 0;
    let mappedSynonyms = 0;
    let mergedDuplicates = 0;

    for (const p of working) {
      const tidy = tidyRankNotation(p.scientificName);
      const target = TAXONOMY_TYPOS[tidy] || tidy;
      if (target !== p.scientificName) {
        p.scientificName = target;
        p.genus = deriveGenus(p.scientificName);
        fixedNames++;
      }
      if (p.genus === 'Angolluma') {
        if (!p.acceptedName) {
          p.acceptedName = 'Orbea ' + p.scientificName.split(/\s+/).slice(1).join(' ');
          mappedSynonyms++;
        }
      } else if (SYNONYM_MAP[p.scientificName] && !p.acceptedName) {
        p.acceptedName = SYNONYM_MAP[p.scientificName];
        mappedSynonyms++;
      }
      if (/(hybrids|freaks|unknown\??$)/i.test(p.scientificName) && !p.notes) {
        p.notes = 'Flagged by taxonomy cleanup: placeholder / unverified entry, not a natural taxon.';
      }
    }

    // Remove empty stubs that duplicate another record exactly, or whose accepted name already exists.
    const kept = [];
    const seen = new Map();
    const names = new Set(working.map((p) => p.scientificName.toLowerCase()));
    const sorted = [...working].sort((a, b) => Number(hasUserContent(b)) - Number(hasUserContent(a)));
    for (const p of sorted) {
      const key = p.scientificName.toLowerCase();
      if (!hasUserContent(p)) {
        if (seen.has(key)) { mergedDuplicates++; continue; }
        if (p.acceptedName && names.has(p.acceptedName.toLowerCase()) && p.acceptedName.toLowerCase() !== key) {
          mergedDuplicates++;
          continue;
        }
      }
      if (!seen.has(key)) seen.set(key, p);
      kept.push(p);
    }

    state.plants = kept;
    await dbReplaceAll('plants', kept);
    refreshAll();
    showToast(
      `Cleaned: ${fixedNames} names tidied, ${mappedSynonyms} synonym links, ${mergedDuplicates} empty duplicate stubs removed.`,
      async () => {
        state.plants = snapshot.map(normalizePlant);
        await dbReplaceAll('plants', state.plants);
        refreshAll();
      }
    );
  }

  // ---------- events ----------
  function wireEvents() {
    window.addEventListener('online', updateConnectionStatus);
    window.addEventListener('offline', updateConnectionStatus);

    $('toggleHero').addEventListener('click', async () => {
      const hero = $('heroCover');
      const collapsed = hero.classList.toggle('collapsed');
      $('toggleHero').textContent = collapsed ? 'Show cover' : 'Hide cover';
      $('toggleHero').setAttribute('aria-expanded', String(!collapsed));
      await saveMeta('heroCollapsed', collapsed);
    });

    $('guideDrawer').addEventListener('toggle', async () => {
      await saveMeta('guideOpen', $('guideDrawer').open);
    });

    // Search re-renders on "input" only. Listening to "change" as well re-rendered the list when the
    // search box lost focus, which swallowed the first tap on a card button.
    $('search').addEventListener('input', renderCollection);
    ['statusFilter', 'genusFilter', 'dormancyFilter'].forEach((id) => {
      $(id).addEventListener('change', renderCollection);
    });

    $('searchHint').addEventListener('click', (e) => {
      const b = e.target.closest('[data-hint]');
      if (!b) return;
      if (b.dataset.hint === 'search-all') $('statusFilter').value = 'all';
      if (b.dataset.hint === 'clear-flowered') state.floweredThisYearOnly = false;
      renderCollection();
    });

    $('favouritesOnly').addEventListener('click', () => {
      state.favouritesOnly = !state.favouritesOnly;
      $('favouritesOnly').classList.toggle('active', state.favouritesOnly);
      renderCollection();
    });

    $('hasPhotoOnly').addEventListener('click', () => {
      state.hasPhotoOnly = !state.hasPhotoOnly;
      $('hasPhotoOnly').classList.toggle('active', state.hasPhotoOnly);
      renderCollection();
    });

    $('treatmentsDueOnly').addEventListener('click', () => {
      state.treatmentsDueOnly = !state.treatmentsDueOnly;
      $('treatmentsDueOnly').classList.toggle('active', state.treatmentsDueOnly);
      renderCollection();
    });

    $('clearFilters').addEventListener('click', () => {
      $('search').value = '';
      $('statusFilter').value = 'collection';
      $('genusFilter').value = '';
      $('dormancyFilter').value = '';
      state.favouritesOnly = false;
      state.hasPhotoOnly = false;
      state.treatmentsDueOnly = false;
      state.floweredThisYearOnly = false;
      $('favouritesOnly').classList.remove('active');
      $('hasPhotoOnly').classList.remove('active');
      $('treatmentsDueOnly').classList.remove('active');
      renderCollection();
    });

    document.querySelectorAll('[data-stat-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        $('statusFilter').value = btn.dataset.statStatus;
        renderCollection();
        $('plantGrid').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    $('statDueBtn').addEventListener('click', () => {
      state.showDuePanel = true;
      renderDuePanel();
      if (!$('duePanel').classList.contains('hidden')) {
        $('duePanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        showNotice('No treatments due in the next 7 days.');
      }
    });

    $('statFlowerBtn').addEventListener('click', () => {
      state.floweredThisYearOnly = !state.floweredThisYearOnly;
      if (state.floweredThisYearOnly) $('statusFilter').value = 'all';
      renderCollection();
      $('plantGrid').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    $('statLossBtn').addEventListener('click', () => {
      state.showLossPanel = !state.showLossPanel;
      renderLossPanel();
      if (state.showLossPanel) $('lossPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('toggleLossPanel').addEventListener('click', () => {
      state.showLossPanel = false;
      renderLossPanel();
    });

    $('toggleDuePanel').addEventListener('click', () => {
      state.showDuePanel = false;
      renderDuePanel();
    });

    $('viewCards').addEventListener('click', async () => {
      state.view = 'cards';
      $('viewCards').classList.add('active');
      $('viewList').classList.remove('active');
      await saveMeta('view', 'cards');
      renderCollection();
    });

    $('viewList').addEventListener('click', async () => {
      state.view = 'list';
      $('viewList').classList.add('active');
      $('viewCards').classList.remove('active');
      await saveMeta('view', 'list');
      renderCollection();
    });

    $('expandAll').addEventListener('click', () => {
      document.querySelectorAll('.genus-group').forEach((d) => {
        d.open = true;
        state.expandedGenera.add(d.dataset.genus);
      });
    });

    $('collapseAll').addEventListener('click', () => {
      state.expandedGenera.clear();
      document.querySelectorAll('.genus-group').forEach((d) => { d.open = false; });
    });

    $('plantGrid').addEventListener('toggle', (e) => {
      if (e.target.matches('.genus-group')) {
        const g = e.target.dataset.genus;
        if (e.target.open) state.expandedGenera.add(g);
        else state.expandedGenera.delete(g);
      }
    }, true);

    $('plantGrid').addEventListener('click', async (e) => {
      const editBtn = e.target.closest('[data-edit]');
      if (editBtn) {
        const p = state.plants.find((x) => x.id === editBtn.dataset.edit);
        if (p) openPlantDialog(p);
        return;
      }

      const flowerBtn = e.target.closest('[data-flower]');
      if (flowerBtn) {
        const p = state.plants.find((x) => x.id === flowerBtn.dataset.flower);
        if (p) {
          openFlowerDialog(p);
          openCamera({ label: 'Flower face', title: `Flowering: ${p.scientificName}`, onPhotos: addFlowerShots }); // one tap opens the camera
        }
        return;
      }

      const favBtn = e.target.closest('[data-fav]');
      if (favBtn) {
        const p = state.plants.find((x) => x.id === favBtn.dataset.fav);
        if (p) {
          p.favourite = !p.favourite;
          await dbPut('plants', p);
          refreshAll();
        }
        return;
      }

      const benchBtn = e.target.closest('[data-add-bench]');
      if (benchBtn) {
        const p = state.plants.find((x) => x.id === benchBtn.dataset.addBench);
        if (p) {
          const before = { status: p.status, acquiredDate: p.acquiredDate, plantCode: p.plantCode, codeName: p.codeName };
          p.status = 'collection';
          if (!p.acquiredDate) p.acquiredDate = todayISO();
          if (!p.plantCode) await issueCode(p);
          hayCache.delete(p);
          await dbPut('plants', p);
          refreshAll();
          showToast(state.advanced ? `Added ${p.scientificName} to your collection as ${p.plantCode}.` : `Added ${p.scientificName} to your collection.`, async () => {
            Object.assign(p, before);
            hayCache.delete(p);
            await dbPut('plants', p);
            refreshAll();
          });
        }
        return;
      }

      const zoomImg = e.target.closest('[data-zoom-plant]');
      if (zoomImg) {
        const p = state.plants.find((x) => x.id === zoomImg.dataset.zoomPlant);
        if (p && p.photos[0]) openLightbox(p.photos[0].dataUrl, `${p.scientificName} — ${p.photos[0].label}`);
      }
    });

    $('dueList').addEventListener('click', async (e) => {
      const doneBtn = e.target.closest('[data-done-treat]');
      if (!doneBtn) return;
      const t = state.treatments.find((x) => x.id === doneBtn.dataset.doneTreat);
      if (!t) return;
      const today = todayISO();
      t.done = true;
      const next = normalizeTreatment({
        ...t,
        id: uuid(),
        dateTreated: today,
        nextDue: t.intervalDays ? addDays(today, t.intervalDays) : '',
        done: !t.intervalDays
      });
      await dbPut('treatments', t);
      await dbPut('treatments', next);
      state.treatments.push(next);
      refreshAll();
      showToast(t.intervalDays ? `Application logged. Next due ${fmtDate(next.nextDue)}.` : 'Application logged.', async () => {
        t.done = false;
        await dbPut('treatments', t);
        await dbDelete('treatments', next.id);
        state.treatments = state.treatments.filter((x) => x.id !== next.id);
        refreshAll();
      });
    });

    $('filterToggle').addEventListener('click', () => {
      const open = $('filterPanel').classList.toggle('hidden') === false;
      $('filterToggle').setAttribute('aria-expanded', String(open));
      $('filterToggle').classList.toggle('active', open);
    });
    $('fabAdd').addEventListener('click', () => openPlantDialog(null));
    $('advancedToggle').addEventListener('change', async () => {
      state.advanced = $('advancedToggle').checked;
      await saveMeta('advanced', state.advanced);
      applyMode();
      refreshAll();
      showToast(state.advanced ? 'Advanced features are on.' : 'Simple mode: advanced features hidden. Nothing was deleted.');
    });
    $('welcomeDismiss').addEventListener('click', async () => {
      state.welcomeDone = true;
      await saveMeta('welcomeDone', true);
      renderWelcome();
    });
    $('wsNameBtn').addEventListener('click', () => { window.scrollTo({ top: 0, behavior: 'smooth' }); openOwnerEditor(); });
    $('wsPlantBtn').addEventListener('click', () => openPlantDialog(null));
    $('sensitiveLocality').addEventListener('change', () => $('gpsRow').classList.toggle('blurred', $('sensitiveLocality').checked));
    $('gpsHere').addEventListener('click', () => {
      const tr_ = (m) => (window.t ? window.t(m) : m);
      if (!navigator.geolocation) { showToast(tr_('Could not get your location. Check that location is switched on and allowed for this app.')); return; }
      $('gpsHere').disabled = true;
      navigator.geolocation.getCurrentPosition((pos) => {
        $('gps').value = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
        $('gpsHere').disabled = false;
        showToast(tr_('Location added.'));
      }, () => {
        $('gpsHere').disabled = false;
        showToast(tr_('Could not get your location. Check that location is switched on and allowed for this app.'));
      }, { enableHighAccuracy: true, timeout: 15000 });
    });
    $('wsHomeBtn').addEventListener('click', () => {
      if (deferredInstall) { $('installBtn').click(); return; }
      try { localStorage.removeItem('stapeliad-install-dismissed'); } catch (_) { /* ignore */ }
      renderInstallBar();
      $('installBar').scrollIntoView({ behavior: 'smooth', block: 'center' });
      $('installBar').classList.remove('flash'); void $('installBar').offsetWidth; $('installBar').classList.add('flash');
    });
    document.addEventListener('click', async (e) => {
      if (!e.target.closest) return;
      if (e.target.closest('#showExample')) {
        try {
          if (typeof window.buildExamplePlant !== 'function') {
            await new Promise((ok, fail) => { const sc = document.createElement('script'); sc.src = 'example-plant.js'; sc.onload = ok; sc.onerror = fail; document.head.appendChild(sc); });
          }
          await savePlant(normalizePlant(window.buildExamplePlant(isAf() ? 'af' : 'en')));
          refreshAll();
          showToast(tr('Here is an example plant. Tap it to see the full record.'));
        } catch (_) { showToast(tr('The example could not be loaded.')); }
      }
      if (e.target.closest('#removeExample')) {
        await removeSamplePlants();
        showToast(tr('Example removed.'));
      }
    });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => document.body.classList.toggle('welcome-in-view', en.isIntersecting && !$('welcomeCard').classList.contains('hidden')));
      }, { threshold: 0.05 });
      io.observe($('welcomeCard'));
    }
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstall = e;
      renderWelcome();
    });
    $('installNowBar').addEventListener('click', () => $('installBtn').click());
    $('installDismiss').addEventListener('click', () => {
      try { localStorage.setItem('stapeliad-install-dismissed', '1'); } catch (_) { /* ignore */ }
      renderInstallBar();
    });
    $('installChip').addEventListener('click', () => {
      try { localStorage.removeItem('stapeliad-install-dismissed'); } catch (_) { /* ignore */ }
      renderInstallBar();
      $('installBar').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    window.addEventListener('appinstalled', () => { deferredInstall = null; renderWelcome(); });
    $('installBtn').addEventListener('click', async () => {
      if (!deferredInstall) return;
      deferredInstall.prompt();
      try { await deferredInstall.userChoice; } catch (_) { /* ignore */ }
      deferredInstall = null;
      renderWelcome();
    });
    $('restoreFile').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        await importPayload(await file.text(), file.name);
        showNotice(`Backup restored from ${file.name}. Plants were added or updated; nothing was deleted.`);
      } catch (err) {
        showNotice(`Could not restore that file: ${err.message}. Choose a stapeliad-collector-backup….json file.`);
      } finally {
        e.target.value = '';
      }
    });

    $('ownerShow').addEventListener('click', openOwnerEditor);
    $('ownerCancel').addEventListener('click', closeOwnerEditor);
    $('ownerInput').addEventListener('keydown', (e) => { if (e.key === 'Escape') closeOwnerEditor(); });
    $('ownerForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      await saveOwner($('ownerInput').value);
      closeOwnerEditor();
    });

    $('addRecord').addEventListener('click', () => openPlantDialog(null));
    $('closeDialog').addEventListener('click', () => $('recordDialog').close());
    $('cancelDialog').addEventListener('click', () => $('recordDialog').close());

    document.querySelectorAll('#recordDialog .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.tab === 'treatments') renderDialogTreatments();
        switchDialogTab(btn.dataset.tab);
      });
    });

    $('genusPick').addEventListener('change', () => {
      const g = $('genusPick').value;
      if (g === OTHER) {
        $('genus').classList.remove('hidden');
        $('genus').value = '';
        $('scientificName').value = '';
        populateSpeciesPick(OTHER, OTHER);
        $('genus').focus();
      } else {
        $('genus').classList.add('hidden');
        $('genus').value = g;
        if (!$('scientificName').value.trim().startsWith(g + ' ')) $('scientificName').value = '';
        populateSpeciesPick(g, speciesFor(g).includes($('scientificName').value.trim()) ? $('scientificName').value.trim() : '');
      }
      afterNameChange();
    });
    $('speciesPick').addEventListener('change', () => {
      const v = $('speciesPick').value;
      if (v === OTHER) {
        const g = $('genus').value.trim();
        if (!$('scientificName').value.trim() && g) $('scientificName').value = g + ' ';
        $('scientificName').focus();
      } else if (v) {
        $('scientificName').value = v;
      }
      afterNameChange();
    });
    $('scientificName').addEventListener('input', () => {
      const name = $('scientificName').value.trim();
      const g = $('genus').value.trim();
      if (g && $('genusPick').value !== OTHER && $('speciesPick').options.length) {
        $('speciesPick').value = speciesFor(g).includes(name) ? name : (name ? OTHER : '');
      }
      updateNameCheck();
      updateCodeBox();
    });
    $('scientificName').addEventListener('blur', () => {
      const name = $('scientificName').value.trim();
      if (name && (!$('genus').value.trim() || !name.startsWith($('genus').value.trim() + ' '))) {
        $('genus').value = deriveGenus(name);
        syncPickersFromFields();
      }
      afterNameChange();
    });
    $('nameCheck').addEventListener('click', (e) => {
      const b = e.target.closest('[data-suggest]');
      if (!b) return;
      $('scientificName').value = b.dataset.suggest;
      $('genus').value = deriveGenus(b.dataset.suggest);
      syncPickersFromFields();
      afterNameChange();
    });
    $('genus').addEventListener('input', updateCitesHint);
    $('acceptedName').addEventListener('input', updateCitesHint);
    $('status').addEventListener('change', () => { updateLossBox(); updateCodeBox(); });

    $('photo').addEventListener('change', async (e) => {
      const files = [...(e.target.files || [])];
      if (!files.length) return;
      const added = await filesToPhotos(files, $('photoLabel').value || 'General');
      workingPhotos.push(...added);
      e.target.value = '';
      renderPhotoGallery();
    });

    const galleryClick = (e) => {
      const rem = e.target.closest('[data-remove-photo]');
      if (rem) {
        workingPhotos.splice(Number(rem.dataset.removePhoto), 1);
        renderPhotoGallery();
        renderFlowerLog();
        return;
      }
      const zoom = e.target.closest('[data-zoom-working]');
      if (zoom) {
        const ph = workingPhotos[Number(zoom.dataset.zoomWorking)];
        if (ph) openLightbox(ph.dataUrl, `${$('scientificName').value || 'Specimen'} — ${ph.label}`);
      }
    };
    $('photoGallery').addEventListener('click', galleryClick);
    $('flowerLogList').addEventListener('click', (e) => {
      const add = e.target.closest('[data-event-photo]');
      if (add) {
        state.eventPhotoTarget = add.dataset.eventPhoto;
        $('eventPhotoInput').value = '';
        $('eventPhotoInput').click();
        return;
      }
      const del = e.target.closest('[data-del-event]');
      if (del) {
        const id = del.dataset.delEvent;
        workingFlowerLog = workingFlowerLog.filter((ev) => ev.id !== id);
        workingPhotos.forEach((ph) => { if (ph.eventId === id) ph.eventId = ''; });
        renderFlowerLog();
        renderPhotoGallery();
        return;
      }
      galleryClick(e);
    });
    $('eventPhotoInput').addEventListener('change', async (e) => {
      const files = [...(e.target.files || [])];
      if (!files.length || !state.eventPhotoTarget) return;
      const label = $('photoLabel').value || 'Flower face';
      const added = await filesToPhotos(files, label, state.eventPhotoTarget);
      workingPhotos.push(...added);
      renderPhotoGallery();
      renderFlowerLog();
    });
    $('addFlowerEvent').addEventListener('click', () => {
      const date = $('fDate').value || todayISO();
      workingFlowerLog.push({ id: uuid(), date, note: $('fNote').value.trim() });
      $('fNote').value = '';
      renderFlowerLog();
    });

    // Flowering today dialog
    document.querySelectorAll('[data-shot]').forEach((b) => b.addEventListener('click', () => {
      const p = state.plants.find((x) => x.id === state.flowerTargetId);
      openCamera({ label: b.dataset.shot, title: `Flowering: ${p ? p.scientificName : ''}`, onPhotos: addFlowerShots });
    }));
    $('captureInput').addEventListener('change', async (e) => {
      const files = [...(e.target.files || [])];
      if (!files.length) return;
      const shots = await filesToPhotos(files, state.captureLabel);
      if (typeof state.nativeOnPhotos === 'function') state.nativeOnPhotos(shots);
    });

    // In-app camera
    const addWorkingPhotos = (photos) => { workingPhotos.push(...photos); renderPhotoGallery(); };
    const camTitle = () => `Photos: ${$('scientificName').value.trim() || 'new plant'}`;
    $('takePhotoBtn').addEventListener('click', () => {
      const label = $('photoLabel').value || 'Flower face';
      openCamera({ label: ['Flower face', MACRO_LABEL, 'Side / tube', 'Stem / habit'].includes(label) ? label : 'Flower face', title: camTitle(), onPhotos: addWorkingPhotos });
    });
    $('takeMacroBtn').addEventListener('click', () => openCamera({ label: MACRO_LABEL, title: camTitle(), onPhotos: addWorkingPhotos }));
    document.querySelectorAll('[data-cam-label]').forEach((b) => b.addEventListener('click', () => setCamLabel(b.dataset.camLabel)));
    $('camShutter').addEventListener('click', takeCamPhoto);
    $('camDone').addEventListener('click', () => $('cameraDialog').close());
    $('closeCamera').addEventListener('click', () => $('cameraDialog').close());
    $('cameraDialog').addEventListener('close', stopCamera);
    $('camNative').addEventListener('click', () => {
      const { label, onPhotos } = { label: cam.label, onPhotos: cam.onPhotos };
      $('cameraDialog').close();
      openNativeCamera(label, onPhotos);
    });
    $('camZoom').addEventListener('input', () => applyCamConstraint({ zoom: Number($('camZoom').value) }));
    $('camFocus').addEventListener('input', () => applyCamConstraint({ focusMode: 'manual', focusDistance: Number($('camFocus').value) }));
    $('camTorch').addEventListener('click', async () => {
      if (await applyCamConstraint({ torch: !cam.torch })) {
        cam.torch = !cam.torch;
        $('camTorch').classList.toggle('active', cam.torch);
      }
    });
    $('flowerShots').addEventListener('click', (e) => {
      const rem = e.target.closest('[data-remove-shot]');
      if (rem) { state.flowerShots.splice(Number(rem.dataset.removeShot), 1); renderFlowerShots(); return; }
      const z = e.target.closest('[data-zoom-shot]');
      if (z) {
        const ph = state.flowerShots[Number(z.dataset.zoomShot)];
        if (ph) openLightbox(ph.dataUrl, ph.label);
      }
    });
    $('saveFlower').addEventListener('click', saveFlowering);
    $('cancelFlower').addEventListener('click', () => $('flowerDialog').close());
    $('closeFlower').addEventListener('click', () => $('flowerDialog').close());

    // Lightbox
    $('closeLightbox').addEventListener('click', () => $('photoLightbox').close());
    $('zoomToggle').addEventListener('click', () => $('lightboxBody').classList.toggle('zoomed'));
    $('lightboxImg').addEventListener('click', () => $('lightboxBody').classList.toggle('zoomed'));
    $('photoLightbox').addEventListener('click', (e) => {
      if (e.target === $('photoLightbox')) $('photoLightbox').close();
    });

    // Save record
    $('recordForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = $('recordId').value;
      const existing = id ? state.plants.find((p) => p.id === id) : null;
      const sci = $('scientificName').value.trim();
      if (!sci) return;
      const status = $('status').value;

      const updated = normalizePlant({
        ...(existing || {}),
        id: id || uuid(),
        status,
        scientificName: sci,
        genus: $('genus').value.trim() || deriveGenus(sci),
        family: $('family').value.trim() || 'Apocynaceae',
        acceptedName: $('acceptedName').value,
        propagationType: $('propagationType').value,
        dormancy: $('dormancy').value,
        floweringSeason: $('floweringSeason').value,
        acquiredDate: $('acquiredDate').value,
        acquiredFrom: $('acquiredFrom').value,
        locality: $('locality').value,
        gps: $('gps').value,
        quantity: $('quantity').value,
        colourForm: $('colourForm').value,
        notes: $('notes').value,
        lossDate: status === 'deceased' ? $('lossDate').value : '',
        lossCause: status === 'deceased' ? $('lossCause').value : '',
        lossNotes: status === 'deceased' ? $('lossNotes').value : '',
        sourceLegality: $('sourceLegality').value,
        permitNumber: $('permitNumber').value,
        citesAppendix: $('citesAppendix').value,
        sensitiveLocality: $('sensitiveLocality').checked,
        photos: workingPhotos,
        floweringLog: workingFlowerLog,
        lastFlowered: ''
      });

      if (isPot(updated) && !updated.plantCode) await issueCode(updated);

      await savePlant(updated);
      if ($('statusFilter').value !== 'all' && $('statusFilter').value !== updated.status) {
        $('statusFilter').value = updated.status;
      }
      state.expandedGenera.add(updated.genus);
      $('recordDialog').close();
      refreshAll();
      if (!existing) showToast(state.advanced && updated.plantCode ? `Saved ${updated.scientificName} with plant code ${updated.plantCode}.` : `Saved ${updated.scientificName} to your collection.`);
    });

    $('deleteRecord').addEventListener('click', async () => {
      const id = $('recordId').value;
      const target = state.plants.find((p) => p.id === id);
      if (!target) return;
      const ownTreatments = state.treatments.filter((t) => t.scope === 'specimen' && t.plantId === id);
      await dbDelete('plants', id);
      for (const t of ownTreatments) await dbDelete('treatments', t.id);
      state.plants = state.plants.filter((p) => p.id !== id);
      state.treatments = state.treatments.filter((t) => !ownTreatments.includes(t));
      $('recordDialog').close();
      refreshAll();
      showToast(`Deleted ${target.scientificName}${ownTreatments.length ? ` and ${ownTreatments.length} pot treatment${ownTreatments.length > 1 ? 's' : ''}` : ''}.`, async () => {
        await dbPut('plants', target);
        if (ownTreatments.length) await dbPutMany('treatments', ownTreatments);
        state.plants.push(target);
        state.treatments.push(...ownTreatments);
        refreshAll();
      });
    });

    $('cloneRecord').addEventListener('click', () => {
      const id = $('recordId').value;
      const target = state.plants.find((p) => p.id === id);
      if (!target) return;
      $('recordDialog').close();
      openPlantDialog(null, target);
    });

    $('printOneLabel').addEventListener('click', () => {
      const id = $('recordId').value;
      if (id) openLabelDialog(id);
    });
    $('newCode').addEventListener('click', async () => {
      const p = state.plants.find((x) => x.id === $('recordId').value);
      if (!p) return;
      const before = { plantCode: p.plantCode, codeName: p.codeName };
      await issueCode(p, $('scientificName').value.trim() || p.scientificName);
      hayCache.delete(p);
      await dbPut('plants', p);
      updateCodeBox();
      refreshAll();
      showToast(`New code ${p.plantCode} issued. Old code ${before.plantCode} is retired — print a new label.`, async () => {
        Object.assign(p, before);
        hayCache.delete(p);
        await dbPut('plants', p);
        updateCodeBox();
        refreshAll();
      });
    });

    // Treatments
    $('tProduct').addEventListener('input', updateRotationHint);
    $('tProduct').addEventListener('change', () => {
      const prod = state.products.find((p) => normText(p.name) === normText($('tProduct').value));
      if (prod && prod.type) $('tType').value = prod.type;
      updateRotationHint();
    });
    ['tType', 'tScope'].forEach((id) => $(id).addEventListener('change', updateRotationHint));
    $('tInterval').addEventListener('change', autoNextDue);
    $('tDate').addEventListener('change', autoNextDue);

    $('saveTreat').addEventListener('click', async () => {
      const editId = $('tEditId').value;
      const scope = $('tScope').value;
      const plantId = $('recordId').value;
      const genus = $('genus').value.trim() || deriveGenus($('scientificName').value);
      const issue = $('tIssue').value.trim();
      const product = $('tProduct').value.trim();
      if (!issue && !product) {
        showNotice('Enter at least a pest/issue or treatment product.');
        return;
      }
      const item = normalizeTreatment({
        id: editId || uuid(),
        scope,
        plantId: scope === 'specimen' ? plantId : '',
        genus: scope === 'genus' ? genus : '',
        type: $('tType').value,
        issue,
        product,
        intervalDays: $('tInterval').value,
        dateTreated: $('tDate').value || todayISO(),
        nextDue: $('tNext').value,
        notes: $('tNotes').value,
        done: false
      });

      await dbPut('treatments', item);
      if (editId) {
        state.treatments = state.treatments.map((t) => (t.id === editId ? item : t));
      } else {
        state.treatments.push(item);
      }
      if (product && !state.products.some((p) => normText(p.name) === normText(product))) {
        state.products.push(normalizeProduct({ name: product, type: item.type }));
        await saveProducts();
        showToast(`Treatment saved. “${product}” was added to My products.`);
      }
      resetTreatmentForm();
      renderDialogTreatments();
      refreshAll();
    });

    $('cancelTreatEdit').addEventListener('click', () => { resetTreatmentForm(); updateRotationHint(); });

    $('treatmentList').addEventListener('click', async (e) => {
      const editBtn = e.target.closest('[data-edit-treat]');
      if (editBtn) {
        const t = state.treatments.find((x) => x.id === editBtn.dataset.editTreat);
        if (!t) return;
        $('tEditId').value = t.id;
        $('tScope').value = t.scope;
        $('tType').value = t.type;
        $('tIssue').value = t.issue;
        $('tProduct').value = t.product;
        $('tInterval').value = t.intervalDays ? String(t.intervalDays) : '';
        $('tDate').value = t.dateTreated;
        $('tNext').value = t.nextDue;
        $('tNotes').value = t.notes;
        $('saveTreat').textContent = 'Save treatment';
        $('cancelTreatEdit').classList.remove('hidden');
        updateRotationHint();
        return;
      }

      const delBtn = e.target.closest('[data-del-treat]');
      if (delBtn) {
        const id = delBtn.dataset.delTreat;
        const target = state.treatments.find((x) => x.id === id);
        if (!target) return;
        await dbDelete('treatments', id);
        state.treatments = state.treatments.filter((x) => x.id !== id);
        renderDialogTreatments();
        refreshAll();
        showToast('Treatment deleted.', async () => {
          await dbPut('treatments', target);
          state.treatments.push(target);
          renderDialogTreatments();
          refreshAll();
        });
      }
    });

    // Product library
    const openProducts = () => { resetProductForm(); renderProductList(); $('productDialog').showModal(); };
    $('openProducts').addEventListener('click', openProducts);
    $('manageProductsInline').addEventListener('click', openProducts);
    $('closeProducts').addEventListener('click', () => $('productDialog').close());
    $('cancelProductEdit').addEventListener('click', resetProductForm);
    $('saveProduct').addEventListener('click', async () => {
      const name = $('pName').value.trim();
      if (!name) { $('pName').focus(); return; }
      const dupe = state.products.find((p) => normText(p.name) === normText(name) && p.id !== $('pEditId').value);
      if (dupe) { showToast(`“${dupe.name}” is already in My products.`); return; }
      const item = normalizeProduct({
        id: $('pEditId').value || uuid(),
        name,
        type: $('pType').value,
        notes: $('pNotes').value
      });
      const idx = state.products.findIndex((p) => p.id === item.id);
      if (idx >= 0) state.products[idx] = item; else state.products.push(item);
      await saveProducts();
      resetProductForm();
      renderProductList();
    });
    $('productList').addEventListener('click', async (e) => {
      const ed = e.target.closest('[data-edit-product]');
      if (ed) {
        const p = state.products.find((x) => x.id === ed.dataset.editProduct);
        if (!p) return;
        $('pEditId').value = p.id;
        $('pName').value = p.name;
        $('pType').value = p.type;
        $('pNotes').value = p.notes;
        $('saveProduct').textContent = 'Save product';
        $('cancelProductEdit').classList.remove('hidden');
        return;
      }
      const del = e.target.closest('[data-del-product]');
      if (del) {
        const target = state.products.find((x) => x.id === del.dataset.delProduct);
        state.products = state.products.filter((x) => x.id !== del.dataset.delProduct);
        await saveProducts();
        renderProductList();
        if (target) {
          showToast(`Removed ${target.name} from the library.`, async () => {
            state.products.push(target);
            await saveProducts();
            renderProductList();
          });
        }
      }
    });

    // Labels
    $('assignCodes').addEventListener('click', async () => {
      const n = await assignMissingCodes(state.plants);
      refreshAll();
      showNotice(n ? `Assigned ${n} new plant code${n === 1 ? '' : 's'}.` : 'Every pot in your collection already has a code.');
    });
    $('openLabels').addEventListener('click', () => openLabelDialog(null));
    ['labelWhich', 'labelSize', 'labelQr'].forEach((id) => $(id).addEventListener('change', renderLabelPreview));
    $('printLabels').addEventListener('click', printLabels);
    $('cancelLabels').addEventListener('click', () => $('labelDialog').close());
    $('closeLabels').addEventListener('click', () => $('labelDialog').close());

    // Scanning
    $('scanLabelBtn').addEventListener('click', openScanDialog);
    $('closeScan').addEventListener('click', () => $('scanDialog').close());
    $('scanDialog').addEventListener('close', stopScan);
    $('scanGo').addEventListener('click', () => handleScannedCode($('scanManual').value));
    $('scanManual').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); handleScannedCode($('scanManual').value); }
    });

    // Import / export
    $('importFile').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        await importPayload(text, file.name);
      } catch (err) {
        showNotice(`Import failed: ${err.message}`);
      } finally {
        e.target.value = '';
      }
    });

    $('loadSampleBtn').addEventListener('click', async () => {
      try {
        const res = await fetch('sample-import.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        await importPayload(await res.text(), 'sample-import.json');
      } catch (err) {
        showNotice(`Could not load sample-import.json: ${err.message}`);
      }
    });

    $('cleanupTaxonomy').addEventListener('click', runTaxonomyCleanup);
    $('exportData').addEventListener('click', exportJSON);
    $('exportCsv').addEventListener('click', () => {
      downloadFile(`stapeliad-collector-plant-table-${todayISO()}.csv`, toCSV(state.plants.map((p) => (p.sensitiveLocality ? { ...p, gps: '' } : p)), FULL_CSV_COLS), 'text/csv;charset=utf-8');
      showNotice('Plant table saved for Excel. It has no photos — use Back up now for a full backup.');
    });
    $('exportShare').addEventListener('click', exportShareList);


    $('backupNow').addEventListener('click', exportJSON);
    $('backupLater').addEventListener('click', async () => {
      $('backupBanner').classList.add('hidden');
      await saveMeta('backupSnoozedAt', Date.now());
    });

    $('migrateNow').addEventListener('click', migrateFromLegacy);
    $('migrateDismiss').addEventListener('click', async () => {
      $('migrateBar').classList.add('hidden');
      await saveMeta('migrateDismissed', true);
    });

    $('toastUndo').addEventListener('click', async () => {
      if (typeof state.lastUndo === 'function') {
        const fn = state.lastUndo;
        state.lastUndo = null;
        $('toast').classList.add('hidden');
        await fn();
      }
    });

    $('updateNow').addEventListener('click', () => {
      if (state.waitingSw) state.waitingSw.postMessage({ type: 'SKIP_WAITING' });
      else window.location.reload();
    });
  }


  // ---------- demo copy & full licence ----------
  const LIC = CFG.licence || {};
  const isSample = (p) => String(p.id || '').startsWith('demo-');
  const trialLocked = () => Boolean(CFG.demoCopy) && !state.license;
  const tr = (s) => (window.t ? window.t(s) : s);
  const isAf = () => Boolean(window.I18N && window.I18N.lang === 'af');
  const licPrice = () => LIC.price || 'R149';

  const LICENCE_ERRORS = {
    empty: 'Paste your unlock code first.',
    format: "That doesn't look like an unlock code. Copy the whole code or link and try again.",
    invalid: 'This unlock code is not valid. Check that you copied all of it, or ask for a new one.',
    insecure: "This browser can't check codes on this connection. Open the app from its https:// web address and try again."
  };

  // Returns { name, code } for a valid code, or null. `reason` explains a failure.
  async function verifyUnlockCode(raw) {
    if (!window.LICENCE) return null;
    const res = await window.LICENCE.verify(raw);
    return res.ok ? { name: res.name, code: res.code } : null;
  }

  function renderLicence() {
    const locked = trialLocked();
    document.body.classList.toggle('demo-copy', locked);
    document.querySelectorAll('.price').forEach((el) => { el.textContent = licPrice(); });
    $('trialBar').classList.toggle('hidden', !locked);
    $('trialBar').classList.toggle('compact', locked && state.plants.filter((p) => !isSample(p)).length < 3);
    $('trialText').textContent = `— everything works. Remove the demo label for a once-off ${licPrice()}.`;
    $('licenceCard').classList.toggle('hidden', !CFG.demoCopy);
    $('licenceCard').classList.toggle('licensed', Boolean(state.license));
    $('removeSamplesAny').classList.toggle('hidden', !state.plants.some(isSample));
    const line = $('licenceLine');
    if (state.license) {
      line.innerHTML = `Licensed to <strong>${esc(state.license.name)}</strong>`;
    } else if (CFG.demoCopy) {
      line.innerHTML = 'Demo copy · <button type="button" class="linkbtn inline" data-open-licence>Get full licence</button>';
      line.querySelector('[data-open-licence]').addEventListener('click', () => openUnlock());
    } else {
      line.textContent = '';
    }
    if (locked) {
      $('licenceTitle').textContent = 'Demo copy';
      $('licenceText').textContent = `Everything works. A once-off ${licPrice()} licence removes the demo label and shows your name as the licence holder.`;
      $('licenceBtn').textContent = 'Get full licence';
    } else if (state.license) {
      $('licenceTitle').textContent = 'Full licence';
      $('licenceText').textContent = `Licensed to ${state.license.name}. Thank you for your support.`;
      $('licenceBtn').textContent = 'Your licence';
    }
  }

  function renderPayment() {
    const rows = [
      ['Bank', LIC.bank], ['Account name', LIC.accountName], ['Account number', LIC.accountNumber],
      ['Branch code', LIC.branchCode], ['Account type', LIC.accountType]
    ].filter(([, v]) => v);
    if (rows.length) {
      rows.push(['Reference', LIC.reference || 'Your name and surname']);
      rows.push(['Amount', licPrice()]);
      if (LIC.swift) rows.push(['SWIFT/BIC (international)', LIC.swift]);
    }
    const copyable = ['Account number', 'Branch code', 'SWIFT/BIC (international)'];
    $('payTitle').textContent = `Pay ${licPrice()} by EFT`;
    $('payDetails').innerHTML = rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd><span>${esc(v)}</span>${copyable.includes(k) ? ` <button type="button" class="smallbtn copybtn" data-copy-text="${esc(String(v).replace(/\s+/g, ''))}">Copy</button>` : ''}</dd>`).join('');
    $('payDetails').classList.toggle('hidden', !rows.length);
    $('payNotReady').classList.toggle('hidden', Boolean(rows.length));

    const seller = LIC.sellerName || 'the seller';
    const proof = String(LIC.sendProofTo || '').trim();
    $('popNote').textContent = proof
      ? `Send it to ${seller} (${proof}), together with the name you want on your licence.`
      : `Send it to ${seller}, together with the name you want on your licence.`;
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(proof) ? proof : '';
    const acts = $('proofActions');
    if (email) {
      const af = isAf();
      const subject = af ? 'Stapeliad-versamelaar — bewys van betaling' : 'Stapeliad Collector — proof of payment';
      const body = af
        ? `Hallo ${seller},\n\nEk het ${licPrice()} per EFT betaal vir ’n Stapeliad-versamelaar-lisensie. My bewys van betaling is aangeheg.\n\nNaam op die lisensie: \n\nDankie`
        : `Hi ${seller},\n\nI have paid ${licPrice()} by EFT for a Stapeliad Collector licence. My proof of payment is attached.\n\nName for the licence: \n\nThank you`;
      acts.innerHTML = `<a class="btn primary" href="mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}">✉ Send proof of payment</a> <button type="button" class="btn secondary" data-copy-text="${esc(email)}">Copy email</button>`;
    } else {
      acts.innerHTML = '';
    }
    acts.classList.toggle('hidden', !email);
  }

  function showLicensedPanel(fresh) {
    $('unlockTitle').textContent = fresh ? 'Thank you!' : 'Your licence';
    $('unlockDoneTitle').textContent = `Licensed to ${state.license.name}`;
    $('unlockDoneText').textContent = fresh
      ? 'The demo label is gone from the app, your pot labels and your plant list. Your plants are not touched. Thank you for your support!'
      : 'This copy of Stapeliad Collector is fully licensed.';
    $('sampleChoice').classList.toggle('hidden', !(fresh && state.plants.some(isSample)));
    $('unlockBuy').classList.add('hidden');
    $('unlockDone').classList.remove('hidden');
    $('doUnlock').classList.add('hidden');
  }

  function openUnlock() {
    $('unlockCode').value = '';
    $('unlockStatus').textContent = '';
    $('unlockStatus').className = 'unlock-status';
    if (state.license) {
      showLicensedPanel(false);
    } else {
      $('unlockTitle').textContent = 'Remove the demo label';
      renderPayment();
      $('unlockBuy').classList.remove('hidden');
      $('unlockDone').classList.add('hidden');
      $('doUnlock').classList.remove('hidden');
    }
    if (!$('unlockDialog').open) $('unlockDialog').showModal();
  }

  async function applyLicence(lic) {
    state.license = { name: lic.name, code: lic.code, at: new Date().toISOString() };
    await saveMeta('license', state.license);
    if (!state.ownerName && lic.name) await saveOwner(lic.name);
    refreshAll();
  }

  // Checks a pasted code or link. Returns true when unlocked.
  async function tryUnlock(input) {
    const status = $('unlockStatus');
    const res = window.LICENCE ? await window.LICENCE.verify(input) : { ok: false, reason: 'insecure' };
    if (!res.ok) {
      status.className = 'unlock-status err';
      status.textContent = LICENCE_ERRORS[res.reason] || LICENCE_ERRORS.invalid;
      return false;
    }
    await applyLicence(res);
    status.textContent = '';
    showLicensedPanel(true);
    return true;
  }

  async function doUnlock() {
    $('unlockStatus').className = 'unlock-status';
    $('unlockStatus').textContent = '';
    await tryUnlock($('unlockCode').value);
  }

  async function removeSamplePlants() {
    const keepPlants = state.plants.filter((p) => !isSample(p));
    const removed = state.plants.length - keepPlants.length;
    state.plants = keepPlants;
    state.treatments = state.treatments.filter((t) => !String(t.id).startsWith('demo-'));
    state.products = state.products.filter((p) => !String(p.id).startsWith('demo-'));
    await dbReplaceAll('plants', state.plants);
    await dbReplaceAll('treatments', state.treatments);
    await saveMeta('products', state.products);
    refreshAll();
    return removed;
  }

  // Tap-to-unlock link: https://your-site/#unlock=STP1.…  (works on first open and while the app is open)
  async function unlockFromLink() {
    const m = (location.hash || '').match(/unlock=([^&]+)/) || (location.search || '').match(/[?&]unlock=([^&]+)/);
    if (!m) return;
    const raw = decodeURIComponent(m[1]);
    try { history.replaceState(null, '', location.pathname); } catch (_) { /* ignore */ }
    if (!CFG.demoCopy) return;
    if (state.license) {
      const again = await verifyUnlockCode(raw);
      if (again && again.name === state.license.name) { openUnlock(); return; }
    }
    openUnlock();
    $('unlockCode').value = raw;
    await tryUnlock(raw);
  }

  function openTerms() {
    const contact = CFG.contactEmail || LIC.sendProofTo || '';
    $('termsContact').textContent = contact ? `Questions about these terms? Contact ${contact}` : '';
    $('termsContact').classList.toggle('hidden', !contact);
    $('termsDialog').showModal();
  }

  async function copyText(btn) {
    const text = btn.dataset.copyText;
    try { await navigator.clipboard.writeText(text); } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (__) { /* ignore */ }
      ta.remove();
    }
    const old = btn.textContent;
    btn.textContent = tr('Copied ✓');
    setTimeout(() => { btn.textContent = old; }, 1400);
  }

  function wireLicence() {
    document.querySelectorAll('[data-open-licence]').forEach((b) => b.addEventListener('click', () => openUnlock()));
    ['closeUnlock', 'cancelUnlock'].forEach((id) => $(id).addEventListener('click', () => $('unlockDialog').close()));
    $('doUnlock').addEventListener('click', doUnlock);
    $('unlockCode').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); doUnlock(); } });
    $('unlockDialog').addEventListener('click', (e) => {
      const b = e.target.closest('[data-copy-text]');
      if (b) copyText(b);
    });
    $('removeSamples').addEventListener('click', async () => {
      const n = await removeSamplePlants();
      $('unlockDialog').close();
      showToast(`Removed ${n} sample plants. Your own plants are kept.`);
    });
    $('keepSamples').addEventListener('click', () => $('unlockDialog').close());
    $('removeSamplesAny').addEventListener('click', async () => {
      const n = await removeSamplePlants();
      showToast(`Removed ${n} sample plants. Your own plants are kept.`);
    });
    window.addEventListener('hashchange', unlockFromLink);
  }

  // ---------- simple / advanced mode ----------
  function applyMode() {
    document.body.classList.toggle('simple', !state.advanced);
    $('advancedToggle').checked = state.advanced;
    document.querySelectorAll('option.adv-opt').forEach((o) => { o.hidden = !state.advanced; });
    if (!state.advanced) {
      if ($('statusFilter').value === 'propagating') $('statusFilter').value = 'collection';
      $('dormancyFilter').value = '';
      state.showLossPanel = false;
    }
  }

  // ---------- first-visit welcome ----------
  let deferredInstall = null;
  const isStandalone = () => window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const UA = navigator.userAgent || '';
  const isInApp = /FBAN|FBAV|FB_IAB|FBIOS|Instagram/i.test(UA);
  const isIOS = /iPhone|iPad|iPod/i.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(UA);
  const isMac = /Macintosh/.test(UA) && !isIOS;
  function renderInstallBar() {
    const bar = $('installBar');
    if (!bar) return;
    let dismissed = false;
    try { dismissed = localStorage.getItem('stapeliad-install-dismissed') === '1'; } catch (_) { /* ignore */ }
    const show = !isStandalone() && (isInApp || !dismissed);
    bar.classList.toggle('hidden', !show);
    $('installChip').classList.toggle('hidden', show || isStandalone());
    if (!show) return;
    const mode = isInApp ? 'inapp' : deferredInstall ? 'prompt' : isIOS ? 'ios' : isAndroid ? 'android' : isMac ? 'mac' : 'pc';
    bar.querySelectorAll('[data-inst]').forEach((el) => el.classList.toggle('hidden', el.dataset.inst !== mode));
    $('installNowBar').classList.toggle('hidden', mode !== 'prompt');
    $('installDismiss').classList.toggle('hidden', isInApp);
  }

  function renderWelcome() {
    const card = $('welcomeCard');
    if (state.welcomeDone) { card.classList.add('hidden'); return; }
    card.classList.remove('hidden');
    const steps = [
      ['wsName', Boolean(state.ownerName)],
      ['wsPlant', state.plants.some((p) => isPot(p) && !String(p.id).startsWith('demo-'))],
      ['wsHome', isStandalone()]
    ];
    steps.forEach(([id, done], i) => {
      $(id).classList.toggle('done', done);
      $(id).querySelector('.ws-tick').textContent = done ? '✓' : String(i + 1);
    });
    $('installBtn').classList.toggle('hidden', !deferredInstall);
    renderInstallBar();
  }

  // ---------- backup ----------
  function daysSince(ts) { return Math.floor((Date.now() - ts) / 86400000); }

  async function renderLastBackup() {
    const last = await loadMeta('lastBackupAt', 0);
    const el = $('lastBackupText');
    el.classList.remove('ok', 'warn');
    const hasOwn = state.plants.some((p) => isPot(p) && !String(p.id).startsWith('demo-'));
    if (!last) {
      el.textContent = hasOwn ? '⚠ No backup made yet.' : 'No backup made yet.';
      if (hasOwn) el.classList.add('warn');
      return;
    }
    const d = daysSince(last);
    const when = d === 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`;
    el.textContent = `Last backup: ${when} (${fmtDate(localISO(new Date(last)))}).`;
    el.classList.add(d > (CFG.backupReminderDays || 14) ? 'warn' : 'ok');
  }

  // ---------- collector's name in the header ----------
  function renderOwner() {
    const name = state.ownerName;
    const btn = $('ownerShow');
    btn.classList.toggle('empty', !name);
    btn.innerHTML = name
      ? `Collection of <strong>${esc(name)}</strong> <span class="owner-pen" aria-hidden="true">✎</span>`
      : '＋ Add your name';
    btn.setAttribute('aria-label', name ? `Collection of ${name}. Tap to change the name` : 'Add your name');
    document.title = name ? `Stapeliad Collector — ${name}` : (CFG.demo ? 'Stapeliad Collector — Demo' : 'Stapeliad Collector');
  }

  function openOwnerEditor() {
    $('ownerInput').value = state.ownerName || '';
    $('ownerShow').classList.add('hidden');
    $('ownerForm').classList.remove('hidden');
    $('ownerInput').focus();
  }

  function closeOwnerEditor() {
    $('ownerForm').classList.add('hidden');
    $('ownerShow').classList.remove('hidden');
  }

  async function saveOwner(name) {
    state.ownerName = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    await saveMeta('ownerName', state.ownerName);
    renderOwner();
    renderWelcome();
  }

  // ---------- demo mode ----------
  async function loadDemo() {
    if (typeof window.buildDemoData !== 'function') return;
    const data = window.buildDemoData();
    state.plants = data.plants.map(normalizePlant);
    state.treatments = data.treatments.map(normalizeTreatment);
    state.products = data.products.map(normalizeProduct);
    state.codeSeq = data.codeSeq || 0;
    await dbReplaceAll('plants', state.plants);
    await dbReplaceAll('treatments', state.treatments);
    await saveMeta('products', state.products);
    await saveMeta('codeSeq', state.codeSeq);
    $('search').value = '';
    $('statusFilter').value = 'collection';
    state.showDuePanel = true;
    refreshAll();
  }

  // ---------- migration from v1.1 ----------
  async function legacyDbAvailable() {
    if (!state.db || !window.indexedDB || !indexedDB.databases) return null;
    try {
      const dbs = await indexedDB.databases();
      return (CFG.legacyDbNames || []).find((n) => dbs.some((d) => d.name === n)) || null;
    } catch (_) {
      return null;
    }
  }

  async function migrateFromLegacy() {
    const name = await legacyDbAvailable();
    if (!name) { showNotice('No earlier-version data found on this device.'); return; }
    try {
      const old = await openDB(name, 0);
      const [plants, treatments] = await Promise.all([dbGetAll('plants', old), dbGetAll('treatments', old)]);
      old.close();
      const res = await ingest(plants, treatments, { emptyAsRef: true });
      $('migrateBar').classList.add('hidden');
      await saveMeta('migrateDismissed', true);
      if (!state.plants.some(isPot)) $('statusFilter').value = 'reference';
      refreshAll();
      showNotice(`Copied ${res.added} records and ${res.addedT} treatments from the earlier version (${name.replace('stapeliads-research-explorer-', '')}). The old data was left untouched.`);
    } catch (err) {
      showNotice(`Could not copy earlier data: ${err.message}`);
    }
  }

  function updateConnectionStatus() {
    const online = navigator.onLine;
    $('connection').textContent = online ? '' : 'Offline';
    $('connDot').classList.toggle('offline', !online);
    document.querySelector('.topbar .status').classList.toggle('is-online', online);
  }

  async function checkBackupReminder() {
    if (CFG.demo) return;
    if (!state.plants.some((p) => isPot(p) && !String(p.id).startsWith('demo-'))) return;
    const lastBackup = await loadMeta('lastBackupAt', 0);
    const snoozed = await loadMeta('backupSnoozedAt', 0);
    const ms = (CFG.backupReminderDays || 14) * 86400000;
    const now = Date.now();
    if ((!lastBackup || now - lastBackup > ms) && (!snoozed || now - snoozed > 3 * 86400000)) {
      $('backupText').textContent = lastBackup
        ? `It has been over ${CFG.backupReminderDays || 14} days since your last backup.`
        : 'You haven’t made a backup of your plants yet. Tap Back up now to keep a copy safe.';
      $('backupBanner').classList.remove('hidden');
    }
  }

  async function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (!location.protocol.startsWith('http')) return;
    try {
      const reg = await navigator.serviceWorker.register('./sw.js');
      if (reg.waiting) {
        state.waitingSw = reg.waiting;
        $('updateBar').classList.remove('hidden');
      }
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            state.waitingSw = nw;
            $('updateBar').classList.remove('hidden');
          }
        });
      });
      // Reload only when an existing version is replaced, not on the very first visit.
      const hadController = Boolean(navigator.serviceWorker.controller);
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) window.location.reload(); });
    } catch (_) {
      // Service worker registration is optional on local file contexts
    }
  }

  async function requestPersistentStorage() {
    try {
      if (navigator.storage?.persisted) {
        state.persisted = await navigator.storage.persisted();
        if (!state.persisted && navigator.storage.persist) state.persisted = await navigator.storage.persist();
      }
    } catch (_) {
      state.persisted = false;
    }
  }

  async function init() {
    $('brandName').textContent = CFG.brandName || 'STAPELIAD COLLECTOR';
    $('brandTag').textContent = CFG.brandTag || 'MY STAPELIAD COLLECTION';
    $('footerName').textContent = CFG.footerName || 'Stapeliad Collector v1.6.2';
    $('footerNote').textContent = CFG.footerNote || 'Offline-first IndexedDB';

    updateConnectionStatus();
    try {
      state.db = await openDB();
    } catch (_) {
      state.db = null;
      state.memoryOnly = true;
    }

    const [plants, treatments, savedView, heroCollapsed, guideOpen, products, codeSeq, migrateDismissed, ownerName, advanced, welcomeDone] = await Promise.all([
      dbGetAll('plants'),
      dbGetAll('treatments'),
      loadMeta('view', 'cards'),
      loadMeta('heroCollapsed', null),
      loadMeta('guideOpen', false),
      loadMeta('products', null),
      loadMeta('codeSeq', 0),
      loadMeta('migrateDismissed', false),
      loadMeta('ownerName', ''),
      loadMeta('advanced', false),
      loadMeta('welcomeDone', false)
    ]);

    state.plants = plants.map(normalizePlant);
    state.treatments = treatments.map(normalizeTreatment);
    // v1.3: only the collector's own products. Starter entries from v1.2 (ids starting "p-") are dropped.
    state.products = (Array.isArray(products) ? products : []).filter((p) => !String(p.id || '').startsWith('p-')).map(normalizeProduct);
    state.codeSeq = Number(codeSeq) || 0;
    state.ownerName = String(ownerName || '');
    state.advanced = Boolean(advanced);
    state.welcomeDone = Boolean(welcomeDone);
    applyMode();
    renderOwner();
    state.view = savedView === 'list' ? 'list' : 'cards';
    $('viewCards').classList.toggle('active', state.view === 'cards');
    $('viewList').classList.toggle('active', state.view === 'list');

    // Cover starts collapsed on phones so the collection is reachable without scrolling past it.
    const collapseHero = heroCollapsed === true;
    if (collapseHero) {
      $('heroCover').classList.add('collapsed');
      $('toggleHero').textContent = 'Show cover';
      $('toggleHero').setAttribute('aria-expanded', 'false');
    }
    if (guideOpen) $('guideDrawer').open = true;

    if (!state.plants.some(isPot) && state.plants.some((p) => p.status === 'reference')) {
      $('statusFilter').value = 'reference';
    }

    wireEvents();
    document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-open-terms]')) openTerms(); });
    ['closeTerms', 'closeTerms2'].forEach((id) => $(id).addEventListener('click', () => $('termsDialog').close()));
    if (CFG.demoCopy) {
      const saved = await loadMeta('license', null);
      const savedCode = typeof saved === 'string' ? saved : saved && saved.code;
      if (savedCode) {
        const lic = await verifyUnlockCode(savedCode);
        if (lic) state.license = { name: lic.name, code: lic.code, at: (saved && saved.at) || '' };
      }
      wireLicence();
    }
    if (CFG.demo) {
      $('demoBar').classList.remove('hidden');
      $('demoReset').addEventListener('click', async () => {
        await loadDemo();
        showToast('Demo collection reset to the original sample data.');
      });
      if (!state.plants.length) {
        await loadDemo();
      } else if (typeof window.buildDemoData === 'function') {
        // Remove sample plants that were taken out of newer demo versions (e.g. Huernia guttata).
        const current = new Set(window.buildDemoData().plants.map((p) => p.id));
        const outdated = state.plants.filter((p) => String(p.id).startsWith('demo-') && !current.has(p.id));
        for (const p of outdated) await dbDelete('plants', p.id);
        if (outdated.length) state.plants = state.plants.filter((p) => !outdated.includes(p));
      }
    }
    await requestPersistentStorage();
    refreshAll();
    renderLastBackup();
    if (CFG.demoCopy) await unlockFromLink();
    if (state.memoryOnly) showNotice('This browser is not allowing the app to store data, so changes last only until the page is closed.', true);
    await checkBackupReminder();
    if (!state.plants.length && !migrateDismissed && await legacyDbAvailable()) {
      $('migrateBar').classList.remove('hidden');
    }
    registerSW();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

// ---------- collapsible resources ----------
document.addEventListener('click', (e) => {
  const btn = e.target.closest && e.target.closest('#resourcesToggle');
  if (!btn) return;
  const panel = document.getElementById('resourcesPanel');
  const open = btn.getAttribute('aria-expanded') !== 'true';
  btn.setAttribute('aria-expanded', String(open));
  panel.hidden = !open;
  if (open) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});
