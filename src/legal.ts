import {
    SELLER_ADDRESS, SELLER_EMAIL, SELLER_NAME, SELLER_PHONE, SELLER_TAX, STORE_NAME,
} from './config';

// Metinlerde değişiklik yaptığında bu sürümü de değiştir.
// Her siparişle birlikte "hangi sürümü onayladı" bilgisi kaydedilir.
export const LEGAL_VERSION = '2026-12-v1';

export type LegalKey = 'terms' | 'returns' | 'privacy';

export const LEGAL_TITLES: Record<LegalKey, string> = {
  terms: 'Ön Bilgilendirme Formu ve Mesafeli Satış Sözleşmesi',
  returns: 'İade ve Cayma Koşulları',
  privacy: 'Gizlilik ve KVKK Aydınlatma Metni',
};

const SELLER_BLOCK =
  'Unvan: ' + SELLER_NAME +
  '\nAdres: ' + SELLER_ADDRESS +
  '\nVergi dairesi / no: ' + SELLER_TAX +
  '\nE-posta: ' + SELLER_EMAIL +
  '\nTelefon: ' + SELLER_PHONE;

const TERMS = [
  '1. TARAFLAR',
  'SATICI:\n' + SELLER_BLOCK,
  'ALICI: Sipariş sırasında uygulamaya girdiği ad, soyad, adres, telefon ve e-posta bilgilerindeki kişidir.',

  '2. KONU',
  'Bu sözleşmenin konusu, ALICI\'nın ' + STORE_NAME + ' mobil uygulaması üzerinden sipariş ettiği ürünlerin satışı ve teslimidir. Sözleşme, 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümlerine tabidir.',

  '3. ÜRÜN VE BEDEL',
  'Ürünlerin cinsi, adedi, vergiler dahil satış bedeli, kargo ücreti ve toplam tutar, ödeme öncesinde gösterilen sipariş özetinde yer alır. Ürünlerin temel nitelikleri uygulamadaki ürün sayfasında belirtilir.',

  '4. ÖDEME',
  'Ödeme, kredi veya banka kartı ile iyzico ödeme altyapısı üzerinden alınır. Kart bilgileri SATICI tarafından görülmez ve saklanmaz. Ödeme onaylanmadan sipariş kesinleşmez.',

  '5. TESLİMAT',
  'Ürünler, ALICI\'nın belirttiği adrese kargo ile gönderilir. Teslim süresi ürün sayfasında belirtilir; belirtilmemişse siparişten itibaren en geç 30 gündür. Ürünün temin edilememesi halinde ALICI bilgilendirilir ve ödenen bedel iade edilir. Siparişler, SATICI\'nın anlaştığı tedarikçi ve kargo firmaları aracılığıyla hazırlanıp teslim edilebilir.',

  '6. CAYMA HAKKI',
  'ALICI, malın kendisine veya belirlediği kişiye tesliminden itibaren 14 gün içinde, herhangi bir gerekçe göstermeksizin ve cezai şart ödemeksizin sözleşmeden cayma hakkına sahiptir. Cayma bildirimi, yukarıdaki e-posta adresine veya telefona yapılır. SATICI, cayma bildirimini aldığı tarihten itibaren 14 gün içinde, standart teslimat masrafları dahil tahsil ettiği tüm ödemeleri iade eder. ALICI, cayma bildirimini yaptığı tarihten itibaren 14 gün içinde ürünü geri göndermelidir. Ayrıntılar için "İade ve Cayma Koşulları" metnine bakınız.',

  '7. CAYMA HAKKININ KULLANILAMAYACAĞI DURUMLAR',
  'Mevzuatta sayılan istisnalar saklıdır. Özellikle; teslimden sonra ambalajı, bandı, mührü açılmış olan ve iadesi sağlık ve hijyen açısından uygun olmayan ürünler, çabuk bozulabilen veya son kullanma tarihi geçebilen ürünler ve ALICI\'nın istekleri veya kişisel ihtiyaçları doğrultusunda hazırlanan ürünler için cayma hakkı kullanılamaz.',

  '8. UYUŞMAZLIKLAR',
  'Uyuşmazlık halinde ALICI, Tüketici Hakem Heyetlerine veya Tüketici Mahkemelerine başvurabilir. Başvuruda geçerli parasal sınırlar mevzuata göre belirlenir.',

  '9. YÜRÜRLÜK',
  'ALICI, sipariş vermeden önce bu ön bilgilendirme formunu okuduğunu, ürünün temel nitelikleri, fiyatı, ödeme şekli ve teslimat bilgilerini öğrendiğini kabul eder. Onay kutusunun işaretlenmesi ile sözleşme elektronik ortamda kurulmuş olur.',
].join('\n\n');

