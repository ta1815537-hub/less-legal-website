import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PageRoute, VolunteerApplication } from '../types';
import { adminStorage } from '../utils/adminStorage';
import { sanitizeText } from '../utils/security';
import { useLanguage } from '../context/LanguageContext';
import {
  UserPlus,
  ShieldCheck,
  Scale,
  BookOpen,
  Award,
  CheckCircle2,
  Clock,
  Send,
  AlertTriangle,
  Copy,
  Check,
  ArrowRight,
  Users,
  Landmark,
  FileCheck,
  BadgeCheck,
  Phone,
  Mail
} from '../components/icons/XmlIcons';

interface JoinVolunteerPageProps {
  onNavigate: (route: PageRoute, params?: any) => void;
}

/**
 * Custom Authentic XML Emblem: Official PLV Scales & Shield Crest
 */
const PlvOfficialEmblemSvg: React.FC<{ className?: string }> = ({ className = 'w-20 h-20' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 96 96"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="plvShieldGrad" x1="12" y1="8" x2="84" y2="88" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1DB96E" />
        <stop offset="55%" stopColor="#0D9488" />
        <stop offset="100%" stopColor="#2563EB" />
      </linearGradient>
      <linearGradient id="plvGoldAccent" x1="28" y1="24" x2="68" y2="68" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#D1FAE5" />
      </linearGradient>
    </defs>
    {/* Outer Shield Silhouette */}
    <path
      d="M48 6L14 19.5V43.8C14 65.4 28.4 84.3 48 90C67.6 84.3 82 65.4 82 43.8V19.5L48 6Z"
      fill="url(#plvShieldGrad)"
    />
    {/* Inner Precision Line Border */}
    <path
      d="M48 12.2L20 23.4V43.8C20 62.1 31.8 78.1 48 83.4C64.2 78.1 76 62.1 76 43.8V23.4L48 12.2Z"
      stroke="rgba(255,255,255,0.32)"
      strokeWidth="1.5"
    />
    {/* Scales Pillar */}
    <rect x="46.2" y="25" width="3.6" height="39" rx="1.8" fill="url(#plvGoldAccent)" />
    <rect x="35" y="62.5" width="26" height="4" rx="2" fill="url(#plvGoldAccent)" />
    {/* Balance Crossbar */}
    <rect x="27" y="30.5" width="42" height="3.2" rx="1.6" fill="#FFFFFF" />
    <circle cx="48" cy="25.5" r="3.4" fill="#FFFFFF" />
    {/* Left & Right Scale Pans */}
    <path d="M31.5 33.7L24.5 49.5H38.5L31.5 33.7Z" fill="rgba(255,255,255,0.22)" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M23.5 49.5C23.5 53.1 27.1 55.8 31.5 55.8C35.9 55.8 39.5 53.1 39.5 49.5H23.5Z" fill="#FFFFFF" />
    <path d="M64.5 33.7L57.5 49.5H71.5L64.5 33.7Z" fill="rgba(255,255,255,0.22)" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M56.5 49.5C56.5 53.1 60.1 55.8 64.5 55.8C68.9 55.8 72.5 53.1 72.5 49.5H56.5Z" fill="#FFFFFF" />
  </svg>
);

/**
 * Custom Authentic XML Emblem: Verified Digital Certificate Illustration
 */
const XmlCertBadgeSvg: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="6" y="8" width="36" height="28" rx="4" fill="#ECFDF5" stroke="#1DB96E" strokeWidth="2.2" />
    <rect x="12" y="15" width="16" height="2.8" rx="1.4" fill="#16A34A" />
    <rect x="12" y="21" width="12" height="2.4" rx="1.2" fill="#64748B" fillOpacity="0.45" />
    <circle cx="34" cy="27" r="7" fill="#1DB96E" />
    <path d="M31 27L33 29L37.5 24.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M31 33.5V42L34 40L37 42V33.5" fill="#16A34A" />
  </svg>
);

