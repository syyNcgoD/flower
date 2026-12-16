export type ChapterId = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type AtmosphereMode = 'day' | 'evening';

export type FlowerSpecies = 'tulip' | 'peony' | 'daisy' | 'lavender' | 'eucalyptus';

export interface BloomWish {
  id: string;
  species: Exclude<FlowerSpecies, 'eucalyptus'>;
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
  dustyRoseDeep: '#D193A6',
  blushWhite: '#FAF0F3',
  softLavender: '#C8BCE8',
  lavenderDeep: '#9888C7',
  sageGreen: '#A8B9A0',
  eucalyptus: '#8FA58A',
  champagneGold: '#D9C49A',
  champagneBright: '#ECDAB6',
  botanicalGreen: '#34483C',
  botanicalDark: '#233329',
  stemGreen: '#5D765F',
  sunWarm: '#FFF2DC',
  goldenHourSky: '#F4DFC4',
  goldenHourHorizon: '#E7C6A5',
  eveningSky: '#1B252E',
  eveningMid: '#283640',
  eveningGlow: '#E6CF9E',
  paperCream: '#FBF5EA',
  waxSeal: '#CFAF7A',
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
    { id: 4, code: '05', titleFa: 'پروانه', titleEn: 'Butterfly Surprise' },
    { id: 5, code: '06', titleFa: 'نامه', titleEn: 'A Letter in the Garden' },
    { id: 6, code: '07', titleFa: 'پایان طلایی', titleEn: 'A Beautiful Ending' },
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
        color: '#FBF4EE',
        accentColor: '#E8B7C5',
        position: [-2.15, -0.32, 0.35],
        scale: 1.08,
        rotationY: 0.25,
      },
      {
        id: 'bloom-2',
        species: 'peony',
        message: 'لبخند',
        color: '#F2C9D5',
        accentColor: '#DB9CAF',
        position: [-1.05, -0.22, -0.3],
        scale: 1.15,
        rotationY: -0.18,
      },
      {
        id: 'bloom-3',
        species: 'daisy',
        message: 'اتفاق‌های خوب',
        color: '#FFFDF8',
        accentColor: '#DFB658',
        position: [0.0, -0.28, 0.45],
        scale: 1.05,
        rotationY: 0.1,
      },
      {
        id: 'bloom-4',
        species: 'lavender',
        message: 'روزهای روشن',
        color: '#C8BCE8',
        accentColor: '#9888C7',
        position: [1.08, -0.24, -0.22],
        scale: 1.12,
        rotationY: -0.32,
      },
      {
        id: 'bloom-5',
        species: 'peony',
        message: 'حال خوب',
        color: '#F7DCE3',
        accentColor: '#E5B2C1',
        position: [2.15, -0.32, 0.3],
        scale: 1.08,
        rotationY: 0.22,
      },
    ] as BloomWish[],
  },

  chapter4: {
    tagText: 'برای آتنا',
    line1: 'این گل‌ها برای تو، آتنا.',
    line2: 'چون بعضی وقت‌ها برای گل دادن، هیچ مناسبت خاصی لازم نیست.',
    dragHint: 'برای چرخاندن دسته‌گل بکشید',
    nextCta: 'ادامه',
  },

  chapter5: {
    particleName: 'ATENA',
    tapHint: 'روی پروانه بزن',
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
  },

  easterEggs: {
    ladybug: 'امروز یه دلیل کوچیک برای لبخند پیدا کن.',
    hiddenFlower: 'گاهی قشنگ‌ترین اتفاق‌ها، ساده‌ترین‌ها هستن.',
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
