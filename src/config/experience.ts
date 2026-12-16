export type ChapterId = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type AtmosphereMode = 'day' | 'evening';

export type FlowerSpecies =
  | 'rose'
  | 'tulip'
  | 'peony'
  | 'daisy'
  | 'lavender'
  | 'eucalyptus'
  | 'gypsophila';

export type PostcardStyleId = 'editorial' | 'bouquet' | 'night';

export interface PostcardStyleMeta {
  id: PostcardStyleId;
  titleFa: string;
  subtitleFa: string;
}

export interface BloomWish {
  id: string;
  species: Exclude<FlowerSpecies, 'eucalyptus' | 'gypsophila'>;
  message: string;
  color: string;
  accentColor: string;
  position: [number, number, number];
  scale: number;
  rotationY: number;
}

export interface ChapterMeta {
  id: ChapterId;
  code: string;
  titleFa: string;
  titleEn: string;
}

export const PALETTE = {
  ivory: '#FFF9F1',
  ivoryDeep: '#F5ECE0',
  dustyRose: '#E8B7C5',
  dustyRoseDeep: '#C97B93',
  apricotBlush: '#E8A89A',
  blushWhite: '#FAF0F3',
  softLavender: '#C8BCE8',
  lavenderDeep: '#8E7CC3',
  sageGreen: '#A8B9A0',
  eucalyptus: '#849C80',
  champagneGold: '#D9C49A',
  champagneBright: '#F0DEC0',
  botanicalGreen: '#34483C',
  botanicalDark: '#203026',
  stemGreen: '#557057',
  sunWarm: '#FFF2DC',
  goldenHourSky: '#F4DFC4',
  goldenHourHorizon: '#E7C6A5',
  eveningSky: '#141D26',
  eveningMid: '#21303E',
  eveningGlow: '#EAD3A2',
  paperCream: '#FBF5EA',
  waxSeal: '#C8A36B',
} as const;

