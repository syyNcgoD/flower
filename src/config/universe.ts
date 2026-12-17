export type RealmId =
  | 'main-garden'
  | 'flower-shop'
  | 'letter-house'
  | 'moon-lake'
  | 'wishing-fountain'
  | 'memory-tree'
  | 'atena-sky'
  | 'magic-greenhouse'
  | 'secret-room'
  | 'pet-house';

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';

export type TimeOfDayMode = 'day' | 'sunset' | 'night';

export type MoodId = 'happy' | 'tired' | 'down' | 'calm' | 'bored' | 'excited';

export type PetSpecies = 'bunny' | 'kitten' | 'fox';

export type MusicTrackId = 'piano' | 'rain' | 'forest' | 'night' | 'nature';

export interface RealmMeta {
  id: RealmId;
  nameFa: string;
  nameEn: string;
  subtitleFa: string;
  accent: string;
  defaultTrack: MusicTrackId;
  mapX: number;
  mapY: number;
  iconKey: string;
}

export interface MoodOption {
  id: MoodId;
  labelFa: string;
  supportLineFa: string;
  accentColor: string;
  bgTint: string;
  recommendedLetterId: string;
  recommendedTrack: MusicTrackId;
  flowerMoodFa: string;
}

export interface ShopFlowerVariety {
  id: string;
  nameFa: string;
  botanicalName: string;
  defaultColor: string;
  swatches: string[];
  petalShape: 'rose' | 'peony' | 'tulip' | 'daisy' | 'lavender' | 'blossom' | 'orchid' | 'sunflower' | 'lily' | 'hydrangea' | 'tuberose' | 'narcissus' | 'ranunculus' | 'cornflower' | 'camellia' | 'gypsophila';
  stemTint: string;
}

export interface SeedSpec {
  id: string;
  nameFa: string;
  descriptionFa: string;
  petalColor: string;
  centerColor: string;
  rare?: boolean;
  rareVariantName?: string;
}

export interface GardenDecorationSpec {
  id: string;
  nameFa: string;
  category: 'lantern' | 'bench' | 'fountain' | 'arch' | 'birdhouse' | 'statue' | 'crystal' | 'windchime';
  color: string;
}

export interface OpenWhenLetter {
  id: string;
  titleFa: string;
  sealColor: string;
  paragraphs: string[];
  closingFa: string;
}

export interface DailySurpriseItem {
  id: string;
  category:
    | 'flower'
    | 'message'
    | 'seed'
    | 'butterfly'
    | 'artwork'
    | 'decoration'
    | 'wallpaper'
    | 'letter';
  categoryLabelFa: string;
  titleFa: string;
  descriptionFa: string;
  accentColor: string;
  rewardKey?: string;
}

export interface SkyStarItem {
  id: string;
  x: number; // 0..100 normalized percent
  y: number; // 0..100 normalized percent
  size: number;
  messageFa: string;
}

export interface GoldenKeySpec {
  id: string;
  realmId: RealmId;
  titleFa: string;
  clueFa: string;
}

export interface MemoryItem {
  id: string;
  titleFa: string;
  dateFa: string;
  captionFa: string;
  noteFa: string;
  petalColor: string;
  photoDataUrl?: string;
  x: number;
  y: number;
}

export interface SpecialOccasion {
  id: string;
  nameFa: string;
  month: number; // 1-12
  day: number; // 1-31
  greetingFa: string;
  accentColor: string;
  specialFlowerFa: string;
}

export const UNIVERSE_IDENTITY = {
  titleFa: 'دنیایی فقط برای آتنا',
  titleEn: "ATENA'S UNIVERSE 2.0",
  recipientFa: 'آتنا',
  recipientEn: 'ATENA',
  subtitleFa: 'باغی جادویی، ساخته شده با آرامش و احترام برای آتنا',
} as const;

export const CINEMATIC_INTRO_LINES = [
  'بین تمام آدم‌های این دنیا...',
  'یک نفر هست که لایق یک دنیای اختصاصیه.',
  'آتنا، به دنیای خودت خوش اومدی.',
] as const;

export const REALMS: RealmMeta[] = [
  {
    id: 'main-garden',
    nameFa: 'باغ اصلی',
    nameEn: 'Main Garden',
    subtitleFa: 'جاده سه‌بعدی گل‌ها، دسته‌گل و نامه آغازین',
    accent: '#E8B7C5',
    defaultTrack: 'piano',
    mapX: 50,
    mapY: 53,
    iconKey: 'flower',
  },
  {
    id: 'flower-shop',
    nameFa: 'گل‌فروشی آتنا',
    nameEn: "Atena's Florist",
    subtitleFa: 'ساخت دسته‌گل سفارشی با ۱۶ نوع گل و روبان ابریشمی',
    accent: '#F0B6C8',
    defaultTrack: 'piano',
    mapX: 18,
    mapY: 80,
    iconKey: 'bouquet',
  },
  {
    id: 'letter-house',
    nameFa: 'خانه نامه‌ها',
    nameEn: 'Letter House',
    subtitleFa: 'ده پاکت مهروموم‌شده برای روزهای مختلف',
    accent: '#D9C49A',
    defaultTrack: 'rain',
    mapX: 12,
    mapY: 54,
    iconKey: 'mail',
  },
  {
    id: 'moon-lake',
    nameFa: 'دریاچه ماه',
    nameEn: 'Moon Lake',
    subtitleFa: 'آب‌های آرام و بازی‌های لطیف باغ',
    accent: '#98B4D4',
    defaultTrack: 'nature',
    mapX: 78,
    mapY: 60,
    iconKey: 'waves',
  },
  {
    id: 'wishing-fountain',
    nameFa: 'چشمه آرزوها',
    nameEn: 'Wishing Fountain',
    subtitleFa: 'تبدیل آرزوها به پروانه‌های نورانی',
    accent: '#C8BCE8',
    defaultTrack: 'nature',
    mapX: 50,
    mapY: 84,
    iconKey: 'sparkles',
  },
  {
    id: 'memory-tree',
    nameFa: 'درخت خاطرات',
    nameEn: 'Memory Tree',
    subtitleFa: 'شکوفه‌های خاطره‌دار و لحظه‌های ماندگار',
    accent: '#A8B9A0',
    defaultTrack: 'forest',
    mapX: 62,
    mapY: 23,
    iconKey: 'tree',
  },
  {
    id: 'atena-sky',
    nameFa: 'آسمان ستاره‌ها',
    nameEn: "Atena's Sky",
    subtitleFa: 'صورت فلکی آتنا، شهاب‌سنگ‌ها و پیام‌های ستاره‌ای',
    accent: '#B5A5E3',
    defaultTrack: 'night',
    mapX: 84,
    mapY: 17,
    iconKey: 'star',
  },
  {
    id: 'magic-greenhouse',
    nameFa: 'گلخانه جادویی',
    nameEn: 'Magic Greenhouse',
    subtitleFa: 'کاشت بذر، آبیاری و کشف گل‌های کمیاب',
    accent: '#8EB598',
    defaultTrack: 'forest',
    mapX: 16,
    mapY: 26,
    iconKey: 'sprout',
  },
  {
    id: 'pet-house',
    nameFa: 'خانه حیوان کوچولو',
    nameEn: 'Little Companion Home',
    subtitleFa: 'همراه مهربان باغ: خرگوش، گربه یا روباه',
    accent: '#E8C5A0',
    defaultTrack: 'piano',
    mapX: 86,
    mapY: 78,
    iconKey: 'heart-paw',
  },
  {
    id: 'secret-room',
    nameFa: 'اتاق مخفی',
    nameEn: 'The Secret Room',
    subtitleFa: 'پناهگاه پنهان پشت پنج کلید طلایی',
    accent: '#E6CF9E',
    defaultTrack: 'night',
    mapX: 39,
    mapY: 18,
    iconKey: 'key',
  },
];

