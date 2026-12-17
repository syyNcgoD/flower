export interface ResponsiveArtworkAsset {
  id: string;
  desktop: string;
  mobile: string;
  alt: string;
}

export interface WallpaperArtworkAsset {
  id: string;
  titleFa: string;
  src: string;
  thumbnail: string;
}

/**
 * Centralized manifest of all build-time optimized WebP assets derived from
 * the custom Gemini-generated fantasy botanical artworks.
 */
export const UNIVERSE_ASSETS = {
  gateClosed: {
    id: 'gate-closed',
    desktop: '/assets/intro/gate-closed.webp',
    mobile: '/assets/mobile/gate-closed-mobile.webp',
    alt: 'دروازه بسته‌شده باغ مخفی آتنا در سپیده‌دم بنفش و رز',
  },
  gateOpen: {
    id: 'gate-open',
    desktop: '/assets/intro/gate-open.webp',
    mobile: '/assets/mobile/gate-open-mobile.webp',
    alt: 'دروازه گشوده‌شده باغ مخفی آتنا با نور طلایی و گلبرگ‌های معلق',
  },
  mainGardenFountain: {
    id: 'main-garden-fountain',
    desktop: '/assets/environments/main-garden-fountain.webp',
    mobile: '/assets/mobile/main-garden-fountain-mobile.webp',
    alt: 'باغ پلکانی، فواره مرمری، درختان شکوفه گیلاس و پل‌های سنگی',
  },
  worldMap: {
    id: 'world-map',
    desktop: '/assets/map/world-map.webp',
    mobile: '/assets/mobile/world-map-mobile.webp',
    alt: 'نقشه مصور دنیای جادویی آتنا با ده سرزمین متصل',
  },
  flowerShopConservatory: {
    id: 'flower-shop-conservatory',
    desktop: '/assets/environments/flower-shop-conservatory.webp',
    mobile: '/assets/mobile/flower-shop-conservatory-mobile.webp',
    alt: 'گلخانه و گل‌فروشی شیشه‌ای آتنا با گل‌های رُز، پیونی و اسطوخودوس',
  },
  letterHouse: {
    id: 'letter-house',
    desktop: '/assets/environments/letter-house.webp',
    mobile: '/assets/mobile/letter-house-mobile.webp',
    alt: 'اتاق دنج خانه نامه‌ها با میز چوبی، شمع، پاکت‌های موم‌خورده و پنجره باغ',
  },
  celestialSky: {
    id: 'celestial-sky',
    desktop: '/assets/environments/celestial-sky.webp',
    mobile: '/assets/mobile/celestial-sky-mobile.webp',
    alt: 'آسمان شبانه کهکشان راه شیری و هلال ماه بر فراز باغ آتنا',
  },
} as const satisfies Record<string, ResponsiveArtworkAsset>;

export const WALLPAPER_ASSETS: WallpaperArtworkAsset[] = [
  {
    id: 'wp-garden-fountain',
    titleFa: 'باغ فواره و شکوفه‌های صبحگاهی',
    src: '/assets/wallpapers/garden-fountain-wallpaper.webp',
    thumbnail: '/assets/mobile/main-garden-fountain-mobile.webp',
  },
  {
    id: 'wp-conservatory',
    titleFa: 'گلخانه آفتاب‌گیر و گل‌های پیونی',
    src: '/assets/wallpapers/conservatory-wallpaper.webp',
    thumbnail: '/assets/mobile/flower-shop-conservatory-mobile.webp',
  },
  {
    id: 'wp-celestial-sky',
    titleFa: 'آسمان کهکشان و ماه آتنا',
    src: '/assets/wallpapers/celestial-sky-wallpaper.webp',
    thumbnail: '/assets/mobile/celestial-sky-mobile.webp',
  },
];
