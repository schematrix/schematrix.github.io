/* ═══════════════════════════════════════════
   HAS Disk pre-registration form
   - Sends entries to a Google Apps Script web app that writes to a Google Sheet
     (see tools/hasdisk-preorder.gs for the script and setup steps)
   - If ENDPOINT is empty, falls back to opening a pre-filled email
   ═══════════════════════════════════════════ */
(function () {
  /* Paste the Apps Script web app URL here (ends with /exec) */
  const ENDPOINT = '';
  const FALLBACK_EMAIL = 'theindustriesofengineering@gmail.com';

  const form = document.getElementById('hdForm');
  if (!form) return;
  const msg = document.getElementById('hdMsg');
  const btn = form.querySelector('.hd-submit');
  const t = (k) => (window.SchematrixI18N ? window.SchematrixI18N.t(k) : k);
  const lang = () => (window.SchematrixI18N ? window.SchematrixI18N.lang : 'en');

  function show(key, type) {
    msg.textContent = t(key);
    msg.className = 'hd-msg ' + (type || '');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);

    if (data.get('website')) return; /* bot */

    const email = String(data.get('email') || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      show('hd_err_email', 'err');
      form.email.focus();
      return;
    }
    if (!form.consent.checked) {
      show('hd_err_consent', 'err');
      return;
    }

    const payload = new URLSearchParams();
    ['email', 'name', 'country', 'use', 'price'].forEach((k) => payload.append(k, String(data.get(k) || '').trim()));
    payload.append('consent', 'yes');
    payload.append('lang', lang());
    payload.append('page', location.pathname);

    if (!ENDPOINT) {
      const body = [...payload.entries()].map(([k, v]) => k + ': ' + v).join('\n');
      location.href = 'mailto:' + FALLBACK_EMAIL +
        '?subject=' + encodeURIComponent('HAS Disk pre-registration') +
        '&body=' + encodeURIComponent(body);
      show('hd_ok_mail', 'ok');
      return;
    }

    btn.disabled = true;
    show('hd_sending');
    try {
      /* no-cors: Apps Script does not send CORS headers, the response is opaque */
      await fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', body: payload });
      form.reset();
      show('hd_ok', 'ok');
      try { localStorage.setItem('hasdisk-registered', '1'); } catch (_) {}
    } catch (err) {
      show('hd_err', 'err');
    } finally {
      btn.disabled = false;
    }
  });
})();