export const WELCOME_MESSAGES: Record<'morning' | 'afternoon' | 'night', string[]> = {
  morning: [
    'صبح بخیر آتنا، امیدوارم امروزت به قشنگی لبخندت باشه.',
    'صبح روشنت بخیر آتنا؛ نفس عمیق بکش، امروز قراره با مهربونی باهات تا کنه.',
    'طلوع امروز هم با یک باغ پر از شبنم منتظر قدم‌هات بود، آتنا.',
    'امیدوارم اولین چای یا قهوه امروزت، طعم آرامش بده.',
    'صبح بخیر؛ حتی یک لبخند کوچیک اول صبح می‌تونه مسیر کل روز رو قشنگ‌تر کنه.',
    'باغ امروز با نسیم ملایم و گل‌های تازه بهت سلام می‌کنه، آتنا.',
    'آرزو می‌کنم امروز کارهات نرم و بی‌دغدغه پیش برن و خستگی سراغت نیاد.',
    'صبحی آروم و روشن پیش روت باشه؛ همین‌طور که هستی فوق‌العاده‌ای.',
    'آفتاب صبحگاهی به شیشه‌های گلخانه تابیده؛ یک روز قشنگ منتظرته.',
  ],
  afternoon: [
    'خوش اومدی به جایی که همیشه برای تو گل داره.',
    'ظهر و عصرت بخیر آتنا؛ اگه وسط روز شلوغه، اینجا یه ایستگاه آرامش برای توئه.',
    'این باغ همیشه درهاش برای یک استراحت کوتاه و قشنگ به روی تو بازه.',
    'خسته نباشی آتنا؛ چند دقیقه فاصله گرفتن از همهمه دنیا حق طبیعیته.',
    'باد ملایم عصرگاهی بین برگ‌های اکالیپتوس می‌چرخه و بوی اسطوخودوس میاره.',
    'گاهی وسط روز فقط یک جرعه سکوت و چند شاخه گل لازمه تا حال آدم بهتر بشه.',
    'امیدوارم نیمه دوم روزت از نیمه اولش هم آروم‌تر و دلنشین‌تر بگذره.',
    'هر وقت دلت یک فضای امن و لطیف خواست، این دنیا اینجاست.',
    'نور طلایی عصر روی دریاچه ماه افتاده؛ با حوصله قدم بزن، آتنا.',
  ],
  night: [
    'ستاره‌ها امشب هم منتظر اومدنت بودن.',
    'شبت آروم آتنا؛ تمام شلوغی‌های امروز رو بذار پشت دروازه باغ بمونن.',
    'ماه امشب با حوصله روی آب دریاچه می‌تابه تا خستگی از تنت در بره.',
    'شب وقتیه که باغ با چراغ‌های گرم و شب‌تاب‌ها نفس می‌کشه.',
    'امیدوارم امشب خوابی سبک، عمیق و پر از آرامش داشته باشی، آتنا.',
    'اگه امشب ذهنت هنوز بیداره، می‌تونی به ستاره‌ها یا صدای بارون گوش بدی.',
    'هیچ عجله‌ای نیست؛ شب در دنیای تو فقط برای سکوت و سبک‌شدنه.',
    'آسمان امشب یک یادگاری کوچیک از اسم تو رو بین ستاره‌ها نگه داشته.',
    'امیدوارم فردا صبح با حس خوب و انرژی تازه چشم باز کنی.',
  ],
};

export const MOOD_OPTIONS: MoodOption[] = [
  {
    id: 'happy',
    labelFa: 'خوشحالم',
    supportLineFa: 'چه خبر قشنگی! بذار باغ هم با گلبرگ‌های روشن در شادی امروزت شریک بشه.',
    accentColor: '#E5B869',
    bgTint: 'rgba(245, 224, 178, 0.22)',
    recommendedLetterId: 'when-happy',
    recommendedTrack: 'piano',
    flowerMoodFa: 'آفتابگردان مینیاتوری و پیونی طلایی',
  },
  {
    id: 'tired',
    labelFa: 'خسته‌ام',
    supportLineFa: 'خسته نباشی آتنا. اینجا هیچ کاری ازت خواسته نمی‌شه؛ فقط بنشین و نفس بکش.',
    accentColor: '#A8B9A0',
    bgTint: 'rgba(168, 185, 160, 0.2)',
    recommendedLetterId: 'when-tired',
    recommendedTrack: 'rain',
    flowerMoodFa: 'اسطوخودوس آرام‌بخش و بابونه',
  },
  {
    id: 'down',
    labelFa: 'دلم گرفته',
    supportLineFa: 'دلتنگی و دل‌گرفتگی هم بخشی از آدم بودنه. باغ با نور ملایم کنارت می‌مونه.',
    accentColor: '#B5A5E3',
    bgTint: 'rgba(181, 165, 227, 0.22)',
    recommendedLetterId: 'when-heart-heavy',
    recommendedTrack: 'night',
    flowerMoodFa: 'ارکیده شب و ادریسی یاسی',
  },
  {
    id: 'calm',
    labelFa: 'آرومم',
    supportLineFa: 'این آرامش چقدر بهت میاد؛ قدم زدن کنار دریاچه ماه الان فوق‌العاده‌ست.',
    accentColor: '#8FB5AC',
    bgTint: 'rgba(143, 181, 172, 0.2)',
    recommendedLetterId: 'when-worth',
    recommendedTrack: 'nature',
    flowerMoodFa: 'لاله سفید و اکالیپتوس',
  },
  {
    id: 'bored',
    labelFa: 'حوصله ندارم',
    supportLineFa: 'بیا بریم گل‌فروشی یک دسته‌گل عجیب بچینیم یا توی دریاچه ماه چند تا بازی آروم امتحان کنیم!',
    accentColor: '#E8B7C5',
    bgTint: 'rgba(232, 183, 197, 0.22)',
    recommendedLetterId: 'when-want-smile',
    recommendedTrack: 'forest',
    flowerMoodFa: 'شکوفه گیلاس و شقایق رنگارنگ',
  },
  {
    id: 'excited',
    labelFa: 'هیجان‌زده‌ام',
    supportLineFa: 'این انرژی قشنگ رو نگه دار! پروانه‌ها هم توی باغ به شوق تو می‌چرخن.',
    accentColor: '#EA9DB3',
    bgTint: 'rgba(234, 157, 179, 0.22)',
    recommendedLetterId: 'when-motivation',
    recommendedTrack: 'piano',
    flowerMoodFa: 'رز صورتی و نرگس بهاری',
  },
];

