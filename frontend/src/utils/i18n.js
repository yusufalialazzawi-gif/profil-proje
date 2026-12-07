/**
 * i18n.js — Complete trilingual (Arabic / English / Turkish) UI & category dictionary.
 * Ensures zero untranslated strings across RTL ('ar') and LTR ('en', 'tr') modes.
 */

export const LANGUAGES = [
  { code: 'ar', label: 'العربية', short: 'AR', dir: 'rtl' },
  { code: 'en', label: 'English', short: 'EN', dir: 'ltr' },
  { code: 'tr', label: 'Türkçe', short: 'TR', dir: 'ltr' },
];

export function pickLang(language, ar, en, tr) {
  if (language === 'ar') return ar;
  if (language === 'tr') return tr;
  return en;
}

const VIDEO_CATEGORY_MAP = {
  'الموشن جرافيك والإعلانات': {
    ar: 'الموشن جرافيك والإعلانات',
    en: 'Motion Graphics & Ads',
    tr: 'Hareketli Grafik & Reklam',
  },
  'تطوير المواقع': {
    ar: 'تطوير المواقع',
    en: 'Web Development',
    tr: 'Web Geliştirme',
  },
  'الذكاء الاصطناعي والبرمجة': {
    ar: 'الذكاء الاصطناعي والبرمجة',
    en: 'AI & Programming',
    tr: 'Yapay Zeka & Yazılım',
  },
  'البنية التحتية والاستضافة': {
    ar: 'البنية التحتية والاستضافة',
    en: 'Cloud & Hosting',
    tr: 'Altyapı & Hosting',
  },
  'استراتيجيات ونصائح': {
    ar: 'استراتيجيات ونصائح',
    en: 'Strategy & Insights',
    tr: 'Strateji & İpuçları',
  },
  // Subcategories
  'إعلانات تجارية': { ar: 'إعلانات تجارية', en: 'Commercial Ads', tr: 'Ticari Reklamlar' },
  'خرائط ورسوم بيانات': { ar: 'خرائط ورسوم بيانات', en: 'Maps & Data Viz', tr: 'Harita & Veri Görselleştirme' },
  'مونتاج ريلز': { ar: 'مونتاج ريلز', en: 'Reels Editing', tr: 'Reels Kurgusu' },
  'صناعة المحتوى': { ar: 'صناعة المحتوى', en: 'Content Creation', tr: 'İçerik Üretimi' },
  'عروض ومشاريع': { ar: 'عروض ومشاريع', en: 'Project Showcases', tr: 'Proje Tanıtımları' },
  'أدلة تعليمية': { ar: 'أدلة تعليمية', en: 'Educational Guides', tr: 'Eğitim Rehberleri' },
  'الأداء والسرعة': { ar: 'الأداء والسرعة', en: 'Speed & Performance', tr: 'Hız & Performans' },
  'إطلاق المشاريع': { ar: 'إطلاق المشاريع', en: 'Project Launch', tr: 'Proje Başlatma' },
  'أخطاء شائعة': { ar: 'أخطاء شائعة', en: 'Common Pitfalls', tr: 'Yaygın Hatalar' },
  'التسويق والنمو': { ar: 'التسويق والنمو', en: 'Growth & Marketing', tr: 'Pazarlama & Büyüme' },
  'الاستضافة والنطاقات': { ar: 'الاستضافة والنطاقات', en: 'Hosting & Domains', tr: 'Hosting & Alan Adı' },
  'خارطة تعلم': { ar: 'خارطة تعلم', en: 'Learning Roadmap', tr: 'Öğrenme Yol Haritası' },
  'شروحات بصرية': { ar: 'شروحات بصرية', en: 'Visual Explainers', tr: 'Görsel Anlatımlar' },
  'الخوادم ومراكز البيانات': { ar: 'الخوادم ومراكز البيانات', en: 'Servers & Data Centers', tr: 'Sunucu & Veri Merkezleri' },
};

export function translateVideoCategory(rawLabel, language = 'ar') {
  if (!rawLabel) return '';
  const entry = VIDEO_CATEGORY_MAP[rawLabel.trim()];
  if (entry) return entry[language] || entry.en;
  return rawLabel;
}

const PROJECT_SKILL_CATEGORY_MAP = {
  All: { ar: 'الكل', en: 'All', tr: 'Tümü' },
  Web: { ar: 'مواقع الويب', en: 'Web', tr: 'Web' },
  'Full-Stack': { ar: 'تطبيقات متكاملة', en: 'Full-Stack', tr: 'Full-Stack' },
  Video: { ar: 'فيديو وموشن', en: 'Video & Motion', tr: 'Video & Kurgu' },
  Presentation: { ar: 'عروض تقديمية', en: 'Presentations', tr: 'Sunum' },
  Frontend: { ar: 'الواجهات الأمامية', en: 'Frontend', tr: 'Ön Yüz (Frontend)' },
  Backend: { ar: 'الواجهات الخلفية', en: 'Backend', tr: 'Arka Yüz (Backend)' },
  Database: { ar: 'قواعد البيانات', en: 'Database', tr: 'Veritabanı' },
  Tools: { ar: 'الأدوات والتصميم', en: 'Tools & Design', tr: 'Araçlar & Tasarım' },
  'Video Editing': { ar: 'المونتاج والموشن', en: 'Video Editing', tr: 'Video Kurgu' },
  Other: { ar: 'أخرى', en: 'Other', tr: 'Diğer' },
};

export function translateCategoryChip(cat, language = 'ar') {
  const entry = PROJECT_SKILL_CATEGORY_MAP[cat];
  if (entry) return entry[language] || cat;
  return cat;
}

const SKILL_NAME_MAP = {
  'Video Editing (Shorts & Long)': {
    ar: 'مونتاج الفيديوهات الطويلة والريلز',
    en: 'Video Editing (Reels & Long-Form)',
    tr: 'Video Kurgu (Kısa & Uzun Format)',
  },
  'Video Editing without Music': {
    ar: 'مونتاج ومؤثرات صوتية (بدون موسيقى)',
    en: 'Music-Free Video & Sound Design',
    tr: 'Müziksiz Video & Ses Tasarımı',
  },
  'Presentation Slide Design': {
    ar: 'تصميم العروض التقديمية والشرائح',
    en: 'Presentation & Slide Design',
    tr: 'Sunum & Slayt Tasarımı',
  },
  'HTML5 & Vanilla CSS': {
    ar: 'HTML5 & CSS3 الحديث',
    en: 'HTML5 & Modern CSS',
    tr: 'HTML5 & Modern CSS',
  },
  'Git & Version Control': {
    ar: 'Git وإدارة الإصدارات',
    en: 'Git & Version Control',
    tr: 'Git & Versiyon Kontrolü',
  },
};

export function translateSkillName(name, language = 'ar') {
  const entry = SKILL_NAME_MAP[name];
  if (entry) return entry[language] || name;
  return name;
}
