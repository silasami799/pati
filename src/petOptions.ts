export type Field = {
  key: string; // hem ekrandaki etiket hem kayıt anahtarı
  kind: 'text' | 'choice';
  options?: string[];
  placeholder?: string;
  multiline?: boolean;
};

export const TYPES = [
  'Kedi', 'Köpek', 'Kuş', 'Balık', 'Tavşan', 'Hamster', 'Sürüngen', 'Diğer',
];

export const GENDERS = ['Dişi', 'Erkek', 'Bilinmiyor'];

export const MIXED = 'Melez / Karışık';

// ---------- Huylar ----------
const COMMON_TRAITS = [
  'Oyuncu', 'Sakin', 'Utangaç', 'Enerjik', 'Sevecen', 'Korkak',
  'Meraklı', 'Bağımsız', 'Yaramaz',
];

const TYPE_TRAITS: Record<string, string[]> = {
  Kedi: [
    'Kucak kedisi', 'Geceleri aktif', 'Çok miyavlar', 'Tırmalamayı sever',
    'Avcı ruhlu', 'Kutuları sever',
  ],
  Köpek: [
    'Çok havlar', 'Yürüyüşü sever', 'Top oynamayı sever', 'Koruyucu',
    'Eğitime açık', 'Yüzmeyi sever', 'Diğer köpekleri sever',
  ],
  Kuş: [
    'Ötmeyi sever', 'Konuşur', 'Elden yer', 'Elde durur', 'Gürültücü',
    'Uçmayı sever', 'Aynayı sever',
  ],
  Balık: [
    'Saldırgan', 'Sürü balığı', 'Yalnız yaşar', 'Yüzeyde yüzer',
    'Dipte yaşar', 'Gizlenmeyi sever',
  ],
  Tavşan: [
    'Zıplamayı sever', 'Kazmayı sever', 'Kucağa gelir', 'Çok ürkek',
    'Kemirmeyi sever', 'Tuvalet eğitimli',
  ],
  Hamster: [
    'Geceleri aktif', 'Çarkta koşar', 'Isırabilir', 'Elde durur',
    'Yiyecek depolar', 'Tünel kazar',
  ],
  Sürüngen: [
    'Güneşlenmeyi sever', 'Elde taşınır', 'Gizlenir', 'Hızlı hareket eder',
    'Agresif olabilir',
  ],
};

export function traitsFor(type: string): string[] {
  return [...COMMON_TRAITS, ...(TYPE_TRAITS[type] ?? [])];
}

