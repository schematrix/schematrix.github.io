/* ═══════════════════════════════════════════
   Schematrix pixel city
   Fills the bottom of the home hero with a little skyline that
   stays low under the headline and grows tall beside it.
   Buildings are built floor by floor on load, and a click takes
   one apart into an exploded view. Wears snow during the holidays.
   ═══════════════════════════════════════════ */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var hero, svg, first = true, timer = 0;

  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function rect(x, y, w, h, fill, cls, style) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' +
      (cls ? ' class="' + cls + '"' : '') + (style ? ' style="' + style + '"' : '') + '/>';
  }

  function build() {
    if (!hero) return;
    if (svg) svg.remove();
    var xmas = document.documentElement.classList.contains('xmas');
    var W = hero.clientWidth, H = hero.clientHeight;
    var u = W < 768 ? 4 : 6, fh = 2 * u;
    var road = 2 * u, G = H - road;   /* G is the pavement line, the street runs below it */
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hr = hero.getBoundingClientRect();
    var h1 = hero.querySelector('h1');
    var tr = h1 ? h1.getBoundingClientRect() : { left: hr.left, right: hr.right, bottom: hr.top + H * .6 };
    var tL = tr.left - hr.left - 3 * u, tR = tr.right - hr.left + 3 * u;
    var lowMax = G - (tr.bottom - hr.top) - 3 * u, highMax = H * 0.6;
    /* the town square: around the holiday tree when there is one */
    var small = W < 768;
    var tree = hero.querySelector('.xmas-tree'), cL, cR;
    if (tree) { tree.style.bottom = road + 'px'; var t = tree.getBoundingClientRect(); cL = t.left - hr.left - 2 * u; cR = t.right - hr.left + 2 * u; }
    else { cR = Math.round(W * (small ? 0.95 : 0.9)); cL = cR - 10 * u; }
    var stallW = 7 * u, stallGap = 2 * u;
    var stalls = small ? 2 : 4;
    var sqL = Math.max(u, cL - stalls * (stallW + stallGap) - 3 * u);
    stalls = Math.max(0, Math.floor((cL - sqL - 3 * u) / (stallW + stallGap)));
    var sqR = Math.min(W, cR + (small ? 0 : 3 * u));

    var r = rng(11);
    var WALL = ['#2D3E80', '#3A4C96', '#26346F', '#34468C'];
    var LIT = xmas ? ['#FFD84D', '#FFD84D', '#FFD84D', '#E5282A', '#B8F23C', '#8CCBFF']
                   : ['#FFD84D', '#FFD84D', '#FFD84D', '#C6FF00', '#FF95F2', '#8CCBFF'];
    var DARK = '#18224D', CAP = '#5567B5', SNOW = '#FFFFFF';
    var BULB = xmas ? ['#E5282A', '#FFD84D', '#B8F23C', '#8CCBFF', '#FF95F2'] : ['#FFD84D', '#FFE9A0'];
    var litRate = xmas ? 0.84 : 0.6;
    var kinds = ['tower', 'house', 'office', 'mast', 'tower', 'office', 'house', 'tower', 'office', 'tower'];
    var out = '', idx = 0, n = 0, x = u, signed = false;

    function part(i, inner) {
      return '<g class="cb-part" style="--dy:' + (-(i + 1) * u) + 'px;--d:' + (i * 34) + 'ms">' + inner + '</g>';
    }
    function windows(w, y, wall) {
      var s = rect(0, y, w, fh, wall);
      for (var wx = u; wx + u <= w - u + 0.01; wx += 2 * u) {
        var on = r() < litRate, blink = on && r() < 0.14;
        s += rect(wx, y + u / 2, u, u, on ? LIT[Math.floor(r() * LIT.length)] : DARK,
          blink ? 'cb-blink' : '', blink ? '--b:' + (r() * 3).toFixed(2) + 's' : '');
      }
      return s;
    }
    function snowCap(x0, y, w) { return xmas ? rect(x0 - u / 2, y - u / 2, w + u, u / 2 + 1, SNOW) : ''; }
    /* a row of fairy lights hanging from an edge */
    function bulbs(x0, y, w, step) {
      var s = '', k = 0;
      for (var bx = x0; bx <= x0 + w - u / 2 + 0.01; bx += step, k++) {
        s += rect(bx, y, u / 2, u / 2, BULB[k % BULB.length], 'cb-blink', '--b:' + ((k % 4) * 0.45 + r() * 0.3).toFixed(2) + 's');
      }
      return s;
    }
    function eaves(x0, y, w) { return xmas ? bulbs(x0 + u / 4, y, w, u) : ''; }
    function person(px, coat, mode) {
      var p = rect(px, G - 2.1 * u, u * 0.6, u * 0.6, '#F2C9A0') + rect(px - u * 0.1, G - 1.5 * u, u * 0.8, u * 0.9, coat);
      if (xmas) p += rect(px, G - 2.35 * u, u * 0.6, u * 0.3, '#E5282A') + rect(px + u * 0.45, G - 2.55 * u, u * 0.25, u * 0.25, '#FFFFFF');
      p += rect(px, G - 0.6 * u, u * 0.25, u * 0.6, '#151F45', mode === 'walk' ? 'cw-leg' : '') +
           rect(px + u * 0.35, G - 0.6 * u, u * 0.25, u * 0.6, '#151F45', mode === 'walk' ? 'cw-leg cw-leg2' : '');
      if (mode === 'eat') p += rect(px + u * 0.75, G - 1.25 * u, u * 0.45, u * 0.45, GOODS[Math.floor(r() * GOODS.length)], 'cw-food', '--b:' + (r() * 1.5).toFixed(2) + 's');
      return p;
    }
    function walker(from, to, coat, secs) {
      if (calm) return person((from + to) / 2, coat);
      return '<g class="cw" style="--from:' + Math.round(from) + 'px;--to:' + Math.round(to) + 'px;--t:' + secs + 's;--b:-' + (r() * secs).toFixed(1) + 's">' +
        person(0, coat, 'walk') + '</g>';
    }
    function car(c) {
      var COL = ['#E5282A', '#8CCBFF', '#FFD84D', '#C6FF00', '#FF95F2'], col = COL[c % COL.length];
      var left = c % 2 === 1, y = left ? H - u * 0.95 : H - u * 0.2, secs = 15 + c * 4;
      var b = rect(0, -1.9 * u, 7 * u, 1.3 * u, col) + rect(1.5 * u, -3 * u, 3.5 * u, 1.2 * u, col) +
        rect(2 * u, -2.8 * u, 1.1 * u, 0.8 * u, '#BFE3FF') + rect(3.4 * u, -2.8 * u, 1.1 * u, 0.8 * u, '#BFE3FF') +
        rect(1 * u, -0.9 * u, 1.1 * u, 0.9 * u, '#0D1330') + rect(4.9 * u, -0.9 * u, 1.1 * u, 0.9 * u, '#0D1330') +
        rect(6.6 * u, -1.6 * u, 0.4 * u, 0.5 * u, '#FFD84D') + rect(7 * u, -1.7 * u, 2.4 * u, 0.7 * u, 'rgba(255,216,77,.28)') +
        rect(0, -1.6 * u, 0.3 * u, 0.5 * u, '#7A1010');
      if (xmas) b += rect(1.5 * u, -3.25 * u, 3.5 * u, 0.3 * u, SNOW);
      if (xmas && c === 0) b += rect(1.2 * u, -3.9 * u, 4.2 * u, 0.7 * u, '#0E7A4B') + rect(5.4 * u, -3.8 * u, 0.6 * u, 0.5 * u, '#7A4A22');
      var from = left ? W + 12 * u : -12 * u, to = left ? -12 * u : W + 12 * u;
      var inner = '<g transform="translate(0,' + y + ')' + (left ? ' scale(-1,1)' : '') + '">' + b + '</g>';
      if (calm) return '<g transform="translate(' + Math.round(W * (0.15 + c * 0.22)) + ',0)">' + inner + '</g>';
      return '<g class="cc" style="--from:' + from + 'px;--to:' + to + 'px;--t:' + secs + 's;--b:-' + (c * 6.3 + 2).toFixed(1) + 's">' + inner + '</g>';
    }
    function lamp(lx, hgt) {
      return '<circle cx="' + (lx + u / 4) + '" cy="' + (G - hgt) + '" r="' + (2.6 * u) + '" fill="rgba(255,216,77,.2)"/>' +
             rect(lx, G - hgt, u / 2, hgt, '#B8C0DC') + rect(lx - u / 4, G - hgt - u / 2, u, u, '#FFD84D');
    }

    while (x < W - 5 * u) {
      var kind = kinds[idx % kinds.length]; idx++;
      var wU = kind === 'house' ? 7 : kind === 'office' ? 11 + 2 * Math.floor(r() * 3) : kind === 'mast' ? 3 : 5 + 2 * Math.floor(r() * 2);
      var w = wU * u;
      if (x + w > sqL && x < sqR) { x = sqR + u; continue; }
      var under = x + w > tL && x < tR;
      var maxFloors = Math.floor(((under ? lowMax : highMax) - 4 * u) / fh);
      if (maxFloors < 1) { x += w + u; continue; }
      var g = '', floors, i, top;

      if (kind === 'house') {
        floors = 1;
        var body = rect(0, -fh, w, fh, '#F2EDE2') + rect(u, -fh + u / 2, u, u, '#FFD84D') +
          rect(3 * u, -u * 1.5, u, u * 1.5, '#7A4A22') + rect(5 * u, -fh + u / 2, u, u, '#FFD84D');
        g += part(0, body);
        var roof = '';
        for (i = 0; i < 3; i++) roof += rect(i * u - u / 2, -fh - (i + 1) * u, w + u - 2 * i * u, u, xmas && i === 2 ? SNOW : '#E5282A');
        roof += eaves(0, -fh, w - u / 2) + rect(5 * u, -fh - 4 * u, u, 2 * u, '#7A4A22') + (xmas ? rect(5 * u - 1, -fh - 4 * u - 2, u + 2, 3, SNOW) : '');
        g += part(1, roof);
        top = fh + 4 * u;
      } else if (kind === 'mast') {
        floors = Math.max(2, Math.min(maxFloors, 5 + Math.floor(r() * 4)));
        for (i = 0; i < floors; i++) {
          var my = -(i + 1) * fh;
          g += part(i, rect(u, my, u, fh, '#B8C0DC') + rect(0, my + fh - u / 2, w, u / 2, '#8A95C4'));
        }
        var ty = -floors * fh;
        var sig = rect(u, ty - u, u, u, '#E5282A', 'cb-beacon');
        for (i = 0; i < 3; i++) {
          sig += rect(2 * u + i * u * 1.5, ty - u - (i + 1) * u, u, u, '#C6FF00', 'cb-sig', '--b:' + (i * 0.25) + 's');
          sig += rect(-(i * u * 1.5) - u, ty - u - (i + 1) * u, u, u, '#C6FF00', 'cb-sig', '--b:' + (i * 0.25) + 's');
        }
        g += part(floors, sig);
        top = floors * fh + 5 * u;
      } else {
        floors = kind === 'office' ? Math.min(maxFloors, 2 + Math.floor(r() * 3)) : Math.min(maxFloors, 5 + Math.floor(r() * 9));
        var wall = WALL[n % WALL.length];
        for (i = 0; i < floors; i++) g += part(i, windows(w, -(i + 1) * fh, wall));
        var ry = -floors * fh, cap = rect(-u / 2, ry - u / 2, w + u, u / 2, CAP);
        if (kind === 'tower') {
          cap += rect(w / 2 - u / 2, ry - u / 2 - 2 * u, u, 2 * u, '#B8C0DC') +
                 rect(w / 2 - u / 2, ry - u / 2 - 3 * u, u, u, '#E5282A', 'cb-beacon') + snowCap(0, ry - u / 2, w) + eaves(0, ry, w - u / 2);
          top = floors * fh + 4 * u;
        } else if (!signed && !under && floors >= 2) {
          signed = true;
          cap += rect(u, ry - u / 2 - 2 * u, w - 2 * u, 2 * u, '#C6FF00') +
                 '<text class="cb-sign" x="' + (w / 2) + '" y="' + (ry - u / 2 - u * 0.45) + '" text-anchor="middle" font-size="' + (u * 1.5) + '">LAB</text>';
          top = floors * fh + 3 * u;
        } else {
          cap += rect(u, ry - u / 2 - u * 1.5, 2 * u, u * 1.5, '#8A95C4') + rect(w - 3 * u, ry - u / 2 - u, u, u, '#8A95C4') + snowCap(0, ry - u / 2, w) + eaves(0, ry, w - u / 2);
          top = floors * fh + 2.5 * u;
        }
        g += part(floors, cap);
      }
      out += '<g class="cb' + (first ? ' is-new' : '') + '" transform="translate(' + Math.round(x) + ',' + G + ')">' +
        rect(-u, -top, w + 2 * u, top, 'transparent') + g + '</g>';
      n++;
      x += w + (r() < 0.35 ? 2 * u : u);
    }
    if (xmas) out += rect(0, G - u / 2, W, u / 2, SNOW);

    /* ── the square and its market ── */
    var sq = '', k2;
    for (k2 = 0; sqL + k2 * u < sqR; k2++) sq += rect(sqL + k2 * u, G - u / 2, u, u / 2, k2 % 2 ? '#DED3BA' : '#B8C0DC');
    var lampH = 9 * u, lampA = sqL + u / 2, lampB = cL - u * 1.5;
    if (stalls > 0) {
      sq += lamp(lampA, lampH) + lamp(lampB, lampH);
      /* festoon lights strung between the two lamps */
      var span = lampB - lampA, count = Math.max(6, Math.round(span / (1.6 * u)));
      for (k2 = 1; k2 < count; k2++) {
        var tt = k2 / count, sag = 1.6 * u * 4 * tt * (1 - tt);
        sq += rect(lampA + span * tt, G - lampH + u / 2 + sag, u * 0.6, u * 0.6, BULB[k2 % BULB.length], 'cb-blink', '--b:' + ((k2 % 5) * 0.35).toFixed(2) + 's');
      }
    }
    out += sq;
    var AWN = xmas ? [['#E5282A', '#FFFFFF'], ['#0E7A4B', '#FFFFFF'], ['#E5282A', '#FFD84D'], ['#0E7A4B', '#FFD84D']]
                   : [['#C6FF00', '#FFFFFF'], ['#FF95F2', '#FFFFFF'], ['#8CCBFF', '#FFFFFF'], ['#FFD84D', '#FFFFFF']];
    var GOODS = ['#FFD84D', '#FF95F2', '#8CCBFF', '#E5282A', '#B8F23C'];
    for (var s2 = 0; s2 < stalls; s2++) {
      var sx = sqL + 2.5 * u + s2 * (stallW + stallGap), a = AWN[s2 % AWN.length], st = '', aw = '';
      /* lit interior, posts, counter and what is on sale */
      var base = rect(u / 2, -4.5 * u, stallW - u, 2.5 * u, '#FFD84D') + rect(0, -4.5 * u, u / 2, 4.5 * u, '#7A4A22') +
                 rect(stallW - u / 2, -4.5 * u, u / 2, 4.5 * u, '#7A4A22') + rect(0, -2 * u, stallW, 2 * u, '#9A6234') +
                 rect(0, -2 * u, stallW, u / 2, '#7A4A22');
      for (k2 = 0; k2 < 4; k2++) base += rect(u + k2 * 1.4 * u, -2.6 * u, u * 0.7, u * 0.6, GOODS[(s2 + k2) % GOODS.length]);
      st += part(0, base);
      for (k2 = 0; k2 < 8; k2++) {
        aw += rect(-u / 2 + k2 * u, -5.8 * u, u, u * 1.3, a[k2 % 2]);
        if (k2 % 2 === 0) aw += rect(-u / 2 + k2 * u, -4.5 * u, u, u / 2, a[0]);
      }
      if (xmas) aw += rect(-u / 2, -6.2 * u, stallW + u, u / 2, SNOW);
      st += part(1, aw);
      st += part(2, bulbs(-u / 4, -3.9 * u, stallW + u / 2, u));
      out += '<g class="cb' + (first ? ' is-new' : '') + '" transform="translate(' + Math.round(sx) + ',' + G + ')">' +
        rect(-u, -6.5 * u, stallW + 2 * u, 6.5 * u, 'transparent') + st + '</g>';
    }
    /* visitors: some eat at the stalls, others stroll */
    var COATS = ['#E5282A', '#8CCBFF', '#FF95F2', '#B8F23C', '#FFD84D', '#F2EDE2'];
    for (k2 = 0; k2 < stalls; k2++) {
      var ex = sqL + 2.5 * u + k2 * (stallW + stallGap);
      out += person(ex + 1.5 * u, COATS[k2 % COATS.length], 'eat');
      if (!small && k2 % 2 === 0) out += person(ex + 4.6 * u, COATS[(k2 + 3) % COATS.length], 'eat');
    }
    var strollers = small ? 2 : 4;
    for (k2 = 0; k2 < strollers; k2++) {
      out += walker(sqL + u, Math.max(sqL + 6 * u, cL - 2 * u), COATS[(k2 + 1) % COATS.length], 11 + k2 * 4);
    }
    var passers = small ? 1 : Math.max(3, Math.round(W / 280));
    for (k2 = 0; k2 < passers; k2++) {
      var pa = (W / passers) * k2 + 2 * u, pb = Math.min(pa + W / passers + 10 * u, W - 2 * u);
      if (pa < sqL) pb = Math.min(pb, sqL + 4 * u);
      out += walker(pa, pb, COATS[(k2 + 2) % COATS.length], 18 + (k2 % 3) * 5);
    }
    if (!tree) {
      /* off season the square gets the chip logo on a plinth */
      var mx = (cL + cR) / 2;
      out += rect(mx - 2 * u, G - 2 * u, 4 * u, 2 * u, '#B8C0DC') + rect(mx - 1.5 * u, G - 5 * u, 3 * u, 3 * u, '#C6FF00') +
             rect(mx - u, G - 4.5 * u, u * 0.7, u * 0.7, '#1E2A5E') + rect(mx + u * 0.3, G - 4.5 * u, u * 0.7, u * 0.7, '#1E2A5E') +
             rect(mx - u * 0.35, G - 3.6 * u, u * 0.7, u * 0.7, '#1E2A5E');
    }

    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'hero-city');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('aria-hidden', 'true');
    var street = rect(0, G, W, road, '#10183A') + rect(0, G, W, Math.max(1, u / 4), '#5567B5');
    for (k2 = 0; k2 * 5 * u < W; k2++) street += rect(k2 * 5 * u + u, G + road / 2, 2 * u, Math.max(1, u / 4), 'rgba(242,237,226,.55)');
    var traffic = '', cars = small ? 2 : (W > 1500 ? 5 : 4);
    for (k2 = 1; k2 < cars; k2 += 2) traffic += car(k2);
    for (k2 = 0; k2 < cars; k2 += 2) traffic += car(k2);
    out = street + out + traffic;
    var glowH = Math.round(H * 0.42);
    svg.innerHTML = '<defs><linearGradient id="cityGlow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC85A" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="#FFC85A" stop-opacity="' + (xmas ? 0.3 : 0.16) + '"/></linearGradient></defs>' +
      '<rect x="0" y="' + (H - glowH) + '" width="' + W + '" height="' + glowH + '" fill="url(#cityGlow)"/>' + out;
    svg.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.cb') : null;
      if (b) b.classList.toggle('is-apart');
    });
    hero.insertBefore(svg, hero.firstChild);

    if (first) {
      first = false;
      Array.prototype.forEach.call(svg.querySelectorAll('.cb'), function (b, k) {
        setTimeout(function () { b.classList.remove('is-new'); }, 250 + k * 90);
      });
    }
  }

  function rebuild() { clearTimeout(timer); timer = setTimeout(build, 180); }

  function init() {
    hero = document.querySelector('.hero');
    if (!hero) return;
    setTimeout(build, 60);
    window.addEventListener('resize', rebuild);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(rebuild);
    new MutationObserver(rebuild).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