export const SEASONS: { id: SeasonId; labelFa: string; descFa: string }[] = [
  { id: 'spring', labelFa: 'بهار', descFa: 'شکوفه‌های گیلاس و پروانه‌ها' },
  { id: 'summer', labelFa: 'تابستان', descFa: 'آفتاب گرم و غروب طلایی' },
  { id: 'autumn', labelFa: 'پاییز', descFa: 'برگ‌های طلایی و باران ملایم' },
  { id: 'winter', labelFa: 'زمستان', descFa: 'برف نرم و فانوس‌های گرم' },
];

export const TIME_MODES: { id: TimeOfDayMode; labelFa: string }[] = [
  { id: 'day', labelFa: 'روز' },
  { id: 'sunset', labelFa: 'غروب' },
  { id: 'night', labelFa: 'شب' },
];

export const FLOWER_SHOP_CATALOG: ShopFlowerVariety[] = [
  {
    id: 'english-rose',
    nameFa: 'رز انگلیسی',
    botanicalName: 'Rosa David Austin',
    defaultColor: '#E8A5B8',
    swatches: ['#E8A5B8', '#FFF6EE', '#DF859E', '#F2C9B6', '#C9B3E0'],
    petalShape: 'rose',
    stemTint: '#546E57',
  },
  {
    id: 'blush-peony',
    nameFa: 'پیونی صورتی',
    botanicalName: 'Paeonia Lactiflora',
    defaultColor: '#F1C1D1',
    swatches: ['#F1C1D1', '#FFF9F4', '#E193AC', '#F7DCE4', '#D7BFE6'],
    petalShape: 'peony',
    stemTint: '#5B765E',
  },
  {
    id: 'dutch-tulip',
    nameFa: 'لاله هلندی',
    botanicalName: 'Tulipa Gesneriana',
    defaultColor: '#FFF7EE',
    swatches: ['#FFF7EE', '#EBB6C7', '#D6C6EE', '#F4D4A7', '#F29EB3'],
    petalShape: 'tulip',
    stemTint: '#627E61',
  },
  {
    id: 'golden-daisy',
    nameFa: 'بابونه طلایی',
    botanicalName: 'Bellis Perennis',
    defaultColor: '#FFFDF8',
    swatches: ['#FFFDF8', '#F6DCE4', '#F5E7B8', '#E2DAF5'],
    petalShape: 'daisy',
    stemTint: '#648063',
  },
  {
    id: 'french-lavender',
    nameFa: 'اسطوخودوس',
    botanicalName: 'Lavandula Angustifolia',
    defaultColor: '#B8A6DF',
    swatches: ['#B8A6DF', '#9D88D2', '#D4C8F0', '#CFA9DE'],
    petalShape: 'lavender',
    stemTint: '#6F8674',
  },
  {
    id: 'cherry-blossom',
    nameFa: 'شکوفه گیلاس',
    botanicalName: 'Prunus Serrulata',
    defaultColor: '#F7D0DC',
    swatches: ['#F7D0DC', '#FFF6F8', '#EDB2C5', '#F3D8E8'],
    petalShape: 'blossom',
    stemTint: '#6F6158',
  },
  {
    id: 'pearl-orchid',
    nameFa: 'ارکیده سفید',
    botanicalName: 'Phalaenopsis',
    defaultColor: '#FFFDF9',
    swatches: ['#FFFDF9', '#F2CFE0', '#D7C9EE', '#F8E9D2'],
    petalShape: 'orchid',
    stemTint: '#59745C',
  },
  {
    id: 'mini-sunflower',
    nameFa: 'آفتابگردان مینیاتوری',
    botanicalName: 'Helianthus Minimus',
    defaultColor: '#ECC159',
    swatches: ['#ECC159', '#F4D57A', '#E3A44B', '#F0D09A'],
    petalShape: 'sunflower',
    stemTint: '#5A7554',
  },
  {
    id: 'pearl-lily',
    nameFa: 'لیلیوم مرواریدی',
    botanicalName: 'Lilium Candidum',
    defaultColor: '#FFF9F2',
    swatches: ['#FFF9F2', '#F3CAD8', '#F6DFC9', '#E6DDF5'],
    petalShape: 'lily',
    stemTint: '#557058',
  },
  {
    id: 'lilac-hydrangea',
    nameFa: 'ادریسی یاسی',
    botanicalName: 'Hydrangea Macrophylla',
    defaultColor: '#CFC2EC',
    swatches: ['#CFC2EC', '#B8CEE8', '#F0C7D6', '#F5F2EB'],
    petalShape: 'hydrangea',
    stemTint: '#58725A',
  },
  {
    id: 'tuberose',
    nameFa: 'گل مریم',
    botanicalName: 'Polianthes Tuberosa',
    defaultColor: '#FFFDF8',
    swatches: ['#FFFDF8', '#F7EDE0', '#F4DCE4'],
    petalShape: 'tuberose',
    stemTint: '#5D775F',
  },
  {
    id: 'shiraz-narcissus',
    nameFa: 'نرگس شیراز',
    botanicalName: 'Narcissus Tazetta',
    defaultColor: '#FFFBF0',
    swatches: ['#FFFBF0', '#F7E7B8', '#FFF6DA'],
    petalShape: 'narcissus',
    stemTint: '#5C795E',
  },
  {
    id: 'pastel-ranunculus',
    nameFa: 'شقایق پاستلی',
    botanicalName: 'Ranunculus Asiaticus',
    defaultColor: '#F3B8C8',
    swatches: ['#F3B8C8', '#F5CFB5', '#FFF7EF', '#D9C2E8'],
    petalShape: 'ranunculus',
    stemTint: '#5B755C',
  },
  {
    id: 'blue-cornflower',
    nameFa: 'گل گندم آبی',
    botanicalName: 'Centaurea Cyanus',
    defaultColor: '#98B2DC',
    swatches: ['#98B2DC', '#B4C7E8', '#C6B7E4', '#EEF3FA'],
    petalShape: 'cornflower',
    stemTint: '#657D69',
  },
  {
    id: 'ivory-camellia',
    nameFa: 'کاملیا',
    botanicalName: 'Camellia Japonica',
    defaultColor: '#F9E7ED',
    swatches: ['#F9E7ED', '#FFFDF9', '#E6A8BC', '#DF8CA6'],
    petalShape: 'camellia',
    stemTint: '#3D5642',
  },
  {
    id: 'babys-breath',
    nameFa: 'ژیپسوفیلا',
    botanicalName: 'Gypsophila Paniculata',
    defaultColor: '#FFFDF9',
    swatches: ['#FFFDF9', '#F5DCE4', '#E5DEF5'],
    petalShape: 'gypsophila',
    stemTint: '#728A74',
  },
];