// ---------- Cinsler ----------
const BREEDS: Record<string, string[]> = {
  Kedi: [
    'Abyssinian', 'American Bobtail', 'American Curl', 'American Shorthair',
    'Ankara Kedisi', 'Balinese', 'Bengal', 'Birman', 'Bombay',
    'British Longhair', 'British Shorthair', 'Burmese', 'Burmilla',
    'Calico (Üç renkli)', 'Chartreux', 'Cornish Rex', 'Cymric', 'Devon Rex',
    'Egyptian Mau', 'Exotic Shorthair', 'Havana Brown', 'Himalayan',
    'Japanese Bobtail', 'Korat', 'LaPerm', 'Lykoi', 'Maine Coon', 'Manx',
    'Munchkin', 'Nebelung', 'Norwegian Forest', 'Ocicat',
    'Oriental Shorthair', 'Persian (İran Kedisi)', 'Peterbald', 'Pixie-bob',
    'Ragamuffin', 'Ragdoll', 'Russian Blue', 'Sarman', 'Savannah',
    'Scottish Fold', 'Scottish Straight', 'Selkirk Rex', 'Siamese (Siyam)',
    'Siberian', 'Singapura', 'Smokin (Tuxedo)', 'Snowshoe', 'Somali',
    'Sphynx', 'Tekir', 'Tonkinese', 'Toyger', 'Turkish Angora', 'Van Kedisi',
  ],
  Köpek: [
    'Afghan Hound', 'Airedale Terrier', 'Akbaş', 'Akita Inu',
    'Alaskan Malamute', 'Alman Çoban Köpeği (German Shepherd)',
    'American Staffordshire Terrier', 'Anadolu Çoban Köpeği',
    'Australian Shepherd', 'Basset Hound', 'Beagle', 'Belçika Malinois',
    'Bernese Mountain Dog', 'Bichon Frise', 'Bloodhound', 'Border Collie',
    'Boxer', 'Briard', 'Bull Terrier', 'Bulldog (İngiliz)', 'Bullmastiff',
    'Cane Corso', 'Cavalier King Charles Spaniel', 'Chihuahua', 'Chow Chow',
    'Cocker Spaniel', 'Collie', 'Dachshund (Sosis)', 'Dalmaçyalı',
    'Dobermann', 'Dogue de Bordeaux', 'Fransız Bulldog', 'Golden Retriever',
    'Great Dane (Danua)', 'Greyhound', 'Havanese', 'Husky (Sibirya)',
    'Irish Setter', 'Jack Russell Terrier', 'Kangal', 'Kaniş (Poodle)',
    'Kuvasz', 'Labrador Retriever', 'Leonberger', 'Lhasa Apso', 'Malaklı',
    'Malta Terrier', 'Mastiff', 'Mini Schnauzer', 'Newfoundland',
    'Old English Sheepdog', 'Papillon', 'Pekingese', 'Pembroke Welsh Corgi',
    'Pit Bull', 'Pomeranian (Spitz)', 'Pug', 'Rhodesian Ridgeback',
    'Rottweiler', 'Saint Bernard', 'Saluki', 'Samoyed', 'Scottish Terrier',
    'Shar Pei', 'Shetland Sheepdog', 'Shiba Inu', 'Shih Tzu',
    'Standart Schnauzer', 'Staffordshire Bull Terrier', 'Vizsla',
    'Weimaraner', 'West Highland White Terrier', 'Whippet',
    'Yorkshire Terrier',
  ],
  Kuş: [
    'Amazon papağanı', 'Ara papağanı (Macaw)', 'Bıldırcın', 'Eclectus',
    'Florya', 'Güvercin', 'Jako papağanı', 'Kakadu', 'Kanarya',
    'Konür (Conure)', 'Muhabbet kuşu', 'Ördek', 'Pionus',
    'Rahibe papağanı (Quaker)', 'Saka', 'Sevda papağanı (Lovebird)',
    'Sultan papağanı (Cockatiel)', 'Tavuk', 'Yüzük papağanı (Ringneck)',
    'Zebra ispinoz', 'Japon ispinozu (Bengalese finch)',
  ],
  Balık: [
    'Barb', 'Beta (Dövüşçü balık)', 'Corydoras (Kedi balığı)',
    'Çiklet (Cichlid)', 'Disk balığı (Discus)', 'Gökkuşağı balığı',
    'Gupi (Guppy)', 'Japon balığı', 'Kardinal tetra', 'Kılıç kuyruk',
    'Koi', 'Melek balığı (Angelfish)', 'Moli', 'Neon tetra', 'Oskar',
    'Palyaço balığı (Clownfish)', 'Platy', 'Pleko (Plecostomus)', 'Rasbora',
    'Zebra balığı (Danio)',
  ],
  Tavşan: [
    'Angora', 'Aslan başlı (Lionhead)', 'Californian', 'Dwarf Hotot',
    'English Lop', 'Flemish Giant (Devasa)', 'French Lop',
    'Hollanda cücesi (Netherland Dwarf)', 'Hollanda tavşanı (Dutch)',
    'Holland Lop', 'Jersey Wooly', 'Mini Lop', 'Mini Rex', 'New Zealand',
    'Polish', 'Rex',
  ],
  Hamster: [
    'Campbell cüce', 'Çin hamsteri', 'Kışbeyaz cüce (Winter White)',
    'Roborovski', 'Rus cüce', 'Suriye hamsteri (Golden)',
  ],
  Sürüngen: [
    'Bukalemun', 'Kara kaplumbağa', 'Kırmızı yanaklı su kaplumbağası',
    'İguana', 'Kral piton (Ball Python)', 'Kral yılan (King Snake)',
    'Leopar gekosu', 'Mısır yılanı', 'Sakallı ejderha', 'Tepeli gekko',
    'Varan (Monitör)', 'Boa',
  ],
};

