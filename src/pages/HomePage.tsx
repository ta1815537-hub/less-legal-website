import React, { useState, useEffect, useMemo, useRef } from 'react';
import { PageRoute, ArticleSummary } from '../types';
import {
  ArrowRight, ArrowUpRight, BookOpen, ChevronRight,
  ChevronDown, Star, Send,
  CheckCircle2, Smartphone, ShieldCheck, Download,
  MessageSquare, X, Wrench, UserPlus, UserCheck,
  Crown, Info, Mail, Layers, Briefcase
} from '../components/icons/XmlIcons';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { articleService } from '../services/articleService';
import { adminStorage, UserStory, getDirectCloudImageUrl } from '../utils/adminStorage';
import { FounderProfileHeroBanner } from '../components/FounderProfileHeroBanner';
import { DynamicNoticeBoard } from '../components/DynamicNoticeBoard';
import { HomepageBannerCarousel } from '../components/HomepageBannerCarousel';
import { AdviceImpactDashboard } from '../components/AdviceImpactDashboard';
import { FlowPlate } from '../components/FlowPlate';
import { VipArticleLoader } from '../components/VipArticleLoader';

interface HomePageProps {
  onNavigate: (route: PageRoute, params?: any) => void;
  onOpenToolbox?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onOpenToolbox }) => {
  const { language, pick } = useLanguage();
  const isHindi = language === 'hi';
  const isBengali = language === 'bn';

  // User Stories State (linked to Firestore + Admin Dashboard without wiping other stories)
  const [userStories, setUserStories] = useState<UserStory[]>([]);
  const [selectedStoryModal, setSelectedStoryModal] = useState<UserStory | null>(null);
  const [showInlineStoryForm, setShowInlineStoryForm] = useState(false);
  const [storySubmittedMsg, setStorySubmittedMsg] = useState(false);
  const [isSubmittingStory, setIsSubmittingStory] = useState(false);
  const storyFormSectionRef = useRef<HTMLDivElement | null>(null);
  const [isStoryHovered, setIsStoryHovered] = useState(false);

  const [storyForm, setStoryForm] = useState({
    authorName: '',
    authorRole: '',
    city: '',
    rating: 5,
    story: ''
  });

  useEffect(() => {
    const unsub = adminStorage.listenUserStories((allStories) => {
      const approvedOnly = allStories.filter(s => s.status === 'approved');
      setUserStories(approvedOnly.length > 0 ? approvedOnly : adminStorage.getApprovedUserStories());
    });
    return () => unsub();
  }, []);

  // Infinite seamless train marquee items
  const marqueeStories = useMemo(() => {
    if (userStories.length === 0) return [];
    let list = [...userStories];
    while (list.length < 8) {
      list = [...list, ...userStories];
    }
    return [...list, ...list];
  }, [userStories]);

  const handleSubmitUserStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyForm.authorName.trim() || !storyForm.story.trim()) return;

    setIsSubmittingStory(true);
    try {
      await adminStorage.saveUserStory({
        authorName: storyForm.authorName.trim(),
        authorRole: storyForm.authorRole.trim() || pick('Citizen', 'नागरिक', 'নাগরিক'),
        city: storyForm.city.trim() || '',
        story: storyForm.story.trim(),
        rating: storyForm.rating
      });
      setStorySubmittedMsg(true);
      setStoryForm({
        authorName: '',
        authorRole: '',
        city: '',
        rating: 5,
        story: ''
      });
    } catch {
      // Handled gracefully
    } finally {
      setIsSubmittingStory(false);
    }
  };

  const handleOpenStoryForm = () => {
    setShowInlineStoryForm(prev => !prev);
    setStorySubmittedMsg(false);
    if (!showInlineStoryForm) {
      setTimeout(() => {
        storyFormSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
    }
  };

  // Real Firestore Editorial Articles (Single quota-cached subscription, zero fake articles)
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [articlesLoading, setArticlesLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const unsubscribe = articleService.subscribeToPublicSummaries((updated) => {
      if (isMounted) {
        setArticles(updated);
        setArticlesLoading(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const featuredArticle = articles[0];
  const recentArticles = articles.slice(1, 7);

  const formatArticleDate = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      const locale = isBengali ? 'bn-IN' : isHindi ? 'hi-IN' : 'en-US';
      return date.toLocaleDateString(locale, {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return isoString;
    }
  };

  // Knowledge Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const faqs = useMemo(() => [
    {
      q: pick(
        "What is the mission of Less Creation?",
        "लेस क्रिएशन का मुख्य उद्देश्य क्या है?",
        "লেস ক্রিয়েশনের মূল লক্ষ্য কী?"
      ),
      a: pick(
        "Less Creation is an official legal awareness and cyber defense platform founded by Advocate Anurag Gurauli, Allahabad High Court, providing statutory defense against online fraud and private on-device utilities.",
        "लेस क्रिएशन इलाहाबाद उच्च न्यायालय के अधिवक्ता अनुराग गुरौली द्वारा स्थापित एक आधिकारिक विधिक व साइबर सुरक्षा जागरूकता मंच है। इसका उद्देश्य नागरिकों को ऑनलाइन वित्तीय धोखाधड़ी और डिजिटल अरेस्ट से कानूनी सुरक्षा प्रदान करना तथा निजी ऑन-डिवाइस टूल्स उपलब्ध कराना है।",
        "লেস ক্রিয়েশন হল এলাহাবাদ হাইকোর্টের অ্যাডভোকেট অনুরাগ গুরৌলি প্রতিষ্ঠিত একটি অফিশিয়াল আইনি সচেতনতা ও সাইবার সুরক্ষা প্ল্যাটফর্ম, যা অনলাইন প্রতারণার বিরুদ্ধে আইনি সুরক্ষা এবং ব্যক্তিগত অন-ডিভাইস টুলস প্রদান করে।"
      )
    },
    {
      q: pick(
        "Are the tools private and safe to use?",
        "क्या यहाँ उपलब्ध टूल्स में मेरा डेटा सुरक्षित रहता है?",
        "এখানে থাকা টুলসগুলো কি নিরাপদ এবং ব্যক্তিগত?"
      ),
      a: pick(
        "Yes. Every document and calculation utility runs locally inside your browser so files never leave your device.",
        "जी हाँ, हमारे सभी टूल्स (PDF, इमेज, कैलकुलेटर, क्यूआर कोड) सीधे आपके ब्राउज़र में काम करते हैं। आपकी कोई भी फाइल सर्वर पर अपलोड नहीं होती।",
        "হ্যাঁ, আমাদের সমস্ত টুলস (PDF, ইমেজ, ক্যালকুলেটর, QR কোড) সরাসরি আপনার ব্রাউজারে কাজ করে। আপনার কোনো ফাইল সার্ভারে আপলোড হয় না।"
      )
    },
    {
      q: pick(
        "What immediate step should be taken in case of cyber fraud?",
        "साइबर अपराध या डिजिटल अरेस्ट की स्थिति में तुरंत क्या करें?",
        "সাইবার জালিয়াতি বা ডিজিটাল অ্যারেস্টের ক্ষেত্রে তাৎক্ষণিক কী করবেন?"
      ),
      a: pick(
        "Call the National Cyber Crime Helpline 1930 immediately or report the incident on cybercrime.gov.in.",
        "वित्तीय धोखाधड़ी होने पर तुरंत राष्ट्रीय साइबर हेल्पलाइन 1930 पर कॉल करें या cybercrime.gov.in पर शिकायत दर्ज करें।",
        "আর্থিক জালিয়াতি হলে অবিলম্বে জাতীয় সাইবার হেল্পলাইন ১৯৩০-এ কল করুন অথবা cybercrime.gov.in-এ অভিযোগ দায়ের করুন।"
      )
    }
  ], [pick]);

  return (
    <div className="flex flex-col overflow-x-clip transition-colors pb-6 sm:pb-8 bg-[#F7F9FB] text-[#111827]">

      {/* 1. CLEAN LIGHT HERO HEADER (FIRST ON HOMEPAGE) */}
      <section className="relative w-full bg-white text-[#111827] border-b border-slate-200/80 pt-4 sm:pt-6 pb-5 sm:pb-7 overflow-hidden">
        <div
          className="absolute inset-0 z-0 opacity-45 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 1.5px 1.5px, rgba(29, 185, 110, 0.16) 1.5px, transparent 0)',
            backgroundSize: '28px 28px'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-white/90 to-[#F7F9FB] pointer-events-none" />

        <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="grid grid-cols-[84px_minmax(0,1fr)_84px] sm:grid-cols-[126px_minmax(0,1fr)_126px] md:grid-cols-[144px_minmax(0,1fr)_144px] items-center gap-2 sm:gap-5 lg:gap-8">
            {/* Left Crest Frame: Bar Council of Uttar Pradesh (Clickable -> Official Website) */}
            <a
              href="https://upbarcouncil.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={pick(
                'Visit Bar Council of Uttar Pradesh Official Website',
                'बार काउंसिल ऑफ उत्तर प्रदेश की आधिकारिक वेबसाइट खोलें',
                'বার কাউন্সিল অফ উত্তর প্রদেশের অফিসিয়াল ওয়েবসাইট দেখুন'
              )}
              title={pick(
                'Official Website — Bar Council of Uttar Pradesh',
                'आधिकारिक वेबसाइट — बार काउंसिल ऑफ उत्तर प्रदेश',
                'অফিশিয়াল ওয়েবসাইট — বার কাউন্সিল অফ উত্তর প্রদেশ'
              )}
              className="block group cursor-pointer focus:outline-none rounded-xl sm:rounded-2xl"
            >
              <motion.figure
                initial={{ opacity: 0, x: -12, scale: 0.94 }}
                animate={{ opacity: 1, x: 0, scale: 1, y: [0, -3.5, 0] }}
                transition={{
                  opacity: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                  x: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                  scale: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                  y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' }
                }}
                whileHover={{ y: -4, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="w-full rounded-xl sm:rounded-2xl p-[1.5px] bg-gradient-to-br from-[#1DB96E] via-[#6EE7B7] to-[#059669] shadow-[0_12px_26px_-8px_rgba(29,185,110,0.32),0_4px_12px_-4px_rgba(5,150,105,0.14)] group-hover:shadow-[0_16px_32px_-6px_rgba(29,185,110,0.44)] transition-shadow will-change-transform"
              >
                <div className="relative overflow-hidden rounded-[10.5px] sm:rounded-[14.5px] bg-gradient-to-b from-white via-[#F3FDF8] to-[#E6FAEF] ring-1 ring-inset ring-emerald-200/75 p-1.5 sm:p-2 flex flex-col items-center">
                  <motion.div
                    aria-hidden="true"
                    animate={{ x: ['-130%', '230%'] }}
                    transition={{ duration: 3.4, repeat: Infinity, repeatDelay: 1.8, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#34D399]/35 to-transparent skew-x-[-20deg] z-10"
                  />
                  <div className="w-full aspect-square rounded-lg sm:rounded-xl bg-white border border-emerald-200/80 shadow-[inset_0_1px_4px_rgba(16,185,129,0.08)] p-1 sm:p-1.5 flex items-center justify-center overflow-hidden">
                    <img
                      src="/assets/aistudio/1691948389637_52ad44f1.jpeg"
                      alt={pick(
                        'Bar Council of Uttar Pradesh Official Emblem',
                        'बार काउंसिल ऑफ उत्तर प्रदेश का आधिकारिक प्रतीक चिह्न',
                        'বার কাউন্সিল অফ উত্তর প্রদেশের অফিসিয়াল প্রতীক'
                      )}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      className="w-full h-full object-contain mix-blend-multiply select-none"
                    />
                  </div>
                  <figcaption className="mt-1 sm:mt-1.5 pt-1 sm:pt-1.5 border-t border-emerald-200/80 w-full min-h-[30px] sm:min-h-[34px] md:min-h-[36px] flex items-center justify-center px-0.5">
                    <span className="text-[7.5px] sm:text-[9.5px] md:text-[10.5px] font-extrabold tracking-[0.01em] text-[#065F46] group-hover:text-[#047857] leading-[1.15] text-center [text-wrap:balance] transition-colors">
                      {pick(
                        'Bar Council of Uttar Pradesh',
                        'बार काउंसिल ऑफ उत्तर प्रदेश',
                        'বার কাউন্সিল অফ উত্তর প্রদেশ'
                      )}
                      <ArrowUpRight className="w-2.5 h-2.5 inline-block ml-0.5 text-[#16A34A] align-text-top group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </span>
                  </figcaption>
                </div>
              </motion.figure>
            </a>

            {/* Center Headline */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="px-0.5 sm:px-2"
            >
              <h1 className="text-[clamp(1.1rem,4.1vw,2.65rem)] tracking-tight leading-[1.14] text-[#111827] [text-wrap:balance]">
                <span
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="font-semibold italic text-[#1E293B]"
                >
                  Where Law Meets
                </span>{' '}
                <span
                  style={{ fontFamily: "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif" }}
                  className="font-extrabold tracking-[-0.03em] bg-gradient-to-r from-[#059669] via-[#16A34A] to-[#1DB96E] bg-clip-text text-transparent inline-block"
                >
                  Technology
                </span>
              </h1>
            </motion.div>

            {/* Right Crest Frame: Satyamev Jayate (Clickable -> Govt of India Portal) */}
            <a
              href="https://www.india.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={pick(
                'Visit National Portal of India (Government of India)',
                'भारत सरकार का आधिकारिक राष्ट्रीय पोर्टल खोलें',
                'ভারত সরকারের অফিসিয়াল জাতীয় পোর্টাল দেখুন'
              )}
              title={pick(
                'Official Website — Government of India (india.gov.in)',
                'आधिकारिक वेबसाइट — भारत सरकार (india.gov.in)',
                'অফিশিয়াল ওয়েবসাইট — ভারত সরকার (india.gov.in)'
              )}
              className="block group cursor-pointer focus:outline-none rounded-xl sm:rounded-2xl"
            >
              <motion.figure
                initial={{ opacity: 0, x: 12, scale: 0.94 }}
                animate={{ opacity: 1, x: 0, scale: 1, y: [0, -3.5, 0] }}
                transition={{
                  opacity: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                  x: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                  scale: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                  y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }
                }}
                whileHover={{ y: -4, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="w-full rounded-xl sm:rounded-2xl p-[1.5px] bg-gradient-to-br from-[#059669] via-[#6EE7B7] to-[#1DB96E] shadow-[0_12px_26px_-8px_rgba(29,185,110,0.32),0_4px_12px_-4px_rgba(5,150,105,0.14)] group-hover:shadow-[0_16px_32px_-6px_rgba(29,185,110,0.44)] transition-shadow will-change-transform"
              >
                <div className="relative overflow-hidden rounded-[10.5px] sm:rounded-[14.5px] bg-gradient-to-b from-white via-[#F3FDF8] to-[#E6FAEF] ring-1 ring-inset ring-emerald-200/75 p-1.5 sm:p-2 flex flex-col items-center">
                  <motion.div
                    aria-hidden="true"
                    animate={{ x: ['-130%', '230%'] }}
                    transition={{ duration: 3.4, repeat: Infinity, repeatDelay: 1.8, delay: 0.9, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#34D399]/35 to-transparent skew-x-[-20deg] z-10"
                  />
                  <div className="w-full aspect-square rounded-lg sm:rounded-xl bg-white border border-emerald-200/80 shadow-[inset_0_1px_4px_rgba(16,185,129,0.08)] p-1 sm:p-1.5 flex items-center justify-center overflow-hidden">
                    <img
                      src="/assets/aistudio/IMG_20261217_105235_d96e19ec.jpg"
                      alt={pick(
                        'State Emblem of India - Satyamev Jayate',
                        'भारत का राष्ट्रीय प्रतीक - सत्यमेव जयते',
                        'ভারতের জাতীয় প্রতীক - সত্যমেব জয়তে'
                      )}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      className="w-full h-full object-contain mix-blend-multiply brightness-[1.06] contrast-[1.08] select-none"
                    />
                  </div>
                  <figcaption className="mt-1 sm:mt-1.5 pt-1 sm:pt-1.5 border-t border-emerald-200/80 w-full min-h-[30px] sm:min-h-[34px] md:min-h-[36px] flex items-center justify-center px-0.5">
                    <span className="text-[7.5px] sm:text-[9.5px] md:text-[10.5px] font-extrabold tracking-[0.01em] text-[#065F46] group-hover:text-[#047857] leading-[1.15] text-center [text-wrap:balance] transition-colors">
                      {pick(
                        'Satyamev Jayate',
                        'सत्यमेव जयते',
                        'সত্যমেব জয়তে'
                      )}
                      <ArrowUpRight className="w-2.5 h-2.5 inline-block ml-0.5 text-[#16A34A] align-text-top group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </span>
                  </figcaption>
                </div>
              </motion.figure>
            </a>
          </div>

          {/* Second Crest Row Below "Where Law Meets Technology": Sanchar Saathi & Cyber Crime Portal */}
          <div className="mt-3 sm:mt-4 flex items-center justify-center gap-3 sm:gap-5 lg:gap-7">
            {/* Sanchar Saathi Official Portal */}
            <a
              href="https://sancharsaathi.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={pick(
                'Visit Sanchar Saathi Official Portal (Department of Telecommunications, Govt. of India)',
                'संचार साथी की आधिकारिक सरकारी वेबसाइट खोलें',
                'সঞ্চার সাথীর অফিসিয়াল সরকারি ওয়েবসাইট দেখুন'
              )}
              title={pick(
                'Official Website — Sanchar Saathi (sancharsaathi.gov.in)',
                'आधिकारिक वेबसाइट — संचार साथी (sancharsaathi.gov.in)',
                'অফিশিয়াল ওয়েবসাইট — সঞ্চার সাথী (sancharsaathi.gov.in)'
              )}
              className="w-[84px] sm:w-[126px] md:w-[144px] block group cursor-pointer focus:outline-none rounded-xl sm:rounded-2xl"
            >
              <motion.figure
                initial={{ opacity: 0, y: 10, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1, y: [0, -3.5, 0] }}
                transition={{
                  opacity: { duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] },
                  scale: { duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] },
                  y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }
                }}
                whileHover={{ y: -4, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="w-full rounded-xl sm:rounded-2xl p-[1.5px] bg-gradient-to-br from-[#1DB96E] via-[#6EE7B7] to-[#059669] shadow-[0_12px_26px_-8px_rgba(29,185,110,0.32),0_4px_12px_-4px_rgba(5,150,105,0.14)] group-hover:shadow-[0_16px_32px_-6px_rgba(29,185,110,0.44)] transition-shadow will-change-transform"
              >
                <div className="relative overflow-hidden rounded-[10.5px] sm:rounded-[14.5px] bg-gradient-to-b from-white via-[#F3FDF8] to-[#E6FAEF] ring-1 ring-inset ring-emerald-200/75 p-1.5 sm:p-2 flex flex-col items-center">
                  <motion.div
                    aria-hidden="true"
                    animate={{ x: ['-130%', '230%'] }}
                    transition={{ duration: 3.4, repeat: Infinity, repeatDelay: 1.8, delay: 0.45, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#34D399]/35 to-transparent skew-x-[-20deg] z-10"
                  />
                  <div className="w-full aspect-square rounded-lg sm:rounded-xl bg-white border border-emerald-200/80 shadow-[inset_0_1px_4px_rgba(16,185,129,0.08)] p-1 sm:p-1.5 flex items-center justify-center overflow-hidden">
                    <img
                      src="/assets/aistudio/images_ec7d7811.png"
                      alt={pick(
                        'Sanchar Saathi - Department of Telecommunications Government of India',
                        'संचार साथी - दूरसंचार विभाग भारत सरकार',
                        'সঞ্চার সাথী - টেলিযোগাযোগ বিভাগ ভারত সরকার'
                      )}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      className="w-full h-full object-contain select-none"
                    />
                  </div>
                  <figcaption className="mt-1 sm:mt-1.5 pt-1 sm:pt-1.5 border-t border-emerald-200/80 w-full min-h-[30px] sm:min-h-[34px] md:min-h-[36px] flex items-center justify-center px-0.5">
                    <span className="text-[7.5px] sm:text-[9.5px] md:text-[10.5px] font-extrabold tracking-[0.01em] text-[#065F46] group-hover:text-[#047857] leading-[1.15] text-center [text-wrap:balance] transition-colors">
                      {pick(
                        'Sanchar Saathi',
                        'संचार साथी',
                        'সঞ্চার সাথী'
                      )}
                      <ArrowUpRight className="w-2.5 h-2.5 inline-block ml-0.5 text-[#16A34A] align-text-top group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </span>
                  </figcaption>
                </div>
              </motion.figure>
            </a>

            {/* National Cyber Crime Reporting Portal */}
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={pick(
                'Visit National Cyber Crime Reporting Portal (cybercrime.gov.in)',
                'राष्ट्रीय साइबर क्राइम रिपोर्टिंग पोर्टल (cybercrime.gov.in) खोलें',
                'ন্যাশনাল সাইবার ক্রাইম রিপোর্টিং পোর্টাল (cybercrime.gov.in) দেখুন'
              )}
              title={pick(
                'Official Website — National Cyber Crime Reporting Portal (cybercrime.gov.in)',
                'आधिकारिक वेबसाइट — राष्ट्रीय साइबर क्राइम पोर्टल (cybercrime.gov.in)',
                'অফিশিয়াল ওয়েবসাইট — ন্যাশনাল সাইবার ক্রাইম পোর্টাল (cybercrime.gov.in)'
              )}
              className="w-[84px] sm:w-[126px] md:w-[144px] block group cursor-pointer focus:outline-none rounded-xl sm:rounded-2xl"
            >
              <motion.figure
                initial={{ opacity: 0, y: 10, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1, y: [0, -3.5, 0] }}
                transition={{
                  opacity: { duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] },
                  scale: { duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] },
                  y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }
                }}
                whileHover={{ y: -4, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="w-full rounded-xl sm:rounded-2xl p-[1.5px] bg-gradient-to-br from-[#059669] via-[#6EE7B7] to-[#1DB96E] shadow-[0_12px_26px_-8px_rgba(29,185,110,0.32),0_4px_12px_-4px_rgba(5,150,105,0.14)] group-hover:shadow-[0_16px_32px_-6px_rgba(29,185,110,0.44)] transition-shadow will-change-transform"
              >
                <div className="relative overflow-hidden rounded-[10.5px] sm:rounded-[14.5px] bg-gradient-to-b from-white via-[#F3FDF8] to-[#E6FAEF] ring-1 ring-inset ring-emerald-200/75 p-1.5 sm:p-2 flex flex-col items-center">
                  <motion.div
                    aria-hidden="true"
                    animate={{ x: ['-130%', '230%'] }}
                    transition={{ duration: 3.4, repeat: Infinity, repeatDelay: 1.8, delay: 1.2, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#34D399]/35 to-transparent skew-x-[-20deg] z-10"
                  />
                  <div className="w-full aspect-square rounded-lg sm:rounded-xl bg-white border border-emerald-200/80 shadow-[inset_0_1px_4px_rgba(16,185,129,0.08)] p-1 sm:p-1.5 flex items-center justify-center overflow-hidden">
                    <img
                      src="/assets/aistudio/00e2d0f28a63db53bd564751b38d4684_79f368d2.jpg"
                      alt={pick(
                        'National Cyber Crime Reporting Portal - Cyber Cell India',
                        'राष्ट्रीय साइबर क्राइम रिपोर्टिंग पोर्टल - साइबर सेल इंडिया',
                        'ন্যাশনাল সাইবার ক্রাইম রিপোর্টিং পোর্টাল - সাইবার সেল ইন্ডিয়া'
                      )}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      className="w-full h-full object-contain mix-blend-multiply select-none"
                    />
                  </div>
                  <figcaption className="mt-1 sm:mt-1.5 pt-1 sm:pt-1.5 border-t border-emerald-200/80 w-full min-h-[30px] sm:min-h-[34px] md:min-h-[36px] flex items-center justify-center px-0.5">
                    <span className="text-[7.5px] sm:text-[9.5px] md:text-[10.5px] font-extrabold tracking-[0.01em] text-[#065F46] group-hover:text-[#047857] leading-[1.15] text-center [text-wrap:balance] transition-colors">
                      {pick(
                        'Cyber Crime Portal',
                        'साइबर क्राइम पोर्टल',
                        'সাইবার ক্রাইম পোর্টাল'
                      )}
                      <ArrowUpRight className="w-2.5 h-2.5 inline-block ml-0.5 text-[#16A34A] align-text-top group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </span>
                  </figcaption>
                </div>
              </motion.figure>
            </a>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 sm:mt-3.5 text-xs sm:text-sm text-[#475569] leading-relaxed max-w-xl mx-auto font-normal"
          >
            {pick(
              'An official legal awareness and cyber defense platform by Advocate Anurag Gurauli, Allahabad High Court.',
              'अधिवक्ता अनुराग गुरौली (इलाहाबाद उच्च न्यायालय) द्वारा संचालित आधिकारिक मंच — डिजिटल फ्रॉड से विधिक बचाव और सुरक्षित ऑन-डिवाइस टूल्स।',
              'অ্যাডভোকেট অনুরাগ গুরৌলি (এলাহাবাদ হাইকোর্ট) পরিচালিত অফিশিয়াল আইনি সচেতনতা ও সাইবার সুরক্ষা প্ল্যাটফর্ম।'
            )}
          </motion.p>
        </div>
      </section>

      {/* 2. FEATURED BANNER, IMPACT DASHBOARD + CTA & FOUNDER BANNER */}
      <section id="founder-profile" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-5 relative z-20 space-y-5">
        <FlowPlate delay={0.04} yOffset={20}>
          <HomepageBannerCarousel onNavigate={onNavigate} />
        </FlowPlate>

        {/* Three-Box Animated Impact Dashboard + "Get Free Legal Advice" CTA Button Directly Below Banner */}
        <AdviceImpactDashboard onNavigate={onNavigate} />

        <FlowPlate delay={0.08}>
          <FounderProfileHeroBanner onNavigate={onNavigate} />
        </FlowPlate>
      </section>

      {/* 2B. ALL PLATFORM OPTIONS & SERVICES QUICK HUB (CRISP XML ICONS GRID) */}
      <section aria-label={pick('Platform Services & Quick Access', 'सभी प्रमुख सेवाएं एवं त्वरित विकल्प', 'সমস্ত প্ল্যাটফর্ম পরিষেবা ও কুইক অ্যাক্সেস')} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 w-full relative z-20">
        <FlowPlate delay={0.08}>
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#1DB96E]" />
                <h2 className="font-display text-base sm:text-lg font-extrabold text-[#111827] tracking-tight">
                  {pick('All Platform Services & Quick Hub', 'सभी सेवाएँ एवं त्वरित विकल्प', 'সমস্ত পরিষেবা ও কুইক হাব')}
                </h2>
              </div>
              <span className="text-[11px] font-bold text-[#16A34A] bg-[#ECFDF5] border border-emerald-200/80 px-2.5 py-0.5 rounded-lg whitespace-nowrap">
                {pick('12 Quick Options', '12 त्वरित विकल्प', '১২টি কুইক অপশন')}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
              {[
                {
                  id: 'advice-chat' as PageRoute,
                  title: pick('Free Legal Advice', 'मुफ्त कानूनी सलाह', 'বিনামূল্যে আইনি পরামর্শ'),
                  sub: pick('Live guidance room', 'त्वरित विधिक सहायता', 'লাইভ আইনি সহায়তা'),
                  icon: MessageSquare,
                  badgeBg: 'bg-[#ECFDF5] text-[#16A34A] border-emerald-200',
                  action: () => onNavigate('advice-chat'),
                },
                {
                  id: 'tools' as PageRoute,
                  title: pick('Utility Toolbox (29+)', 'यूटिलिटी टूलबॉक्स (29+)', 'ইউটিলিটি টুলবক্স (২৯+)'),
                  sub: pick('On-device PDF & tools', 'सभी स्मार्ट टूल्स खोलें', 'অন-ডিভাইস PDF ও টুলস'),
                  icon: Wrench,
                  badgeBg: 'bg-[#F0FDFA] text-[#0D9488] border-teal-200',
                  action: () => (onOpenToolbox ? onOpenToolbox() : onNavigate('tools')),
                },
                {
                  id: 'articles' as PageRoute,
                  title: pick('Legal & Cyber Guides', 'कानूनी व साइबर लेख', 'আইনি ও সাইবার নিবন্ধ'),
                  sub: pick('Awareness publications', 'जागरूकता व बचाव गाइड', 'সচেতনতামূলক নিবন্ধ'),
                  icon: BookOpen,
                  badgeBg: 'bg-[#EFF6FF] text-[#2563EB] border-blue-200',
                  action: () => onNavigate('articles'),
                },
                {
                  id: 'join' as PageRoute,
                  title: pick('Join & Volunteer', 'नेटवर्क से जुड़ें', 'যোগ দিন ও স্বেচ্ছাসেবক'),
                  sub: pick('Advocates & students', 'अधिवक्ता व वॉलंटियर', 'আইনজীবী ও শিক্ষার্থী'),
                  icon: UserPlus,
                  badgeBg: 'bg-[#ECFDF5] text-[#059669] border-emerald-200',
                  action: () => onNavigate('join'),
                },
                {
                  id: 'founder' as PageRoute,
                  title: pick('Founder Profile', 'संस्थापक प्रोफ़ाइल', 'প্রতিষ্ঠাতা পরিচিতি'),
                  sub: pick('Adv. Anurag Gurauli', 'अधिवक्ता अनुराग गुरौली', 'অ্যাড. অনুরাগ গুরৌলি'),
                  icon: UserCheck,
                  badgeBg: 'bg-[#F0FDF4] text-[#15803D] border-emerald-200',
                  action: () => onNavigate('founder'),
                },
                {
                  id: 'download' as PageRoute,
                  title: pick('Android Apps', 'एंड्रॉयड ऐप्स', 'অ্যান্ড্রয়েড অ্যাপ'),
                  sub: pick('Less Legal & AURA', 'ऐप डाउनलोड करें', 'অ্যাপ ডাউনলোড'),
                  icon: Smartphone,
                  badgeBg: 'bg-[#EFF6FF] text-[#1D4ED8] border-blue-200',
                  action: () => onNavigate('download'),
                },
                {
                  id: 'premium' as PageRoute,
                  title: pick('Lifetime Pass (₹99)', 'लाइफटाइम पास (₹99)', 'লাইফটাইম পাস (₹৯৯)'),
                  sub: pick('Full app membership', 'मेंबरशिप व अनलॉक', 'প্রিমিয়াম মেম্বারশিপ'),
                  icon: Crown,
                  badgeBg: 'bg-[#ECFDF5] text-[#16A34A] border-emerald-200',
                  action: () => onNavigate('premium'),
                },
                {
                  id: 'member-dashboard' as PageRoute,
                  title: pick('Member Portal', 'मेंबर डैशबोर्ड', 'মেম্বার পোর্টাল'),
                  sub: pick('Account & pass status', 'अकाउंट व पास स्थिति', 'অ্যাকাউন্ট ও পাস স্ট্যাটাস'),
                  icon: ShieldCheck,
                  badgeBg: 'bg-[#F0FDFA] text-[#0F766E] border-teal-200',
                  action: () => onNavigate('member-dashboard'),
                },
                {
                  id: 'features' as PageRoute,
                  title: pick('App Features', 'ऐप की विशेषताएं', 'অ্যাপের বৈশিষ্ট্য'),
                  sub: pick('Case diary & blockers', 'केस डायरी व ब्लॉकर', 'কেস ডায়েরি ও ব্লকার'),
                  icon: Layers,
                  badgeBg: 'bg-[#ECFDF5] text-[#16A34A] border-emerald-200',
                  action: () => onNavigate('features'),
                },
                {
                  id: 'about' as PageRoute,
                  title: pick('About Platform', 'हमारे बारे में', 'আমাদের সম্পর্কে'),
                  sub: pick('Mission & vision', 'लक्ष्य और विधिक मिशन', 'লক্ষ্য ও আইনি মিশন'),
                  icon: Info,
                  badgeBg: 'bg-[#F8FAFC] text-[#334155] border-slate-200',
                  action: () => onNavigate('about'),
                },
                {
                  id: 'careers' as PageRoute,
                  title: pick('Legal Careers', 'करियर व इंटर्नशिप', 'ক্যারিয়ার ও ইন্টার্নশিপ'),
                  sub: pick('Work with our team', 'टीम के साथ जुड़ें', 'আমাদের সাথে কাজ করুন'),
                  icon: Briefcase,
                  badgeBg: 'bg-[#ECFDF5] text-[#059669] border-emerald-200',
                  action: () => onNavigate('careers'),
                },
                {
                  id: 'contact' as PageRoute,
                  title: pick('Contact Helpdesk', 'संपर्क एवं सहायता', 'যোগাযোগ ও সহায়তা'),
                  sub: pick('Direct inquiry & email', 'सीधा संपर्क व ईमेल', 'সরাসরি যোগাযোগ ও ইমেল'),
                  icon: Mail,
                  badgeBg: 'bg-[#F0FDFA] text-[#0D9488] border-teal-200',
                  action: () => onNavigate('contact'),
                },
              ].map((item) => {
                const IconComp = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.action}
                    className="mod-card group p-3 sm:p-3.5 text-left flex items-center gap-2.5 sm:gap-3 cursor-pointer transition-all hover:border-[#1DB96E]/75"
                  >
                    <span className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center shrink-0 shadow-xs transition-transform duration-200 group-hover:scale-105 ${item.badgeBg}`}>
                      <IconComp className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-xs sm:text-[13px] font-bold text-[#111827] group-hover:text-[#16A34A] transition-colors truncate">
                        {item.title}
                      </div>
                      <div className="text-[10.5px] sm:text-[11px] text-[#64748B] truncate">
                        {item.sub}
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#1DB96E] group-hover:translate-x-0.5 transition-all shrink-0 hidden sm:block" />
                  </button>
                );
              })}
            </div>
          </div>
        </FlowPlate>
      </section>

      {/* 3. OFFICIAL LESS CREATION ANDROID APPS SHOWCASE (LESS LEGAL & AURA — THIRD ON HOMEPAGE) */}
      <section id="less-legal-app-promo" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2 w-full relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Card 1: Less Legal App */}
          <FlowPlate delay={0.06} className="h-full">
          <div className="mod-card relative overflow-hidden p-4 sm:p-5 flex flex-col justify-between gap-4 h-full">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-14 h-14 rounded-2xl overflow-hidden flex items-center justify-center shrink-0 shadow-[0_12px_28px_-4px_rgba(15,23,42,0.22),0_4px_10px_-2px_rgba(37,99,235,0.18)]">
                <img
                  src="/icons/less-legal-app.png"
                  alt="Less Legal Android App Icon"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-1 min-w-0 flex-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[10px] font-bold uppercase tracking-wider">
                  <Smartphone className="w-3 h-3 shrink-0" />
                  <span>{pick('OFFICIAL APP • LESS LEGAL', 'आधिकारिक ऐप • LESS LEGAL', 'অফিশিয়াল অ্যাপ • LESS LEGAL')}</span>
                </div>

                <h2 className="font-display text-sm sm:text-base font-bold text-[#111827] tracking-tight leading-snug pt-0.5">
                  {pick(
                    'Less Legal — Case Diary, PDF Suite & 25+ Utilities',
                    'Less Legal — केस डायरी, PDF वर्कस्पेस व 25+ स्मार्ट टूल्स',
                    'Less Legal — কেস ডায়েরি, PDF স্যুট ও ২৫+ টুলস'
                  )}
                </h2>

                <p className="text-xs text-[#475569] leading-relaxed line-clamp-2">
                  {pick(
                    'On-device case diary, document workspace, land converters & citizen utilities. Optional ₹99 app pass.',
                    'अधिवक्ताओं व नागरिकों के लिए ऑन-डिवाइस विधिक व उपयोगिता ऐप (₹99 आजीवन पास केवल ऐप के लिए)।',
                    'আইনজীবী ও নাগরিকদের জন্য অন-ডিভাইস কেস ডায়েরি, ডকুমেন্ট ও ইউটিলিটি অ্যাপ (ঐচ্ছিক ₹৯৯ পাস)।'
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => onNavigate('download', { app: 'less-legal' })}
                className="px-3.5 py-2 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap shrink-0 transition-colors"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>{pick('Download App', 'ऐप डाउनलोड', 'অ্যাপ ডাউনলোড')}</span>
              </button>

              <button
                onClick={() => onNavigate('features')}
                className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-slate-200 hover:border-emerald-300 text-[#111827] hover:text-[#16A34A] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />
                <span>{pick('Features', 'सुविधाएँ', 'বৈশিষ্ট্য')}</span>
              </button>

              <button
                onClick={() => onNavigate('app-privacy')}
                className="px-3 py-2 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-[#475569] hover:text-[#111827] font-medium text-xs inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <span>{pick('Privacy', 'गोपनीयता', 'গোপনীয়তা')}</span>
              </button>
            </div>
          </div>
          </FlowPlate>

          {/* Card 2: AURA (Aug Pro : Distraction Blocker) */}
          <FlowPlate delay={0.16} className="h-full">
          <div className="mod-card relative overflow-hidden p-4 sm:p-5 flex flex-col justify-between gap-4 h-full">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-14 h-14 rounded-2xl overflow-hidden flex items-center justify-center shrink-0 shadow-[0_12px_28px_-4px_rgba(15,23,42,0.22),0_4px_10px_-2px_rgba(29,185,110,0.22)]">
                <img
                  src="/icons/aura-app.png"
                  alt="AURA — Aug Pro : Distraction Blocker Icon"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-1 min-w-0 flex-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#16A34A] text-[10px] font-bold uppercase tracking-wider shadow-xs">
                  <ShieldCheck className="w-3 h-3 shrink-0" />
                  <span>{pick('DIGITAL WELLBEING • 100% AD-FREE', 'डिजिटल वेलबीइंग • 100% विज्ञापन-मुक्त', 'ডিজিটাল ওয়েলবিয়িং • ১০০% বিজ্ঞাপন-মুক্ত')}</span>
                </div>

                <h2 className="font-display text-sm sm:text-base font-bold text-[#111827] tracking-tight leading-snug pt-0.5">
                  {pick(
                    'AURA — Aug Pro : Distraction Blocker',
                    'AURA (Aug Pro : Distraction Blocker)',
                    'AURA — Aug Pro : Distraction Blocker'
                  )}
                </h2>

                <p className="text-xs text-[#475569] leading-relaxed line-clamp-2">
                  {pick(
                    'Screen time analytics, app & Reels/Shorts blocker, focus timer, study alarms & Focus Rooms.',
                    'स्क्रीन टाइम एनालिटिक्स, रील्स/शॉर्ट्स व ऐप ब्लॉकर, फोकस टाइमर और स्टडी रूम्स।',
                    'স্ক্রিন টাইম অ্যানালিটিক্স, অ্যাপ ও রিলস/শর্টস ব্লকার, ফোকাস টাইমার ও স্টাডি রুম।'
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <a
                href="https://play.google.com/store/apps/details?id=com.aurablock"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap shrink-0 transition-colors"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>{pick('Get on Google Play', 'Google Play', 'Google Play-তে পান')}</span>
              </a>

              <button
                onClick={() => onNavigate('download', { app: 'aura' })}
                className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-slate-200 hover:border-emerald-300 text-[#111827] hover:text-[#16A34A] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />
                <span>{pick('App Details', 'ऐप विवरण', 'অ্যাপ বিবরণ')}</span>
              </button>

              <button
                onClick={() => onNavigate('aura-privacy')}
                className="px-3 py-2 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-[#475569] hover:text-[#111827] font-medium text-xs inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <span>{pick('Privacy', 'गोपनीयता', 'গোপনীয়তা')}</span>
              </button>
            </div>
          </div>
          </FlowPlate>
        </div>
      </section>

      {/* Active Admin Notices (Auto-hidden when none) */}
      <DynamicNoticeBoard onNavigate={onNavigate} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 w-full" />

      {/* 4. EDITORIAL PUBLICATIONS FROM FIRESTORE (FOURTH ON HOMEPAGE) */}
      <section id="homepage-articles" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-5 w-full">
        <div className="flex items-end justify-between border-b border-slate-200/80 pb-3.5 gap-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#111827] tracking-tight">
              {pick('Tips & Editorial Guides', 'संपादकीय लेख एवं साइबर सुरक्षा', 'সম্পাদকীয় নিবন্ধ ও সাইবার গাইড')}
            </h2>
            {!articlesLoading && (
              <p className="text-xs text-[#64748B] mt-0.5">
                {articles.length} {pick('articles published', 'प्रकाशित लेख उपलब्ध', 'টি প্রকাশিত নিবন্ধ')}
              </p>
            )}
          </div>

          <button
            onClick={() => onNavigate('articles')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] text-xs font-bold text-[#16A34A] border border-emerald-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{pick('View All', 'सभी लेख देखें', 'সব দেখুন')}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {articlesLoading ? (
          <VipArticleLoader variant="editorial-grid" cardCount={3} />
        ) : articles.length === 0 ? (
          <div className="mod-card p-8 text-center space-y-2">
            <BookOpen className="w-7 h-7 text-slate-400 mx-auto" />
            <p className="text-xs text-[#64748B]">
              {pick('No published editorial articles available yet.', 'अभी कोई प्रकाशित लेख उपलब्ध नहीं है।', 'এখনও কোনো প্রকাশিত নিবন্ধ উপলব্ধ নেই।')}
            </p>
          </div>
        ) : (
          <>
            {/* Lead Featured Guide Card */}
            {featuredArticle && (
              <FlowPlate delay={0.06}>
              <article
                onClick={() => onNavigate('article-detail', { slug: featuredArticle.slug || featuredArticle.id })}
                className="mod-card group p-5 sm:p-6 cursor-pointer grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
              >
                <div className="md:col-span-7 space-y-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="px-3 py-1 rounded-full bg-[#E0F2FE] text-[#2563EB] text-xs font-semibold">
                      {featuredArticle.category}
                    </span>
                    <span className="text-xs text-[#64748B]">
                      {formatArticleDate(featuredArticle.publishedAt || featuredArticle.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    <span aria-hidden="true" className="w-[3.5px] rounded-full bg-[#1DB96E] shrink-0 self-stretch my-0.5" />
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#111827] group-hover:text-[#16A34A] transition-colors leading-snug">
                      {featuredArticle.title}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm text-[#475569] line-clamp-2 leading-relaxed">
                    {featuredArticle.excerpt}
                  </p>

                  <div className="pt-1 flex items-center justify-between text-xs text-[#64748B]">
                    <div className="flex items-center gap-2">
                      <span>{featuredArticle.readingTime || pick('4 minute read', '4 मिनट पठन', '৪ মিনিট পাঠ')}</span>
                      {typeof featuredArticle.viewCount === 'number' && featuredArticle.viewCount > 0 && (
                        <>
                          <span aria-hidden="true">•</span>
                          <span>{featuredArticle.viewCount.toLocaleString()} {pick('views', 'व्यूज', 'ভিউ')}</span>
                        </>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[#16A34A] font-bold group-hover:translate-x-1 transition-transform whitespace-nowrap">
                      <span>{pick('Read Guide', 'लेख पढ़ें', 'নিবন্ধ পড়ুন')}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>

                <div className="md:col-span-5 aspect-[16/9] rounded-xl bg-slate-100 border border-slate-100 overflow-hidden flex items-center justify-center">
                  {featuredArticle.featuredImage ? (
                    <img
                      src={getDirectCloudImageUrl(featuredArticle.featuredImage)}
                      alt={featuredArticle.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <BookOpen className="w-8 h-8 text-slate-400" />
                  )}
                </div>
              </article>
              </FlowPlate>
            )}

            {/* 3-Column Articles Grid */}
            {recentArticles.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {recentArticles.map((art, artIdx) => (
                  <FlowPlate key={art.id} delay={(artIdx % 3) * 0.1} className="h-full">
                  <article
                    onClick={() => onNavigate('article-detail', { slug: art.slug || art.id })}
                    className="mod-card group overflow-hidden cursor-pointer flex flex-col justify-between h-full"
                  >
                    <div className="aspect-[16/9] bg-slate-100 overflow-hidden flex items-center justify-center border-b border-slate-100">
                      {art.featuredImage ? (
                        <img
                          src={getDirectCloudImageUrl(art.featuredImage)}
                          alt={art.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <BookOpen className="w-8 h-8 text-slate-400" />
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[11px] font-semibold truncate max-w-[140px]">
                            {art.category}
                          </span>
                          <span className="text-[11px] text-[#64748B] truncate">
                            {formatArticleDate(art.publishedAt || art.createdAt)}
                          </span>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <span aria-hidden="true" className="w-[3px] rounded-full bg-[#1DB96E] shrink-0 self-stretch my-0.5" />
                          <h3 className="font-display text-[15px] font-bold text-[#111827] group-hover:text-[#16A34A] transition-colors line-clamp-2 leading-snug">
                            {art.title}
                          </h3>
                        </div>

                        <p className="text-xs text-[#475569] line-clamp-2 leading-relaxed">
                          {art.excerpt}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#64748B]">
                        <div className="flex items-center gap-1.5">
                          <span>{art.readingTime || pick('4 minute read', '4 मिनट पठन', '৪ মিনিট পাঠ')}</span>
                          {typeof art.viewCount === 'number' && art.viewCount > 0 && (
                            <>
                              <span aria-hidden="true">•</span>
                              <span>{art.viewCount.toLocaleString()} {pick('views', 'व्यूज', 'ভিউ')}</span>
                            </>
                          )}
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#1DB96E] group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </article>
                  </FlowPlate>
                ))}
              </div>
            )}
          </>
        )}

      </section>

      {/* 5. CITIZEN STORIES */}
      <section id="community-voices" ref={storyFormSectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-4 w-full">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 gap-3">
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#111827] tracking-tight">
            {pick('Citizen Stories', 'नागरिक अनुभव एवं प्रतिक्रिया', 'নাগরিকদের অভিজ্ঞতা ও মতামত')}
          </h2>

          <button
            onClick={handleOpenStoryForm}
            className="text-xs font-bold text-[#16A34A] hover:text-[#15803D] transition-all inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-emerald-200 cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5 shrink-0" />
            <span>
              {showInlineStoryForm
                ? pick('Close', 'बंद करें', 'বন্ধ করুন')
                : pick('Share Your Story', 'अनुभव साझा करें', 'অভিজ্ঞতা শেয়ার করুন')}
            </span>
          </button>
        </div>

        {/* Inline Contextual Form */}
        <AnimatePresence>
          {showInlineStoryForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="p-5 sm:p-6 rounded-2xl bg-white border border-emerald-200 shadow-md space-y-4 my-2">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#1DB96E]" />
                    <h3 className="font-display text-sm font-bold text-[#111827]">
                      {pick('Share Your Experience', 'अपना अनुभव साझा करें', 'আপনার অভিজ্ঞতা শেয়ার করুন')}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowInlineStoryForm(false)}
                    aria-label={pick('Close', 'बंद करें', 'বন্ধ করুন')}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-[#64748B] hover:text-[#111827] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {storySubmittedMsg ? (
                  <div className="p-6 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-center space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-[#1DB96E] mx-auto" />
                    <div className="text-xs sm:text-sm font-bold text-[#15803D]">
                      {pick('Story Submitted Successfully!', 'आपका अनुभव सफलतापूर्वक प्राप्त हुआ!', 'আপনার অভিজ্ঞতা সফলভাবে জমা হয়েছে!')}
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitUserStory} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        required
                        value={storyForm.authorName}
                        onChange={(e) => setStoryForm({ ...storyForm, authorName: e.target.value })}
                        placeholder={pick('Your Name *', 'आपका नाम *', 'আপনার নাম *')}
                        className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-[#111827] outline-none focus:border-[#1DB96E]"
                      />
                      <input
                        type="text"
                        value={storyForm.authorRole}
                        onChange={(e) => setStoryForm({ ...storyForm, authorRole: e.target.value })}
                        placeholder={pick('Profession / Role', 'पेशा / कार्य', 'পেশা / ভূমিকা')}
                        className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-[#111827] outline-none focus:border-[#1DB96E]"
                      />
                      <input
                        type="text"
                        value={storyForm.city}
                        onChange={(e) => setStoryForm({ ...storyForm, city: e.target.value })}
                        placeholder={pick('City / Location', 'शहर / राज्य', 'শহর / রাজ্য')}
                        className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-[#111827] outline-none focus:border-[#1DB96E]"
                      />
                    </div>

                    <textarea
                      required
                      rows={3}
                      value={storyForm.story}
                      onChange={(e) => setStoryForm({ ...storyForm, story: e.target.value })}
                      placeholder={pick('Write your experience or review...', 'लेस क्रिएशन पर अपनी प्रतिक्रिया लिखें...', 'লেস ক্রিয়েশন সম্পর্কে আপনার মতামত লিখুন...')}
                      className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-[#111827] outline-none focus:border-[#1DB96E] resize-none"
                    />

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] text-[#64748B] mr-1">{pick('Rating:', 'रेटिंग:', 'রেটিং:')}</span>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setStoryForm({ ...storyForm, rating: star })}
                            className="text-amber-500 hover:scale-110 transition-transform cursor-pointer"
                          >
                            <Star className={`w-4 h-4 ${star <= storyForm.rating ? 'fill-amber-400' : 'text-slate-300'}`} />
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setShowInlineStoryForm(false)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#64748B] hover:text-[#111827] cursor-pointer whitespace-nowrap"
                        >
                          {pick('Cancel', 'रद्द करें', 'বাতিল করুন')}
                        </button>
                        <button
                          type="submit"
                          disabled={isSubmittingStory}
                          className="px-4 py-1.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs cursor-pointer shadow-xs disabled:opacity-50 whitespace-nowrap"
                        >
                          {isSubmittingStory ? '...' : pick('Submit', 'जमा करें', 'জমা দিন')}
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Continuous Train Marquee Cards */}
        <FlowPlate delay={0.08}>
        <div
          data-no-flow="true"
          className="relative w-full overflow-hidden py-3"
          onMouseEnter={() => setIsStoryHovered(true)}
          onMouseLeave={() => setIsStoryHovered(false)}
        >
          {/* Subtle side fade masks */}
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 sm:w-14 bg-gradient-to-r from-[#F7F9FB] to-transparent z-10" />
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 sm:w-14 bg-gradient-to-l from-[#F7F9FB] to-transparent z-10" />

          <motion.div
            animate={{
              x: isStoryHovered ? undefined : ['0%', '-50%']
            }}
            transition={{
              x: {
                duration: Math.max(32, marqueeStories.length * 3.8),
                ease: 'linear',
                repeat: Infinity,
              }
            }}
            className="flex items-stretch gap-4 w-max"
          >
            {marqueeStories.map((story, idx) => (
              <div
                key={`${story.id || 'story'}-${idx}`}
                onClick={() => setSelectedStoryModal(story)}
                className="w-[285px] sm:w-[325px] shrink-0 p-5 rounded-2xl bg-white border border-slate-200/90 shadow-[0_4px_18px_rgba(15,23,42,0.05)] hover:shadow-[0_12px_32px_rgba(29,185,110,0.14)] hover:border-emerald-300 transition-all duration-300 flex flex-col justify-between cursor-pointer group"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: story.rating || 5 }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                      ))}
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-400 group-hover:text-[#1DB96E] transition-colors">
                      {pick('Click to read', 'क्लिक करें', 'পড়তে ক্লিক করুন')}
                    </span>
                  </div>

                  <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed italic line-clamp-3">
                    “{story.story}”
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center gap-2.5 mt-3">
                  <div className="w-7 h-7 rounded-full bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] text-xs font-bold flex items-center justify-center shrink-0">
                    {story.authorName.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-xs text-[#111827] truncate group-hover:text-[#16A34A] transition-colors">
                      {story.authorName}
                    </div>
                    <div className="text-[10px] text-[#64748B] truncate">
                      {story.authorRole || pick('Citizen', 'नागरिक', 'নাগরিক')}{story.city ? ` · ${story.city}` : ''}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
        </FlowPlate>

        {/* Citizen Story Full Detail Pop-up Modal */}
        <AnimatePresence>
          {selectedStoryModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedStoryModal(null)}
                className="fixed inset-0 bg-black/60 backdrop-blur-xs"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: 16 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full max-w-lg rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-[0_24px_60px_rgba(15,23,42,0.22)] p-6 sm:p-7 z-10 space-y-4 overflow-hidden"
              >
                {/* Header with verified badge and close */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#1DB96E]" />
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
                      {pick('Citizen Story Review', 'नागरिक अनुभव एवं समीक्षा', 'নাগরিকের পর্যালোচনা')}
                    </span>
                  </div>
                  <button
                    onClick={() => setSelectedStoryModal(null)}
                    className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                    aria-label="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Rating Stars */}
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: selectedStoryModal.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-amber-500 fill-amber-400" />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-slate-600 font-mono ml-1">
                    {selectedStoryModal.rating || 5}.0 / 5.0
                  </span>
                </div>

                {/* Full Uncut Story Text */}
                <div className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200/70 text-[#111827] text-sm sm:text-[15px] leading-relaxed max-h-[280px] overflow-y-auto">
                  “{selectedStoryModal.story}”
                </div>

                {/* Author Info & Verified Tag */}
                <div className="flex items-center gap-3 pt-2">
                  <div className="w-10 h-10 rounded-full bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] font-extrabold text-sm flex items-center justify-center shrink-0">
                    {selectedStoryModal.authorName.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold text-sm text-[#111827]">
                      {selectedStoryModal.authorName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {selectedStoryModal.authorRole || pick('Citizen', 'नागरिक', 'নাগরিক')}
                      {selectedStoryModal.city ? ` · ${selectedStoryModal.city}` : ''}
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#ECFDF5] text-[#15803D] text-xs font-bold border border-emerald-200 shrink-0">
                    {pick('Verified', 'सत्यापित', 'যাচাইকৃত')}
                  </span>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </section>

      {/* 6. KNOWLEDGE FAQ */}
      <section id="faq-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-4 w-full">
        <FlowPlate delay={0.05}>
        <div className="border-b border-slate-200/80 pb-3">
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#111827] tracking-tight">
            {pick('Frequently Asked Questions', 'अक्सर पूछे जाने वाले प्रश्न', 'সাধারণ জিজ্ঞাসিত প্রশ্নাবলি')}
          </h2>
        </div>

        <div className="mt-4 rounded-2xl bg-white border border-slate-200/85 shadow-[0_4px_20px_rgba(15,23,42,0.04)] divide-y divide-slate-100 px-5 sm:px-6">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="py-4">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full py-1 text-left flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-[#111827] hover:text-[#16A34A] transition-colors focus:outline-none cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-[#64748B] transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180 text-[#1DB96E]' : ''}`} />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-2.5 pb-1 text-xs sm:text-[13px] text-[#475569] leading-relaxed font-normal max-w-4xl">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
        </FlowPlate>
      </section>

    </div>
  );
};
