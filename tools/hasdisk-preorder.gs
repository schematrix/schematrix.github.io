/**
 * HAS Disk pre-registration backend (Google Apps Script)
 *
 * Kurulum
 * 1. Google Drive'da yeni bir Google E-Tablo aç ve adresindeki ID'yi aşağıdaki SHEET_ID'ye yaz.
 * 2. script.google.com'da yeni bir proje aç, bu dosyanın tamamını yapıştır, kaydet.
 * 3. Dağıt > Yeni dağıtım > tür olarak "Web uygulaması" seç.
 *      Şu kullanıcı olarak yürüt  = Ben
 *      Erişimi olanlar           = Herkes
 *    Dağıt'a bas, izinleri onayla.
 * 4. Verilen ".../exec" ile biten URL'yi kopyala ve hasdisk.js içindeki ENDPOINT değerine yapıştır.
 *
 * HAS Disk kayıtları "Ön Kayıtlar", Meschy Off-Grid kayıtları "Meschy Ön Kayıtlar" sekmesine düşer.
 * Aynı e-posta aynı sekmeye ikinci kez eklenmez.
 * Kodu değiştirirsen Dağıt > Dağıtımları yönet > Düzenle > Yeni sürüm ile güncelle (URL aynı kalır).
 */

const SHEET_ID = '1vofRIofx4_XrR0tlrqV0SwFTuMi1ZhtTHK-IXYHFBME';
const SHEET_NAME = 'Ön Kayıtlar';
/* Ürüne göre sekme. Bilinmeyen ya da boş ürün HAS Disk sekmesine düşer */
const PRODUCT_SHEETS = { meschy: 'Meschy Ön Kayıtlar' };
const HEADERS = ['Tarih', 'E-posta', 'İsim', 'Ülke', 'Kullanım', 'Fiyat', 'Dil', 'Onay', 'Sayfa', 'Telefon', 'Fikir'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    if (p.website) return json({ ok: true });

    const email = String(p.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
      return json({ ok: false, error: 'email' });
    }
    if (p.consent !== 'yes') return json({ ok: false, error: 'consent' });

    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sheetName = PRODUCT_SHEETS[String(p.product || '')] || SHEET_NAME;
    const sh = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
    /* Keep the header row in step with HEADERS (new columns are added at the end) */
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    if (sh.getFrozenRows() !== 1) sh.setFrozenRows(1);

    const last = sh.getLastRow();
    if (last > 1) {
      const existing = sh.getRange(2, 2, last - 1, 1).getValues().flat();
      if (existing.indexOf(email) !== -1) return json({ ok: true, duplicate: true });
    }

    sh.appendRow([new Date(), email, clean(p.name), clean(p.country), clean(p.use),
                  clean(p.price), clean(p.lang), 'evet', clean(p.page),
                  clean(p.phone, 30), clean(p.idea, 1000)]);
    return json({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json({ ok: true, service: 'hasdisk-preorder' });
}

/* Keeps cells short and stops spreadsheet formulas from being injected */
function clean(v, max) {
  const s = String(v || '').trim().slice(0, max || 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
