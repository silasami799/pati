// Gizlilik politikası metni. {SATICI} ve {EPOSTA} config.ts değerleriyle doldurulur.
export const PRIVACY_SECTIONS: { title: string; body: string[] }[] = [
  {
    "title": "Kimiz",
    "body": [
      "DostiGo, evcil hayvan sahiplerine bakım takibi, mağaza ve yapay zeka asistanı sunan bir mobil uygulamadır. Veri sorumlusu: {SATICI}. İletişim: {EPOSTA}."
    ]
  },
  {
    "title": "Hangi verileri işliyoruz",
    "body": [
      "Hesap bilgisi: Hesap oluşturursan e-posta adresin ve şifren (şifre şifreli saklanır).",
      "Dost bilgileri: Dostunun adı, türü, cinsi, doğum tarihi, huyu, fotoğrafı, aşı/ilaç/randevu kayıtları, mama ve kilo bilgileri ile yüklediğin belge fotoğrafları yalnızca telefonunda saklanır. Bu veriler sunucularımıza gönderilmez.",
      "Sipariş bilgisi: Sipariş verirsen ad soyad, telefon, e-posta, teslimat adresi ve sipariş içeriği sunucularımızda saklanır. Ödeme, iyzico üzerinden yapılır; kart bilgilerin bize ulaşmaz.",
      "Yapay zeka asistanı: Yazdığın soru ile seçili dostunun adı, türü, cinsi, cinsiyeti ve yaşı yanıt üretmek için yapay zeka sağlayıcımıza iletilir. Sorular veritabanımızda saklanmaz; sadece günlük soru hakkını saymak için kullanım sayısı tutulur.",
      "Bildirimler: Aşı, ilaç, randevu ve mama hatırlatmaları telefonunda yerel olarak kurulur."
    ]
  },
  {
    "title": "Verileri neden kullanıyoruz",
    "body": [
      "Uygulamayı çalıştırmak, hesabını yönetmek, siparişini teslim etmek, ödemeyi almak, hatırlatmaları göndermek, yapay zeka yanıtı üretmek ve yasal yükümlülükleri yerine getirmek için kullanıyoruz. Verilerini reklam için satmıyoruz."
    ]
  },
  {
    "title": "Kimlerle paylaşıyoruz",
    "body": [
      "Altyapı ve veritabanı: Supabase. Ödeme: iyzico. Yapay zeka yanıtları: Anthropic. Teslimat için gerekli olduğunda kargo firması. Yasal talep olduğunda yetkili kurumlar. Bu hizmet sağlayıcılar verileri yalnızca bizim adımıza ve ilgili hizmet için işler; bazıları yurt dışında bulunabilir."
    ]
  },
  {
    "title": "Ne kadar saklıyoruz",
    "body": [
      "Hesap verilerini hesabını silene kadar saklarız. Sipariş ve fatura kayıtları ise ilgili mevzuatın öngördüğü süre boyunca saklanır. Telefonundaki veriler uygulamayı silince ya da dostu silince kaldırılır."
    ]
  },
  {
    "title": "Hakların",
    "body": [
      "6698 sayılı KVKK kapsamında verilerinin işlenip işlenmediğini öğrenme, düzeltme, silme ve itiraz etme haklarına sahipsin. Hesabını uygulamadan silebilirsin: Profil > Hesabımı sil. Verilerinin bir kopyasını Profil > Verilerimi dışa aktar ile alabilirsin. Diğer talepler için {EPOSTA} adresine yazabilirsin."
    ]
  },
  {
    "title": "Çocuklar",
    "body": [
      "Uygulama çocuklara yönelik değildir; bilerek 18 yaş altından kişisel veri toplamıyoruz."
    ]
  },
  {
    "title": "Değişiklikler",
    "body": [
      "Bu metni güncellediğimizde uygulamada ve bu sayfada yayınlarız. Son güncelleme: 5 Aralık 2026."
    ]
  }
];
