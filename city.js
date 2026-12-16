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
    var hr = hero.getBoundingClientRect();
    var h1 = hero.querySelector('h1');
    var tr = h1 ? h1.getBoundingClientRect() : { left: hr.left, right: hr.right, bottom: hr.top + H * .6 };
    var tL = tr.left - hr.left - 3 * u, tR = tr.right - hr.left + 3 * u;
    var lowMax = H - (tr.bottom - hr.top) - 3 * u, highMax = H * 0.6;
    var tree = hero.querySelector('.xmas-tree'), gL = -1, gR = -1;
    if (tree) { var t = tree.getBoundingClientRect(); gL = t.left - hr.left - 2 * u; gR = t.right - hr.left + 2 * u; }

    var r = rng(11);
    var WALL = ['#2D3E80', '#3A4C96', '#26346F', '#34468C'];
    var LIT = xmas ? ['#FFD84D', '#FFD84D', '#FFD84D', '#E5282A', '#B8F23C', '#8CCBFF']
                   : ['#FFD84D', '#FFD84D', '#FFD84D', '#C6FF00', '#FF95F2', '#8CCBFF'];
    var DARK = '#18224D', CAP = '#5567B5', SNOW = '#FFFFFF';
    var kinds = ['tower', 'house', 'office', 'mast', 'tower', 'office', 'house', 'tower', 'office', 'tower'];
    var out = '', idx = 0, n = 0, x = u, signed = false;

    function part(i, inner) {
      return '<g class="cb-part" style="--dy:' + (-(i + 1) * u) + 'px;--d:' + (i * 34) + 'ms">' + inner + '</g>';
    }
    function windows(w, y, wall) {
      var s = rect(0, y, w, fh, wall);
      for (var wx = u; wx + u <= w - u + 0.01; wx += 2 * u) {
        var on = r() < 0.6, blink = on && r() < 0.14;
        s += rect(wx, y + u / 2, u, u, on ? LIT[Math.floor(r() * LIT.length)] : DARK,
          blink ? 'cb-blink' : '', blink ? '--b:' + (r() * 3).toFixed(2) + 's' : '');
      }
      return s;
    }
    function snowCap(x0, y, w) { return xmas ? rect(x0 - u / 2, y - u / 2, w + u, u / 2 + 1, SNOW) : ''; }

    while (x < W - 5 * u) {
      var kind = kinds[idx % kinds.length]; idx++;
      var wU = kind === 'house' ? 7 : kind === 'office' ? 11 + 2 * Math.floor(r() * 3) : kind === 'mast' ? 3 : 5 + 2 * Math.floor(r() * 2);
      var w = wU * u;
      if (gL >= 0 && x + w > gL && x < gR) { x = gR; continue; }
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
        roof += rect(5 * u, -fh - 4 * u, u, 2 * u, '#7A4A22') + (xmas ? rect(5 * u - 1, -fh - 4 * u - 2, u + 2, 3, SNOW) : '');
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
                 rect(w / 2 - u / 2, ry - u / 2 - 3 * u, u, u, '#E5282A', 'cb-beacon') + snowCap(0, ry - u / 2, w);
          top = floors * fh + 4 * u;
        } else if (!signed && !under && floors >= 2) {
          signed = true;
          cap += rect(u, ry - u / 2 - 2 * u, w - 2 * u, 2 * u, '#C6FF00') +
                 '<text class="cb-sign" x="' + (w / 2) + '" y="' + (ry - u / 2 - u * 0.45) + '" text-anchor="middle" font-size="' + (u * 1.5) + '">LAB</text>';
          top = floors * fh + 3 * u;
        } else {
          cap += rect(u, ry - u / 2 - u * 1.5, 2 * u, u * 1.5, '#8A95C4') + rect(w - 3 * u, ry - u / 2 - u, u, u, '#8A95C4') + snowCap(0, ry - u / 2, w);
          top = floors * fh + 2.5 * u;
        }
        g += part(floors, cap);
      }
      out += '<g class="cb' + (first ? ' is-new' : '') + '" transform="translate(' + Math.round(x) + ',' + H + ')">' +
        rect(-u, -top, w + 2 * u, top, 'transparent') + g + '</g>';
      n++;
      x += w + (r() < 0.35 ? 2 * u : u);
    }
    if (xmas) out += rect(0, H - u / 2, W, u / 2, SNOW);

    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'hero-city');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = out;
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