export const SHOP_WRAPS = [
  { id: 'ivory-linen', nameFa: 'کتان عاجی', color: '#F9F1E4', border: '#D9C49A' },
  { id: 'blush-silk', nameFa: 'کاغذ ابریشمی صورتی', color: '#F6E1E8', border: '#DFA7B9' },
  { id: 'sage-parchment', nameFa: 'پوست مریم‌گلی', color: '#E2EAE0', border: '#9DB097' },
  { id: 'lavender-veil', nameFa: 'حریر یاسی', color: '#EAE4F5', border: '#BDB0DE' },
  { id: 'kraft-editorial', nameFa: 'کرافت کلاسیک', color: '#E5D3BA', border: '#B99F7B' },
  { id: 'midnight-velvet', nameFa: 'مخمل سرمه‌ای', color: '#273342', border: '#D9C49A' },
] as const;

export const SHOP_RIBBONS = [
  { id: 'champagne', nameFa: 'طلایی شامپاینی', color: '#D9C49A' },
  { id: 'dusty-rose', nameFa: 'صورتی چرک', color: '#DDA1B4' },
  { id: 'ivory-pearl', nameFa: 'سفید مرواریدی', color: '#F4EDE2' },
  { id: 'lavender', nameFa: 'یاسی ملایم', color: '#BFB0E4' },
  { id: 'emerald', nameFa: 'سبز زمردی', color: '#3F5D4B' },
  { id: 'plum', nameFa: 'بنفش نیمه‌شب', color: '#5A4870' },
] as const;

export const SHOP_ACCESSORIES = [
  { id: 'pearls', nameFa: 'مروارید ریز روی گل‌ها' },
  { id: 'gold-butterfly', nameFa: 'پروانه طلایی ظریف' },
  { id: 'hand-card', nameFa: 'کارت دست‌نویس حاشیه‌طلا' },
  { id: 'eucalyptus-sprig', nameFa: 'شاخه اکالیپتوس نقره‌ای' },
  { id: 'lace-trim', nameFa: 'حاشیه توری لطیف' },
  { id: 'moonstone', nameFa: 'سنگ ماه درخشان' },
] as const;

export const SEED_CATALOG: SeedSpec[] = [
  { id: 'seed-rose', nameFa: 'بذر رز باغی', descriptionFa: 'گلبرگ‌های مخملی صورتی پاستلی', petalColor: '#ECA9BE', centerColor: '#D9A84E', rareVariantName: 'رز ستاره‌ای' },
  { id: 'seed-peony', nameFa: 'بذر پیونی', descriptionFa: 'شکوفه پرگلبرگ و لطیف', petalColor: '#F3C7D6', centerColor: '#E5BE67' },
  { id: 'seed-tulip', nameFa: 'بذر لاله سفید', descriptionFa: 'جام عاجی با سایه ملایم گلبهی', petalColor: '#FFF8F0', centerColor: '#E2B480', rareVariantName: 'لاله بلوری' },
  { id: 'seed-lavender', nameFa: 'بذر اسطوخودوس', descriptionFa: 'خوشه‌های بنفش خوش‌عطر', petalColor: '#BFAEE4', centerColor: '#8B79C4' },
  { id: 'seed-daisy', nameFa: 'بذر بابونه', descriptionFa: 'گلبرگ‌های سفید با قلب خورشیدی', petalColor: '#FFFDF7', centerColor: '#E0AE42' },
  { id: 'seed-sakura', nameFa: 'بذر شکوفه بهاری', descriptionFa: 'شاخه ظریف شکوفه گیلاس', petalColor: '#F9D6E2', centerColor: '#D88EA6' },
  { id: 'seed-orchid', nameFa: 'بذر ارکیده ماه', descriptionFa: 'گل کمیاب شب‌تاب با درخشش نقره‌ای', petalColor: '#E4DCF7', centerColor: '#D9C49A', rare: true, rareVariantName: 'ارکیده ماه' },
  { id: 'seed-star-rose', nameFa: 'بذر رز ستاره‌ای', descriptionFa: 'رز کمیاب با حاشیه طلایی لطیف', petalColor: '#F4B8CA', centerColor: '#F0CF82', rare: true, rareVariantName: 'رز ستاره‌ای' },
  { id: 'seed-crystal-tulip', nameFa: 'بذر لاله بلوری', descriptionFa: 'لاله کمیاب و شفاف صبحگاهی', petalColor: '#E6EFF8', centerColor: '#D9C49A', rare: true, rareVariantName: 'لاله بلوری' },
  { id: 'seed-camellia', nameFa: 'بذر کاملیا', descriptionFa: 'شکوفه منظم و ابریشمی باغ', petalColor: '#F6CFD9', centerColor: '#DFB658' },
];

export const GARDEN_DECORATIONS: GardenDecorationSpec[] = [
  { id: 'deco-lantern', nameFa: 'فانوس برنجی گرم', category: 'lantern', color: '#D9C49A' },
  { id: 'deco-bench', nameFa: 'نیمکت چوبی باغ', category: 'bench', color: '#8F7760' },
  { id: 'deco-arch', nameFa: 'طاق پیچک و گل', category: 'arch', color: '#A8B9A0' },
  { id: 'deco-birdhouse', nameFa: 'لانه چوبی پرنده‌ها', category: 'birdhouse', color: '#CBB89D' },
  { id: 'deco-crystal', nameFa: 'بلور مهتابی', category: 'crystal', color: '#C8BCE8' },
  { id: 'deco-windchime', nameFa: 'زنگوله باد طلایی', category: 'windchime', color: '#E6CF9E' },
  { id: 'deco-statue', nameFa: 'مجسمه خرگوش سنگی', category: 'statue', color: '#E6DFD3' },
  { id: 'deco-fountain', nameFa: 'حوضچه مینیاتوری', category: 'fountain', color: '#9BB8CC' },
];

