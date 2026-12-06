/**
 * Schematrix pre-registration backend (Google Apps Script)
 * HAS Disk ve Meschy Off-Grid formları aynı web uygulamasına gönderir.
 *
 * Kurulum
 * 1. Google Drive'da yeni bir Google E-Tablo aç ve adresindeki ID'yi aşağıdaki SHEET_ID'ye yaz.
 * 2. script.google.com'da yeni bir proje aç, bu dosyanın tamamını yapıştır, kaydet.
 * 3. Dağıt > Yeni dağıtım > tür olarak "Web uygulaması" seç.
 *      Şu kullanıcı olarak yürüt  = Ben
 *      Erişimi olanlar           = Herkes
 *    Dağıt'a bas, izinleri onayla.
 * 4. Verilen ".../exec" ile biten URL'yi kopyala, hasdisk.js ve meschy-offgrid.js içindeki ENDPOINT değerine yapıştır.
 *
 * HAS Disk kayıtları "Ön Kayıtlar" sayfasına, Meschy Off-Grid kayıtları "Meschy Ön Kayıtlar" sayfasına düşer.
 * Hangi sayfaya yazılacağını formdan gelen "product" alanı belirler (boşsa HAS Disk).
 * Aynı e-posta aynı ürüne ikinci kez eklenmez, ama iki ürüne de ayrı ayrı kayıt olabilir.
 * Editörde bir kez "setup" fonksiyonunu çalıştırırsan iki sayfa da başlıklarıyla hazırlanır.
 * Kodu değiştirirsen Dağıt > Dağıtımları yönet > Düzenle > Yeni sürüm ile güncelle (URL aynı kalır).
 */

const SHEET_ID = '1vofRIofx4_XrR0tlrqV0SwFTuMi1ZhtTHK-IXYHFBME';
const SHEETS = { hasdisk: 'Ön Kayıtlar', meschy: 'Meschy Ön Kayıtlar' };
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

    const product = SHEETS.hasOwnProperty(p.product) ? p.product : 'hasdisk';
    const sh = prepare(SpreadsheetApp.openById(SHEET_ID), SHEETS[product]);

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
  return json({ ok: true, service: 'schematrix-preorder' });
}

/* Run once from the editor to create both tabs with their header rows */
function setup() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  Object.keys(SHEETS).forEach(function (k) { prepare(ss, SHEETS[k]); });
}

/* Returns the tab, creating it if needed, with the header row in step with HEADERS */
function prepare(ss, name) {
  const sh = ss.getSheetByName(name) || ss.insertSheet(name, ss.getSheets().length);
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
  if (sh.getFrozenRows() !== 1) sh.setFrozenRows(1);
  return sh;
}

/* Keeps cells short and stops spreadsheet formulas from being injected */
function clean(v, max) {
  const s = String(v || '').trim().slice(0, max || 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