const RETURNS = [
  'İADE VE CAYMA KOŞULLARI',

  '1. Cayma süresi',
  'Ürünü teslim aldığınız günden itibaren 14 gün içinde, gerekçe göstermeden cayma hakkınızı kullanabilirsiniz.',

  '2. Nasıl bildirirsiniz?',
  'Aşağıdaki e-posta adresine veya telefona sipariş numaranızı, adınızı ve iade etmek istediğiniz ürünleri yazarak bildirin.\nE-posta: ' + SELLER_EMAIL + '\nTelefon: ' + SELLER_PHONE,

  '3. Ürünün durumu',
  'İade edilecek ürün kullanılmamış ve yeniden satılabilir durumda olmalı, ambalajı bozulmamalıdır. Ambalajı açılmış ve hijyen açısından iadesi uygun olmayan ürünler, çabuk bozulabilen veya son kullanma tarihi geçebilen ürünler iade kapsamı dışında kalabilir.',

  '4. İade kargosu',
  'Bildirimden sonra size iade için kullanacağınız kargo bilgisi iletilir. Anlaşmalı kargo ile yapılan iadelerde kargo bedeli SATICI tarafından karşılanır.',

  '5. Ödemenizin iadesi',
  'Cayma bildiriminiz size ulaştıktan sonra 14 gün içinde ödemeniz, ödeme yaptığınız karta iade edilir. Bankanıza bağlı olarak tutarın hesabınıza yansıması birkaç gün sürebilir.',

  '6. Hasarlı veya hatalı ürün',
  'Kargo paketinde hasar görürseniz teslim alırken kargo görevlisine tutanak tutturun. Ürünün hasarlı, eksik ya da hatalı geldiğini fark ederseniz hemen bize bildirin. Ayıplı mal için Tüketicinin Korunması Hakkında Kanun\'dan doğan haklarınız saklıdır.',
].join('\n\n');

const PRIVACY = [
  'GİZLİLİK VE KVKK AYDINLATMA METNİ',

  '1. Veri sorumlusu',
  'Kişisel verileriniz, 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında veri sorumlusu sıfatıyla aşağıdaki kişi tarafından işlenir.\n\n' + SELLER_BLOCK,

  '2. İşlenen veriler',
  'Ad soyad, telefon, e-posta, teslimat adresi, sipariş ve ödeme sonucu bilgileri. Kart bilgileriniz bizim tarafımızdan alınmaz ve saklanmaz, doğrudan iyzico\'nun güvenli ödeme sayfasında girilir.',

  '3. İşleme amaçları',
  'Siparişinizin alınması ve hazırlanması, ödemenin doğrulanması, ürünün teslimi, fatura ve muhasebe işlemleri, iade ve cayma süreçlerinin yürütülmesi, müşteri destek taleplerinin cevaplanması ve yasal yükümlülüklerin yerine getirilmesi.',

  '4. Hukuki sebep',
  'Verileriniz; sözleşmenin kurulması ve ifası, yasal yükümlülüklerin yerine getirilmesi ve meşru menfaatimiz hukuki sebeplerine dayanarak işlenir.',

  '5. Verilerin aktarılması',
  'Verileriniz, siparişin yerine getirilmesi için gerekli olduğu ölçüde; ürünü hazırlayan tedarikçilere, kargo firmalarına, ödeme kuruluşu iyzico\'ya, muhasebe ve hukuki danışmanlara ve yasal olarak yetkili kurumlara aktarılabilir.',

  '6. Saklama süresi',
  'Verileriniz, işleme amacının gerektirdiği süre ve ilgili mevzuatta öngörülen saklama süreleri boyunca saklanır.',

  '7. Haklarınız',
  'KVKK\'nın 11. maddesi kapsamında; verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, düzeltilmesini veya silinmesini isteme ve itiraz etme haklarına sahipsiniz. Taleplerinizi ' + SELLER_EMAIL + ' adresine iletebilirsiniz.',
].join('\n\n');

export function legalText(key: LegalKey): string {
  if (key === 'terms') return TERMS;
  if (key === 'returns') return RETURNS;
  return PRIVACY;
}