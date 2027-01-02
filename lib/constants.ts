import type { Category, TeamColor, PointValue } from './types';

/**
 * The full catalog of available categories.
 *
 * IMPORTANT: Question content is NOT included here (or anywhere) — the
 * question bank is a future feature. Each category only carries display
 * metadata (name, glyph, gradient) used by the cards and game board.
 *
 * To add a category in the future, append an entry here and add its id to
 * the `CategoryId` union in `lib/types.ts`. No other file needs to change.
 */
export const CATEGORIES: Category[] = [
  {
    id: 'conan',
    name: 'كونان',
    description: 'ألغاز الجريمة وحلول المحقق',
    glyph: '🕵️',
    gradient: 'from-white to-white',
  },
  {
    id: 'movie-posters',
    name: 'بوسترات أفلام ومسلسلات',
    description: 'تعرّف على العمل من البوستر',
    glyph: '🎬',
    gradient: 'from-white to-white',
  },
  {
    id: 'anime-posters',
    name: 'بوسترات أنمي',
    description: 'شخصيات وأعمال الأنمي',
    glyph: '🌸',
    gradient: 'from-white to-white',
  },
  {
    id: 'game-posters',
    name: 'بوسترات ألعاب',
    description: 'أشهر الألعاب الإلكترونية',
    glyph: '🎮',
    gradient: 'from-white to-white',
  },
  {
    id: 'football',
    name: 'كرة القدم',
    description: 'نجوم وأندية وإنجازات',
    glyph: '⚽',
    gradient: 'from-white to-white',
  },
  {
    id: 'saudi-league',
    name: 'الدوري السعودي',
    description: 'فرسان الشمال والنجوم المحليون',
    glyph: '🇸🇦',
    gradient: 'from-white to-white',
  },
  {
    id: 'wrestling',
    name: 'المصارعة',
    description: 'نجوم الحلبات والبطولات',
    glyph: '🤼',
    gradient: 'from-white to-white',
  },
  {
    id: 'order-events',
    name: 'رتب الأحداث',
    description: 'رتّب الأحداث حسب تسلسلها الزمني',
    glyph: '🔢',
    gradient: 'from-white to-white',
  },
  {
    id: 'story-says',
    name: 'القصة تقول',
    description: 'أكمل القصة أو خمّن نهايتها',
    glyph: '📖',
    gradient: 'from-white to-white',
  },
  {
    id: 'guess-image',
    name: 'خمن الصورة',
    description: 'اعرف الإجابة من الصورة',
    glyph: '🖼️',
    gradient: 'from-white to-white',
  },
  {
    id: 'general',
    name: 'أسئلة عامة',
    description: 'معلومات عامة متنوعة',
    glyph: '🧠',
    gradient: 'from-white to-white',
  },
  {
    id: 'friends',
    name: 'فريندز',
    description: 'أسئلة عن الأصدقاء أنفسهم',
    glyph: '👥',
    gradient: 'from-white to-white',
  },
  {
    id: 'who-celebrity',
    name: 'مين المشهور',
    description: 'تعرّف على المشهور من الوصف',
    glyph: '🌟',
    gradient: 'from-white to-white',
  },
  {
    id: 'guess-celebration',
    name: 'خمن احتفالية اللاعب',
    description: 'اعرف اللاعب من احتفاله',
    glyph: '🎉',
    gradient: 'from-white to-white',
  },
  {
    id: 'guess-voice',
    name: 'خمن اللاعب من صوته',
    description: 'استمع وخمّن صاحب الصوت',
    glyph: '🎙️',
    gradient: 'from-white to-white',
  },
];

export const CATEGORY_MAP: Record<string, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
);

/** The exact number of categories a match requires. */
export const REQUIRED_CATEGORY_COUNT = 6;

/** Point values available on the game board, shown on both team sides. */
export const POINT_VALUES: PointValue[] = [250, 500, 750];

/**
 * Predefined team colors. Players pick one color per team on the Teams page.
 * The `hsl` string is consumed directly by inline styles so it stays in sync
 * with the brand palette without hardcoding hex values.
 */
export const TEAM_COLORS: TeamColor[] = [
  {
    id: 'purple',
    name: 'بنفسجي',
    hsl: '271 91% 65%',
    gradient: 'from-white to-white',
  },
  {
    id: 'blue',
    name: 'أزرق',
    hsl: '224 76% 48%',
    gradient: 'from-white to-white',
  },
  {
    id: 'emerald',
    name: 'أخضر',
    hsl: '152 76% 46%',
    gradient: 'from-white to-white',
  },
  {
    id: 'rose',
    name: 'وردي',
    hsl: '337 79% 43%',
    gradient: 'from-white to-white',
  },
  {
    id: 'amber',
    name: 'ذهبي',
    hsl: '38 92% 50%',
    gradient: 'from-white to-white',
  },
  {
    id: 'cyan',
    name: 'فيروزي',
    hsl: '189 94% 55%',
    gradient: 'from-white to-white',
  },
];

export const TEAM_COLOR_MAP: Record<string, TeamColor> = Object.fromEntries(
  TEAM_COLORS.map((c) => [c.id, c])
);

/** The two default team slots shown on the Teams page. */
export const DEFAULT_TEAM_NAMES: [string, string] = ['الفريق الأول', 'الفريق الثاني'];