export const EXPERIENCE_CONFIG = {
  recipient: {
    nameFa: 'آتنا',
    nameEn: 'Atena',
    particleSignature: 'ATENA',
  },
  projectTitleFa: 'باغ مخفی آتنا',
  projectTitleEn: "Atena's Secret Garden",
  subtitleEn: 'A Little Garden for Atena',

  chapters: [
    { id: 0, code: '01', titleFa: 'آغاز آرام', titleEn: 'A Quiet Beginning' },
    { id: 1, code: '02', titleFa: 'باغ مخفی', titleEn: 'The Secret Garden' },
    { id: 2, code: '03', titleFa: 'شکفتن', titleEn: 'Make Something Bloom' },
    { id: 3, code: '04', titleFa: 'دسته‌گل', titleEn: 'A Bouquet for Atena' },
    { id: 4, code: '05', titleFa: 'نام گل‌ها', titleEn: 'Floral Name Sculpture' },
    { id: 5, code: '06', titleFa: 'نامه', titleEn: 'A Letter in the Garden' },
    { id: 6, code: '07', titleFa: 'غروب و ستاره‌ها', titleEn: 'A Beautiful Ending' },
  ] as ChapterMeta[],

  chapter1: {
    nameDisplay: 'آتنا',
    greeting: 'سلام آتنا',
    subtitle: 'امیدوارم حالت خوب باشه و امروزت به قشنگی گذشته باشه.',
    cta: 'یه لحظه بیا اینجا',
  },

  chapter2: {
    line1: 'راستی، خسته نباشی آتنا.',
    line2: 'گفتم شاید بد نباشه وسط شلوغی‌های روز، چند لحظه برای خودت داشته باشی.',
    nextCta: 'قدم بزنیم در باغ',
  },

  chapter3: {
    prompt: 'روی گل‌ها بزن، یه چیز قشنگ منتظرته.',
    completionCta: 'هنوز تموم نشده...',
    skipCta: 'ادامه به بخش بعد',
    blooms: [
      {
        id: 'bloom-1',
        species: 'tulip',
        message: 'آرامش',
        color: '#FFF9F3',
        accentColor: '#E5A9BA',
        position: [-1.88, -0.36, 0.24],
        scale: 1.06,
        rotationY: 0.25,
      },
      {
        id: 'bloom-2',
        species: 'rose',
        message: 'لبخند',
        color: '#F3C0CF',
        accentColor: '#CC7892',
        position: [-0.94, -0.18, -0.18],
        scale: 1.14,
        rotationY: -0.18,
      },
      {
        id: 'bloom-3',
        species: 'daisy',
        message: 'اتفاق‌های خوب',
        color: '#FFFDF9',
        accentColor: '#DEAA43',
        position: [0.0, -0.32, 0.36],
        scale: 1.06,
        rotationY: 0.1,
      },
      {
        id: 'bloom-4',
        species: 'lavender',
        message: 'روزهای روشن',
        color: '#C8BCE8',
        accentColor: '#8B79C4',
        position: [0.94, -0.18, -0.18],
        scale: 1.14,
        rotationY: -0.32,
      },
      {
        id: 'bloom-5',
        species: 'peony',
        message: 'حال خوب',
        color: '#F6CEDB',
        accentColor: '#D3859E',
        position: [1.88, -0.36, 0.24],
        scale: 1.1,
        rotationY: 0.22,
      },
    ] as BloomWish[],
  },

  chapter4: {
    tagText: 'برای آتنا',
    line1: 'این گل‌ها برای تو، آتنا.',
    line2: 'چون بعضی وقت‌ها برای گل دادن، هیچ مناسبت خاصی لازم نیست.',
    dragHint: 'دسته‌گل را لمس کنید و بچرخانید',
    nextCta: 'ادامه',
  },

  chapter5: {
    particleName: 'ATENA',
    tapHint: 'لمس گلبرگ‌ها',
    line1: 'یه آرزوی خوب برای امروزت...',
    line2: 'امیدوارم اتفاق‌های قشنگ، درست وقتی که انتظارشون رو نداری، سر راهت قرار بگیرن.',
    nextCta: 'یه چیز دیگه هم هست',
  },

  chapter6: {
    prompt: 'یه چیز کوچیک دیگه هم هست.',
    openCta: 'نامه رو باز کن',
    closeCta: 'بستن نامه',
    nextCta: 'به سوی غروب باغ',
    letterParagraphs: [
      'آتنا،',
      'امیدوارم هر جا که هستی، حالت خوب باشه.',
      'امیدوارم روزهات پر از اتفاق‌های کوچیک و قشنگ باشن؛ از اون اتفاق‌هایی که بی‌دلیل لبخند میارن روی لبت.',
      'اگه امروز خسته بودی، امیدوارم این چند دقیقه یه استراحت کوچیک و قشنگ برات بوده باشه.',
      'همین. فقط خواستم امروزت یه ذره قشنگ‌تر بشه.',
      'مراقب خودت باش. 🌷',
    ],
  },

  chapter7: {
    line1: 'روزهای قشنگی پیش روت باشه، آتنا.',
    line2: 'امیدوارم لبخند زده باشی.',
    signature: 'A little garden, made just for Atena.',
    replayCta: 'دوباره ببین',
    souvenirCta: 'یه یادگاری از باغ',
    postcardLine: 'برای آتنا، به امید روزهای قشنگ.',
    postcardModalTitle: 'یک یادگاری از باغ آتنا',
    postcardDownloadBtn: 'دریافت تصویر با کیفیت بالا',
    postcardStyles: [
      {
        id: 'editorial',
        titleFa: 'بوتانیکال کلاسیک',
        subtitleFa: 'کاغذ کتانی روشن و شاخه‌های گل',
      },
      {
        id: 'bouquet',
        titleFa: 'دسته‌گل آتنا',
        subtitleFa: 'رز، پیونی، اسطوخودوس و روبان ابریشمی',
      },
      {
        id: 'night',
        titleFa: 'باغ شبانه و ستاره‌ها',
        subtitleFa: 'آسمان گرگ‌ومیش، هلال ماه و شب‌تاب‌ها',
      },
    ] as PostcardStyleMeta[],
  },

  easterEggs: {
    ladybug: 'امروز یه دلیل کوچیک برای لبخند پیدا کن.',
    hiddenFlower: 'گاهی قشنگ‌ترین اتفاق‌ها، ساده‌ترین‌ها هستن.',
    gardenSign: 'ATENA’S GARDEN',
    dayLabel: 'حالت روز روشن',
    eveningLabel: 'حالت شب رویایی',
  },

  ui: {
    soundOn: 'صدای محیط روشن',
    soundOff: 'صدای محیط خاموش',
    loading: 'در حال آماده‌سازی باغ...',
    fallbackNotice: 'نسخه سبک نقاشی‌شده باغ برای دستگاه شما آماده شده است.',
  },
} as const;
