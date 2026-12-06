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
 * HAS Disk kayıtları "HAS Disk Ön Kayıtlar" sayfasına, Meschy Off-Grid kayıtları "Meschy Ön Kayıtlar" sayfasına düşer.
 * Hangi sayfaya yazılacağını formdan gelen "product" alanı, o yoksa formun gönderildiği sayfa adresi belirler.
 * İkisinden de ürün anlaşılamazsa kayıt hiçbir listeye karışmasın diye "Belirsiz Kayıtlar" sayfasına yazılır.
 * Aynı e-posta aynı ürüne ikinci kez eklenmez, ama iki ürüne de ayrı ayrı kayıt olabilir.
 * Editörde bir kez "setup" fonksiyonunu çalıştırırsan iki sayfa da başlıklarıyla hazırlanır.
 * Kodu değiştirirsen Dağıt > Dağıtımları yönet > Düzenle > Yeni sürüm ile güncelle (URL aynı kalır).
 */

const SHEET_ID = '1vofRIofx4_XrR0tlrqV0SwFTuMi1ZhtTHK-IXYHFBME';
const SHEETS = { hasdisk: 'HAS Disk Ön Kayıtlar', meschy: 'Meschy Ön Kayıtlar' };
const UNKNOWN_SHEET = 'Belirsiz Kayıtlar';
const OLD_HASDISK_SHEET = 'Ön Kayıtlar'; /* eski sayfa adı, ilk çalışmada yeniden adlandırılır */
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

    const sh = prepare(SpreadsheetApp.openById(SHEET_ID), sheetFor(p));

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

/* Picks the tab for an entry so the two products never share a list */
function sheetFor(p) {
  if (SHEETS.hasOwnProperty(p.product)) return SHEETS[p.product];
  const page = String(p.page || '').toLowerCase();
  if (page.indexOf('meschy') !== -1) return SHEETS.meschy;
  if (page.indexOf('hasdisk') !== -1) return SHEETS.hasdisk;
  return UNKNOWN_SHEET;
}

/* Run once from the editor to create both tabs with their header rows */
function setup() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  Object.keys(SHEETS).forEach(function (k) { prepare(ss, SHEETS[k]); });
}

/* Returns the tab, creating it if needed, with the header row in step with HEADERS */
function prepare(ss, name) {
  let sh = ss.getSheetByName(name);
  if (!sh && name === SHEETS.hasdisk) {
    const old = ss.getSheetByName(OLD_HASDISK_SHEET);
    if (old) { old.setName(name); sh = old; }
  }
  if (!sh) sh = ss.insertSheet(name, ss.getSheets().length);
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