export const OPEN_WHEN_LETTERS: OpenWhenLetter[] = [
  {
    id: 'when-sad',
    titleFa: 'وقتی ناراحتی',
    sealColor: '#B88496',
    paragraphs: [
      'آتنا،',
      'اگر الان این پاکت رو باز کردی یعنی یک چیزی دلت رو آزرده کرده یا روزت اون‌طور که باید پیش نرفته. اول از همه، لازم نیست الان قوی تظاهر کنی یا سریع حالت رو خوب کنی.',
      'به خودت اجازه بده چند دقیقه همین‌جا مکث کنی. هیچ‌کس قرار نیست بابت ناراحت بودن قضاوتت کنه. چیزهای سنگین همیشگی نیستن، حتی اگر الان بزرگ‌تر از همیشه به نظر برسن.',
      'یه لیوان آب خنک بخور، شانه‌هات رو آزاد کن و یادت باشه تو از خیلی روزهای سخت‌تر از امروز هم با سربلندی رد شدی.',
    ],
    closingFa: 'با آرزوی سبک شدن دلت',
  },
  {
    id: 'when-heart-heavy',
    titleFa: 'وقتی دلت گرفته',
    sealColor: '#9E8DC8',
    paragraphs: [
      'آتنای عزیز،',
      'بعضی وقت‌ها حتی دلیل مشخصی هم نیست، ولی هوای دل آدم یک‌هو ابری می‌شه. اگه الان همچین حسی داری، اشکالی نداره.',
      'توی این دنیا لازم نیست هیچ توضیحی بدی. می‌تونی فقط به صدای بارون توی جعبه موسیقی گوش بدی یا یک ستاره توی آسمان رو باز کنی.',
      'ابرها همیشه بعد از مدتی کنار می‌رن؛ حتی پشت همین ابرهای کمرنگ، خورشید سر جاشه.',
    ],
    closingFa: 'به امید آسمان صاف‌تر فردا',
  },
  {
    id: 'when-tired',
    titleFa: 'وقتی خسته‌ای',
    sealColor: '#8CA38A',
    paragraphs: [
      'خسته نباشی آتنا،',
      'احتمالاً امروز یا این روزها بیش از اندازه تلاش کردی و بار خیلی چیزها رو تنهایی به دوش کشیدی.',
      'این نامه یادآوری می‌کنه که ارزش تو به میزان کارهایی که امروز تموم کردی نیست. استراحت کردن نه تنبلیه، نه عقب موندن؛ استراحت یعنی احترام گذاشتن به خودت.',
      'کارهای باقی‌مونده می‌تونن صبر کنن. امشب یا همین یک ساعت، مال خودِ خودته.',
    ],
    closingFa: 'استراحتی عمیق و بی‌دغدغه نصیبت باشه',
  },
  {
    id: 'when-happy',
    titleFa: 'وقتی خوشحالی',
    sealColor: '#D9B66C',
    paragraphs: [
      'آتنا،',
      'اگه امروز حالت خوبه و لبخند روی لبته، این قشنگ‌ترین خبریه که این باغ می‌تونست بشنوه!',
      'این حس خوب رو همین‌طوری ساده و بی‌دلیل جشن بگیر. بذار لحظه‌های شادِ کوچیک توی ذهنت موندگار بشن تا روزهای شلوغ به یادت بیان.',
      'امیدوارم این حالِ خوب تا روزها و هفته‌های بعدی هم همراهت بمونه و هر بار دلیلی تازه‌تر برای لبخند پیدا کنی.',
    ],
    closingFa: 'همیشه به شادی',
  },
  {
    id: 'when-cant-sleep',
    titleFa: 'وقتی خوابت نمی‌بره',
    sealColor: '#6E7EA8',
    paragraphs: [
      'سلام به شب‌زنده‌دارِ باغ،',
      'بعضی شب‌ها فکرها مثل برگ‌های پاییزی توی سر آدم می‌چرخن و اجازه نمی‌دن چشم‌ها آروم بگیرن.',
      'سعی نکن به زور بخوابی؛ گوشیت رو بذار روی نور کم، صدای باران یا شب در باغ رو روشن کن، سه بار آرام نفس بکش و هر فکرِ فردا رو بسپار به صبح.',
      'دنیا امشب بدون نگرانی‌های تو هم تا صبح سر جاش می‌مونه.',
    ],
    closingFa: 'شب بخیر و خواب آرام',
  },
  {
    id: 'when-lonely',
    titleFa: 'وقتی احساس تنهایی می‌کنی',
    sealColor: '#B59B82',
    paragraphs: [
      'آتنا،',
      'گاهی آدم وسط شلوغ‌ترین جمع‌ها هم حس می‌کنه کسی حالش رو دقیق نمی‌فهمه. اگه امشب یا امروز چنین حسی داشتی، یادت باشه داشتن یک دنیای اختصاصی اینجوری دقیقاً برای همین وقت‌ها ساخته شده.',
      'بودنِ تو مهمه، صدات و نگاهت به دنیا منحصربه‌فرده و هیچ‌کس شبیه تو نیست.',
      'این باغ گوشه کوچکیه که به یادت باشه همیشه دیده و شنیده می‌شی.',
    ],
    closingFa: 'با احترام و دوستی',
  },
  {
    id: 'when-motivation',
    titleFa: 'وقتی به انگیزه نیاز داری',
    sealColor: '#D49A7A',
    paragraphs: [
      'آتنا،',
      'لازم نیست کل مسیر یک‌باره روشن باشه تا قدم بعدی رو برداری. توی گلخانه هم هیچ بذری یک‌شبه شکوفه نمی‌ده؛ فقط هر روز کمی نور و آب می‌گیره.',
      'تو توانایی‌ها و هوشی داری که شاید خودت توی روزهای شلوغ دست‌کم بگیریش. حتی یک قدم کوچیک امروز، پیروزی بزرگیه.',
      'به خودت اعتماد کن؛ تو بلدی چطور راهت رو بسازی.',
    ],
    closingFa: 'قدم‌هایت استوار',
  },
  {
    id: 'when-hug',
    titleFa: 'وقتی دلت یک آغوش می‌خواد',
    sealColor: '#CF92A4',
    paragraphs: [
      'آتنای مهربون،',
      'گاهی کلمه‌ها کافی نیستن و آدم فقط نیاز داره یک جای امن و نرم باشه که فشار دنیا برای چند دقیقه متوقف بشه.',
      'این پاکت رو مثل یک پتوی گرم و نرم کنار شومینه باغ تصور کن. هیچ انتظاری ازت نیست؛ فقط آسودگی و مهربونی.',
      'مراقب قلب مهربونت باش، چون خیلی باارزشه.',
    ],
    closingFa: 'پر از آرامش و گرما',
  },
  {
    id: 'when-want-smile',
    titleFa: 'وقتی دوست داری لبخند بزنی',
    sealColor: '#A8B9A0',
    paragraphs: [
      'سلام به صاحب این باغ،',
      'می‌دونستی پروانه‌های این باغ فقط وقتی نزدیک‌تر میان که یکی حوصله داشته باشه چند لحظه بهشون نگاه کنه؟',
      'یه سر به حیوون کوچولوی خونه‌ت بزن، یا توی آسمان ستاره‌ها روی یک ستاره تصادفی کلیک کن، یا یک دسته‌گل عجیب و پر از رنگ بچین.',
      'امیدوارم همین الان، بی‌هیچ دلیل بزرگی، گوشه لبت کمی بالا رفته باشه.',
    ],
    closingFa: 'لبخندت قشنگ‌ترین نور باغه',
  },
  {
    id: 'when-worth',
    titleFa: 'وقتی می‌خوای بدونی چقدر ارزشمندی',
    sealColor: '#CFAF7A',
    paragraphs: [
      'آتنا،',
      'اگه گاهی تردید سراغت اومد که حضورت چه فرقی در این دنیا ایجاد می‌کنه، به کلِ این دنیای دیجیتال نگاه کن.',
      'اینهمه گل، آسمان، نامه، موسیقی و جزئیات فقط برای یک نفر ساخته شده: برای تو. نه به‌خاطر اینکه باید چیزی رو ثابت کنی؛ فقط به‌خاطر اینکه خودت، با همین شخصیت و لطافتت، ارزشمندی.',
      'هیچ‌وقت ارزش خودت رو با معیارهای سخت‌گیرانه روزهای بد اندازه‌گیری نکن.',
    ],
    closingFa: 'همیشه قابل احترام و ارزشمند، آتنا',
  },
];

