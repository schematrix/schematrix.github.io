/* ═══════════════════════════════════════════
   Schematrix holiday theme
   On from December 1 to January 6, off the rest of the year.
   Force it with ?xmas=1, hide it with ?xmas=0.
   ═══════════════════════════════════════════ */
(function () {
  var now = new Date();
  var m = now.getMonth(), d = now.getDate();
  var inSeason = m === 11 || (m === 0 && d <= 6);
  var q = /[?&]xmas=([01])/.exec(location.search);
  if (q) inSeason = q[1] === '1';
  if (!inSeason) return;

  var root = document.documentElement;
  root.classList.add('xmas');

  var SNOW_KEY = 'schematrix-snow';
  var snowOn = true;
  try { snowOn = localStorage.getItem(SNOW_KEY) !== 'off'; } catch (_) {}
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function isTr() { return root.lang === 'tr'; }

  /* ── pixel snow ── */
  var canvas, ctx, flakes = [], raf = 0, W = 0, H = 0;

  function resize() {
    if (!canvas) return;
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    var want = Math.min(90, Math.round(W * H / 16000));
    while (flakes.length < want) flakes.push(newFlake(true));
    flakes.length = want;
  }

  function newFlake(anywhere) {
    var s = Math.random() < 0.25 ? 6 : (Math.random() < 0.5 ? 4 : 3);
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -8,
      s: s,
      v: 0.35 + s * 0.14 + Math.random() * 0.4,
      p: Math.random() * 6.28,
      a: 0.55 + Math.random() * 0.45
    };
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v;
      f.p += 0.012;
      f.x += Math.sin(f.p) * 0.45;
      if (f.y > H + 8) flakes[i] = f = newFlake(false);
      var x = Math.round(f.x / 2) * 2, y = Math.round(f.y / 2) * 2;
      ctx.globalAlpha = f.a;
      ctx.fillStyle = '#1E2A5E';
      ctx.fillRect(x - 1, y - 1, f.s + 2, f.s + 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x, y, f.s, f.s);
    }
    raf = requestAnimationFrame(tick);
  }

  function startSnow() {
    if (reduced || canvas) return;
    canvas = document.createElement('canvas');
    canvas.className = 'xmas-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(tick);
  }

  function stopSnow() {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
    if (canvas) canvas.remove();
    canvas = null; flakes = [];
  }

  document.addEventListener('visibilitychange', function () {
    if (!canvas) return;
    cancelAnimationFrame(raf);
    if (!document.hidden) raf = requestAnimationFrame(tick);
  });

  /* ── pixel tree in the hero (click it to take it apart) ── */
  var tree, treeTag;
  function setTreeLabels() {
    if (!tree) return;
    var open = tree.classList.contains('is-apart');
    tree.setAttribute('aria-label', isTr()
      ? (open ? 'Çam ağacını topla' : 'Çam ağacını parçalarına ayır')
      : (open ? 'Put the tree back together' : 'Take the tree apart'));
    if (treeTag) treeTag.textContent = isTr() ? 'MONTAJ MODU' : 'ASSEMBLY MODE';
  }

  function addTree() {
    var hero = document.querySelector('.hero');
    if (!hero) return;
    var rows = [[5, 1], [4, 3], [3, 5], [4, 3], [3, 5], [2, 7], [3, 5], [2, 7], [1, 9], [0, 11]];
    var px = 12, n = rows.length, gap = 8, lift = 14, svg = '';
    function part(cls, x, y, w, h, fill, dx, dy, order) {
      return '<rect class="xt-part ' + cls + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h +
        '" fill="' + fill + '" style="--dx:' + dx + 'px;--dy:' + dy + 'px;--d:' + (order * 28) + 'ms"/>';
    }
    function rowDy(i) { return -(lift + (n - 1 - i) * gap); }
    svg += '<line class="xt-axis" x1="66" y1="-112" x2="66" y2="150"/>';
    svg += part('xt-trunk', 60, 132, 12, 24, '#7A4A22', 0, 0, 0);
    rows.forEach(function (r, i) {
      svg += part('xt-row', r[0] * px, 12 + i * px, r[1] * px, px, i % 2 ? '#0A5C39' : '#0E7A4B', 0, rowDy(i), n - i);
    });
    var lights = [[48, 36, '#E5282A'], [72, 60, '#FFD84D'], [36, 72, '#8CCBFF'], [84, 84, '#FF95F2'],
                  [24, 96, '#FFD84D'], [60, 96, '#E5282A'], [96, 108, '#8CCBFF'], [12, 120, '#FF95F2'],
                  [48, 120, '#FFD84D'], [108, 120, '#E5282A']];
    lights.forEach(function (l, k) {
      var i = (l[1] - 12) / px;
      var side = l[0] < 60 ? -1 : 1;
      svg += part('xt-light', l[0], l[1], 12, 12, l[2], side * (34 + (k % 3) * 8), rowDy(i) - 4, n - i + 2);
    });
    /* fairy lights strung along every branch */
    var mini = ['#FFD84D', '#E5282A', '#8CCBFF', '#FF95F2', '#FFFFFF'], mk = 0;
    rows.forEach(function (r, i) {
      if (i === 0) return;
      for (var bx = r[0] * px + (i % 2 ? 3 : 15); bx < (r[0] + r[1]) * px - 6; bx += 24, mk++) {
        svg += part('xt-light xt-mini', bx, 12 + i * px + 3, 6, 6, mini[mk % mini.length], 0, rowDy(i), n - i + 1);
      }
    });
    svg += '<circle class="xt-part xt-glow" cx="66" cy="6" r="17" fill="rgba(255,216,77,.3)" style="--dx:0px;--dy:' + (rowDy(0) - 22) + 'px;--d:' + ((n + 3) * 28) + 'ms"/>';
    svg += part('xt-star', 60, 0, 12, 12, '#FFD84D', 0, rowDy(0) - 22, n + 3);
    svg += '<text class="xt-tag" x="66" y="-122" text-anchor="middle"></text>';
    svg += '<rect class="xt-hit" x="-6" y="-6" width="144" height="168" fill="transparent"/>';
    var wrap = document.createElement('div');
    wrap.innerHTML = '<svg class="xmas-tree" viewBox="0 0 132 156" role="button" tabindex="0" shape-rendering="crispEdges">' + svg + '</svg>';
    tree = wrap.firstChild;
    treeTag = tree.querySelector('.xt-tag');
    function flip() {
      tree.classList.toggle('is-apart');
      tree.setAttribute('aria-pressed', tree.classList.contains('is-apart') ? 'true' : 'false');
      setTreeLabels();
    }
    tree.addEventListener('click', flip);
    tree.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
    });
    hero.appendChild(tree);
    setTreeLabels();
  }

  /* ── festive ticker + footer toggle ── */
  function setTicker() {
    var track = document.querySelector('.ticker-track');
    if (!track) return;
    var items = isTr()
      ? ['MUTLU YILLAR', '❄', 'LEHİM KOKULU BİR YIL DİLERİZ', '★', 'HOŞ GELDİN 2027', '❄', 'ÇAM AĞACI DA AÇIK KAYNAK', '★']
      : ['HAPPY HOLIDAYS', '❄', 'MAY YOUR SOLDER JOINTS BE SHINY', '★', 'HELLO 2027', '❄', 'EVEN THE TREE IS OPEN SOURCE', '★'];
    var html = items.map(function (t) { return '<span>' + t + '</span>'; }).join('');
    track.innerHTML = html + html + html + html;
  }

  var toggle;
  function setToggleLabel() {
    if (!toggle) return;
    toggle.textContent = '❄ ' + (isTr() ? (snowOn ? 'Karı kapat' : 'Karı aç') : (snowOn ? 'Snow off' : 'Snow on'));
  }

  function addToggle() {
    var holder = document.querySelector('.footer-social');
    if (!holder || reduced) return;
    toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'xmas-toggle';
    toggle.addEventListener('click', function () {
      snowOn = !snowOn;
      try { localStorage.setItem(SNOW_KEY, snowOn ? 'on' : 'off'); } catch (_) {}
      if (snowOn) startSnow(); else stopSnow();
      setToggleLabel();
    });
    holder.appendChild(toggle);
    setToggleLabel();
  }

  function init() {
    addTree();
    setTicker();
    addToggle();
    if (snowOn) startSnow();
    /* follow the EN / TR switch */
    new MutationObserver(function () { setTicker(); setToggleLabel(); setTreeLabels(); })
      .observe(root, { attributes: true, attributeFilter: ['lang'] });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 0); });
  else init();
})();
