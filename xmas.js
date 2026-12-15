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

  /* ── pixel tree in the hero ── */
  function addTree() {
    var hero = document.querySelector('.hero');
    if (!hero) return;
    var rows = [[5, 1], [4, 3], [3, 5], [4, 3], [3, 5], [2, 7], [3, 5], [2, 7], [1, 9], [0, 11]];
    var px = 12, svg = '';
    svg += '<rect class="xt-star" x="60" y="0" width="12" height="12" fill="#FFD84D"/>';
    rows.forEach(function (r, i) {
      svg += '<rect x="' + (r[0] * px) + '" y="' + (12 + i * px) + '" width="' + (r[1] * px) + '" height="' + px + '" fill="' + (i % 2 ? '#0A5C39' : '#0E7A4B') + '"/>';
    });
    svg += '<rect x="60" y="132" width="12" height="24" fill="#7A4A22"/>';
    var lights = [[48, 36, '#E5282A'], [72, 60, '#FFD84D'], [36, 72, '#8CCBFF'], [84, 84, '#FF95F2'],
                  [24, 96, '#FFD84D'], [60, 96, '#E5282A'], [96, 108, '#8CCBFF'], [12, 120, '#FF95F2'],
                  [48, 120, '#FFD84D'], [108, 120, '#E5282A']];
    lights.forEach(function (l) {
      svg += '<rect class="xt-light" x="' + l[0] + '" y="' + l[1] + '" width="12" height="12" fill="' + l[2] + '"/>';
    });
    var wrap = document.createElement('div');
    wrap.innerHTML = '<svg class="xmas-tree" viewBox="0 0 132 156" aria-hidden="true" shape-rendering="crispEdges">' + svg + '</svg>';
    hero.appendChild(wrap.firstChild);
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
    new MutationObserver(function () { setTicker(); setToggleLabel(); })
      .observe(root, { attributes: true, attributeFilter: ['lang'] });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 0); });
  else init();
})();