// Generator creating 120 unique deterministic daily surprises across 8 categories
const SURPRISE_FLOWERS = [
  'رز مه‌آلود شامپاینی',
  'پیونی صورتی طلوع',
  'لاله سفید برفی',
  'ارکیده بنفش سحر',
  'شقایق پاستلی صبح',
  'بابونه طلایی باغ',
  'کاملیای مرواریدی',
  'نرگس شیراز معطر',
  'لیلیوم یاسی',
  'اسطوخودوس کوهستانی',
  'ادریسی آبی ملایم',
  'شکوفه گیلاس بهاری',
  'رز کهربایی',
  'لاله صورتی لطیف',
  'گل مریم شب‌بو',
];

const SURPRISE_MESSAGES = [
  'امروز حق داری کارهای کوچیک رو هم موفقیت حساب کنی.',
  'آرامش یعنی بدونی همه چیز در زمان درست خودش شکوفه می‌زنه.',
  'تو بیشتر از چیزی که فکر می‌کنی، در روزهای اطرافیانت نور میاری.',
  'یه نفس عمیق بکش؛ امروز هم فرصت خوبی برای مهربونی با خودته.',
  'حتی کوچک‌ترین لبخند امروزت می‌تونه حال خودت رو عوض کنه.',
  'زیبایی واقعی در سادگی و اصالت خودته، آتنا.',
  'وسط شلوغی‌ها، یادت نره یک لحظه هم به آسمان نگاه کنی.',
  'تو لایق چیزهای ظریف، آروم و باکیفیت در زندگی هستی.',
  'امروز فقط کافیه قدم بعدی رو برداری، نه کل مسیر رو.',
  'قلب مهربونت بزرگ‌ترین دارایی این دنیاست.',
  'هر فصلی زیبایی خودش رو داره؛ حتی روزهای ساکت و آهسته.',
  'خوشحالی‌های واقعی معمولاً از اتفاق‌های ساده و غیرمنتظره میان.',
  'به سرعت رشد خودت افتخار کن، حتی اگه آهسته باشه.',
  'گاهی بهترین هدیه به خودت، بستن چشم‌ها و گوش دادن به بارانه.',
  'این باغ همیشه یک دلیل تازه برای لبخندت کنار گذاشته.',
];

const SURPRISE_BUTTERFLIES = [
  'پروانه حریر صورتی',
  'پروانه مهتابی نقره‌ای',
  'پروانه یاسی بال‌بلوری',
  'پروانه طلایی طلوع',
  'پروانه مرمری عاجی',
  'پروانه زمردی باغ',
  'پروانه بنفش شب‌تاب',
  'پروانه شفق پاستلی',
  'پروانه مرواریدی',
  'پروانه گل‌بهی',
];

const SURPRISE_ARTWORKS = [
  'طرح آب‌رنگ رز در باران',
  'نقاشی دسته‌گل مریم و اکالیپتوس',
  'طرح مینیمال هلال ماه و لاله',
  'تابلوی باغچه صبحگاهی',
  'طرح خطی پروانه‌ها و اسطوخودوس',
  'پوستر طلایی چهارفصل باغ',
  'گرافیک شب‌تاب‌های دریاچه ماه',
  'کارت هنرپیشه گل‌های وحشی',
  'تصویرسازی گلخانه شیشه‌ای در برف',
  'تابلوی درخت خاطرات روشن',
];

const SURPRISE_WALLPAPERS = [
  'والپیپر آسمان پرستاره آتنا',
  'والپیپر رزهای عاجی و طلایی',
  'والپیپر دریاچه ماه در پاییز',
  'والپیپر شکوفه‌های بهاری',
  'والپیپر گلخانه در برف زمستان',
];

const SURPRISE_SEEDS = [
  'بذر کمیاب ارکیده ماه',
  'بذر کمیاب رز ستاره‌ای',
  'بذر کمیاب لاله بلوری',
  'بذر پیونی دو رنگ',
  'بذر اسطوخودوس معطر',
];

const SURPRISE_DECORATIONS = [
  'فانوس برنجی گرم',
  'بلور مهتابی',
  'زنگوله باد طلایی',
  'مجسمه خرگوش سنگی',
  'طاق پیچک و گل',
];

const SURPRISE_SECRET_NOTES = [
  'یادداشت پنهان: امروز به خودت یک فنجان نوشیدنی دلخواه هدیه بده.',
  'یادداشت پنهان: هر وقت خسته شدی، اتاق مخفی و آسمان ستاره‌ها منتظرتن.',
  'یادداشت پنهان: خوبی‌های تو حتی وقتی به چشم نیان، اثرشون می‌مونه.',
  'یادداشت پنهان: یک آرزوی قشنگ توی چشمه آرزوها رها کن تا پروانه بشه.',
  'یادداشت پنهان: بهترین نسخه زندگی تو با آرامش ساخته می‌شه، نه عجله.',
];

export const DAILY_SURPRISES: DailySurpriseItem[] = (() => {
  const items: DailySurpriseItem[] = [];
  const palette = ['#E8B7C5', '#C8BCE8', '#D9C49A', '#A8B9A0', '#98B4D4'];

  for (let i = 0; i < 120; i++) {
    const mod = i % 8;
    const accentColor = palette[i % palette.length];
    if (mod === 0) {
      const name = SURPRISE_FLOWERS[i % SURPRISE_FLOWERS.length];
      items.push({
        id: `gift-${i}`,
        category: 'flower',
        categoryLabelFa: 'گل کلکسیونی',
        titleFa: name,
        descriptionFa: `شاخه‌ای از ${name} به کلکسیون شخصی باغ آتنا اضافه شد.`,
        accentColor,
        rewardKey: name,
      });
    } else if (mod === 1) {
      const msg = SURPRISE_MESSAGES[i % SURPRISE_MESSAGES.length];
      items.push({
        id: `gift-${i}`,
        category: 'message',
        categoryLabelFa: 'پیام روزانه',
        titleFa: 'یادداشت طلایی امروز',
        descriptionFa: msg,
        accentColor,
      });
    } else if (mod === 2) {
      const seed = SURPRISE_SEEDS[i % SURPRISE_SEEDS.length];
      items.push({
        id: `gift-${i}`,
        category: 'seed',
        categoryLabelFa: 'بذر ویژه گلخانه',
        titleFa: seed,
        descriptionFa: 'این بذر به بسته بذرهای گلخانه جادویی اضافه شد تا هر وقت دوست داشتی بکاری.',
        accentColor,
        rewardKey: seed,
      });
    } else if (mod === 3) {
      const bf = SURPRISE_BUTTERFLIES[i % SURPRISE_BUTTERFLIES.length];
      items.push({
        id: `gift-${i}`,
        category: 'butterfly',
        categoryLabelFa: 'پروانه کلکسیونی',
        titleFa: bf,
        descriptionFa: `${bf} امروز به جمع پروانه‌های باغ اضافه شد.`,
        accentColor,
        rewardKey: bf,
      });
    } else if (mod === 4) {
      const art = SURPRISE_ARTWORKS[i % SURPRISE_ARTWORKS.length];
      items.push({
        id: `gift-${i}`,
        category: 'artwork',
        categoryLabelFa: 'اثر هنری باغ',
        titleFa: art,
        descriptionFa: 'یک اثر هنری الهام‌گرفته از باغ برای دفترچه کلکسیونت.',
        accentColor,
        rewardKey: art,
      });
    } else if (mod === 5) {
      const dec = SURPRISE_DECORATIONS[i % SURPRISE_DECORATIONS.length];
      items.push({
        id: `gift-${i}`,
        category: 'decoration',
        categoryLabelFa: 'تزیین گلخانه',
        titleFa: dec,
        descriptionFa: `می‌تونی از این به بعد «${dec}» رو توی گلخانه جادویی بچینی.`,
        accentColor,
        rewardKey: dec,
      });
    } else if (mod === 6) {
      const wp = SURPRISE_WALLPAPERS[i % SURPRISE_WALLPAPERS.length];
      items.push({
        id: `gift-${i}`,
        category: 'wallpaper',
        categoryLabelFa: 'والپیپر قابل دانلود',
        titleFa: wp,
        descriptionFa: 'نسخه باکیفیت این والپیپر در دفترچه کلکسیونت قابل دانلود است.',
        accentColor,
        rewardKey: wp,
      });
    } else {
      const note = SURPRISE_SECRET_NOTES[i % SURPRISE_SECRET_NOTES.length];
      items.push({
        id: `gift-${i}`,
        category: 'letter',
        categoryLabelFa: 'نامه کوتاه پنهان',
        titleFa: `پیام محرمانه شماره ${Math.floor(i / 8) + 1}`,
        descriptionFa: note,
        accentColor,
      });
    }
  }
  return items;
})();