// Listesi olan türler için sıralı liste; bazı türlerde "Melez" en üstte
const MIXED_TYPES = ['Kedi', 'Köpek', 'Tavşan'];

export function breedsFor(type: string): string[] {
  const list = BREEDS[type];
  if (!list) return [];
  const sorted = [...list].sort((a, b) => a.localeCompare(b, 'tr'));
  return MIXED_TYPES.includes(type) ? [MIXED, ...sorted] : sorted;
}

// ---------- Ekstra alanlar ----------
const YES_NO = ['Evet', 'Hayır', 'Bilmiyorum'];
const LIVING = ['İç mekan', 'Dış mekan', 'İkisi de'];

const COLOR: Field = {
  key: 'Renk',
  kind: 'text',
  placeholder: 'Örn. sarman, siyah-beyaz',
};
const NEUTERED: Field = { key: 'Kısırlaştırma', kind: 'choice', options: YES_NO };
const CHIP: Field = { key: 'Mikroçip no', kind: 'text', placeholder: 'İsteğe bağlı' };
const NOTE: Field = {
  key: 'Notlar',
  kind: 'text',
  placeholder: 'Alerji, özel durum vb.',
  multiline: true,
};

const FIELDS: Record<string, Field[]> = {
  Kedi: [
    COLOR, NEUTERED, CHIP,
    { key: 'Tüy uzunluğu', kind: 'choice', options: ['Kısa', 'Orta', 'Uzun', 'Tüysüz'] },
    { key: 'Yaşam alanı', kind: 'choice', options: LIVING },
  ],
  Köpek: [
    COLOR, NEUTERED, CHIP,
    { key: 'Boyut', kind: 'choice', options: ['Küçük', 'Orta', 'Büyük', 'Dev'] },
    { key: 'Yaşam alanı', kind: 'choice', options: LIVING },
  ],
  Kuş: [
    COLOR,
    { key: 'Halka / çip no', kind: 'text', placeholder: 'İsteğe bağlı' },
    { key: 'Kafes dışı serbest', kind: 'choice', options: ['Evet', 'Hayır', 'Bazen'] },
    { key: 'Konuşuyor mu', kind: 'choice', options: ['Evet', 'Hayır', 'Öğreniyor'] },
  ],
  Balık: [
    COLOR,
    { key: 'Su tipi', kind: 'choice', options: ['Tatlı su', 'Tuzlu su'] },
    { key: 'Akvaryum hacmi (litre)', kind: 'text', placeholder: 'Örn. 60' },
  ],
  Tavşan: [
    COLOR, NEUTERED, CHIP,
    { key: 'Kulak tipi', kind: 'choice', options: ['Dik', 'Sarkık'] },
  ],
  Hamster: [
    COLOR,
    { key: 'Kafes boyutu', kind: 'text', placeholder: 'Örn. 80x50 cm' },
    { key: 'Yalnız mı yaşıyor', kind: 'choice', options: ['Evet', 'Hayır'] },
  ],
  Sürüngen: [
    { key: 'Renk / morph', kind: 'text', placeholder: 'Örn. albino' },
    { key: 'Beslenme', kind: 'choice', options: ['Etçil', 'Otçul', 'Hepçil'] },
    { key: 'Teraryum boyutu', kind: 'text', placeholder: 'Örn. 120x60x60 cm' },
    CHIP,
  ],
  Diğer: [COLOR, CHIP],
};

export function fieldsFor(type: string): Field[] {
  return [...(FIELDS[type] ?? FIELDS['Diğer']), NOTE];
}

// Veritabanındaki JSON yazıyı güvenli şekilde nesneye çevirir
export function parseExtras(raw: string | null): Record<string, string> {
  if (!raw) return {};
  try {
    const v = JSON.parse(raw);
    const out: Record<string, string> = {};
    if (v && typeof v === 'object') {
      for (const k of Object.keys(v)) {
        if (typeof v[k] === 'string' && v[k]) out[k] = v[k];
      }
    }
    return out;
  } catch (e) {
    return {};
  }
}