export const JoinVolunteerPage: React.FC<JoinVolunteerPageProps> = ({ onNavigate }) => {
  const { pick } = useLanguage();

  useEffect(() => {
    document.title = 'Join as Para-Legal Volunteer — Less Creation & Less Legal';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [roleCategory, setRoleCategory] = useState<VolunteerApplication['roleCategory']>('law_student');
  const [experience, setExperience] = useState('');
  const [motivation, setMotivation] = useState('');
  const [availability, setAvailability] = useState('2-4 hours/week');
  const [agreedToEthics, setAgreedToEthics] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedTicket, setCopiedTicket] = useState(false);

  // Live form progress calculation for dynamic color feedback bar
  const formCompletionPercent = useMemo(() => {
    let filled = 0;
    if (fullName.trim().length >= 2) filled += 1;
    if (mobile.replace(/\D/g, '').length >= 10) filled += 1;
    if (email.includes('@')) filled += 1;
    if (city.trim().length >= 2) filled += 1;
    if (stateName.trim().length >= 2) filled += 1;
    if (motivation.trim().length >= 10) filled += 1;
    if (agreedToEthics) filled += 1;
    return Math.round((filled / 7) * 100);
  }, [fullName, mobile, email, city, stateName, motivation, agreedToEthics]);

  const handleCopyTicket = () => {
    if (!submittedTicket) return;
    navigator.clipboard.writeText(submittedTicket);
    setCopiedTicket(true);
    setTimeout(() => setCopiedTicket(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = sanitizeText(fullName).trim();
    const cleanMobile = sanitizeText(mobile).trim().replace(/\D/g, '');
    const cleanEmail = sanitizeText(email).trim().toLowerCase();
    const cleanCity = sanitizeText(city).trim();
    const cleanState = sanitizeText(stateName).trim();
    const cleanMotivation = sanitizeText(motivation).trim();
    const cleanExperience = sanitizeText(experience).trim();

    if (!cleanName) {
      setErrorMsg(pick('Please enter your full name.', 'कृपया अपना पूरा नाम दर्ज करें।', 'অনুগ্রহ করে আপনার পুরো নাম লিখুন।'));
      return;
    }

    if (cleanMobile.length < 10) {
      setErrorMsg(pick('Please enter a valid 10-digit mobile number.', 'कृपया वैध 10-अंकीय मोबाइल नंबर दर्ज करें।', 'অনুগ্রহ করে সঠিক ১০-সংখ্যার মোবাইল নম্বর লিখুন।'));
      return;
    }

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg(pick('Please enter a valid email address.', 'कृपया वैध ईमेल आईडी दर्ज करें।', 'অনুগ্রহ করে সঠিক ইমেল ঠিকানা লিখুন।'));
      return;
    }

    if (!cleanMotivation) {
      setErrorMsg(pick('Please share briefly why you want to join.', 'कृपया बताएं कि आप वॉलंटियर क्यों बनना चाहते हैं।', 'আপনি কেন স্বেচ্ছাসেবক হতে চান তা সংক্ষেপে লিখুন।'));
      return;
    }

    if (!agreedToEthics) {
      setErrorMsg(pick('Please agree to volunteer ethics and confidentiality.', 'कृपया वॉलंटियर आचार संहिता और गोपनीयता से सहमति दें।', 'অনুগ্রহ করে স্বেচ্ছাসেবক নীতিমালায় সম্মতি দিন।'));
      return;
    }

    setIsSubmitting(true);
    try {
      const saved = await adminStorage.saveVolunteerApplication({
        fullName: cleanName,
        mobile: cleanMobile,
        email: cleanEmail,
        city: cleanCity || 'India',
        state: cleanState || 'India',
        roleCategory,
        experience: cleanExperience,
        motivation: cleanMotivation,
        availability
      });

      setSubmittedTicket(saved.ticketId);
    } catch {
      setErrorMsg(pick('Unable to submit application right now. Please try again.', 'आवेदन दर्ज करने में समस्या हुई। कृपया पुनः प्रयास करें।', 'আবেদন জমা দেওয়া সম্ভব হয়নি। আবার চেষ্টা করুন।'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const volunteerBenefits = [
    {
      icon: <Award className="w-5 h-5 text-[#16A34A]" />,
      accentBg: 'bg-[#ECFDF5] border-emerald-200/80',
      num: '01',
      title: pick(
        'Verified Official PLV Certificate & ID Reference',
        'सत्यापित आधिकारिक PLV प्रमाण पत्र एवं पहचान',
        'যাচাইকৃত অফিশিয়াল পিএলভি সার্টিফিকেট'
      ),
      desc: pick(
        'Receive a formal Para-Legal Volunteer certificate and digital verification record that strengthens your legal CV, LLB internship portfolio, and civic credentials.',
        'समुदाय में विधिक व साइबर सहायता योगदान के लिए आधिकारिक प्रमाण पत्र प्राप्त करें, जो आपके बायोडाटा (CV), LLB इंटर्नशिप और सामाजिक पहचान को मजबूत करता है।',
        'কমিউনিটি আইনি ও সাইবার সহায়তার জন্য যাচাইকৃত প্রশংসাপত্র পান যা আপনার সিভি ও ইন্টার্নশিপে সহায়তা করবে।'
      )
    },
    {
      icon: <Scale className="w-5 h-5 text-[#2563EB]" />,
      accentBg: 'bg-[#EFF6FF] border-blue-200/80',
      num: '02',
      title: pick(
        'Practical BNS, Cyber Law & 1930 Action Training',
        'BNS, साइबर क्राइम और 1930 एक्शन की प्रैक्टिकल समझ',
        'BNS, সাইবার আইন ও ১৯৩০ হেল্পলাইন প্রশিক্ষণ'
      ),
      desc: pick(
        'Gain hands-on mastery over Bharatiya Nyaya Sanhita (BNS), 1930 cyber freeze escalation, digital arrest defense, RTI drafting, and consumer forum filing.',
        'भारतीय न्याय संहिता (BNS), 1930 साइबर फ्रॉड बैंक फ्रीज प्रक्रिया, डिजिटल अरेस्ट बचाव, RTI ड्राफ्टिंग और उपभोक्ता अधिकारों का व्यावहारिक ज्ञान सीखें।',
        'ভারতীয় ন্যায় সংহিতা (BNS), সাইবার জালিয়াতি প্রতিরোধ ও আইনি অধিকারের ব্যবহারিক প্রশিক্ষণ লাভ করুন।'
      )
    },
    {
      icon: <Landmark className="w-5 h-5 text-[#0D9488]" />,
      accentBg: 'bg-[#F0FDFA] border-teal-200/80',
      num: '03',
      title: pick(
        'High-Value Legal Drafting & Civic Exposure',
        'ड्राफ्टिंग व वास्तविक विधिक प्रक्रिया का अनुभव',
        'আইনি খসড়া ও বাস্তব নাগরিক সহায়তার অভিজ্ঞতা'
      ),
      desc: pick(
        'Ideal for law students and young advocates—learn how real citizens face online fraud, loan harassment, and police complaints so you build practical confidence early.',
        'विधि छात्रों (LLB) और युवा साथियों के लिए सुनहरा अवसर — आम नागरिकों की वास्तविक समस्याओं (ऑनलाइन ठगी, लोन ऐप उत्पीड़न, पुलिस शिकायत) को हल करने की व्यावहारिक समझ बनाएं।',
        'আইনের ছাত্র ও তরুণ আইনজীবীদের জন্য বাস্তব নাগরিক সমস্যার সমাধান শেখার অনন্য সুযোগ।'
      )
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-[#D97706]" />,
      accentBg: 'bg-[#FFFBEB] border-amber-200/80',
      num: '04',
      title: pick(
        'Direct Family & District Protection Impact',
        'अपने शहर व समाज की सुरक्षा में सम्मानजनक भूमिका',
        'নিজ এলাকার মানুষের সুরক্ষায় সম্মানজনক ভূমিকা'
      ),
      desc: pick(
        'Protect elderly citizens, students, and small shopkeepers in your locality from losing hard-earned savings to cyber scammers and fake legal threats.',
        'अपने मोहल्ले, कॉलेज और जिले के बुजुर्गों, छात्रों और परिवारों को साइबर ठगों व फर्जी डिजिटल अरेस्ट के जाल में फंसने से बचाकर समाज में सच्चा सम्मान पाएं।',
        'আপনার এলাকার সাধারণ মানুষ ও শিক্ষার্থীদের সাইবার প্রতারণা থেকে রক্ষা করে সমাজে সম্মান অর্জন করুন।'
      )
    },
    {
      icon: <Users className="w-5 h-5 text-[#4F46E5]" />,
      accentBg: 'bg-[#EEF2FF] border-indigo-200/80',
      num: '05',
      title: pick(
        'Pan-India Legal Literacy & Educator Network',
        'राष्ट्रीय विधिक जागरूकता टीम से सीधा जुड़ाव',
        'জাতীয় আইনি সচেতনতা নেটওয়ার্কে সংযুক্তি'
      ),
      desc: pick(
        'Collaborate directly with Less Creation & Less Legal awareness campaigns, connect with legal educators, and represent verified awareness drives in your district.',
        'लेस क्रिएशन और लेस लीगल के राष्ट्रीय जागरूकता अभियानों से जुड़ें, कानूनी विशेषज्ञों से सीखें और अपने जिले में जागरूकता का नेतृत्व करें।',
        'লেস ক্রিয়েশন ও লেস লিগ্যালের জাতীয় সচেতনতা অভিযানে সরাসরি অংশগ্রহণের সুযোগ।'
      )
    },
    {
      icon: <Clock className="w-5 h-5 text-[#059669]" />,
      accentBg: 'bg-[#ECFDF5] border-emerald-200/80',
      num: '06',
      title: pick(
        '100% Free & Flexible Student-Friendly Schedule',
        'पूरी तरह निःशुल्क व पढ़ाई/काम के साथ लचीला समय',
        'সম্পূর্ণ বিনামূল্যে ও সুবিধাজনক সময়সূচি'
      ),
      desc: pick(
        'Zero registration fees. Contribute just 2–4 hours a week online or locally from your college, office, or hometown without disturbing your regular schedule.',
        'कोई पंजीकरण शुल्क नहीं। अपनी पढ़ाई या नौकरी को प्रभावित किए बिना सप्ताह में केवल 2-4 घंटे घर या कॉलेज से समाज सेवा में योगदान दें।',
        'কোনো ফি নেই। আপনার পড়াশোনা বা কাজের পাশাপাশি সপ্তাহে মাত্র ২-৪ ঘণ্টা সময় দিয়ে যুক্ত হতে পারবেন।'
      )
    }
  ];

  const eligibleProfiles = [
    pick('LLB / BA-LLB Law Students', 'LLB / BA-LLB विधि छात्र', 'আইনের ছাত্র (LLB / BA-LLB)'),
    pick('Practicing Young Advocates', 'युवा अधिवक्ता (Advocates)', 'তরুণ আইনজীবী'),
    pick('DLSA Trained / Social Workers', 'सामाजिक कार्यकर्ता व NGO साथी', 'সমাজকর্মী ও এনজিও সদস্য'),
    pick('Educated Youth & Teachers', 'जागरूक युवा, शिक्षक व नागरिक', 'সচেতন যুবক ও শিক্ষক')
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-28 space-y-8 text-[#111827]">
      {/* 1. INTRODUCTION HERO SECTION WITH REALISTIC XML EMBLEM */}
      <section className="relative rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-[0_18px_46px_-12px_rgba(15,23,42,0.09),0_4px_16px_-4px_rgba(29,185,110,0.08)] overflow-hidden p-6 sm:p-8 lg:p-10">
        {/* Subtle Animated Accent Line Across Top */}
        <motion.div
          aria-hidden="true"
          animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          style={{ backgroundSize: '200% 100%' }}
          className="absolute top-0 inset-x-0 h-[4px] bg-gradient-to-r from-[#1DB96E] via-[#2563EB] to-[#0D9488]"
        />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#16A34A]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{pick('Less Creation & Less Legal Mission', 'लेस क्रिएशन एवं लेस लीगल पहल', 'লেস ক্রিয়েশন ও লেস লিগ্যাল মিশন')}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-[#475569]">{pick('Public Interest Initiative', 'जनहित विधिक जागरूकता', 'জনস্বার্থ আইনি উদ্যোগ')}</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl lg:text-[2.4rem] font-extrabold text-[#111827] tracking-tight leading-[1.16] [text-wrap:balance]">
              {pick(
                'Become a Para-Legal Volunteer (PLV)',
                'पैरा-लीगल वॉलंटियर (PLV) बनकर समाज की रक्षा करें',
                'প্যারা-লিগ্যাল ভলান্টিয়ার (PLV) হিসেবে যুক্ত হোন'
              )}
            </h1>

            <p className="text-xs sm:text-[15px] text-[#475569] leading-relaxed">
              {pick(
                'Every day, thousands of innocent citizens lose money to cyber fraud or suffer out of fear because they do not know basic statutory rights. As a Para-Legal Volunteer with Less Legal, you act as a trusted first guide—helping victims act fast on 1930 Helpline and understand simple legal steps.',
                'हर दिन हजारों निर्दोष नागरिक जानकारी के अभाव में साइबर ठगी, डिजिटल अरेस्ट या कानूनी डर का शिकार होते हैं। Less Legal और Less Creation के पैरा-लीगल वॉलंटियर (PLV) के रूप में आप नागरिकों के लिए एक भरोसेमंद मार्गदर्शक बनते हैं—ताकि वे समय रहते 1930 हेल्पलाइन व सही कानूनी कदम उठा सकें।',
                'প্রতিদিন অসংখ্য সাধারণ মানুষ আইনি সচেতনতার অভাবে সাইবার জালিয়াতি বা ভয়ের শিকার হন। Less Legal-এর প্যারা-লিগ্যাল ভলান্টিয়ার হিসেবে আপনি নাগরিকদের ১৯৩০ হেল্পলাইন ও সঠিক আইনি পদক্ষেপ নিতে সাহায্য করতে পারবেন।'
              )}
            </p>

            {/* Who Can Join Strip */}
            <div className="pt-2">
              <div className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-2">
                {pick('Who Can Apply?', 'कौन आवेदन कर सकता है?', 'কারা আবেদন করতে পারবেন?')}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {eligibleProfiles.map((role, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs font-semibold text-[#111827]">
                    <BadgeCheck className="w-4 h-4 text-[#1DB96E] shrink-0" />
                    <span>{role}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Authentic XML Crest Card */}
          <div className="shrink-0 flex flex-row md:flex-col items-center justify-center gap-4 p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 md:w-56 text-center">
            <PlvOfficialEmblemSvg className="w-20 h-20 sm:w-24 sm:h-24 drop-shadow-[0_10px_20px_rgba(29,185,110,0.22)] shrink-0" />
            <div className="space-y-1 text-left md:text-center">
              <div className="text-xs font-extrabold text-[#111827]">
                {pick('Verified PLV Network', 'सत्यापित PLV नेटवर्क', 'যাচাইকৃত পিএলভি নেটওয়ার্ক')}
              </div>
              <div className="text-[11px] text-[#64748B] leading-snug">
                {pick(
                  'Guided by Advocate Anurag Gurauli, Allahabad High Court',
                  'अधिवक्ता अनुराग गुरौली (इलाहाबाद हाईकोर्ट) के मार्गदर्शन में',
                  'অ্যাডভোকেট অনুরাগ গুরৌলির তত্ত্বাবধানে'
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHY JOIN? BENEFITS & ADVANTAGES SECTION */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200/80 pb-3">
          <div>
            <h2 className="font-display text-lg sm:text-2xl font-extrabold text-[#111827] tracking-tight">
              {pick(
                'Why Join? Benefits & Growth for Volunteers',
                'वॉलंटियर बनने से आपको क्या लाभ (फायदे) मिलेंगे?',
                'কেন যোগ দেবেন? স্বেচ্ছাসেবকদের জন্য সুবিধাসমূহ'
              )}
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              {pick(
                'Meaningful social impact combined with career-building legal literacy and verified recognition.',
                'समाज सेवा के साथ-साथ कानूनी समझ, करियर ग्रोथ और आधिकारिक प्रमाणन का अनूठा संगम।',
                'সমাজসেবার পাশাপাশি আইনি জ্ঞান, ক্যারিয়ার গঠন ও অফিশিয়াল স্বীকৃতি।'
              )}
            </p>
          </div>
          <XmlCertBadgeSvg className="w-10 h-10 shrink-0 hidden sm:block" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {volunteerBenefits.map((benefit, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_6px_22px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_34px_rgba(29,185,110,0.12)] hover:border-emerald-300/80 p-5 space-y-3 transition-all"
            >
              <div className="flex items-center justify-between">
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${benefit.accentBg}`}>
                  {benefit.icon}
                </div>
                <span className="font-mono text-xs font-bold text-slate-400 tabular-nums">
                  {benefit.num}
                </span>
              </div>

              <h3 className="font-display text-sm sm:text-[15px] font-bold text-[#111827] leading-snug">
                {benefit.title}
              </h3>

              <p className="text-xs text-[#475569] leading-relaxed">
                {benefit.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. BEAUTIFUL FORM SECTION WITH SUBTLE COLOR ANIMATION */}
      <section className="relative rounded-2xl sm:rounded-3xl p-[1.5px] overflow-hidden shadow-[0_22px_54px_-14px_rgba(15,23,42,0.12),0_8px_28px_-6px_rgba(29,185,110,0.16)]">
        {/* Animated Gradient Frame Border */}
        <motion.div
          aria-hidden="true"
          animate={{
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
          }}
          transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
          style={{ backgroundSize: '220% 220%' }}
          className="absolute inset-0 bg-gradient-to-r from-[#1DB96E] via-[#2563EB] to-[#0D9488] opacity-85"
        />

        {/* Crisp White Inner Container */}
        <div className="relative rounded-[calc(1rem-1.5px)] sm:rounded-[calc(1.5rem-1.5px)] bg-white p-5 sm:p-8 lg:p-9 space-y-6">
          {/* Header + Live Animated Progress Meter */}
          <div className="space-y-4 border-b border-slate-100 pb-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#1DB96E] to-[#0D9488] text-white flex items-center justify-center shrink-0 shadow-[0_6px_16px_rgba(29,185,110,0.32)]">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#111827]">
                    {pick(
                      'Volunteer Registration Form',
                      'वॉलंटियर पंजीकरण आवेदन फॉर्म',
                      'স্বেচ্ছাসেবক নিবন্ধন ফর্ম'
                    )}
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    {pick(
                      'Takes less than 2 minutes. Our coordination team reviews every form carefully.',
                      'फॉर्म भरने में 2 मिनट से कम समय लगेगा। हमारी टीम प्रत्येक आवेदन की समीक्षा करती है।',
                      'ফর্ম পূরণ করতে ২ মিনিটেরও কম সময় লাগবে। আমাদের টিম প্রতিটি আবেদন পর্যালোচনা করে।'
                    )}
                  </p>
                </div>
              </div>

              {!submittedTicket && (
                <div className="shrink-0 flex items-center gap-2 text-xs font-mono font-bold text-[#16A34A] tabular-nums">
                  <span>{formCompletionPercent}%</span>
                  <span className="text-slate-400 font-sans font-medium">
                    {pick('Completed', 'पूर्ण', 'সম্পন্ন')}
                  </span>
                </div>
              )}
            </div>

            {/* Animated Color Progress Bar */}
            {!submittedTicket && (
              <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: Math.max(0.06, formCompletionPercent / 100) }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: 'left center' }}
                  className="h-full w-full rounded-full bg-gradient-to-r from-[#1DB96E] via-[#0D9488] to-[#2563EB]"
                />
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {submittedTicket ? (
              <motion.div
                key="submitted-success"
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl bg-[#ECFDF5]/70 border border-emerald-200 p-6 sm:p-7 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#1DB96E] text-white flex items-center justify-center shrink-0 shadow-[0_8px_20px_rgba(29,185,110,0.35)]">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <h3 className="font-display text-base sm:text-lg font-extrabold text-[#111827]">
                      {pick(
                        'Application Registered Successfully!',
                        'वॉलंटियर आवेदन सफलतापूर्वक दर्ज हो गया!',
                        'আপনার আবেদন সফলভাবে নিবন্ধিত হয়েছে!'
                      )}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {pick(
                        'Thank you for stepping forward to empower citizens. Your reference ticket has been synced directly with our Admin Coordinator.',
                        'नागरिकों को विधिक व साइबर सुरक्षा के प्रति जागरूक करने की इस पहल से जुड़ने के लिए धन्यवाद। आपका आवेदन सीधे हमारे एडमिन पैनल में सुरक्षित दर्ज हो गया है।',
                        'নাগরিকদের সচেতন করার এই উদ্যোগে যুক্ত হওয়ার জন্য ধন্যবাদ। আপনার আবেদনটি সরাসরি আমাদের অ্যাডমিন সিস্টেমে সংরক্ষিত হয়েছে।'
                      )}
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5 pt-2">
                      <span className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 font-mono text-xs font-extrabold text-[#111827] shadow-xs">
                        {submittedTicket}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyTicket}
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-[#475569] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                      >
                        {copiedTicket ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedTicket ? pick('Copied', 'कॉपी हुआ', 'কপি হয়েছে') : pick('Copy Ticket ID', 'आईडी कॉपी करें', 'আইডি কপি')}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-emerald-200/60 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold">
                  <span className="text-[#475569] inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#16A34A]" />
                    <span>{pick('Review Timeline: 3–5 Business Days', 'समीक्षा अवधि: 3–5 कार्य दिवस', 'পর্যালোচনা সময়: ৩–৫ কার্যদিবস')}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="px-5 py-2.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 shadow-[0_6px_16px_rgba(29,185,110,0.3)] transition-all active:scale-95"
                  >
                    <span>{pick('Return to Homepage', 'होमपेज पर वापस जाएं', 'হোমে ফিরে যান')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="volunteer-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onSubmit={handleSubmit}
                className="space-y-4 text-xs sm:text-sm"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block font-bold text-[#111827]">
                      {pick('Full Name *', 'पूरा नाम *', 'পুরো নাম *')}
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={pick('e.g. Ramesh Chandra Sharma', 'जैसे: रमेश चंद्र शर्मा', 'যেমন: রমেশ চন্দ্র শর্মা')}
                      className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] placeholder-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#1DB96E] focus:ring-4 focus:ring-[#1DB96E]/10 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-bold text-[#111827]">
                      {pick('10-Digit Mobile Number (WhatsApp) *', '10-अंकीय मोबाइल नंबर (WhatsApp) *', '১০-সংখ্যার মোবাইল নম্বর (WhatsApp) *')}
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="9876543210"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] placeholder-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#1DB96E] focus:ring-4 focus:ring-[#1DB96E]/10 transition-all font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="block font-bold text-[#111827]">
                      {pick('Email Address *', 'ईमेल पता *', 'ইমেল ঠিকানা *')}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="yourname@gmail.com"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] placeholder-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#1DB96E] focus:ring-4 focus:ring-[#1DB96E]/10 transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-bold text-[#111827]">
                      {pick('City / District *', 'शहर / ज़िला *', 'শহর / জেলা *')}
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder={pick('e.g. Lucknow, Prayagraj', 'जैसे: लखनऊ, प्रयागराज', 'যেমন: কলকাতা, লখনউ')}
                      className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] placeholder-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#1DB96E] focus:ring-4 focus:ring-[#1DB96E]/10 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-bold text-[#111827]">
                      {pick('State *', 'राज्य *', 'রাজ্য *')}
                    </label>
                    <input
                      type="text"
                      required
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder={pick('e.g. Uttar Pradesh, Bihar', 'जैसे: उत्तर प्रदेश, बिहार', 'যেমন: পশ্চিমবঙ্গ, বিহার')}
                      className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] placeholder-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#1DB96E] focus:ring-4 focus:ring-[#1DB96E]/10 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block font-bold text-[#111827]">
                      {pick('Your Role / Background *', 'आपकी पृष्ठभूमि / वर्ग *', 'আপনার ভূমিকা / পটভূমি *')}
                    </label>
                    <select
                      value={roleCategory}
                      onChange={(e) => setRoleCategory(e.target.value as any)}
                      className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] focus:bg-white focus:outline-none focus:border-[#1DB96E] focus:ring-4 focus:ring-[#1DB96E]/10 transition-all font-medium cursor-pointer"
                    >
                      <option value="law_student">{pick('Law Student (LLB / BA-LLB)', 'Law Student (विधि छात्र - LLB)', 'আইনের ছাত্র (Law Student)')}</option>
                      <option value="advocate">{pick('Advocate / Legal Counsel', 'Advocate / अधिवक्ता', 'আইনজীবী (Advocate)')}</option>
                      <option value="social_worker">{pick('Social Worker / NGO Volunteer', 'Social Worker / सामाजिक कार्यकर्ता', 'সমাজকর্মী (Social Worker)')}</option>
                      <option value="para_legal">{pick('Para-Legal Trained / DLSA Certified', 'Para-Legal Trained / DLSA Certified', 'প্যারা-লিগ্যাল প্রশিক্ষিত')}</option>
                      <option value="citizen">{pick('Active Citizen / Youth Leader', 'सक्रिय नागरिक / युवा साथी', 'সক্রিয় নাগরিক')}</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-bold text-[#111827]">
                      {pick('Weekly Availability *', 'साप्ताहिक उपलब्धता *', 'সাপ্তাহিক সময় *')}
                    </label>
                    <select
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] focus:bg-white focus:outline-none focus:border-[#1DB96E] focus:ring-4 focus:ring-[#1DB96E]/10 transition-all font-medium cursor-pointer"
                    >
                      <option value="2-4 hours/week">{pick('2–4 hours per week', '2–4 घंटे प्रति सप्ताह', 'সপ্তাহে ২–৪ ঘণ্টা')}</option>
                      <option value="5-10 hours/week">{pick('5–10 hours per week', '5–10 घंटे प्रति सप्ताह', 'সপ্তাহে ৫–১০ ঘণ্টা')}</option>
                      <option value="Weekends only">{pick('Weekends only', 'केवल शनिवार–रविवार', 'শুধুমাত্র ছুটির দিন')}</option>
                      <option value="Flexible">{pick('Flexible / On-call community aid', 'आवश्यकतानुसार लचीला समय', 'প্রয়োজন অনুযায়ী')}</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-[#111827] flex items-center justify-between">
                    <span>{pick('Prior Legal, Cyber, or Social Experience', 'पूर्व अनुभव या कानूनी/सामाजिक कार्य', 'পূর্ববর্তী অভিজ্ঞতা')}</span>
                    <span className="text-[11px] text-[#64748B] font-normal">({pick('Optional', 'वैकल्पिक', 'ঐচ্ছিক')})</span>
                  </label>
                  <input
                    type="text"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder={pick(
                      'e.g. 3rd Year LLB student, or actively assisting people in cyber safety',
                      'उदा. 3rd Year LLB, या साइबर जागरूकता में सक्रिय',
                      'যেমন: আইনের ছাত্র, বা সামাজিক কাজে যুক্ত'
                    )}
                    className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] placeholder-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#1DB96E] focus:ring-4 focus:ring-[#1DB96E]/10 transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-[#111827]">
                    {pick(
                      'Why do you want to join as a Para-Legal Volunteer? *',
                      'आप पैरा-लीगल वॉलंटियर के रूप में क्यों जुड़ना चाहते हैं? *',
                      'আপনি কেন প্যারা-লিগ্যাল ভলান্টিয়ার হতে চান? *'
                    )}
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={motivation}
                    onChange={(e) => setMotivation(e.target.value)}
                    placeholder={pick(
                      'Write 2–3 sentences about your motivation to help citizens and spread digital defense awareness...',
                      'नागरिकों की सहायता करने और साइबर/विधिक साक्षरता फैलाने की अपनी प्रेरणा के बारे में 2–3 पंक्तियां लिखें...',
                      'নাগরিকদের সাহায্য এবং সাইবার নিরাপত্তা সচেতনতা ছড়ানোর বিষয়ে সংক্ষেপে লিখুন...'
                    )}
                    className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] placeholder-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#1DB96E] focus:ring-4 focus:ring-[#1DB96E]/10 transition-all resize-y"
                  />
                </div>

                <label className="flex items-start gap-3 p-4 rounded-xl bg-[#F8FAFC] hover:bg-[#F0FDF4] border border-slate-200 transition-colors cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={agreedToEthics}
                    onChange={(e) => setAgreedToEthics(e.target.checked)}
                    required
                    className="mt-0.5 w-4 h-4 accent-[#1DB96E] rounded cursor-pointer shrink-0"
                  />
                  <span className="text-xs text-[#475569] leading-relaxed font-medium">
                    {pick(
                      'I pledge to assist citizens selflessly, uphold ethical legal standards, never misuse legal guidance, and maintain strict confidentiality.',
                      'मैं नागरिकों की निःस्वार्थ सहायता करने, विधिक आचार संहिता का पालन करने और गोपनीयता बनाए रखने की प्रतिज्ञा करता/करती हूँ।',
                      'আমি নাগরিকদের নিঃস্বার্থভাবে সাহায্য করার এবং সর্বোচ্চ গোপনীয়তা ও নৈতিকতা বজায় রাখার অঙ্গীকার করছি।'
                    )}
                  </span>
                </label>

                {errorMsg && (
                  <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-red-200 text-xs text-red-700 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="relative overflow-hidden px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#1DB96E] via-[#16A34A] to-[#0D9488] disabled:opacity-50 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 shadow-[0_10px_24px_-4px_rgba(29,185,110,0.45)] transition-all"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>
                      {isSubmitting
                        ? pick('Submitting Application...', 'आवेदन भेजा जा रहा है...', 'আবেদন জমা হচ্ছে...')
                        : pick('Submit Volunteer Application', 'वॉलंटियर आवेदन जमा करें', 'আবেদন জমা দিন')}
                    </span>
                  </motion.button>

                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="px-5 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#111827] font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                  >
                    <FileCheck className="w-4 h-4 text-[#64748B] shrink-0" />
                    <span>{pick('Have Questions? Contact Us', 'कोई सवाल? संपर्क करें', 'প্রশ্ন আছে? যোগাযোগ')}</span>
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
};