export const SKY_STARS: SkyStarItem[] = [
  { id: 's-1', x: 14, y: 20, size: 1.3, messageFa: 'امیدوارم امشب ذهنت سبک و قلبت آروم باشه، آتنا.' },
  { id: 's-2', x: 22, y: 34, size: 1.0, messageFa: 'درخشش تو مثل ستاره‌هاست؛ آرام، واقعی و بی‌ادعا.' },
  { id: 's-3', x: 31, y: 17, size: 1.4, messageFa: 'هر اتفاق خوبی که منتظرشی، در راه رسیدن به توئه.' },
  { id: 's-4', x: 40, y: 28, size: 1.1, messageFa: 'هیچ شبی تا ابد تاریک نمی‌مونه؛ فردا روشن‌تر از امروزه.' },
  { id: 's-5', x: 49, y: 14, size: 1.5, messageFa: 'نام تو در مرکز این آسمان می‌درخشد: ATENA.' },
  { id: 's-6', x: 58, y: 26, size: 1.2, messageFa: 'خودت رو همان‌طور که هستی دوست بدار و به خودت سخت نگیر.' },
  { id: 's-7', x: 67, y: 18, size: 1.3, messageFa: 'لبخندهای کوچک امروز، زیباترین خاطره‌های فردا می‌شن.' },
  { id: 's-8', x: 76, y: 31, size: 1.0, messageFa: 'به اندازه تمام ستاره‌ها، لحظه‌های قشنگ پیش روت باشه.' },
  { id: 's-9', x: 86, y: 21, size: 1.35, messageFa: 'هر وقت دنیا شلوغ شد، سر بالا بیار و آرامش شب رو نفس بکش.' },
  { id: 's-10', x: 18, y: 48, size: 1.15, messageFa: 'قدم‌های آهسته هم تو رو به مقصدهای بزرگ می‌رسونن.' },
  { id: 's-11', x: 29, y: 54, size: 1.25, messageFa: 'تو لایق دوستی‌های صادقانه و روزهای بی‌دغدغه هستی.' },
  { id: 's-12', x: 42, y: 45, size: 1.05, messageFa: 'مهربانی تو هیچ‌وقت بی‌اثر نمی‌مونه.' },
  { id: 's-13', x: 53, y: 52, size: 1.4, messageFa: 'ستاره‌ها فقط برای یادآوری این هستند که زیبایی هنوز همه‌جا هست.' },
  { id: 's-14', x: 63, y: 44, size: 1.1, messageFa: 'بگذار امشب هر نگرانی مثل یک شهاب‌سنگ دور بشه و محو شه.' },
  { id: 's-15', x: 74, y: 55, size: 1.2, messageFa: 'آرامش حق همیشگی توئه، نه یک جایزه بعد از خستگی.' },
  { id: 's-16', x: 84, y: 47, size: 1.1, messageFa: 'فصل جدید زندگی‌ت پر از روزهای روشن و اتفاق‌های قشنگ باشه.' },
  { id: 's-17', x: 12, y: 65, size: 1.0, messageFa: 'تو از تمام طوفان‌های کوچیک گذشته عبور کردی و قوی‌تر شدی.' },
  { id: 's-18', x: 25, y: 70, size: 1.3, messageFa: 'یک آرزو کن؛ شهاب‌سنگ‌ها امشب خوب گوش می‌دن.' },
  { id: 's-19', x: 37, y: 64, size: 1.15, messageFa: 'باغت همیشه روشن می‌مونه، حتی وقتی سرت شلوغه.' },
  { id: 's-20', x: 50, y: 68, size: 1.35, messageFa: 'آرزو می‌کنم هر صبح دلیلی گرم برای بیدار شدن داشته باشی.' },
  { id: 's-21', x: 62, y: 66, size: 1.05, messageFa: 'سادگی و صداقت تو نادر و خیلی باارزشه.' },
  { id: 's-22', x: 77, y: 69, size: 1.25, messageFa: 'برای حال خوبت، هیچ وقت منتظر تایید بقیه نمون.' },
  { id: 's-23', x: 89, y: 63, size: 1.15, messageFa: 'امشب دنیا کمی ساکت‌تر شده تا صدای آرامش قلبت رو بشنوی.' },
  { id: 's-24', x: 47, y: 34, size: 1.25, messageFa: 'در تمام دنیا فقط یک آتنا هست، و همین کافیست تا خاص باشه.' },
];

export const GOLDEN_KEYS: GoldenKeySpec[] = [
  {
    id: 'key-main-garden',
    realmId: 'main-garden',
    titleFa: 'کلید اول — کلید باغ آغازین',
    clueFa: 'در میان گل‌های باغ اصلی (فصل دوم باغ) کنار سایه‌های سبز پنهان شده است.',
  },
  {
    id: 'key-flower-shop',
    realmId: 'flower-shop',
    titleFa: 'کلید دوم — کلید عطر رزها',
    clueFa: 'در قفسه بالای گل‌فروشی آتنا می‌درخشد.',
  },
  {
    id: 'key-moon-lake',
    realmId: 'moon-lake',
    titleFa: 'کلید سوم — کلید نیلوفر آب',
    clueFa: 'کنار برگ‌های نیلوفر در دریاچه ماه منتظر پیدا شدن است.',
  },
  {
    id: 'key-memory-tree',
    realmId: 'memory-tree',
    titleFa: 'کلید چهارم — کلید شاخه‌های خاطره',
    clueFa: 'میان شاخه‌های نورانی درخت خاطرات پنهان شده است.',
  },
  {
    id: 'key-atena-sky',
    realmId: 'atena-sky',
    titleFa: 'کلید پنجم — کلید ستاره طلایی',
    clueFa: 'نزدیک هلال ماه در آسمان ستاره‌ها سوسو می‌زند.',
  },
];

