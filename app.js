/* =============================================================================
   app.js: map portfolio logic (Leaflet). Plain JavaScript, no build step.
   All the content lives in data.js. You should not need to edit this file.
   ============================================================================= */
(function () {
  'use strict';

  var DATA = window.PORTFOLIO;
  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var smallScreen = window.matchMedia('(max-width: 900px)');

  var els = {
    masthead: doc.querySelector('.masthead'),
    layers: doc.querySelector('.layers'),
    layersBar: doc.querySelector('.layers__bar'),
    tabs: Array.prototype.slice.call(doc.querySelectorAll('.layers__tab')),
    indexWrap: doc.querySelector('.index-wrap'),
    index: doc.getElementById('index'),
    map: doc.getElementById('map'),
    panel: doc.getElementById('panel'),
    panelHead: doc.querySelector('.panel__head'),
    panelGrip: doc.querySelector('.panel__grip'),
    panelEyebrow: doc.getElementById('panel-eyebrow'),
    panelBody: doc.getElementById('panel-body'),
    panelClose: doc.querySelector('.panel__close'),
    panelNav: doc.querySelector('.panel__nav'),
    prev: doc.querySelector('[data-nav="prev"]'),
    next: doc.querySelector('[data-nav="next"]'),
    announcer: doc.getElementById('announcer')
  };

  if (!DATA || !Array.isArray(DATA.journey) || !Array.isArray(DATA.analyses)) {
    fail('The content file (data.js) could not be read. Check it for a missing comma or quote.');
    return;
  }

  /* ---------- Small helpers ------------------------------------------------ */

  var TODO_SPLIT = /(\[TODO[^\]]*\])/;

  // Text with [TODO ...] parts wrapped in <mark class="todo">. Never uses innerHTML.
  function rich(value) {
    var frag = doc.createDocumentFragment();
    String(value == null ? '' : value).split(TODO_SPLIT).forEach(function (part) {
      if (!part) return;
      if (part.indexOf('[TODO') === 0) {
        var mark = doc.createElement('mark');
        mark.className = 'todo';
        mark.textContent = part;
        frag.appendChild(mark);
      } else {
        frag.appendChild(doc.createTextNode(part));
      }
    });
    return frag;
  }

  // h('p', { class: 'x', text: 'Hello' }, [children]) -> element
  function h(tag, attrs, children) {
    var node = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      var val = attrs[key];
      if (val === null || val === undefined || val === false) return;
      if (key === 'class') node.className = val;
      else if (key === 'text') node.appendChild(rich(val));
      else if (key.indexOf('on') === 0) node.addEventListener(key.slice(2), val);
      else node.setAttribute(key, val === true ? '' : String(val));
    });
    (children || []).forEach(function (child) {
      if (child) node.appendChild(child);
    });
    return node;
  }

  function svgIcon(className, d) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = doc.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('aria-hidden', 'true');
    if (className) svg.setAttribute('class', className);
    var path = doc.createElementNS(ns, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
    return svg;
  }
  var ARROW_RIGHT = 'M3 8h10m0 0-4-4m4 4-4 4';
  var ARROW_OUT = 'M5 11 11 5M6.5 5H11v4.5';

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function filled(value) {
    return typeof value === 'string' ? value.trim() !== '' : !!value;
  }

  function list(value) {
    return Array.isArray(value) ? value.filter(filled) : [];
  }

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function slug(value) {
    return String(value || '')
      .replace(/\u0131/g, 'i').replace(/\u0130/g, 'I')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function httpsUrl(value) {
    var url = typeof value === 'string' ? value.trim() : '';
    return /^https:\/\/[^\s"<>]+$/i.test(url) ? url : '';
  }

  function hasLatLng(item) {
    return item && typeof item.lat === 'number' && typeof item.lng === 'number' &&
      isFinite(item.lat) && isFinite(item.lng) && Math.abs(item.lat) <= 90 && Math.abs(item.lng) <= 180;
  }

  function placeLine(item) {
    return [item.place || item.city, item.country].filter(filled).join(', ');
  }

  function toggleClass(el, name, on) {
    if (el) el.classList.toggle(name, !!on);
  }

  function announce(message) {
    if (!els.announcer) return;
    els.announcer.textContent = '';
    window.setTimeout(function () { els.announcer.textContent = message; }, 60);
  }

  function fail(message) {
    if (window.console) console.error('[Map portfolio] ' + message);
    if (els.index) {
      els.index.textContent = message;
      els.index.classList.add('index--error');
    }
  }

  function giveIds(items, nameOf) {
    var seen = {};
    items.forEach(function (item) {
      var base = slug(nameOf(item)) || 'item';
      var id = base;
      var n = 2;
      while (seen[id]) id = base + '-' + n++;
      seen[id] = true;
      item._id = id;
    });
  }

  /* ---------- Content --------------------------------------------------------- */

  var todoCount = (JSON.stringify(DATA).match(/\[TODO/g) || []).length;
  if (todoCount) console.info('%c[Map portfolio] ' + todoCount + ' [TODO] placeholder(s) left in data.js', 'color:#c9a96e');

  var journey = DATA.journey.filter(function (stop) {
    if (hasLatLng(stop)) return true;
    console.warn('[Map portfolio] A journey entry was skipped: it needs lat and lng numbers.', stop);
    return false;
  });
  giveIds(journey, function (s) { return s.place; });

  // Brand analyses are a list only: no locations, no map pins.
  var analyses = DATA.analyses.filter(function (item) { return item && filled(item.brand); });
  giveIds(analyses, function (a) { return a.brand; });

  // Brands in the same city share one pin.
  var groups = [];
  var groupByKey = {};
  analyses.forEach(function (item) {
    var key = item._id;   // one panel per analysis
    var group = groupByKey[key];
    if (!group) {
      group = { city: item.city || '', country: item.country || '', lat: item.lat, lng: item.lng, items: [] };
      groupByKey[key] = group;
      groups.push(group);
    }
    item._group = group;
    group.items.push(item);
  });

  doc.querySelectorAll('[data-count="journey"]').forEach(function (el) { el.textContent = pad2(journey.length); });
  doc.querySelectorAll('[data-count="analyses"]').forEach(function (el) { el.textContent = pad2(analyses.length); });

  /* ---------- State --------------------------------------------------------------- */

  var state = {
    layer: 'journey',
    panel: null,      // { type: 'stop' | 'group' | 'about', index, item }
    trigger: null     // element to focus again when the panel closes
  };

  function panelIsOpen() {
    return els.panel.classList.contains('is-open');
  }

  /* ---------- Map ---------------------------------------------------------------- */

  var hasMap = typeof window.L !== 'undefined' && !!els.map;
  var map = null;
  var journeyLayer = null;
  var brandLayer = null;
  var journeyMarkers = [];
  var groupMarkers = [];
  var routeLines = [];
  var routePoints = [];
  var ARC_STEPS = 48;
  var drawFrame = 0;
  var drawTimer = 0;
  var layerToken = 0;

  if (hasMap) {
    map = L.map(els.map, {
      zoomControl: false,
      attributionControl: false,   // credits are in the footer
      minZoom: 2,
      maxZoom: 7,
      zoomSnap: 0.5,
      zoomDelta: 0.5,
      wheelPxPerZoomLevel: 110,
      maxBounds: [[-75, -290], [85, 220]],   // extra room in the west so US pins can sit right of the list
      maxBoundsViscosity: 0.7
    });

    map.setView([45, 15], 3, { animate: false });   // a first view, so pins can be measured
    map.createPane('world').style.zIndex = 250;   // under the route line and the pins
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    map.on('click', function () { closePanel(); });
    map.on('zoomend', function () { root.classList.toggle('map-far', map.getZoom() < 3.5); });

    buildJourneyLayer();
    // No brand pins: the map shows My Journey only.
  } else {
    root.classList.add('no-map');
    if (els.map) els.map.appendChild(h('p', { class: 'map-fallback', text: 'The map could not load. You can still open every place from the list.' }));
  }

  /* The world map itself: free Natural Earth data (public domain), drawn in our own
     colours. No API key, no tile server. Coastlines and borders are split so they can
     be styled separately. */
  var WORLD_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json';
  var WORLD_SRI = 'sha256-BDQs3B4wFrzX2xYw3pVoTWe3n+PIxGAyHoeu9GlQI5Q=';

  function loadWorld() {
    if (!window.fetch) return;
    fetch(WORLD_URL, { integrity: WORLD_SRI, mode: 'cors' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(drawWorld)
      .catch(function (err) {
        console.warn('[Map portfolio] The world map data could not load. Pins still work.', err);
      });
  }

  function drawWorld(topo) {
    var object = topo && topo.objects && (topo.objects.countries || topo.objects.land);
    if (!object) return;
    var tf = topo.transform;

    // TopoJSON arcs -> [lat, lng] lines
    var arcs = topo.arcs.map(function (arc) {
      var x = 0;
      var y = 0;
      return arc.map(function (p) {
        if (!tf) return [p[1], p[0]];
        x += p[0];
        y += p[1];
        return [y * tf.scale[1] + tf.translate[1], x * tf.scale[0] + tf.translate[0]];
      });
    });
    var used = arcs.map(function () { return 0; });

    function ring(indices) {
      var points = [];
      indices.forEach(function (i) {
        var arcPoints = i < 0 ? arcs[~i].slice().reverse() : arcs[i];
        used[i < 0 ? ~i : i]++;
        if (points.length) points.pop();
        points = points.concat(arcPoints);
      });
      return points;
    }

    var polygons = [];
    (object.geometries || [object]).forEach(function (g) {
      var parts = g.type === 'Polygon' ? [g.arcs] : g.type === 'MultiPolygon' ? g.arcs : [];
      parts.forEach(function (rings) { polygons.push(rings.map(ring)); });
    });

    var coasts = [];
    var borders = [];
    arcs.forEach(function (line, i) {
      if (used[i] === 1) coasts.push(line);
      else if (used[i] > 1) borders.push(line);
    });

    var renderer = L.canvas({ pane: 'world', padding: 0.4 });
    L.polygon(polygons, {
      renderer: renderer, interactive: false, stroke: false,
      fillColor: '#1c1b1e', fillOpacity: 1, smoothFactor: 1
    }).addTo(map);
    L.polyline(coasts, {
      renderer: renderer, interactive: false, color: '#ece8e1', opacity: 0.16, weight: 0.8, smoothFactor: 1
    }).addTo(map);
    L.polyline(borders, {
      renderer: renderer, interactive: false, color: '#ece8e1', opacity: 0.08, weight: 0.6, smoothFactor: 1
    }).addTo(map);
    root.classList.add('world-ready');
  }

  // Accessible names and keyboard support for a pin (runs each time the pin is added).
  function decoratePin(marker, label, activate) {
    var el = marker.getElement();
    if (!el) return;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', label);
    el.removeAttribute('title');
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        e.stopPropagation();
        activate();
      }
    });
  }

  function buildJourneyLayer() {
    journeyLayer = L.layerGroup();

    routePoints = buildRoute(journey);
    if (routePoints.length > 1) {
      routeLines = ['route route--glow', 'route route--line'].map(function (cls) {
        return L.polyline(routePoints, { className: cls, interactive: false, noClip: true, smoothFactor: 0.5 }).addTo(journeyLayer);
      });
    }

    journey.forEach(function (stop, i) {
      var side = stop.labelSide === 'left' ? 'left' : 'right';
      var html =
        '<span class="pin pin--journey label-' + side + (stop.current ? ' is-current' : '') + '">' +
          '<span class="pin__dot">' + (i + 1) + '</span>' +
          '<span class="pin__label">' + esc(stop.place) + (stop.current ? '<em>Now</em>' : '') + '</span>' +
        '</span>';
      var marker = L.marker([stop.lat, stop.lng], {
        icon: L.divIcon({ className: 'pin-wrap', html: html, iconSize: [30, 30], iconAnchor: [15, 15] }),
        keyboard: true,
        riseOnHover: true,
        zIndexOffset: stop.current ? 200 : 0
      });
      var label = pad2(i + 1) + '. ' + placeLine(stop) + (filled(stop.summary) ? ': ' + stop.summary : '');
      marker.on('click', function () { openStop(i); });
      marker.on('add', function () { decoratePin(marker, label, function () { openStop(i); }); });
      marker.addTo(journeyLayer);
      journeyMarkers.push(marker);
    });
  }

  function buildBrandLayer() {
    brandLayer = L.layerGroup();
    groups.forEach(function (group, gi) {
      var count = group.items.length;
      var side = group.items[0].labelSide === 'left' ? 'left' : 'right';
      var html =
        '<span class="pin pin--brand label-' + side + '" style="--delay:' + (gi * 70) + 'ms">' +
          '<span class="pin__diamond"></span>' +
          (filled(group.city) ? '<span class="pin__label">' + esc(group.city) +
            (count > 1 ? '<em>' + count + '</em>' : '') + '</span>' : '') +
        '</span>';
      var marker = L.marker([group.lat, group.lng], {
        icon: L.divIcon({ className: 'pin-wrap', html: html, iconSize: [24, 24], iconAnchor: [12, 12] }),
        keyboard: true,
        riseOnHover: true
      });

      var tip = h('div', {}, [h('strong', { text: group.city || placeLine(group) || 'Brand analysis' })]);
      group.items.forEach(function (item) { tip.appendChild(h('span', { text: item.brand })); });
      marker.bindTooltip(tip, { direction: 'top', offset: [0, -14], className: 'tip', opacity: 1 });

      var label = placeLine(group) + ': ' + group.items.map(function (a) { return a.brand; }).join(', ');
      marker.on('click', function () { openGroup(gi); });
      marker.on('add', function () { decoratePin(marker, label, function () { openGroup(gi); }); });
      marker.addTo(brandLayer);
      groupMarkers.push(marker);
    });
  }

  // Curved route through the journey stops, in order.
  function buildRoute(stops) {
    var points = [];
    for (var i = 0; i < stops.length - 1; i++) {
      var segment = arc([stops[i].lat, stops[i].lng], [stops[i + 1].lat, stops[i + 1].lng]);
      if (i > 0) segment.shift();
      points = points.concat(segment);
    }
    return points;
  }

  function arc(a, b) {
    var dLat = b[0] - a[0];
    var dLng = b[1] - a[1];
    var nLat = dLng;
    var nLng = -dLat;
    if (nLat < 0 || (nLat === 0 && nLng < 0)) { nLat = -nLat; nLng = -nLng; } // bend northwards
    var cLat = (a[0] + b[0]) / 2 + nLat * 0.2;
    var cLng = (a[1] + b[1]) / 2 + nLng * 0.2;
    var out = [];
    for (var s = 0; s <= ARC_STEPS; s++) {
      var t = s / ARC_STEPS;
      var u = 1 - t;
      out.push([
        u * u * a[0] + 2 * u * t * cLat + t * t * b[0],
        u * u * a[1] + 2 * u * t * cLng + t * t * b[1]
      ]);
    }
    return out;
  }

  /* ---------- Route drawing animation -------------------------------------------- */

  function routePaths() {
    return routeLines.map(function (line) { return line.getElement(); }).filter(Boolean);
  }

  function setRouteProgress(progress) {
    routePaths().forEach(function (path) {
      if (progress >= 1) {
        path.style.strokeDasharray = '';
        path.style.strokeDashoffset = '';
        path.style.opacity = '';
        return;
      }
      var length = path.getTotalLength();
      path.style.opacity = '';
      path.style.strokeDasharray = length + ' ' + length;
      path.style.strokeDashoffset = String(length * (1 - progress));
    });
  }

  function hideRoute() {
    window.cancelAnimationFrame(drawFrame);
    window.clearTimeout(drawTimer);
    routePaths().forEach(function (path) { path.style.opacity = '0'; });
    journeyMarkers.forEach(function (m) { toggleClass(m.getElement(), 'is-in', false); });
  }

  function showRouteNow() {
    window.cancelAnimationFrame(drawFrame);
    setRouteProgress(1);
    journeyMarkers.forEach(function (m) { toggleClass(m.getElement(), 'is-in', true); });
  }

  // Share of the route length at which each stop is reached (to fade pins in on time).
  function stopFractions() {
    var pts = routePoints.map(function (ll) { return map.latLngToLayerPoint(ll); });
    var sums = [0];
    for (var k = 1; k < pts.length; k++) sums.push(sums[k - 1] + pts[k].distanceTo(pts[k - 1]));
    var total = sums[sums.length - 1] || 1;
    return journey.map(function (_, i) { return sums[Math.min(i * ARC_STEPS, sums.length - 1)] / total; });
  }

  function drawRoute() {
    if (!hasMap) return;
    if (reduceMotion.matches || !routeLines.length) { showRouteNow(); return; }
    var fractions = stopFractions();
    var duration = 2600;
    var start = null;
    window.cancelAnimationFrame(drawFrame);
    function frame(now) {
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / duration);
      var eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setRouteProgress(t >= 1 ? 1 : eased);
      journeyMarkers.forEach(function (m, i) {
        if (eased >= fractions[i] - 0.001) toggleClass(m.getElement(), 'is-in', true);
      });
      if (t < 1) drawFrame = window.requestAnimationFrame(frame);
    }
    drawFrame = window.requestAnimationFrame(frame);
  }

  /* ---------- Map framing ---------------------------------------------------------- */

  // Extra room for the place names next to the most western and most eastern pins.
  function labelRoom() {
    var items = journey;   // the map only ever shows My Journey
    var markers = journeyMarkers;
    var room = { left: 0, right: 0 };
    if (!items.length) return room;
    var west = 0;
    var east = 0;
    items.forEach(function (item, i) {
      if (item.lng < items[west].lng) west = i;
      if (item.lng > items[east].lng) east = i;
    });
    function side(i) {
      var item = items[i].items ? items[i].items[0] : items[i];
      return item.labelSide === 'left' ? 'left' : 'right';
    }
    function width(i) {
      var el = markers[i] && markers[i].getElement();
      var label = el && el.querySelector('.pin__label');
      return label ? label.offsetWidth + 20 : 0;
    }
    if (side(west) === 'left') room.left = width(west);
    if (side(east) === 'right') room.right = width(east);
    return room;
  }

  // Space (in px) covered by the interface, so pins are never hidden behind it.
  function viewPadding(withPanel) {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var open = withPanel && panelIsOpen();
    var room = open ? { left: 0, right: 0 } : labelRoom();
    var base = smallScreen.matches ? 20 : 64;
    if (smallScreen.matches) {
      var topEl = root.classList.contains('is-compact') ? els.masthead : els.layers;
      var top = topEl.getBoundingClientRect().bottom + 22;
      var bottom = open ? els.panel.offsetHeight + 18 : vh - els.indexWrap.getBoundingClientRect().top + 18;
      return { tl: [base + room.left, top], br: [base + room.right, bottom] };
    }
    var left = els.layers.getBoundingClientRect().right + base + room.left;
    var right = (open ? els.panel.offsetWidth + parseFloat(getComputedStyle(els.panel).right) : 0) + base + room.right;
    var topD = Math.min(els.masthead.getBoundingClientRect().bottom + 24, vh * 0.3);
    return { tl: [left, topD], br: [Math.min(right, vw * 0.6), 56] };
  }

  function overviewBounds() {
    var pts = journey.map(function (s) { return [s.lat, s.lng]; }).concat(routePoints);
    return pts.length ? L.latLngBounds(pts) : null;
  }

  function fitOverview(animate) {
    if (!hasMap) return;
    var bounds = overviewBounds();
    if (!bounds) { map.setView([46, 12], 4, { animate: false }); return; }
    var p = viewPadding(false);
    var options = { paddingTopLeft: p.tl, paddingBottomRight: p.br, maxZoom: 5 };
    if (animate && !reduceMotion.matches) map.flyToBounds(bounds, L.extend(options, { duration: 1.2 }));
    else map.fitBounds(bounds, L.extend(options, { animate: false }));
  }

  function flyToPoint(lat, lng, zoom) {
    if (!hasMap) return;
    var p = viewPadding(true);
    var bounds = L.latLngBounds([[lat, lng], [lat, lng]]);
    var options = { paddingTopLeft: p.tl, paddingBottomRight: p.br, maxZoom: zoom };
    if (reduceMotion.matches) map.fitBounds(bounds, L.extend(options, { animate: false }));
    else map.flyToBounds(bounds, L.extend(options, { duration: 1.1 }));
  }

  /* ---------- Layers ------------------------------------------------------------------ */

  function moveTabBar() {
    var active = els.tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0];
    if (!active || !els.layersBar) return;
    els.layersBar.style.width = active.offsetWidth + 'px';
    els.layersBar.style.transform = 'translateX(' + active.offsetLeft + 'px)';
  }

  function setLayer(layer, options) {
    options = options || {};
    layer = layer === 'analyses' ? 'analyses' : 'journey';
    state.layer = layer;
    root.setAttribute('data-layer', layer);

    els.tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-layer') === layer;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
    });
    els.index.setAttribute('aria-labelledby', 'tab-' + layer);
    moveTabBar();

    if (panelIsOpen()) closePanel({ keepView: true, keepFocus: true });
    renderIndex();

    if (hasMap) {
      // The map always shows My Journey only (brand analyses have no pins).
      // Animate the route when the journey first appears or its tab is chosen.
      var firstTime = !map.hasLayer(journeyLayer);
      if (firstTime || layer === 'journey') {
        var token = ++layerToken;
        journeyLayer.addTo(map);
        hideRoute();
        map.once('moveend', function () {
          drawTimer = window.setTimeout(function () {
            if (token === layerToken) drawRoute();
          }, options.instant ? 500 : 120);
        });
        fitOverview(!options.instant);
      }
    }

    updateHash();
    if (!options.quiet) {
      announce(layer === 'journey'
        ? 'Showing My Journey: ' + journey.length + ' places.'
        : 'Showing Brand Analyses: ' + analyses.length + ' analyses.');
    }
  }

  /* ---------- List of places / brands ----------------------------------------------- */

  function renderIndex() {
    var frag = doc.createDocumentFragment();
    var intros = DATA.intros || {};

    if (state.layer === 'journey') {
      if (filled(intros.journey)) frag.appendChild(h('p', { class: 'index__intro', text: intros.journey }));
      var ol = h('ol', { class: 'index__list' });
      journey.forEach(function (stop, i) {
        ol.appendChild(h('li', {}, [
          h('button', { class: 'index__item', type: 'button', 'data-key': 'stop-' + i, onclick: function () { openStop(i); } }, [
            h('span', { class: 'index__num', 'aria-hidden': 'true', text: pad2(i + 1) }),
            h('span', { class: 'index__text' }, [
              h('span', { class: 'index__place', text: stop.place }),
              filled(stop.summary) ? h('span', { class: 'index__meta', text: stop.summary }) : null
            ]),
            svgIcon('index__arrow', ARROW_RIGHT)
          ])
        ]));
      });
      frag.appendChild(ol);
    } else {
      if (filled(intros.analyses)) frag.appendChild(h('p', { class: 'index__intro', text: intros.analyses }));
      var frameworks = list((DATA.profile || {}).frameworks);
      if (frameworks.length) {
        frag.appendChild(h('p', { class: 'index__frameworks' }, [
          doc.createTextNode('Frameworks: '),
          h('span', { text: frameworks.join(' \u00b7 ') })
        ]));
      }
      var ul = h('ul', { class: 'index__list' });
      analyses.forEach(function (item) {
        var gi = groups.indexOf(item._group);
        ul.appendChild(h('li', {}, [
          h('button', {
            class: 'index__item index__item--plain', type: 'button', 'data-key': 'a-' + item._id,
            onclick: function () { openGroup(gi, { item: item._id }); }
          }, [
            h('span', { class: 'index__text' }, [
              h('span', { class: 'index__place', text: item.brand }),
              filled(item.framework) ? h('span', { class: 'index__meta', text: item.framework }) : null
            ]),
            svgIcon('index__arrow', ARROW_RIGHT)
          ])
        ]));
      });
      frag.appendChild(ul);

      // Consumer psychology posts: not about one brand, so no map pin. They open on LinkedIn.
      var notes = Array.isArray(DATA.psychology) ? DATA.psychology.filter(function (n) { return n && filled(n.title) && httpsUrl(n.url); }) : [];
      if (notes.length) {
        frag.appendChild(h('h2', { class: 'index__section', text: 'Consumer psychology' }));
        if (filled(intros.psychology)) frag.appendChild(h('p', { class: 'index__intro', text: intros.psychology }));
        var nl = h('ul', { class: 'index__list' });
        notes.forEach(function (n) {
          nl.appendChild(h('li', {}, [
            h('a', { class: 'index__item index__item--plain', href: httpsUrl(n.url), target: '_blank', rel: 'noopener' }, [
              h('span', { class: 'index__text' }, [
                h('span', { class: 'index__place', text: n.title }),
                filled(n.idea) ? h('span', { class: 'index__meta', text: n.idea + ' \u00b7 LinkedIn post' }) : null,
                h('span', { class: 'sr-only', text: ' (opens in a new tab)' })
              ]),
              svgIcon('index__arrow', ARROW_RIGHT)
            ])
          ]));
        });
        frag.appendChild(nl);
      }
    }

    els.index.textContent = '';
    els.index.appendChild(frag);
  }

  function markSelected() {
    var p = state.panel;
    journeyMarkers.forEach(function (m, i) {
      toggleClass(m.getElement(), 'is-selected', p && p.type === 'stop' && p.index === i);
    });
    groupMarkers.forEach(function (m, i) {
      toggleClass(m.getElement(), 'is-selected', p && p.type === 'group' && p.index === i);
    });
    var key = null;
    if (p && p.type === 'stop') key = 'stop-' + p.index;
    if (p && p.type === 'group') key = 'a-' + (p.item || groups[p.index].items[0]._id);
    els.index.querySelectorAll('[data-key]').forEach(function (btn) {
      if (btn.getAttribute('data-key') === key) {
        btn.setAttribute('aria-current', 'true');
        revealInList(btn);
      } else {
        btn.removeAttribute('aria-current');
      }
    });
  }

  // Scroll the list itself (never the page) so the selected item is visible.
  function revealInList(btn) {
    var box = smallScreen.matches ? btn.closest('.index__list') : els.index;
    if (!box) return;
    var b = btn.getBoundingClientRect();
    var c = box.getBoundingClientRect();
    if (smallScreen.matches) {
      box.scrollLeft += (b.left - c.left) - (c.width - b.width) / 2;
    } else if (b.top < c.top || b.bottom > c.bottom) {
      box.scrollTop += (b.top - c.top) - (c.height - b.height) / 2;
    }
  }

  /* ---------- Detail panel ------------------------------------------------------------ */

  function showPanel(eyebrow, body, nav) {
    if (!panelIsOpen()) state.trigger = doc.activeElement;

    els.panelEyebrow.textContent = '';
    els.panelEyebrow.appendChild(eyebrow);
    els.panelBody.textContent = '';
    body.forEach(function (node) { if (node) els.panelBody.appendChild(node); });
    els.panelBody.scrollTop = 0;
    setNav(nav);

    els.panel.removeAttribute('inert');
    els.panel.classList.add('is-open');
    layout();
    markSelected();
    updateHash();

    var title = doc.getElementById('panel-title');
    if (title) title.focus({ preventScroll: true });
  }

  function closePanel(options) {
    options = options || {};
    if (!panelIsOpen()) return;
    els.panel.classList.remove('is-open');
    els.panel.setAttribute('inert', '');
    state.panel = null;
    layout();
    markSelected();
    updateHash();
    groupMarkers.forEach(function (m) { m.closeTooltip(); });
    if (hasMap && !options.keepView) fitOverview(true);

    var trigger = state.trigger;
    state.trigger = null;
    if (!options.keepFocus && trigger && trigger !== doc.body && doc.contains(trigger) && trigger.focus) {
      trigger.focus({ preventScroll: true });
    }
  }

  function setNav(nav) {
    var any = false;
    [['prev', 'Previous'], ['next', 'Next']].forEach(function (pair) {
      var btn = els[pair[0]];
      var item = nav && nav[pair[0]];
      btn.hidden = !item;
      btn.onclick = null;
      if (!item) return;
      any = true;
      var label = btn.querySelector('.navbtn__label');
      label.textContent = '';
      label.appendChild(rich(item.label));
      btn.setAttribute('aria-label', pair[1] + ': ' + item.label);
      btn.onclick = item.go;
    });
    els.panelNav.hidden = !any;
  }

  function titleEl(text) {
    return h('h2', { class: 'panel__title', id: 'panel-title', tabindex: '-1', text: text });
  }

  function openStop(i) {
    var stop = journey[i];
    if (!stop) return;
    if (state.layer !== 'journey') setLayer('journey', { quiet: true });
    state.panel = { type: 'stop', index: i };

    var eyebrow = doc.createDocumentFragment();
    eyebrow.appendChild(doc.createTextNode(pad2(i + 1) + ' \u2014 '));
    eyebrow.appendChild(rich(placeLine(stop)));
    if (stop.current) eyebrow.appendChild(h('span', { class: 'now', text: 'Now' }));

    var body = [titleEl(stop.title || stop.place)];
    if (filled(stop.subtitle)) body.push(h('p', { class: 'panel__sub', text: stop.subtitle }));
    if (filled(stop.dates)) body.push(h('p', { class: 'panel__dates', text: stop.dates }));
    if (filled(stop.text)) body.push(h('p', { class: 'panel__text', text: stop.text }));
    var points = list(stop.points);
    if (points.length) {
      body.push(h('ul', { class: 'points' }, points.map(function (p) { return h('li', { text: p }); })));
    }
    // Optional links under the points, e.g. a certificate PDF: { text: '...', href: 'file.pdf' }
    list(stop.links).forEach(function (l) {
      if (l && filled(l.text) && /^[\w.-]+\.(jpe?g|png|pdf)$/i.test(l.href || '')) {
        body.push(h('p', { class: 'panel__text' }, [h('a', { class: 'textlink', href: l.href, target: '_blank', rel: 'noopener' }, [
          doc.createTextNode(l.text), h('span', { class: 'sr-only', text: ' (opens in a new tab)' })
        ])]));
      }
    });
    if (stop.quote && filled(stop.quote.text)) body.push(quoteBlock(stop.quote));

    showPanel(eyebrow, body, {
      prev: i > 0 ? { label: pad2(i) + ' ' + journey[i - 1].place, go: function () { openStop(i - 1); } } : null,
      next: i < journey.length - 1 ? { label: pad2(i + 2) + ' ' + journey[i + 1].place, go: function () { openStop(i + 1); } } : null
    });
    flyToPoint(stop.lat, stop.lng, 5);
  }

  function quoteBlock(quote) {
    var who = [quote.role, quote.source].filter(filled).join(' \u00b7 ');
    return h('figure', { class: 'quote' }, [
      h('blockquote', {}, [h('p', { text: quote.text })]),
      h('figcaption', {}, [
        filled(quote.by) ? h('strong', { text: quote.by }) : null,
        filled(who) ? h('span', { text: who }) : null
      ]),
      // Link to the full letter: a file in this folder (e.g. "letter-porsche.jpg").
      /^[\w.-]+\.(jpe?g|png|pdf)$/i.test(quote.letter || '')
        ? h('a', { class: 'textlink quote__letter', href: quote.letter, target: '_blank', rel: 'noopener' }, [
            doc.createTextNode('Read the full letter'),
            h('span', { class: 'sr-only', text: ' (opens in a new tab)' }),
            svgIcon('', ARROW_OUT)
          ])
        : null
    ]);
  }

  function openGroup(gi, options) {
    options = options || {};
    var group = groups[gi];
    if (!group) return;
    if (state.layer !== 'analyses') setLayer('analyses', { quiet: true });
    state.panel = { type: 'group', index: gi, item: options.item || null };

    var count = group.items.length;
    var eyebrow = doc.createDocumentFragment();
    eyebrow.appendChild(doc.createTextNode('Brand analysis ' + pad2(gi + 1) + ' of ' + pad2(groups.length)));
    if (count > 1) eyebrow.appendChild(h('span', { class: 'count', text: count + ' analyses' }));

    var body = [];
    if (count === 1) {
      body.push(titleEl(group.items[0].brand));
      body.push(analysisCard(group.items[0], false));
    } else {
      body.push(titleEl(group.city || placeLine(group)));
      group.items.forEach(function (item) { body.push(analysisCard(item, true)); });
    }

    var cityName = function (g) { return g.items[0].brand; };
    showPanel(eyebrow, body, {
      prev: gi > 0 ? { label: cityName(groups[gi - 1]), go: function () { openGroup(gi - 1); } } : null,
      next: gi < groups.length - 1 ? { label: cityName(groups[gi + 1]), go: function () { openGroup(gi + 1); } } : null
    });

    if (options.item && count > 1) {
      var card = doc.getElementById('analysis-' + options.item);
      if (card) {
        var offset = card.getBoundingClientRect().top - els.panelBody.getBoundingClientRect().top + els.panelBody.scrollTop - 8;
        els.panelBody.scrollTop = Math.max(0, offset);
        card.classList.remove('is-flash');
        void card.offsetWidth;
        card.classList.add('is-flash');
      }
    }
  }

  function analysisCard(item, showBrand) {
    var card = h('article', { class: 'analysis', id: 'analysis-' + item._id });
    if (showBrand) card.appendChild(h('p', { class: 'analysis__brand', text: item.brand }));
    if (filled(item.title)) card.appendChild(h('h3', { class: 'analysis__title', text: item.title }));
    if (filled(item.insight)) {
      card.appendChild(h('p', { class: 'label', text: 'Key insight' }));
      card.appendChild(h('p', { class: 'analysis__insight', text: item.insight }));
    }
    if (filled(item.framework)) {
      card.appendChild(h('p', { class: 'label', text: 'Framework' }));
      card.appendChild(h('span', { class: 'tag tag--accent', text: item.framework }));
    }
    var url = httpsUrl(item.url);
    if (url) {
      card.appendChild(h('div', {}, [
        h('a', { class: 'textlink', href: url, target: '_blank', rel: 'noopener' }, [
          doc.createTextNode('Read the post on LinkedIn'),
          h('span', { class: 'sr-only', text: ' (opens in a new tab)' }),
          svgIcon('', ARROW_OUT)
        ])
      ]));
    } else {
      card.appendChild(h('p', { class: 'analysis__missing', text: '[TODO: LinkedIn post URL]' }));
    }
    return card;
  }

  function openAbout() {
    var profile = DATA.profile || {};
    state.panel = { type: 'about' };

    var body = [titleEl(profile.name || 'About')];
    var education = list(profile.education);
    if (education.length) {
      body.push(h('h3', { class: 'label', text: 'Education' }));
      body.push(h('ul', { class: 'points' }, education.map(function (e) { return h('li', { text: e }); })));
    }
    var skills = list(profile.skills);
    if (skills.length) {
      body.push(h('h3', { class: 'label', text: 'Skills' }));
      body.push(h('ul', { class: 'points' }, skills.map(function (x) { return h('li', { text: x }); })));
    }
    var interests = list(profile.interests);
    if (interests.length) {
      body.push(h('h3', { class: 'label', text: 'Interests' }));
      body.push(h('ul', { class: 'tags' }, interests.map(function (x) { return h('li', { class: 'tag', text: x }); })));
    }
    var frameworks = list(profile.frameworks);
    if (frameworks.length) {
      body.push(h('h3', { class: 'label', text: 'Frameworks I use in my brand analyses' }));
      body.push(h('ul', { class: 'tags' }, frameworks.map(function (x) { return h('li', { class: 'tag tag--accent', text: x }); })));
    }
    var projects = Array.isArray(profile.projects) ? profile.projects.filter(function (p) { return p && filled(p.name); }) : [];
    if (projects.length) {
      body.push(h('h3', { class: 'label', text: 'Content projects' }));
      body.push(h('ul', { class: 'points' }, projects.map(function (p) {
        var url = httpsUrl(p.url);
        var kids = [url
          ? h('a', { href: url, target: '_blank', rel: 'noopener' }, [doc.createTextNode(p.name), h('span', { class: 'sr-only', text: ' (opens in a new tab)' })])
          : h('strong', { text: p.name })];
        if (filled(p.text)) kids.push(doc.createTextNode(': ' + p.text));
        return h('li', {}, kids);
      })));
    }
    var letters = Array.isArray(profile.letters) ? profile.letters.filter(function (l) { return l && filled(l.name) && /^[\w.-]+\.(jpe?g|png|pdf)$/i.test(l.file || ''); }) : [];
    if (letters.length) {
      body.push(h('h3', { class: 'label', text: 'Recommendation letters' }));
      body.push(h('ul', { class: 'points' }, letters.map(function (l) {
        return h('li', {}, [h('a', { href: l.file, target: '_blank', rel: 'noopener' }, [
          doc.createTextNode(l.name), h('span', { class: 'sr-only', text: ' (opens in a new tab)' })
        ])]);
      })));
    }
    var contacts = [];
    if (filled(profile.email)) {
      contacts.push(h('li', {}, [
        h('a', { href: 'mailto:' + profile.email, text: profile.email }),
        copyButton(profile.email)
      ]));
    }
    var linkedin = httpsUrl(profile.linkedin);
    if (linkedin) {
      contacts.push(h('li', {}, [
        h('a', { href: linkedin, target: '_blank', rel: 'noopener' }, [
          doc.createTextNode('LinkedIn profile'),
          h('span', { class: 'sr-only', text: ' (opens in a new tab)' })
        ])
      ]));
    }
    if (contacts.length) {
      body.push(h('h3', { class: 'label', text: 'Contact' }));
      body.push(h('ul', { class: 'contact' }, contacts));
    }

    showPanel(doc.createTextNode('About'), body, null);
  }

  function copyButton(text) {
    var btn = h('button', { class: 'copy', type: 'button', text: 'Copy' });
    btn.addEventListener('click', function () {
      var done = function () {
        btn.textContent = 'Copied';
        announce('Email address copied.');
        window.setTimeout(function () { btn.textContent = 'Copy'; }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text, done); });
      } else {
        legacyCopy(text, done);
      }
    });
    return btn;
  }

  function legacyCopy(text, done) {
    var area = h('textarea', { 'aria-hidden': 'true', readonly: true });
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    doc.body.appendChild(area);
    area.select();
    try { if (doc.execCommand('copy')) done(); } catch (e) { /* ignore */ }
    doc.body.removeChild(area);
  }

  /* ---------- Links to a pin (#journey/mersin, #analyses/brand, #about) ---------------- */

  function currentHash() {
    var p = state.panel;
    if (p && p.type === 'about') return 'about';
    if (p && p.type === 'stop') return 'journey/' + journey[p.index]._id;
    if (p && p.type === 'group') return 'analyses/' + (p.item || groups[p.index].items[0]._id);
    return state.layer === 'analyses' ? 'analyses' : '';
  }

  function updateHash() {
    if (!window.history || !history.replaceState) return;
    var hash = currentHash();
    if (('#' + hash) === location.hash || (!hash && !location.hash)) return;
    try {
      history.replaceState(null, '', location.pathname + location.search + (hash ? '#' + hash : ''));
    } catch (e) { /* some file:// previews block this */ }
  }

  function routeFromHash(instant) {
    var parts = decodeURIComponent(location.hash.replace(/^#/, '')).split('/');
    setLayer(parts[0] === 'analyses' ? 'analyses' : 'journey', { instant: instant, quiet: true });   // My Journey is the default view
    if (parts[0] === 'about') {
      openAbout();
    } else if (parts[1] && parts[0] === 'journey') {
      var i = journey.map(function (s) { return s._id; }).indexOf(parts[1]);
      if (i >= 0) openStop(i);
    } else if (parts[1] && parts[0] === 'analyses') {
      var item = analyses.filter(function (a) { return a._id === parts[1]; })[0];
      if (item) openGroup(groups.indexOf(item._group), { item: item._id });
    }
  }

  /* ---------- Layout helpers ---------------------------------------------------------- */

  function layout() {
    root.classList.toggle('is-compact', smallScreen.matches && panelIsOpen());
    if (smallScreen.matches) {
      var topEl = root.classList.contains('is-compact') ? els.masthead : els.layers;
      root.style.setProperty('--top-shade', Math.round(topEl.getBoundingClientRect().bottom + 56) + 'px');
    }
    moveTabBar();
  }

  // Swipe the bottom sheet down to close it (phones).
  function enableSheetSwipe() {
    var startY = null;
    var delta = 0;
    function start(e) {
      if (!smallScreen.matches || !panelIsOpen() || e.touches.length !== 1) return;
      startY = e.touches[0].clientY;
      delta = 0;
    }
    function move(e) {
      if (startY === null) return;
      delta = Math.max(0, e.touches[0].clientY - startY);
      if (delta > 4) {
        els.panel.style.transition = 'none';
        els.panel.style.transform = 'translateY(' + delta + 'px)';
      }
    }
    function end() {
      if (startY === null) return;
      startY = null;
      els.panel.style.transition = '';
      els.panel.style.transform = '';
      if (delta > 80) closePanel();
    }
    [els.panelGrip, els.panelHead].forEach(function (zone) {
      zone.addEventListener('touchstart', start, { passive: true });
      zone.addEventListener('touchmove', move, { passive: true });
      zone.addEventListener('touchend', end);
      zone.addEventListener('touchcancel', end);
    });
  }

  /* ---------- Events ------------------------------------------------------------------- */

  els.tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { setLayer(tab.getAttribute('data-layer')); });
    tab.addEventListener('keydown', function (e) {
      var j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % els.tabs.length;
      else if (e.key === 'ArrowLeft') j = (i - 1 + els.tabs.length) % els.tabs.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = els.tabs.length - 1;
      if (j === null) return;
      e.preventDefault();
      els.tabs[j].focus();
      setLayer(els.tabs[j].getAttribute('data-layer'));
    });
  });

  doc.querySelectorAll('[data-open-about]').forEach(function (btn) {
    btn.addEventListener('click', openAbout);
  });

  els.panelClose.addEventListener('click', function () { closePanel(); });

  doc.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && panelIsOpen()) {
      e.preventDefault();
      closePanel();
    }
  });

  window.addEventListener('hashchange', function () {
    var hash = decodeURIComponent(location.hash.replace(/^#/, ''));
    var known = /^(journey|analyses|about)(\/|$)/.test(hash);   // ignore #index (skip link)
    if (known && hash !== currentHash()) routeFromHash(false);
  });

  var lastWidth = window.innerWidth;
  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      layout();
      if (!hasMap) return;
      map.invalidateSize();
      // Re-frame only when the width changes (rotation), not when a phone toolbar slides.
      if (window.innerWidth !== lastWidth && !panelIsOpen()) fitOverview(false);
      lastWidth = window.innerWidth;
    }, 160);
  });

  if (doc.fonts && doc.fonts.ready) {
    doc.fonts.ready.then(function () { layout(); });
  }

  enableSheetSwipe();

  /* ---------- Start ------------------------------------------------------------------- */

  layout();
  routeFromHash(true);
  if (hasMap) loadWorld();
})();
