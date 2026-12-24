/* Green Carts Bimini concept: routing over the real North Bimini road network (window.GCR).
   Distances come from OpenStreetMap road geometry. Times are estimates at the cart speed set in Green Carts HQ. */
(function (g) {
  'use strict';
  var M = g.GCMAP || (typeof require !== 'undefined' ? require('./mapdata.js') : null);
  var N = M.graph.n, adj = N.map(function () { return []; }), cache = {}, nodeCache = {};
  M.graph.e.forEach(function (e) { adj[e[0]].push([e[1], e[2]]); adj[e[1]].push([e[0], e[2]]); });
  var R = {};
  R.xy = function (p) { return M.project(p.lat, p.lon); };
  R.nearest = function (x, y) { var best = 0, bd = 1e12; for (var i = 0; i < N.length; i++) { var dx = N[i][0] - x, dy = N[i][1] - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } } return { i: best, px: Math.sqrt(bd) }; };
  function node(p) { var k = p.lat + ',' + p.lon; if (!nodeCache[k]) { var q = R.xy(p); nodeCache[k] = R.nearest(q[0], q[1]); } return nodeCache[k]; }
  function dijkstra(a, b) {
    var dist = new Float64Array(N.length).fill(Infinity), prev = new Int32Array(N.length).fill(-1), done = new Uint8Array(N.length), q = [[0, a]]; dist[a] = 0;
    while (q.length) {
      var bi = 0; for (var i = 1; i < q.length; i++) if (q[i][0] < q[bi][0]) bi = i;
      var cur = q.splice(bi, 1)[0], u = cur[1]; if (done[u]) continue; done[u] = 1; if (u === b) break;
      for (var j = 0; j < adj[u].length; j++) { var v = adj[u][j][0], nd = dist[u] + adj[u][j][1]; if (nd < dist[v]) { dist[v] = nd; prev[v] = u; q.push([nd, v]); } }
    }
    var path = [], c = b; while (c !== -1) { path.unshift(c); c = prev[c]; }
    return { m: dist[b], path: path };
  }
  // road route between two places: metres and the polyline in map coordinates
  R.leg = function (a, b) {
    var k = a.id + '>' + b.id; if (cache[k]) return cache[k];
    var na = node(a), nb = node(b), d = na.i === nb.i ? { m: 0, path: [na.i] } : dijkstra(na.i, nb.i), pa = R.xy(a), pb = R.xy(b);
    var pts = [pa].concat(d.path.map(function (i) { return N[i]; }), [pb]);
    var m = d.m + (na.px + nb.px) * M.mPerPx;
    cache[k] = { m: Math.round(m), pts: pts }; return cache[k];
  };
  R.minutes = function (m, mph) { return Math.max(2, Math.ceil(m / ((mph || 10) * 26.8224))); };
  // stops: array of place objects (cart-accessible). returns legs and totals
  R.plan = function (stops, mph) {
    var legs = [], drive = 0, stay = 0, metres = 0;
    for (var i = 0; i < stops.length; i++) {
      if (i > 0) { var l = R.leg(stops[i - 1], stops[i]), min = stops[i - 1].id === stops[i].id ? 0 : R.minutes(l.m, mph); legs.push({ from: stops[i - 1].id, to: stops[i].id, m: l.m, min: min, pts: l.pts }); drive += min; metres += l.m; }
      if (i > 0 && i < stops.length - 1) stay += stops[i].stay || 0;
    }
    return { legs: legs, driveMin: drive, stayMin: stay, totalMin: drive + stay, miles: Math.round(metres / 1609.34 * 10) / 10 };
  };
  R.dur = function (min) { var h = Math.floor(min / 60), m = min % 60; return h ? h + ' hr' + (m ? ' ' + m + ' min' : '') : m + ' min'; };
  g.GCR = R;
  if (typeof module !== 'undefined') module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