export const DEFAULT_MEMORIES: MemoryItem[] = [
  {
    id: 'mem-1',
    titleFa: 'اولین روزی که این باغ ساخته شد',
    dateFa: 'آغاز باغ',
    captionFa: 'جایی برای چند لحظه آرامش وسط روزهای شلوغ',
    noteFa: 'ایده ساخت این دنیا با یک سوال ساده شروع شد: چطور می‌شه با چند خط کد و چند گل سه‌بعدی، حال یک نفر رو کمی قشنگ‌تر کرد؟',
    petalColor: '#E8B7C5',
    x: 34,
    y: 36,
  },
  {
    id: 'mem-2',
    titleFa: 'وقتی گل‌ها به نام آتنا شکفتن',
    dateFa: 'شکوفه اول',
    captionFa: 'آرامش، لبخند، اتفاق‌های خوب، روزهای روشن و حال خوب',
    noteFa: 'هر کدام از این پنج آرزو مثل یک دانه نور توی این باغ کاشته شدن تا هر وقت سر زدی، یادت بمونه بهترین‌ها رو برات می‌خوام.',
    petalColor: '#C8BCE8',
    x: 62,
    y: 30,
  },
  {
    id: 'mem-3',
    titleFa: 'دسته‌گل بی‌مناسبت',
    dateFa: 'لحظه‌ای از مهربانی',
    captionFa: 'چون برای گل دادن هیچ مناسبت خاصی لازم نیست',
    noteFa: 'بعضی هدیه‌ها نه تاریخ تقویم می‌خوان و نه بهانه؛ فقط برای این هستند که یادآوری کنن چقدر باارزشی.',
    petalColor: '#F3D2DC',
    x: 47,
    y: 23,
  },
  {
    id: 'mem-4',
    titleFa: 'پروانه‌های نورانی',
    dateFa: 'شب در باغ',
    captionFa: 'اتفاق‌های قشنگ درست وقتی سر راهت میان که انتظارشون رو نداری',
    noteFa: 'پروانه‌های این باغ همیشه نشونه امیدهای تازه و سورپرایزهای لطیف روزهای آینده هستند.',
    petalColor: '#D9C49A',
    x: 27,
    y: 48,
  },
  {
    id: 'mem-5',
    titleFa: 'نامه کنار میز سنگ مرمر',
    dateFa: 'یادداشت موم‌مهر شده',
    captionFa: 'فقط خواستم امروزت یه ذره قشنگ‌تر بشه',
    noteFa: 'هر وقت حس کردی به یک استراحت کوتاه نیاز داری، این نامه و تمام نامه‌های خانه نامه‌ها همیشه سر جاشون هستن.',
    petalColor: '#E8A89A',
    x: 70,
    y: 45,
  },
  {
    id: 'mem-6',
    titleFa: 'آسمانِ پر از ستاره',
    dateFa: 'زیر نور ماه',
    captionFa: 'روزهای قشنگی پیش روت باشه، آتنا',
    noteFa: 'این درخت همیشه جا برای خاطرات تازه‌ای داره که خودت قراره بسازی و به شاخه‌هاش اضافه کنی.',
    petalColor: '#A8B9A0',
    x: 52,
    y: 42,
  },
];

// Editable special dates configuration — personal dates kept null/empty until configured by owner
export const SPECIAL_OCCASIONS_CONFIG = {
  atenaBirthday: null as { month: number; day: number } | null,
  personalDates: [] as SpecialOccasion[],
  seasonalEvents: [
    {
      id: 'nowruz',
      nameFa: 'نوروز و بهار تازه',
      month: 3,
      day: 21,
      greetingFa: 'نوروز مبارک آتنا! امیدوارم سال جدیدت مثل شکوفه‌های بهار پر از طراوت و لبخند باشه.',
      accentColor: '#A8B9A0',
      specialFlowerFa: 'سنبل و لاله بهاری',
    },
    {
      id: 'yalda',
      nameFa: 'شب یلدا',
      month: 12,
      day: 21,
      greetingFa: 'یلدات مبارک آتنا! در بلندترین شب سال، نور گرم و آرامش این باغ همراهت باشه.',
      accentColor: '#D994AA',
      specialFlowerFa: 'رز اناری یلدا',
    },
    {
      id: 'valentine',
      nameFa: 'روز دوستی و مهربانی',
      month: 2,
      day: 14,
      greetingFa: 'امروز روز یادآوری تمام محبت‌ها و لبخندهای بی‌توقع دنیاست؛ روزت قشنگ، آتنا.',
      accentColor: '#E8B7C5',
      specialFlowerFa: 'رز صورتی پاستلی',
    },
  ] as SpecialOccasion[],
};

export const SECRET_ROOM_CONFIG = {
  titleFa: 'اتاق مخفی آتنا',
  letterParagraphs: [
    'آتنا،',
    'اگر الان اینجایی یعنی کل باغ رو با حوصله گشتی و تمام پنج کلید طلایی رو پیدا کردی.',
    'پشت هر کدام از این بخش‌ها — از صدای آرامش‌بخش جعبه موسیقی تا گل‌فروشی و آسمان ستاره‌ها — فقط یک فکر ساده بود: اینکه دنیایی بسازم که تو توش عجله نداشته باشی، فشاری حس نکنی و هر وقت خسته شدی بتونی چند دقیقه با آرامش نفس بکشی.',
    'دنیا گاهی شلوغ و خسته‌کننده‌ست، ولی یادت نره همیشه آدم‌هایی هستن که بی‌چشم‌داشت آرزوی حال خوب و لبخندت رو دارن.',
  ],
  finalMessageFa:
    'این باغ شاید با چند خط کد ساخته شده باشه، اما دلیل ساختنش چیزی فراتر از کد بود؛ اینکه لبخند بزنی.',
  collectibleFlowerFa: 'گل ابدی آتنا',
} as const;

export const MUSIC_TRACKS: { id: MusicTrackId; titleFa: string; descFa: string }[] = [
  { id: 'piano', titleFa: 'پیانوی لطیف باغ', descFa: 'ملودی‌های آرام با حس صبحگاهی' },
  { id: 'rain', titleFa: 'باران نرم روی شیشه', descFa: 'صدای باران ملایم و قطره‌های آب' },
  { id: 'forest', titleFa: 'نسیم جنگل و برگ‌ها', descFa: 'خش‌خش آرام شاخسارها و باد' },
  { id: 'night', titleFa: 'سکوت شب و ستاره‌ها', descFa: 'نت‌های نرم شبانه و زنگوله‌های ستاره‌ای' },
  { id: 'nature', titleFa: 'جریان چشمه و طبیعت', descFa: 'صدای آب زلال و زنگ باد بامبو' },
];
