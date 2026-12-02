import React, { useState } from 'react';
import { PageRoute } from '../types';
import { 
  FileText, BookOpen, Edit3, Calendar, 
  Calculator, Layers, MapPin, BookMarked, 
  Scale, Search, SlidersHorizontal,
  ChevronRight, ArrowRight, ArrowUpRight, ShieldCheck, Download,
  Phone, QrCode, Clock, HelpCircle,
  MessageCircle, ExternalLink, Award, Check, BadgeCheck, X,
  Zap, Compass, Landmark, Lightbulb, Cpu, FolderOpen, Info,
  RefreshCw, FileSpreadsheet, Eye, Printer, Lock, User
} from '../components/icons/XmlIcons';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { DynamicAppsShowcase } from '../components/DynamicAppsShowcase';

interface FeaturesPageProps {
  onNavigate: (route: PageRoute) => void;
}

interface FeatureItemData {
  id: string;
  title: string;
  category: string;
  description: string;
  badge?: 'Popular' | 'New';
  themeColor: 'red' | 'blue' | 'emerald' | 'purple' | 'amber' | 'rose' | 'teal' | 'indigo' | 'cyan';
  icon: any;
  tags: string[];
}

export const FeaturesPage: React.FC<FeaturesPageProps> = ({ onNavigate }) => {
  const { pick } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeModalFeature, setActiveModalFeature] = useState<FeatureItemData | null>(null);

  const filterCategories = [
    { key: 'All', label: pick('All', 'सभी', 'সব'), icon: Layers },
    { key: 'Legal Utilities', label: pick('Legal Utilities', 'विधिक सेवाएं', 'আইনি সেবা'), icon: Scale },
    { key: 'Calculators & Converters', label: pick('Calculators & Converters', 'कैलकुलेटर व कन्वर्टर', 'ক্যালকুলেটর ও কনভার্টার'), icon: Calculator },
    { key: 'Learning & Reference', label: pick('Learning & Reference', 'अध्ययन व संदर्भ', 'অধ্যয়ন ও রেফারেন্স'), icon: BookOpen },
    { key: 'PDF & Files', label: pick('PDF & Files', 'PDF व फाइलें', 'PDF ও ফাইল'), icon: FileText },
    { key: 'Productivity', label: pick('Productivity', 'प्रोडक्टिविटी', 'প্রোডাক্টিভিটি'), icon: Cpu },
    { key: 'Daily Tools', label: pick('Daily Tools', 'दैनिक टूल्स', 'দৈনন্দিন টুলস'), icon: Lightbulb },
    { key: 'Government', label: pick('Government', 'सरकारी पोर्टल', 'সরকারি পোর্টাল'), icon: Landmark },
  ];

  // Comprehensive 22+ features dataset designed to match image
  const featuresList: FeatureItemData[] = [
    {
      id: 'f-calendar',
      title: 'कैलेंडर एवं पंचांग (Calendar & Panchang)',
      category: 'Legal Utilities',
      description: 'महत्वपूर्ण तिथियों, कानूनी छुट्टियों और पारंपरिक पंचांगों को ट्रैक करें।',
      badge: 'Popular',
      themeColor: 'blue',
      icon: Calendar,
      tags: ['• कानूनी छुट्टियां', 'धार्मिक पंचांग', 'न्यायालय अवकाश', '+1']
    },
    {
      id: 'f-pdf-workspace',
      title: 'पीडीएफ वर्कस्पेस (PDF Workspace)',
      category: 'PDF & Files',
      description: 'पीडीएफ मर्ज करें, स्प्लिट करें, फाइल साइज कम करें और फॉर्मेट बदलें।',
      badge: 'Popular',
      themeColor: 'blue',
      icon: FileText,
      tags: ['मर्ज और स्प्लिट', 'कंप्रेस पीडीएफ', 'फॉर्मेट बदलें', '+2']
    },
    {
      id: 'f-document-hub',
      title: 'दस्तावेज़ हब (Document Hub)',
      category: 'PDF & Files',
      description: 'कानूनी ड्राफ्ट, टेम्पलेट और केस फाइलों के लिए एक सुरक्षित तिजोरी।',
      badge: 'Popular',
      themeColor: 'emerald',
      icon: Layers,
      tags: ['केंद्रीकृत भंडारण', 'तैयार टेम्पलेट', 'केस फाइल', '+1']
    },
    {
      id: 'f-text-tools',
      title: 'टेक्स्ट टूल्स (Text Tools)',
      category: 'Legal Utilities',
      description: 'टेक्स्ट फॉर्मेटिंग, केस-कन्वर्ट और वर्ड काउंटिंग के लिए त्वरित टूल्स।',
      badge: 'New',
      themeColor: 'purple',
      icon: Edit3,
      tags: ['फॉर्मेटिंग', 'केस-कन्वर्ट', 'वर्ड काउंट', '+1']
    },
    {
      id: 'f-case-diary',
      title: 'केस डायरी (Case Diary)',
      category: 'Legal Utilities',
      description: 'सुनवाई की तारीखों को ट्रैक करने और क्लाइंट रिकॉर्ड बनाए रखने के लिए स्मार्ट डायरी।',
      themeColor: 'amber',
      icon: FolderOpen,
      tags: ['तारीख ट्रैकिंग', 'क्लाइंट रिकॉर्ड', 'नोट्स', '+1']
    },
    {
      id: 'f-info-vault',
      title: 'सूचना तिजोरी (Info Vault)',
      category: 'Legal Utilities',
      description: 'महत्वपूर्ण कानूनी जानकारी, नोट्स और रेफरेंस एक स्थान पर।',
      themeColor: 'rose',
      icon: Info,
      tags: ['कानूनी नोट्स', 'रेफरेंस लिंक', 'त्वरित खोज', '+1']
    },
    {
      id: 'f-calculators',
      title: 'कैलकुलेटर (Calculators)',
      category: 'Calculators & Converters',
      description: 'ब्याज, कोर्ट फीस, स्टैम्प ड्यूटी और दैनिक वित्तीय गणना आसानी से करें।',
      badge: 'Popular',
      themeColor: 'teal',
      icon: Calculator,
      tags: ['साधारण ब्याज', 'कोर्ट फीस', 'ईएमआई', '+2']
    },
    {
      id: 'f-converters',
      title: 'कन्वर्टर (Converters)',
      category: 'Calculators & Converters',
      description: 'बीघा, कट्ठा, एकड़, हेक्टेयर और सभी क्षेत्रीय भूमि क्षेत्रफल का सटीक रूपांतरण।',
      themeColor: 'blue',
      icon: RefreshCw,
      tags: ['बीघा-एकड़', 'क्षेत्रीय इकाइयाँ', 'लंबाई-क्षेत्रफल', '+1']
    },
    {
      id: 'f-learning-hub',
      title: 'कानूनी अध्ययन (Learning Hub)',
      category: 'Learning & Reference',
      description: 'भारतीय संविधान, प्रमुख न्यायिक सिद्धांत, लीगल शब्दावली एवं विधिक क्विज़।',
      badge: 'Popular',
      themeColor: 'purple',
      icon: BookOpen,
      tags: ['संविधान', 'कानूनी शब्दावली', 'लीगल क्विज़', '+2']
    },
    {
      id: 'f-landmark-judgments',
      title: 'लैंडमार्क निर्णय (Landmark Judgments)',
      category: 'Learning & Reference',
      description: 'सुप्रीम कोर्ट के ऐतिहासिक फैसलों और साइटेशन्स का सार-संक्षेप।',
      themeColor: 'amber',
      icon: Scale,
      tags: ['सुप्रीम कोर्ट', 'ऐतिहासिक निर्णय', 'हेडनोट्स', '+1']
    },
    {
      id: 'f-rti-generator',
      title: 'आरटीआई जनरेटर (RTI Generator)',
      category: 'Government',
      description: 'विभिन्न सरकारी विभागों के लिए सटीक आरटीआई आवेदन प्रारूप तैयार करें।',
      themeColor: 'cyan',
      icon: FileSpreadsheet,
      tags: ['आवेदन ड्राफ्ट', 'शुल्क विवरण', 'विभाग सूची', '+1']
    },
    {
      id: 'f-ecourts-portal',
      title: 'ई-कोर्ट पोर्टल (e-Courts Portal)',
      category: 'Government',
      description: 'डिस्ट्रिक्ट कोर्ट, हाईकोर्ट और सुप्रीम कोर्ट के केस स्टेटस की सीधी जाँच।',
      badge: 'Popular',
      themeColor: 'cyan',
      icon: Landmark,
      tags: ['केस स्टेटस', 'कॉज़ लिस्ट', 'आदेश कॉपी', '+2']
    },
    {
      id: 'f-direct-whatsapp',
      title: 'डायरेक्ट व्हाट्सएप (Direct WhatsApp)',
      category: 'Daily Tools',
      description: 'बिना नंबर सेव किए तुरंत क्लाइंट या एडवोकेट से व्हाट्सएप पर संपर्क करें।',
      themeColor: 'emerald',
      icon: MessageCircle,
      tags: ['नंबर सेव नहीं', 'क्विक चैट', 'दस्तावेज़ शेयर', '+1']
    },
    {
      id: 'f-qr-tools',
      title: 'क्यूआर और बारकोड (QR & Barcode)',
      category: 'Daily Tools',
      description: 'केस फाइलों, क्लाइंट प्रोफाइल्स और आधिकारिक दस्तावेजों के लिए क्यूआर स्कैनर।',
      themeColor: 'teal',
      icon: QrCode,
      tags: ['स्कैनर', 'क्यूआर जनरेटर', 'फाइल लिंकिंग', '+1']
    },

    {
      id: 'f-legal-drafts',
      title: 'कानूनी ड्राफ्ट्स (Legal Drafts)',
      category: 'Productivity',
      description: 'नोटिस, एफिडेविट, वकालतनामा और विभिन्न अनुबंधों के रेडी-टू-यूज़ टेम्पलेट्स।',
      badge: 'Popular',
      themeColor: 'purple',
      icon: Edit3,
      tags: ['वकालतनामा', 'एफिडेविट', 'नोटिस प्रारूप', '+4']
    },
    {
      id: 'f-client-vault',
      title: 'क्लाइंट रिकॉर्ड मैनेजर (Client Records)',
      category: 'Productivity',
      description: 'क्लाइंट्स के संपर्क, केस हिस्ट्री, वकालतनामा और भुगतान स्थिति सुरक्षित रखें।',
      themeColor: 'blue',
      icon: FolderOpen,
      tags: ['क्लाइंट हिस्ट्री', 'पेमेंट रिकॉर्ड', 'सुरक्षित फाइलें', '+1']
    },
  ];

  // Helper styles based on color
  const getColorStyles = (color: FeatureItemData['themeColor']) => {
    switch (color) {
      case 'red':
        return {
          iconBg: 'bg-red-500/10 text-red-600',
          badgeBg: 'bg-red-600 text-white',
          catBg: 'bg-red-500/10 text-red-600 border-red-500/20',
          btnBg: 'bg-red-500/10 text-red-600 group-hover:bg-red-600 group-hover:text-white',
          hoverBorder: 'hover:border-red-500/40',
        };
      case 'blue':
        return {
          iconBg: 'bg-[#E0F2FE] text-[#2563EB]',
          badgeBg: 'bg-[#2563EB] text-white',
          catBg: 'bg-[#E0F2FE] text-[#2563EB] border-sky-200',
          btnBg: 'bg-[#E0F2FE] text-[#2563EB] group-hover:bg-[#1DB96E] group-hover:text-white',
          hoverBorder: 'hover:border-[#1DB96E]/40',
        };
      case 'emerald':
        return {
          iconBg: 'bg-[#E8F8F0] text-[#16A34A]',
          badgeBg: 'bg-[#1DB96E] text-white',
          catBg: 'bg-[#E8F8F0] text-[#16A34A] border-emerald-200',
          btnBg: 'bg-[#E8F8F0] text-[#16A34A] group-hover:bg-[#1DB96E] group-hover:text-white',
          hoverBorder: 'hover:border-[#1DB96E]/40',
        };
      case 'purple':
        return {
          iconBg: 'bg-purple-100 text-[#7C3AED]',
          badgeBg: 'bg-purple-600 text-white',
          catBg: 'bg-purple-50 text-purple-700 border-purple-200/70',
          btnBg: 'bg-purple-100 text-purple-600 group-hover:bg-[#7C3AED] group-hover:text-white',
          hoverBorder: 'hover:border-purple-200',
        };
      case 'amber':
        return {
          iconBg: 'bg-amber-100 text-[#D97706]',
          badgeBg: 'bg-amber-600 text-white',
          catBg: 'bg-amber-50 text-amber-700 border-amber-200/70',
          btnBg: 'bg-amber-100 text-amber-600 group-hover:bg-[#D97706] group-hover:text-white',
          hoverBorder: 'hover:border-amber-200',
        };
      case 'rose':
        return {
          iconBg: 'bg-rose-100 text-[#E11D48]',
          badgeBg: 'bg-rose-600 text-white',
          catBg: 'bg-rose-50 text-rose-700 border-rose-200/70',
          btnBg: 'bg-rose-100 text-rose-600 group-hover:bg-[#E11D48] group-hover:text-white',
          hoverBorder: 'hover:border-rose-200',
        };
      case 'teal':
        return {
          iconBg: 'bg-teal-100 text-[#0D9488]',
          badgeBg: 'bg-teal-600 text-white',
          catBg: 'bg-teal-50 text-teal-700 border-teal-200/70',
          btnBg: 'bg-teal-100 text-teal-600 group-hover:bg-[#0D9488] group-hover:text-white',
          hoverBorder: 'hover:border-teal-200',
        };
      case 'cyan':
        return {
          iconBg: 'bg-cyan-100 text-[#0891B2]',
          badgeBg: 'bg-cyan-600 text-white',
          catBg: 'bg-cyan-50 text-cyan-700 border-cyan-200/70',
          btnBg: 'bg-cyan-100 text-cyan-600 group-hover:bg-[#0891B2] group-hover:text-white',
          hoverBorder: 'hover:border-cyan-200',
        };
      default:
        return {
          iconBg: 'bg-slate-100 text-slate-700',
          badgeBg: 'bg-slate-600 text-white',
          catBg: 'bg-slate-100 text-slate-700 border-slate-200',
          btnBg: 'bg-slate-100 text-slate-700 group-hover:bg-slate-800 group-hover:text-white',
          hoverBorder: 'hover:border-slate-300',
        };
    }
  };

  const filtered = featuresList.filter((f) => {
    const matchesCat = selectedCategory === 'All' || f.category === selectedCategory;
    const matchesQuery = 
      f.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesQuery;
  });

  return (
    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-28 space-y-8 sm:space-y-10 overflow-hidden text-[#111827]">
      {/* 1. HERO SECTION */}
      <section className="relative pt-1 pb-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-5 text-center sm:text-left flex flex-col items-center sm:items-start">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] text-xs font-bold tracking-wider uppercase shadow-2xs">
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>{pick('COMPLETE UTILITY SUITE', 'संपूर्ण यूटिलिटी सुइट', 'সম্পূর্ণ ইউটিলিটি স্যুইট')}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-[#111827] tracking-tight leading-[1.08]">
              {pick('Explore Smart Integrated', 'स्मार्ट इंटीग्रेटेड', 'স্মার্ট ইন্টিগ্রেটেড')}{' '}
              <span className="text-[#1DB96E]">{pick('Utilities', 'यूटिलिटी टूल्स देखें', 'ইউটিলিটি টুলস দেখুন')}</span>
            </h1>

            <p className="text-sm sm:text-base text-[#475569] font-medium max-w-xl leading-relaxed">
              {pick(
                'From instant PDF merging to regional land converters, examine all tools available inside the app.',
                'त्वरित PDF मर्जिंग से लेकर क्षेत्रीय भूमि कन्वर्टर तक, ऐप में उपलब्ध सभी स्मार्ट टूल्स देखें।',
                'তাৎক্ষণিক PDF মার্জিং থেকে শুরু করে আঞ্চলিক জমি কনভার্টার পর্যন্ত, অ্যাপের ভেতরের সকল টুলস দেখুন।'
              )}
            </p>

            {/* Search Bar */}
            <div className="flex items-center gap-3 w-full max-w-xl pt-2">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder={pick(
                    'Search features (e.g. Case Diary, Bigha, PDF, Calculator...)',
                    'सुविधा खोजें (जैसे Case Diary, बीघा, PDF, Calculator...)',
                    'ফিচার খুঁজুন (যেমন Case Diary, বিঘা, PDF, ক্যালকুলেটর...)'
                  )}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white border border-slate-200 text-sm text-[#111827] placeholder-[#94A3B8] shadow-2xs focus:border-[#1DB96E] outline-none transition-all"
                />
              </div>
              <button
                onClick={() => setSelectedCategory('All')}
                className="p-3.5 rounded-2xl bg-white border border-slate-200 text-[#334155] hover:text-[#16A34A] hover:border-emerald-300 shadow-2xs transition-all cursor-pointer flex items-center justify-center shrink-0"
                title={pick('Reset / Show All Filters', 'फ़िल्टर रीसेट करें', 'ফিল্টার রিসেট করুন')}
              >
                <SlidersHorizontal className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Right Column: 3D Angled Phone */}
          <div className="lg:col-span-5 relative flex justify-center items-center py-4">
            <div className="hidden sm:block absolute top-2 left-2 sm:left-4 z-20 transform -rotate-6">
              <span className="font-serif italic font-extrabold text-base sm:text-lg text-[#111827] block">
                Your Complete
              </span>
              <span className="font-serif italic font-extrabold text-lg sm:text-xl text-[#16A34A] block -mt-1">
                Legal Companion
              </span>
              <svg className="w-28 h-5 text-[#1DB96E]" viewBox="0 0 100 20" fill="none">
                <path d="M5 5 Q 50 18, 95 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>

            <div className="hidden sm:block absolute bottom-2 right-2 sm:right-4 z-20 transform rotate-6 text-right">
              <span className="font-serif italic font-extrabold text-sm sm:text-base text-[#111827] block">
                One App
              </span>
              <span className="font-serif italic font-extrabold text-base sm:text-lg text-[#16A34A] block -mt-1">
                Many Possibilities
              </span>
              <svg className="w-20 h-6 text-[#1DB96E] ml-auto" viewBox="0 0 80 20" fill="none">
                <path d="M10 15 Q 40 5, 70 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M65 8 L 72 12 L 67 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>

            <motion.div
              initial={{ rotate: 8, y: 0 }}
              animate={{ rotate: [7, 9, 7], y: [-3, 3, -3] }}
              transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
              className="relative w-[210px] sm:w-[230px] h-[430px] sm:h-[470px] rounded-[2.8rem] bg-gradient-to-b from-slate-800 via-slate-900 to-black p-[6px] shadow-[0_25px_50px_-12px_rgba(15,23,42,0.3)] border border-slate-700/80 z-10"
            >
              <div className="relative w-full h-full rounded-[2.4rem] overflow-hidden bg-slate-950 flex flex-col">
                <div className="absolute top-2 left-1/2 -translate-x-1/2 z-30 w-3 h-3 rounded-full bg-black border border-slate-800" />
                <div className="flex items-center justify-between px-5 pt-2.5 text-[9px] font-bold text-slate-300 z-20">
                  <span>9:41</span>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-1.5 rounded-2xs bg-slate-300" />
                  </div>
                </div>

                <div className="p-3.5 pt-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <img src="/icons/less-legal-app.png" alt="Logo" className="w-6 h-6 rounded-md object-cover" />
                      <span className="text-[11px] font-black text-white">Less Legal</span>
                    </div>
                    <div className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div className="rounded-2xl bg-gradient-to-br from-slate-800 via-slate-900 to-black border border-white/10 p-3 text-center space-y-1">
                    <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shadow-xs">
                      <Scale className="w-6 h-6" />
                    </div>
                    <div className="text-[11px] font-extrabold text-white">Knowledge • Tools</div>
                    <div className="text-[9px] font-bold text-emerald-300">Simpler Life</div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    <div className="rounded-xl bg-emerald-950/50 border border-emerald-500/30 p-2 flex flex-col items-center gap-1">
                      <BookOpen className="w-4 h-4 text-emerald-400" />
                      <span className="text-[8px] font-bold text-emerald-200">Case Diary</span>
                    </div>
                    <div className="rounded-xl bg-green-950/50 border border-green-500/30 p-2 flex flex-col items-center gap-1">
                      <FileText className="w-4 h-4 text-green-400" />
                      <span className="text-[8px] font-bold text-green-200">PDF Tools</span>
                    </div>
                    <div className="rounded-xl bg-amber-950/50 border border-amber-500/30 p-2 flex flex-col items-center gap-1">
                      <Calculator className="w-4 h-4 text-amber-400" />
                      <span className="text-[8px] font-bold text-amber-200">Calculator</span>
                    </div>
                  </div>
                </div>

                <div 
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.02) 40%, transparent 60%)',
                  }}
                />
                <div className="mt-auto mb-1.5 mx-auto w-16 h-1 rounded-full bg-white/40" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORY PILLS MARQUEE */}
      <section className="relative z-10 w-full overflow-hidden py-1.5 rounded-2xl bg-white border border-slate-200/85 shadow-2xs">
        <div className="relative w-full overflow-hidden select-none mask-edges-x">
          <div className="flex w-max animate-marquee-left pause-on-hover gap-3 whitespace-nowrap py-1 px-2">
            {[...filterCategories, ...filterCategories].map((cat, index) => {
              const isActive = selectedCategory === cat.key;
              const Icon = cat.icon;
              return (
                <button
                  key={`${cat.key}-${index}`}
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer shrink-0 border ${
                    isActive
                      ? 'bg-[#1DB96E] text-white border-[#1DB96E] shadow-xs'
                      : 'bg-[#F8FAFC] text-[#334155] border-slate-200 hover:border-emerald-300 hover:text-[#16A34A]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-[#1DB96E]'}`} />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. EDITORIAL BULLETIN LIST */}
      <section className="relative z-10">
        <div className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.04)] divide-y divide-slate-100 max-w-5xl mx-auto px-5 sm:px-7">
          <AnimatePresence>
            {filtered.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                whileHover={{ x: 4 }}
                onClick={() => setActiveModalFeature(item)}
                className="py-4 sm:py-5 flex items-start gap-4 cursor-pointer group transition-colors"
              >
                <span className="mt-1.5 w-[3px] h-5 rounded-full bg-[#1DB96E] shrink-0" />

                <div className="flex-1 space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#111827] group-hover:text-[#16A34A] transition-colors leading-snug">
                      {item.title}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[10px] font-bold uppercase tracking-wider shrink-0 self-start sm:self-auto">
                      {item.category}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed font-normal">
                    {item.description}
                  </p>
                </div>

                <div className="shrink-0 self-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="w-4 h-4 text-[#1DB96E]" />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 mod-card p-8 max-w-5xl mx-auto mt-4">
            <p className="text-base font-bold text-[#111827]">
              {pick('No tools found', 'कोई परिणाम नहीं मिला', 'কোনো ফলাফল পাওয়া যায়নি')}
            </p>
            <button
              onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
              className="mt-3 px-4 py-2 rounded-full bg-[#1DB96E] hover:bg-[#16A34A] text-white text-xs font-bold cursor-pointer shadow-xs transition-all"
            >
              {pick('Reset filters', 'फ़िल्टर रीसेट करें', 'ফিল্টার রিসেট করুন')}
            </button>
          </div>
        )}
      </section>

      {/* 4. MODAL FOR TOOL DETAILS */}
      <AnimatePresence>
        {activeModalFeature && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-8 space-y-5 text-left"
            >
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#E0F2FE] text-[#2563EB]">
                  {activeModalFeature.category}
                </span>
                <button
                  onClick={() => setActiveModalFeature(null)}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full bg-slate-100 text-[#64748B] hover:text-[#111827] flex items-center justify-center font-bold cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-xl font-extrabold text-[#111827]">
                  {activeModalFeature.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {activeModalFeature.description}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#ECFDF5] border border-emerald-200 space-y-2 text-xs text-[#15803D]">
                <div className="font-extrabold flex items-center gap-1.5 text-[#16A34A]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Less Legal Android App Tool</span>
                </div>
                <p>
                  {pick(
                    'This utility works securely and offline inside the Less Legal Android app. Download the app to access it on your phone.',
                    'यह सुविधा Less Legal मोबाइल ऐप में पूरी तरह ऑफ़लाइन व सुरक्षित रूप से उपलब्ध है। इसे अपने फ़ोन में तुरंत एक्सेस करने के लिए ऐप डाउनलोड करें।',
                    'এই সুবিধাটি Less Legal মোবাইল অ্যাপে সম্পূর্ণ অফলাইন এবং নিরাপদভাবে উপলব্ধ। ফোনে ব্যবহার করতে অ্যাপটি ডাউনলোড করুন।'
                  )}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={() => {
                    setActiveModalFeature(null);
                    onNavigate('download');
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>{pick('Download App to Use', 'ऐप डाउनलोड करें', 'অ্যাপ ডাউনলোড করুন')}</span>
                </button>
                <button
                  onClick={() => setActiveModalFeature(null)}
                  className="py-3 px-5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[#334155] font-bold text-sm hover:bg-slate-100 cursor-pointer"
                >
                  {pick('Close', 'बंद करें', 'বন্ধ করুন')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Dynamic Apps & Tools Showcase */}
      <DynamicAppsShowcase onNavigate={onNavigate} />

      {/* 5. APP COMPLIANCE & LEGAL BOTTOM BAR */}
      <section className="pt-4">
        <div className="mod-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="text-xs font-bold text-[#16A34A] uppercase tracking-wider">
                {pick('Less Legal Official Utility Suite', 'Less Legal आधिकारिक यूटिलिटी सुइट', 'Less Legal অফিসিয়াল ইউটিলিটি স্যুইট')}
              </div>
              <div className="font-display text-sm font-bold text-[#111827]">
                {pick(
                  'All Smart Tools Verified & Maintained by Less Creation',
                  'Less Creation द्वारा सत्यापित व अनुरक्षित सभी स्मार्ट टूल्स',
                  'Less Creation দ্বারা যাচাইকৃত ও পরিচালিত সকল স্মার্ট টুলস'
                )}
              </div>
            </div>
            <span className="text-[11px] font-mono text-[#2563EB] bg-[#E0F2FE] px-2.5 py-1 rounded-lg font-semibold">
              com.lesslegal.app
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-bold text-[#475569]">
            <button
              onClick={() => onNavigate('app-privacy')}
              className="hover:text-[#16A34A] transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>{pick('Privacy Policy', 'गोपनीयता नीति', 'গোপনীয়তা নীতি')}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#1DB96E]" />
            </button>
            <button
              onClick={() => onNavigate('app-delete-account')}
              className="text-red-600 hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>{pick('Delete Account & Data', 'खाता और डेटा हटाएं', 'অ্যাকাউন্ট ও ডেটা মুছুন')}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-red-600" />
            </button>
            <button
              onClick={() => onNavigate('terms')}
              className="hover:text-[#111827] transition-colors cursor-pointer"
            >
              {pick('Terms & Conditions', 'नियम और शर्तें', 'শর্তাবলী')}
            </button>
            <button
              onClick={() => onNavigate('refund')}
              className="hover:text-[#111827] transition-colors cursor-pointer"
            >
              {pick('Refund Policy', 'धनवापसी नीति', 'রিফান্ড নীতি')}
            </button>
            <button
              onClick={() => onNavigate('disclaimer')}
              className="hover:text-[#111827] transition-colors cursor-pointer"
            >
              {pick('Disclaimer', 'अस्वीकरण', 'দাবিত্যাগ')}
            </button>
          </div>
        </div>
      </section>

    </div>
  );
};
