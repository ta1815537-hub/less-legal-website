import { FestivalThemeId } from './adminStorage';

export interface FestivalPresetMeta {
  id: FestivalThemeId;
  nameHi: string;
  nameEn: string;
  nameBn: string;
  taglineHi: string;
  taglineEn: string;
  taglineBn: string;
  elementsDescHi: string;
  elementsDescEn: string;
  primaryColor: string;
  secondaryColor: string;
  accentGradient: string;
  pillBg: string;
  pillText: string;
  pillBorder: string;
}

export const FESTIVAL_PRESETS: Record<FestivalThemeId, FestivalPresetMeta> = {
  none: {
    id: 'none',
    nameHi: 'सामान्य थीम (Normal)',
    nameEn: 'Normal / Default Theme',
    nameBn: 'সাধারণ থিম (Normal)',
    taglineHi: 'मानक मिंट-एमरल्ड सुरक्षित विधिक थीम',
    taglineEn: 'Standard Mint-Emerald Legal Platform Theme',
    taglineBn: 'স্ট্যান্ডার্ড মিন্ট-এমেরাল্ড আইনি থিম',
    elementsDescHi: 'कोई अतिरिक्त उत्सव एनीमेशन नहीं',
    elementsDescEn: 'Clean standard look without festival effects',
    primaryColor: '#1DB96E',
    secondaryColor: '#059669',
    accentGradient: 'from-[#1DB96E] via-[#10B981] to-[#059669]',
    pillBg: 'bg-[#ECFDF5]',
    pillText: 'text-[#065F46]',
    pillBorder: 'border-emerald-200',
  },
  diwali: {
    id: 'diwali',
    nameHi: 'दीपावली (Diwali)',
    nameEn: 'Diwali — Festival of Lights',
    nameBn: 'দীপাবলি (Diwali)',
    taglineHi: 'शुभ दीपावली — प्रकाश, न्याय एवं समृद्धि का पर्व',
    taglineEn: 'Happy Diwali — Wishing Light, Peace & Justice',
    taglineBn: 'শুভ দীপাবলি — আলো, ন্যায় ও সমৃদ্ধির উৎসব',
    elementsDescHi: 'उड़ते जलते दिये, कंदील, सुनहरे तारे व स्वर्णिम आभा',
    elementsDescEn: 'Flying glowing Diyas, Sky Lanterns & Golden Sparkles',
    primaryColor: '#F59E0B',
    secondaryColor: '#EA580C',
    accentGradient: 'from-[#F59E0B] via-[#EA580C] to-[#D97706]',
    pillBg: 'bg-amber-50',
    pillText: 'text-amber-900',
    pillBorder: 'border-amber-300',
  },
  christmas: {
    id: 'christmas',
    nameHi: 'क्रिसमस डे (Christmas)',
    nameEn: 'Merry Christmas Day',
    nameBn: 'বড়দিন (Christmas)',
    taglineHi: 'मैरी क्रिसमस — खुशियों, शांति और उपहारों का उत्सव',
    taglineEn: 'Merry Christmas — Joy, Peace & Festive Cheer',
    taglineBn: 'শুভ বড়দিন — আনন্দ, শান্তি ও উপহারের উৎসব',
    elementsDescHi: 'क्रिसमस पेड़, रंगीन गिफ्ट बॉक्स, घंटियाँ और गिरती बर्फ',
    elementsDescEn: 'Christmas Trees, Gift Boxes, Jingle Bells & Snowflakes',
    primaryColor: '#DC2626',
    secondaryColor: '#15803D',
    accentGradient: 'from-[#DC2626] via-[#16A34A] to-[#0EA5E9]',
    pillBg: 'bg-rose-50',
    pillText: 'text-rose-900',
    pillBorder: 'border-rose-300',
  },
  holi: {
    id: 'holi',
    nameHi: 'होली (Festival of Colors)',
    nameEn: 'Happy Holi — Colors of Joy',
    nameBn: 'হোলি / দোলযাত্রা (Holi)',
    taglineHi: 'होली की हार्दिक शुभकामनाएं — रंग, प्रेम और सद्भाव का त्योहार',
    taglineEn: 'Happy Holi — Celebrating Colors, Harmony & Joy',
    taglineBn: 'শুভ দোলযাত্রা — রঙ, সম্প্রীতি ও আনন্দের উৎসব',
    elementsDescHi: 'उड़ते गुलाल, रंगीन छींटे, पिचकारी व रंग-बिरंगी आभा',
    elementsDescEn: 'Flying Gulal Clouds, Color Splashes & Festive Confetti',
    primaryColor: '#EC4899',
    secondaryColor: '#8B5CF6',
    accentGradient: 'from-[#EC4899] via-[#F59E0B] to-[#8B5CF6]',
    pillBg: 'bg-fuchsia-50',
    pillText: 'text-fuchsia-900',
    pillBorder: 'border-fuchsia-300',
  },
  navratri: {
    id: 'navratri',
    nameHi: 'नवरात्रि / दशहरा',
    nameEn: 'Navratri & Dussehra',
    nameBn: 'শারদীয় দুর্গোৎসব / নবরাত্রি',
    taglineHi: 'शुभ नवरात्रि एवं विजयादशमी — सत्य और शक्ति की विजय',
    taglineEn: 'Happy Navratri & Dussehra — Victory of Truth & Dharma',
    taglineBn: 'শুভ শারদীয়া — সত্য ও শক্তির জয়',
    elementsDescHi: 'पवित्र जलते दिये, कमल के फूल और गेंदा पुष्प वर्षा',
    elementsDescEn: 'Sacred Floating Diyas, Lotus & Marigold Petals',
    primaryColor: '#E11D48',
    secondaryColor: '#F59E0B',
    accentGradient: 'from-[#E11D48] via-[#F97316] to-[#F59E0B]',
    pillBg: 'bg-rose-50',
    pillText: 'text-rose-900',
    pillBorder: 'border-rose-300',
  },
  makar_sankranti: {
    id: 'makar_sankranti',
    nameHi: 'मकर संक्रांति / लोहड़ी',
    nameEn: 'Makar Sankranti & Kite Fest',
    nameBn: 'মকর সংক্রান্তি / পৌষ পার্বণ',
    taglineHi: 'मकर संक्रांति की शुभकामनाएं — ऊंची उड़ान और नई ऊर्जा का पर्व',
    taglineEn: 'Happy Makar Sankranti — Soaring Kites & Harvest Joy',
    taglineBn: 'শুভ মকর সংক্রান্তি — ঘুড়ি ও আনন্দের উৎসব',
    elementsDescHi: 'आसमान में उड़ती रंगीन पतंगें और सुनहरी सूर्य किरणें',
    elementsDescEn: 'Soaring Colorful Kites & Warm Harvest Sunbeams',
    primaryColor: '#0284C7',
    secondaryColor: '#F59E0B',
    accentGradient: 'from-[#0284C7] via-[#F59E0B] to-[#10B981]',
    pillBg: 'bg-sky-50',
    pillText: 'text-sky-900',
    pillBorder: 'border-sky-300',
  },
  national_day: {
    id: 'national_day',
    nameHi: '15 अगस्त / 26 जनवरी (राष्ट्रीय पर्व)',
    nameEn: 'Independence & Republic Day',
    nameBn: '১৫ আগস্ট / ২৬ জানুয়ারি (জাতীয় দিবস)',
    taglineHi: 'जय हिंद — भारतीय संविधान और राष्ट्रीय गौरव को नमन',
    taglineEn: 'Jai Hind — Saluting India, Constitution & Justice',
    taglineBn: 'জয় হিন্দ — ভারতীয় সংবিধান ও জাতীয় গৌরবকে প্রণাম',
    elementsDescHi: 'तिरंगा पुष्प वर्षा, केसरिया-सफेद-हरा रिबन और तारे',
    elementsDescEn: 'Tricolor Petals, Ribbons & National Celebration Stars',
    primaryColor: '#F97316',
    secondaryColor: '#16A34A',
    accentGradient: 'from-[#FF9933] via-[#3B82F6] to-[#138808]',
    pillBg: 'bg-orange-50',
    pillText: 'text-slate-900',
    pillBorder: 'border-orange-300',
  },
  eid: {
    id: 'eid',
    nameHi: 'ईद मुबारक (Eid Mubarak)',
    nameEn: 'Eid Mubarak Celebration',
    nameBn: 'ঈদ মোবারক (Eid Mubarak)',
    taglineHi: 'ईद मुबारक — शांति, भाईचारे और खुशियों की मुबारकबाद',
    taglineEn: 'Eid Mubarak — Peace, Brotherhood & Blessings',
    taglineBn: 'ঈদ মোবারক — শান্তি, ভ্রাতৃত্ব ও আনন্দের শুভেচ্ছা',
    elementsDescHi: 'सुनहरा चाँद, चमकते फानूस लालटेन और सितारे',
    elementsDescEn: 'Crescent Moons, Glowing Lanterns & Golden Stars',
    primaryColor: '#059669',
    secondaryColor: '#D97706',
    accentGradient: 'from-[#059669] via-[#10B981] to-[#D97706]',
    pillBg: 'bg-emerald-50',
    pillText: 'text-emerald-950',
    pillBorder: 'border-amber-300',
  },
};

export const FESTIVAL_LIST: FestivalPresetMeta[] = [
  FESTIVAL_PRESETS.none,
  FESTIVAL_PRESETS.diwali,
  FESTIVAL_PRESETS.christmas,
  FESTIVAL_PRESETS.holi,
  FESTIVAL_PRESETS.navratri,
  FESTIVAL_PRESETS.makar_sankranti,
  FESTIVAL_PRESETS.national_day,
  FESTIVAL_PRESETS.eid,
];
