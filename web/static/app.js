(() => {
  const $ = (id) => document.getElementById(id);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };

  // ---------- i18n (EN/PL) ----------
  const I18N = {
    en: {
      tag: 'Tag', allTags: 'All tags', noTags: 'No tags yet – waiting for first check',
      history: 'History', today: 'Today', d2: '2 days', d7: '7 days', d30: '30 days',
      d90: '90 days', y1: '1 year', custom: 'Custom', from: 'From', to: 'To', show: 'Show',
      playback: 'Playback', showPoints: 'Show individual points', acc: 'Accuracy',
      accAll: 'Show all readings', acc100: 'Only ≤ 100 m', acc250: 'Only ≤ 250 m',
      acc500: 'Only ≤ 500 m', acc1000: 'Only ≤ 1 km', acc5000: 'Only ≤ 5 km',
      autoRefresh: 'Auto-refresh every minute', checkNow: 'Check now',
      renameTag: 'Rename tag', iconTag: 'Icon', iconCustomPh: 'or type any emoji…',
      deleteTag: 'Delete tag', changeServer: 'Change server', signOut: 'Sign out',
      locateNow: '📍 Locate now', locating: '📍 Locating…', ring: '🔔 Ring', share: '↗ Share',
      statsLoc: 'locations', statsKm: 'km travelled', statsSpan: 'time span',
      statsAll: 'All tags', statsAllSub: 'stats are per-tag',
      lastSeen: 'Last seen at', findingAddr: '📍 finding address…', storedTotal: 'locations stored in total',
      noLocations: 'No locations stored yet.', noTag: 'No tag selected.', trackers: 'trackers',
      latestSuffix: '– latest', openMaps: 'Open in Maps', directions: 'Directions',
      ownPhone: 'Reported by your own phone', findhubNet: 'Reported by Find Hub network',
      checking: 'Checking Google for new locations…', pollingOff: 'Automatic checking is off on this server.',
      lastFailed: 'Last check failed:', lastChecked: 'Last checked', every: 'every', min: 'min', starting: 'Starting…',
      ringing: 'Ringing the tag…', asking: 'Asking the tag for its current location…',
      copied: 'Location copied to clipboard', noShare: 'No location yet to share.',
      stale: '⚠ No update for over 24 h',
      renamePrompt: 'New name for this tag',
      iconAuto: 'Auto',
      delConfirm: (n) => `Delete "${n}" and ALL of its stored location history?\n\nThis cannot be undone.`,
      invalidRange: 'Pick a valid date range.', copyPrompt: 'Copy:',
      freeAlert: 'Free: 1 tag, last 24h. For 2+ tags and unlimited-day history, contact the developer for a key.',
      logoutConfirm: null,
    },
    pl: {
      tag: 'Tracker', allTags: 'Wszystkie tagi', noTags: 'Brak tagów – czekam na pierwszy odczyt',
      history: 'Historia', today: 'Dziś', d2: '2 dni', d7: '7 dni', d30: '30 dni',
      d90: '90 dni', y1: '1 rok', custom: 'Własny', from: 'Od', to: 'Do', show: 'Pokaż',
      playback: 'Odtwarzanie', showPoints: 'Pokaż pojedyncze punkty', acc: 'Dokładność',
      accAll: 'Pokaż wszystkie odczyty', acc100: 'Tylko ≤ 100 m', acc250: 'Tylko ≤ 250 m',
      acc500: 'Tylko ≤ 500 m', acc1000: 'Tylko ≤ 1 km', acc5000: 'Tylko ≤ 5 km',
      autoRefresh: 'Auto-odświeżanie co minutę', checkNow: 'Sprawdź teraz',
      renameTag: 'Zmień nazwę', iconTag: 'Ikona', iconCustomPh: 'lub wpisz dowolne emoji…',
      deleteTag: 'Usuń tag', changeServer: 'Zmień serwer', signOut: 'Wyloguj',
      locateNow: '📍 Znajdź teraz', locating: '📍 Lokowanie…', ring: '🔔 Zadzwoń', share: '↗ Udostępnij',
      statsLoc: 'lokalizacji', statsKm: 'km przejechane', statsSpan: 'przedział czasu',
      statsAll: 'Wszystkie tagi', statsAllSub: 'statystyki są per-tag',
      lastSeen: 'Ostatnio widziany', findingAddr: '📍 szukam adresu…', storedTotal: 'lokalizacji zapisanych łącznie',
      noLocations: 'Brak zapisanych lokalizacji.', noTag: 'Nie wybrano tagu.', trackers: 'trackery',
      latestSuffix: '– ostatnia', openMaps: 'Otwórz w Mapach', directions: 'Wyznacz trasę',
      ownPhone: 'Zgłoszone przez Twój telefon', findhubNet: 'Zgłoszone przez sieć Find Hub',
      checking: 'Pobieram nowe lokalizacje z Google…', pollingOff: 'Automatyczne odpytywanie jest wyłączone na tym serwerze.',
      lastFailed: 'Ostatni odczyt nie powiódł się:', lastChecked: 'Ostatni odczyt', every: 'co', min: 'min', starting: 'Startuję…',
      ringing: 'Dzwonię do tagu…', asking: 'Pytam tag o aktualną lokalizację…',
      copied: 'Lokalizacja skopiowana do schowka', noShare: 'Brak lokalizacji do udostępnienia.',
      stale: '⚠ Brak odczytu od ponad 24 h',
      renamePrompt: 'Nowa nazwa tego tagu',
      iconAuto: 'Auto',
      delConfirm: (n) => `Usunąć „${n}” wraz z CAŁĄ zapisaną historią lokalizacji?\n\nOperacja jest nieodwracalna.`,
      invalidRange: 'Wybierz poprawny zakres dat.', copyPrompt: 'Kopiuj:',
      freeAlert: 'Darmowe: 1 tag, ostatnie 24h. Aby odblokować 2+ tagi i pełną historię, skontaktuj się z autorem.',
      logoutConfirm: null,
    },
  };
  let lang = store.get('lang') || 'en';
  const t = (k) => {
    const v = I18N[lang]?.[k];
    return typeof v === 'function' ? v : (v ?? I18N.en[k] ?? k);
  };
  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    const lb = $('lang'); if (lb) lb.textContent = lang === 'en' ? '🇵🇱' : '🇬🇧';
  }
  $('lang').addEventListener('click', () => {
    lang = lang === 'en' ? 'pl' : 'en';
    store.set('lang', lang);
    applyI18n();
    loadDevices().then(() => loadHistory().catch(() => {})).catch(() => {});
  });

  const map = L.map('map', { preferCanvas: true, zoomControl: false }).setView([20, 0], 2);
  L.control.zoom({ position: 'topright' }).addTo(map);

  const gsub = { subdomains: ['mt0', 'mt1', 'mt2', 'mt3'], maxZoom: 21, attribution: '&copy; Google' };
  const bases = {
    'OpenStreetMap': { layer: L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }), imagery: false },
    'Google Streets': { layer: L.tileLayer('https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', gsub), imagery: false },
    'Google Satellite': { layer: L.tileLayer('https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', gsub), imagery: true },
    'Google Hybrid': { layer: L.tileLayer('https://{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', gsub), imagery: true },
    'Satellite (Esri)': { layer: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Imagery &copy; Esri, Maxar' }), imagery: true },
  };
  const applyImagery = (name) => document.body.classList.toggle('imagery', !!bases[name]?.imagery);
  const saved = store.get('layer');
  const startName = bases[saved] ? saved : 'OpenStreetMap';
  bases[startName].layer.addTo(map);
  applyImagery(startName);
  const control = {};
  Object.entries(bases).forEach(([name, b]) => { control[name] = b.layer; });
  L.control.layers(control, null, { position: 'topright' }).addTo(map);
  map.on('baselayerchange', (e) => { applyImagery(e.name); store.set('layer', e.name); });

  // "Center on tag" control
  const Recenter = L.Control.extend({
    options: { position: 'topright' },
    onAdd() {
      const b = L.DomUtil.create('button', 'leaflet-bar recenter-btn');
      b.innerHTML = '◎'; b.title = 'Center on tag';
      L.DomEvent.on(b, 'click', (ev) => {
        L.DomEvent.stop(ev);
        const d = deviceId === ALL ? null : devices.find((x) => x.id === deviceId);
        if (d && d.last_lat != null) map.setView([d.last_lat, d.last_lon], 16);
        else if (deviceId === ALL) {
          const lls = devices.filter((x) => x.last_lat != null).map((x) => [x.last_lat, x.last_lon]);
          if (lls.length) map.fitBounds(L.latLngBounds(lls).pad(0.3), { maxZoom: 15 });
        }
      });
      return b;
    },
  });
  map.addControl(new Recenter());

  const layers = { track: L.layerGroup().addTo(map), points: L.layerGroup().addTo(map), live: L.layerGroup().addTo(map), play: L.layerGroup().addTo(map) };
  const ALL = '*';
  let devices = [], deviceId = store.get('device'), range = { h: store.get('range') || '168' };
  let points = [], fitted = false, playTimer = null;

  // Per-tag emoji icons, matched against the device name (case-insensitive).
  const ICON_RULES = [
    ['car', '🚗'], ['samoch', '🚗'], ['vehicle', '🚗'], ['auto', '🚗'],
    ['key', '🔑'], ['klucz', '🔑'],
    ['phone', '📱'], ['telefon', '📱'], ['iphone', '📱'],
    ['bike', '🚲'], ['rower', '🚲'], ['motor', '🏍️'],
    ['dog', '🐕'], ['pies', '🐕'], ['cat', '🐈'], ['kot', '🐈'],
    ['bag', '🎒'], ['backpack', '🎒'], ['luggage', '🧳'], ['wallet', '👛'], ['portfel', '👛'],
  ];
  function iconFor(d) {
    if (d.icon) return d.icon;  // user-chosen emoji wins
    const n = (d.name || '').toLowerCase();
    for (const [k, e] of ICON_RULES) if (n.includes(k)) return e;
    return '📍';
  }
  function tagIcon(d) {
    return L.divIcon({
      className: 'tag-icon',
      html: `<div class="tag-emoji" style="border-color:${d.color || '#2563eb'}">${iconFor(d)}</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
    });
  }

  // Runs against either the web server (fetch) or, inside the Android app, the Native bridge.
  const NATIVE = window.Native;

  async function api(path, opts = {}) {
    const r = await fetch(path, { credentials: 'same-origin', ...opts });
    if (r.status === 401) { location.href = '/login'; throw new Error('logged out'); }
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).detail || r.statusText);
    return r.json();
  }

  const data = {
    devices: () => NATIVE ? JSON.parse(NATIVE.devices()) : api('/api/devices'),
    history: (id, s, e) => NATIVE ? JSON.parse(NATIVE.history(id, s, e))
      : api(`/api/history/${encodeURIComponent(id)}?start=${s}&end=${e}`),
    pollNow: () => NATIVE ? NATIVE.pollNow() : api('/api/poll-now', { method: 'POST' }),
    locate: (id) => NATIVE ? NATIVE.locateNow(id) : api(`/api/locate/${encodeURIComponent(id)}`, { method: 'POST' }),
    sound: (id) => NATIVE ? NATIVE.playSound(id) : api(`/api/sound/${encodeURIComponent(id)}`, { method: 'POST' }),
    setParked: (on) => NATIVE ? NATIVE.setParked(on)
      : api('/api/guard', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ parked: on }) }),
    rename: (id, name, icon) => NATIVE ? NATIVE.rename(id, name)
      : api(`/api/devices/${encodeURIComponent(id)}`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, icon }) }),
    del: (id) => api(`/api/devices/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  };

  const fmt = (ts) => new Date(ts * 1000).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  function ago(ts) {
    const s = Date.now() / 1000 - ts;
    if (s < 90) return 'just now';
    if (s < 3600) return `${Math.round(s / 60)} min ago`;
    if (s < 86400) return `${Math.round(s / 3600)} h ago`;
    return `${Math.round(s / 86400)} days ago`;
  }
  function km(a, b) {
    const R = 6371, r = Math.PI / 180;
    const dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Reverse-geocode a point to a short address (OpenStreetMap Nominatim), cached per ~11m.
  const addrCache = {};
  async function addressFor(lat, lon) {
    const k = lat.toFixed(4) + ',' + lon.toFixed(4);
    if (addrCache[k] !== undefined) return addrCache[k];
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=16&lat=${lat}&lon=${lon}`,
        { headers: { 'Accept': 'application/json' } });
      const j = await r.json();
      const a = j && j.display_name ? j.display_name.split(',').slice(0, 3).join(',').trim() : '';
      addrCache[k] = a; return a;
    } catch (e) { addrCache[k] = ''; return ''; }
  }

  function currentRange() {
    const now = Math.floor(Date.now() / 1000);
    if (range.h === 'today') { const d = new Date(); d.setHours(0, 0, 0, 0); return [Math.floor(d / 1000), now]; }
    if (range.h === 'custom') return [range.start, range.end];
    return [now - Number(range.h) * 3600, now];
  }

  // ---------- devices ----------
  async function loadDevices() {
    const res = await data.devices();
    devices = res.devices;
    const sel = $('device');
    sel.innerHTML = devices.length
      ? `<option value="${ALL}">${t('allTags')}</option>` + devices.map((d) => `<option value="${esc(d.id)}">${esc(d.name)}</option>`).join('')
      : `<option value="">${t('noTags')}</option>`;
    const valid = devices.length > 0 && (deviceId === ALL || devices.some((d) => d.id === deviceId));
    if (!valid) deviceId = devices[0]?.id || null;
    if (deviceId) sel.value = deviceId;
    syncModeUI();
    renderLatest();
    const p = res.poller;
    $('pollStatus').textContent = !p.enabled ? t('pollingOff')
      : p.running ? t('checking')
      : p.last_error ? `${t('lastFailed')} ${p.last_error}`
      : p.last_run ? `${t('lastChecked')} ${ago(p.last_run)} · ${t('every')} ${p.interval_minutes} ${t('min')}` : t('starting');
    renderSync(res.backup);
    renderLicense(res.license);
  }

  let licensed = true;
  function openLicense() {
    if (NATIVE && NATIVE.openLicense) NATIVE.openLicense();
    else alert(t('freeAlert'));
  }
  function renderLicense(lic) {
    // Server (no license field) = full features. Only the phone app gates.
    licensed = !lic || lic.licensed !== false;
    const el = $('pro');
    if (!el) return;
    el.hidden = licensed;
    if (!licensed) { el.textContent = '🔒 Free — Upgrade'; el.onclick = openLicense; }
    // lock history ranges beyond the free window
    document.querySelectorAll('#ranges button').forEach((b) => {
      const free = b.dataset.h === 'today' || b.dataset.h === '24';
      b.classList.toggle('locked', !licensed && !free);
    });
  }

  function renderSync(b) {
    const el = $('sync');
    if (!el) return;
    el.classList.remove('ok', 'busy', 'err', 'off');
    if (!b || !b.enabled) {
      el.classList.add('off'); el.textContent = 'Drive off';
      el.title = 'Google Drive sync is off. Turn it on in setup.';
    } else if (b.last_error) {
      el.classList.add('busy'); el.textContent = 'Saved · sync pending';
      el.title = 'Your locations ARE saved on the phone. Drive sync will retry automatically. (' + b.last_error + ')';
    } else if (b.last_run) {
      el.classList.add('ok'); el.textContent = 'Synced';
      el.title = `Backed up to Google Drive ${ago(b.last_run)}` + (b.mode ? ` (${b.mode})` : '');
    } else {
      el.classList.add('off'); el.textContent = 'Drive ready';
      el.title = 'Google Drive is set up. It uploads once there are locations to back up.';
    }
  }

  // Buttons that act on a single tag are disabled while "All tags" is selected.
  function syncModeUI() {
    const all = deviceId === ALL;
    ['locate', 'ring', 'share', 'rename', 'iconBtn', 'del', 'csv', 'gpx'].forEach((id) => {
      const el = $(id); if (el) el.disabled = all;
    });
  }

  const STALE_SEC = 24 * 3600;
  const staleBadge = (ts) => (ts != null && Date.now() / 1000 - ts > STALE_SEC)
    ? `<br><span class="warn small">${t('stale')}</span>` : '';

  function renderLatest() {
    const el = $('latest');
    layers.live.clearLayers();
    if (deviceId === ALL) {
      const sorted = [...devices].sort((a, b) => (b.last_ts || 0) - (a.last_ts || 0));
      el.innerHTML = `<b>${t('allTags')}</b><br><span class="muted">${devices.length} ${t('trackers')}</span><br>`
        + sorted.map((d) => {
          const seen = d.last_ts == null ? t('noLocations')
            : `${fmt(d.last_ts)} (${ago(d.last_ts)})`;
          const ll = d.last_lat != null ? `${d.last_lat.toFixed(5)}, ${d.last_lon.toFixed(5)}` : '';
          return `<span class="tag-line"><span class="tag-dot" style="background:${d.color || '#2563eb'}"></span>`
            + `<b>${esc(d.name)}</b><br><span class="muted small">${seen}${ll ? ' · ' + ll : ''}</span>${staleBadge(d.last_ts)}</span>`;
        }).join('<br>');
      sorted.forEach((d) => {
        if (d.last_lat == null) return;
        const ll = [d.last_lat, d.last_lon];
        if (d.last_accuracy) L.circle(ll, { radius: d.last_accuracy, color: d.color, weight: 1, fillOpacity: 0.12 }).addTo(layers.live);
        L.marker(ll, { icon: tagIcon(d) })
          .bindPopup(`<div class="popup"><b>${esc(d.name)} ${t('latestSuffix')}</b>${fmt(d.last_ts)}<br>`
            + `<a target="_blank" rel="noopener" href="https://www.google.com/maps?q=${d.last_lat},${d.last_lon}">${t('openMaps')}</a>`
            + ` · <a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${d.last_lat},${d.last_lon}">${t('directions')}</a></div>`)
          .addTo(layers.live);
      });
      return;
    }
    const d = devices.find((x) => x.id === deviceId);
    if (!d) { el.innerHTML = `<span class="muted">${t('noTag')}</span>`; return; }
    if (d.last_ts == null) {
      el.innerHTML = `<b>${esc(d.name)}</b><br><span class="muted">${t('noLocations')}</span>`
        + (d.last_error ? `<br><span class="error">${esc(d.last_error)}</span>` : '');
      return;
    }
    el.innerHTML = `<b>${esc(d.name)}</b><br>${t('lastSeen')} ${fmt(d.last_ts)} <span class="muted">(${ago(d.last_ts)})</span>${staleBadge(d.last_ts)}<br>`
      + `<span id="addr" class="muted">${t('findingAddr')}</span><br>`
      + `<span class="muted">${d.point_count.toLocaleString()} ${t('storedTotal')}</span>`
      + (d.last_error ? `<br><span class="error small">${esc(d.last_error)}</span>` : '');
    el.innerHTML += `<br><a id="dir" target="_blank" rel="noopener" class="dirlink"`
      + ` href="https://www.google.com/maps/dir/?api=1&destination=${d.last_lat},${d.last_lon}">🧭 ${t('directions')}</a>`;
    addressFor(d.last_lat, d.last_lon).then((a) => {
      const ae = $('addr'); if (ae) ae.textContent = a ? '📍 ' + a : `📍 ${d.last_lat.toFixed(5)}, ${d.last_lon.toFixed(5)}`;
    });
    const ll = [d.last_lat, d.last_lon];
    if (d.last_accuracy) L.circle(ll, { radius: d.last_accuracy, color: d.color, weight: 1, fillOpacity: 0.12 }).addTo(layers.live);
    L.marker(ll, { icon: tagIcon(d) })
      .bindPopup(`<div class="popup"><b>${esc(d.name)} ${t('latestSuffix')}</b>${fmt(d.last_ts)}<br>`
        + `<a target="_blank" rel="noopener" href="https://www.google.com/maps?q=${d.last_lat},${d.last_lon}">${t('openMaps')}</a>`
        + ` · <a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${d.last_lat},${d.last_lon}">${t('directions')}</a></div>`)
      .addTo(layers.live);
  }

  // ---------- history ----------
  // Accuracy filter: keep readings at or below the selected limit (metres).
  // Points without an accuracy value are always kept; 0 = show everything.
  function keepPoint(p) {
    const lim = Number($('accFilter').value);
    return lim === 0 || p.accuracy == null || p.accuracy <= lim;
  }

  async function loadHistoryAll(start, end) {
    points = [];
    renderStats();
    const allLl = [];
    const showPts = $('showPoints').checked;
    await Promise.all(devices.map(async (d) => {
      try {
        const res = await data.history(d.id, start, end);
        const pts = (res.points || []).filter((p) => p.lat != null && keepPoint(p));
        const color = d.color || '#2563eb';
        const lls = pts.map((p) => [p.lat, p.lon]);
        if (lls.length > 1) L.polyline(lls, { color, weight: 3, opacity: 0.75 }).addTo(layers.track);
        if (showPts) {
          pts.forEach((p) => {
            L.circleMarker([p.lat, p.lon], { radius: 3, color, weight: 1, fillColor: '#fff', fillOpacity: 0.9 })
              .bindPopup(`<div class="popup"><b>${esc(d.name)}</b> ${fmt(p.ts)}${p.accuracy ? ` ± ${Math.round(p.accuracy)} m<br>` : '<br>'}`
                + `${p.is_own_report ? t('ownPhone') : t('findhubNet')}<br>`
                + `<span class="muted">${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}</span></div>`)
              .addTo(layers.points);
          });
        }
        allLl.push(...lls);
      } catch (e) { console.error(`history ${d.id}:`, e); }
    }));
    if (!fitted) {
      if (allLl.length) map.fitBounds(L.latLngBounds(allLl).pad(0.15), { maxZoom: 16 });
      fitted = true;
    }
    const scrub = $('scrub');
    scrub.max = 0; scrub.value = 0;
    $('scrubLabel').innerHTML = '&nbsp;';
  }

  async function loadHistory() {
    stopPlay();
    layers.track.clearLayers(); layers.points.clearLayers(); layers.play.clearLayers();
    if (deviceId === ALL) {
      const [s, e] = currentRange();
      await loadHistoryAll(s, e);
      return;
    }
    if (!deviceId) { points = []; renderStats(); return; }
    const [start, end] = currentRange();
    const res = await data.history(deviceId, start, end);
    points = res.points.filter((p) => p.lat != null && keepPoint(p));
    const color = devices.find((d) => d.id === deviceId)?.color || '#2563eb';
    const lls = points.map((p) => [p.lat, p.lon]);
    if (lls.length > 1) L.polyline(lls, { color, weight: 3, opacity: 0.75 }).addTo(layers.track);
    if ($('showPoints').checked) {
      points.forEach((p, i) => {
        L.circleMarker([p.lat, p.lon], { radius: 4, color, weight: 1, fillColor: i === 0 ? '#16a34a' : '#fff', fillOpacity: 1 })
          .bindPopup(`<div class="popup"><b>${fmt(p.ts)}</b>${p.accuracy ? `± ${Math.round(p.accuracy)} m<br>` : ''}`
            + `${p.is_own_report ? t('ownPhone') : t('findhubNet')}<br>`
            + `<span class="muted">${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}</span></div>`)
          .addTo(layers.points);
      });
    }
    if (!fitted) {
      const bounds = lls.length ? L.latLngBounds(lls) : null;
      const d = devices.find((x) => x.id === deviceId);
      if (bounds) map.fitBounds(bounds.pad(0.15), { maxZoom: 16 });
      else if (d?.last_lat != null) map.setView([d.last_lat, d.last_lon], 15);
      fitted = true;
    }
    const scrub = $('scrub');
    scrub.max = Math.max(0, points.length - 1); scrub.value = scrub.max;
    $('scrubLabel').innerHTML = '&nbsp;';
    renderStats();
  }

  function renderStats() {
    if (deviceId === ALL) {
      $('stats').innerHTML = `<div class="stat"><div class="v">${t('statsAll')}</div><div class="k">${t('statsAllSub')}</div></div>`;
      return;
    }
    let dist = 0;
    for (let i = 1; i < points.length; i++) dist += km(points[i - 1], points[i]);
    const span = points.length ? points[points.length - 1].ts - points[0].ts : 0;
    const days = span / 86400;
    $('stats').innerHTML = [
      [points.length.toLocaleString(), t('statsLoc')],
      [dist < 10 ? dist.toFixed(2) : Math.round(dist).toLocaleString(), t('statsKm')],
      [days >= 1 ? `${days.toFixed(days < 10 ? 1 : 0)} d` : `${Math.round(span / 3600)} h`, t('statsSpan')],
    ].map(([v, k]) => `<div class="stat"><div class="v">${v}</div><div class="k">${k}</div></div>`).join('');
  }

  // ---------- playback ----------
  function showAt(i) {
    layers.play.clearLayers();
    const p = points[i];
    if (!p) return;
    const color = devices.find((d) => d.id === deviceId)?.color || '#2563eb';
    L.polyline(points.slice(0, i + 1).map((q) => [q.lat, q.lon]), { color: '#f59e0b', weight: 5, opacity: 0.9 }).addTo(layers.play);
    L.circleMarker([p.lat, p.lon], { radius: 10, color: '#fff', weight: 3, fillColor: color, fillOpacity: 1 }).addTo(layers.play);
    $('scrubLabel').textContent = `${i + 1} / ${points.length} · ${fmt(p.ts)}`;
    if (!map.getBounds().contains([p.lat, p.lon])) map.panTo([p.lat, p.lon]);
  }
  function stopPlay() { clearInterval(playTimer); playTimer = null; $('play').textContent = '▶'; }
  $('scrub').addEventListener('input', (e) => { stopPlay(); showAt(Number(e.target.value)); });
  $('play').addEventListener('click', () => {
    if (playTimer) return stopPlay();
    if (!points.length) return;
    const scrub = $('scrub');
    if (Number(scrub.value) >= points.length - 1) scrub.value = 0;
    $('play').textContent = '❚❚';
    const stepMs = Math.max(15, Math.min(300, 20000 / points.length));
    playTimer = setInterval(() => {
      const i = Number(scrub.value) + 1;
      if (i >= points.length) return stopPlay();
      scrub.value = i; showAt(i);
    }, stepMs);
  });

  // ---------- controls ----------
  function markRange() {
    document.querySelectorAll('#ranges button').forEach((b) => b.classList.toggle('on', b.dataset.h === range.h));
    $('custom').hidden = range.h !== 'custom';
  }
  $('ranges').addEventListener('click', (e) => {
    const h = e.target.dataset?.h; if (!h) return;
    if (!licensed && !(h === 'today' || h === '24')) { openLicense(); return; }
    range = { h }; markRange();
    if (h === 'custom') {
      const toLocal = (d) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      $('to').value ||= toLocal(new Date()); $('from').value ||= toLocal(new Date(Date.now() - 7 * 86400000));
      return;
    }
    store.set('range', h); fitted = false; loadHistory().catch(alert);
  });
  $('applyCustom').addEventListener('click', () => {
    const s = new Date($('from').value), en = new Date($('to').value);
    if (isNaN(s) || isNaN(en) || s >= en) return alert(t('invalidRange'));
    range = { h: 'custom', start: Math.floor(s / 1000), end: Math.floor(en / 1000) };
    fitted = false; loadHistory().catch(alert);
  });
  $('device').addEventListener('change', (e) => {
    const d = devices.find((x) => x.id === e.target.value);
    if (d && d.locked) { openLicense(); e.target.value = deviceId; return; }
    deviceId = e.target.value; store.set('device', deviceId); fitted = false;
    syncModeUI();
    renderLatest(); loadHistory().catch(alert);
  });
  $('showPoints').addEventListener('change', () => loadHistory().catch(alert));
  $('accFilter').addEventListener('change', () => { store.set('accFilter', $('accFilter').value); loadHistory().catch(alert); });
  $('toggle').addEventListener('click', () => $('panel').classList.toggle('collapsed'));
  $('pollNow').addEventListener('click', async () => {
    try { await data.pollNow(); $('pollStatus').textContent = t('checking'); setTimeout(refresh, 15000); }
    catch (e) { alert(e.message); }
  });
  const download = (f) => {
    if (!deviceId || deviceId === ALL) return;
    if (!licensed) { openLicense(); return; }
    const [start, end] = currentRange();
    if (NATIVE) NATIVE.export(deviceId, start, end, f);
    else location.href = `/api/history/${encodeURIComponent(deviceId)}?start=${start}&end=${end}&format=${f}`;
  };
  $('csv').addEventListener('click', () => download('csv'));
  $('gpx').addEventListener('click', () => download('gpx'));

  async function locateNow() {
    if (!deviceId || deviceId === ALL) return;
    const btn = $('locate');
    btn.disabled = true; btn.textContent = t('locating');
    $('pollStatus').textContent = t('asking');
    const done = () => { btn.disabled = false; btn.textContent = t('locateNow'); };
    try {
      await data.locate(deviceId);
    } catch (e) { $('pollStatus').textContent = e.message; done(); return; }
    if (NATIVE) {
      // The app fetches in the background and returns at once; poll for the saved point.
      let t = 0;
      const iv = setInterval(async () => { await refresh(); if (++t >= 8) { clearInterval(iv); done(); } }, 4000);
    } else {
      await refresh(); done();
    }
  }
  $('locate').addEventListener('click', locateNow);
  $('ring').addEventListener('click', async () => {
    if (!deviceId || deviceId === ALL) return;
    try { await data.sound(deviceId); $('pollStatus').textContent = t('ringing'); }
    catch (e) { alert(e.message); }
  });
  $('share').addEventListener('click', async () => {
    const d = deviceId === ALL ? null : devices.find((x) => x.id === deviceId);
    if (!d || d.last_lat == null) { alert(t('noShare')); return; }
    const addr = await addressFor(d.last_lat, d.last_lon);
    const text = `${d.name} — ${fmt(d.last_ts)}\n${addr ? addr + '\n' : ''}`
      + `https://www.google.com/maps?q=${d.last_lat},${d.last_lon}`;
    if (NATIVE && NATIVE.share) NATIVE.share(text);
    else if (navigator.share) { try { await navigator.share({ title: d.name, text }); } catch (e) {} }
    else { try { await navigator.clipboard.writeText(text); alert(t('copied')); } catch (e) { prompt(t('copyPrompt'), text); } }
  });
  $('rename').addEventListener('click', async () => {
    const d = deviceId === ALL ? null : devices.find((x) => x.id === deviceId); if (!d) return;
    const name = prompt(t('renamePrompt'), d.name); if (!name) return;
    await data.rename(d.id, name);
    refresh();
  });

  // ---------- icon picker ----------
  const ICON_CHOICES = ['🚗', '🔑', '📱', '🚲', '🏍️', '🚐', '🚌', '🚂', '✈️', '⛵', '🚁', '🛵',
    '🐕', '🐈', '🐈‍⬛', '🐕‍🦺', '🎒', '💼', '🧳', '👛', '⌚', '🕶️', '📷', '🎧', '🔊',
    '🧸', '🍼', '👶', '💊', '🧰', '🔧', '📦', '🗝️', '🪪', '💳', '🖥️', '💻', '📺', '🎮', '📚', '✏️'];
  function openIconPicker() {
    const grid = $('iconGrid');
    const d = deviceId === ALL ? null : devices.find((x) => x.id === deviceId);
    if (!grid || !d) return;
    grid.innerHTML = '';
    const mk = (emoji, title) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'icon-choice' + (d.icon === emoji ? ' sel' : '');
      b.textContent = emoji || '✖'; b.title = title || '';
      b.addEventListener('click', () => saveIcon(emoji));
      grid.appendChild(b);
    };
    mk('', t('iconAuto'));
    ICON_CHOICES.forEach((e) => mk(e));
    $('iconCustom').value = d.icon && !ICON_CHOICES.includes(d.icon) ? d.icon : '';
    $('iconPicker').hidden = false;
  }
  async function saveIcon(emoji) {
    const d = deviceId === ALL ? null : devices.find((x) => x.id === deviceId); if (!d) return;
    $('iconPicker').hidden = true;
    try { await data.rename(d.id, d.name, emoji); refresh(); }
    catch (e) { alert(e.message); }
  }
  const iconPickerEl = $('iconPicker');
  if (iconPickerEl) {
    $('iconBtn').addEventListener('click', openIconPicker);
    $('iconClose').addEventListener('click', () => { iconPickerEl.hidden = true; });
    $('iconCustom').addEventListener('change', (e) => { if (e.target.value.trim()) saveIcon(e.target.value.trim()); });
    iconPickerEl.addEventListener('click', (e) => { if (e.target === iconPickerEl) iconPickerEl.hidden = true; });
  }
  $('del').addEventListener('click', async () => {
    const d = deviceId === ALL ? null : devices.find((x) => x.id === deviceId); if (!d) return;
    if (!confirm(t('delConfirm')(d.name))) return;
    try {
      await data.del(d.id);
      deviceId = null;
      refresh();
    } catch (e) { alert(e.message); }
  });
  if (window.TagTrackerApp) {
    $('server').hidden = false;
    $('server').addEventListener('click', () => window.TagTrackerApp.changeServer());
  }
  if (NATIVE) {
    // In the standalone app there is no login; "Sign out" becomes "Settings".
    $('logout').textContent = 'Settings';
    $('logout').addEventListener('click', () => NATIVE.openSettings());
  } else {
    $('logout').addEventListener('click', async () => { await api('/api/logout', { method: 'POST' }); location.href = '/login'; });
  }

  async function refresh() {
    try { await loadDevices(); if (!playTimer) await loadHistory(); } catch (e) { console.error(e); }
  }
  setInterval(() => { if ($('autoRefresh').checked && !document.hidden) refresh(); }, 60000);

  const savedAcc = store.get('accFilter');
  if (savedAcc !== null) $('accFilter').value = savedAcc;
  if (range.h === 'custom') range.h = '168';
  applyI18n();
  markRange();
  refresh();
})();
