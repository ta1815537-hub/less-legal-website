import React, { useState, useEffect, useRef } from 'react';
import { PageRoute } from '../types';
import {
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  BadgeCheck,
  FileText,
  Award,
  CloudUpload,
  Ban,
  Calculator,
  Printer,
  Lock,
  ExternalLink,
  Smartphone,
  Download,
  X
} from '../components/icons/XmlIcons';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { launchLessLegalApp, DEFAULT_PLAY_STORE_URL } from '../utils/deepLink';
import { adminStorage } from '../utils/adminStorage';

interface PremiumPageProps {
  onNavigate: (route: PageRoute) => void;
}

interface RollingUnitProps {
  value: number;
  label: string;
}

const RollingCountdownUnit: React.FC<RollingUnitProps> = ({ value, label }) => {
  const formatted = String(value).padStart(2, '0');

  return (
    <div className="relative rounded-xl bg-[#F8FAFC] border border-emerald-200/80 py-2.5 px-1.5 flex flex-col items-center justify-center overflow-hidden shadow-2xs">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#1DB96E] to-transparent"
      />
      <div className="relative h-7 sm:h-8 w-full flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={formatted}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="text-lg sm:text-2xl font-extrabold text-[#111827] font-mono tabular-nums tracking-tight"
          >
            {formatted}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#16A34A] mt-0.5">
        {label}
      </span>
    </div>
  );
};

export const PremiumPage: React.FC<PremiumPageProps> = ({ onNavigate }) => {
  const { language, pick } = useLanguage();
  const isHindi = language === 'hi';
  const isBengali = language === 'bn';

  const [timeLeft, setTimeLeft] = useState({ days: 120, hours: 14, minutes: 28, seconds: 45 });
  const [playStoreUrl, setPlayStoreUrl] = useState<string>(DEFAULT_PLAY_STORE_URL);
  const [installPromptOpen, setInstallPromptOpen] = useState(false);
  const [redirectSeconds, setRedirectSeconds] = useState<number>(3);
  const redirectTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const cfg = adminStorage.getSiteAppConfig();
    if (cfg.playStoreUrl?.trim()) {
      setPlayStoreUrl(cfg.playStoreUrl.trim());
    }
    adminStorage
      .fetchSiteAppConfigFromCloud(false)
      .then((res) => {
        if (res?.playStoreUrl?.trim()) setPlayStoreUrl(res.playStoreUrl.trim());
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const STORAGE_KEY = 'less_legal_promo_target_120d_v1';
    let targetTime = localStorage.getItem(STORAGE_KEY);
    const ONE_HUNDRED_TWENTY_DAYS_MS = (120 * 24 * 3600 + 14 * 3600 + 28 * 60 + 45) * 1000;

    if (!targetTime) {
      const newTarget = Date.now() + ONE_HUNDRED_TWENTY_DAYS_MS;
      localStorage.setItem(STORAGE_KEY, newTarget.toString());
      targetTime = newTarget.toString();
    }

    const interval = setInterval(() => {
      const difference = parseInt(targetTime!, 10) - Date.now();
      if (difference <= 0) {
        const newTarget = Date.now() + ONE_HUNDRED_TWENTY_DAYS_MS;
        localStorage.setItem(STORAGE_KEY, newTarget.toString());
        targetTime = newTarget.toString();
      } else {
        const d = Math.floor(difference / (1000 * 60 * 60 * 24));
        const h = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((difference % (1000 * 60)) / 1000);
        setTimeLeft({ days: d, hours: h, minutes: m, seconds: s });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearInterval(redirectTimerRef.current);
    };
  }, []);

  const handleClaimClick = () => {
    if (redirectTimerRef.current) clearInterval(redirectTimerRef.current);

    launchLessLegalApp('premium', {
      playStoreUrl,
      onAppNotInstalled: (storeUrl) => {
        setInstallPromptOpen(true);
        setRedirectSeconds(3);
        let secs = 3;
        redirectTimerRef.current = setInterval(() => {
          secs -= 1;
          setRedirectSeconds(secs);
          if (secs <= 0) {
            if (redirectTimerRef.current) clearInterval(redirectTimerRef.current);
            try {
              window.location.assign(storeUrl);
            } catch {}
          }
        }, 1000);
      }
    });
  };

  const closeInstallPrompt = () => {
    if (redirectTimerRef.current) clearInterval(redirectTimerRef.current);
    setInstallPromptOpen(false);
  };

  const passBenefits = isHindi
    ? [
        {
          icon: Ban,
          title: '100% विज्ञापन-मुक्त अनुभव (आजीवन)',
          desc: 'Less Legal Android App के अंदर कोई बैनर, पॉपअप या इंटरस्टिशियल विज्ञापन नहीं — बिना किसी रुकावट के काम करें।'
        },
        {
          icon: BadgeCheck,
          title: 'सत्यापित ब्लू प्रो बैज एवं प्रोफाइल रिंग',
          desc: 'आपके नाम के आगे आधिकारिक Verified Pro Blue Badge और प्रोफाइल रिंग सक्रिय हो जाती है।'
        },
        {
          icon: Award,
          title: 'वॉटरमार्क-रहित पोस्टर एवं प्रो एक्सपोर्ट',
          desc: 'Poster Hub से अपनी फोटो व नाम के साथ दैनिक व त्योहार पोस्टर बिना किसी वॉटरमार्क के गैलरी में सेव करें।'
        },
        {
          icon: FileText,
          title: 'संपूर्ण PDF और डॉक्यूमेंट वर्कस्पेस',
          desc: '16 ऑन-डिवाइस PDF टूल्स (Doc Scanner, OCR, Merge, Compress, Password Lock/Unlock) और Legal Doc Writer।'
        },
        {
          icon: Calculator,
          title: 'बही खाता, बिलिंग और कंसल्टेशन टाइमर',
          desc: 'A4 PDF लेजर रिपोर्ट, Quick Scan GST बिलिंग, थर्मल प्रिंटर सपोर्ट, 18 कैलकुलेटर व 28 राज्यों का भूमि कन्वर्टर।'
        },
        {
          icon: CloudUpload,
          title: 'Google Drive बैकअप एवं सभी डिवाइस पर रिस्टोर',
          desc: 'आपका ₹99 पास हमेशा के लिए आपकी ईमेल आईडी से लिंक रहता है — नया फ़ोन लेने पर भी आसानी से रिस्टोर करें।'
        }
      ]
    : isBengali
      ? [
          {
            icon: Ban,
            title: '১০০% বিজ্ঞাপন-মুক্ত অভিজ্ঞতা (আজীবন)',
            desc: 'Less Legal Android App-এর ভেতরে কোনো ব্যানার বা পপআপ বিজ্ঞাপন নেই — নিরবচ্ছিন্নভাবে কাজ করুন।'
          },
          {
            icon: BadgeCheck,
            title: 'ভেরিফায়েড ব্লু প্রো ব্যাজ ও প্রোফাইল রিং',
            desc: 'অ্যাপের ভেতরে আপনার নামের পাশে অফিসিয়াল Verified Pro Blue Badge এবং প্রোফাইল রিং সক্রিয় হয়।'
          },
          {
            icon: Award,
            title: 'ওয়াটারমার্ক-মুক্ত পোস্টার ও প্রো এক্সপোর্ট',
            desc: 'Poster Hub থেকে আপনার ছবি ও নাম সহ দৈনিক ও উৎসবের পোস্টার কোনো ওয়াটারমার্ক ছাড়াই সেভ করুন।'
          },
          {
            icon: FileText,
            title: 'সম্পূর্ণ PDF ও ডকুমেন্ট ওয়ার্কস্পেস',
            desc: '১৬টি অন-ডিভাইস PDF টুলস (Doc Scanner, OCR, Merge, Compress, Password Lock/Unlock) ও Legal Doc Writer।'
          },
          {
            icon: Calculator,
            title: 'বহি খাতা, বিলিং ও কনসালটেশন টাইমার',
            desc: 'A4 PDF লেজার রিপোর্ট, Quick Scan GST বিলিং, থার্মাল প্রিন্টার সাপোর্ট ও ২৮ রাজ্যের জমি কনভার্টার।'
          },
          {
            icon: CloudUpload,
            title: 'Google Drive ব্যাকআপ ও সব ডিভাইসে রিস্টোর',
            desc: 'আপনার ₹৯৯ পাস স্থায়ীভাবে আপনার ইমেইল আইডির সাথে যুক্ত থাকে — নতুন ফোনেও সহজে রিস্টোর করুন।'
          }
        ]
      : [
          {
            icon: Ban,
            title: '100% Ad-Free Experience Forever',
            desc: 'Zero banner, native, interstitial, or launch ads inside the Less Legal Android App — pure distraction-free speed.'
          },
          {
            icon: BadgeCheck,
            title: 'Verified Blue Pro Badge & Avatar Ring',
            desc: 'Unlock the official Verified Pro Blue Badge beside your profile name across the Less Legal Android App.'
          },
          {
            icon: Award,
            title: 'Watermark-Free Posters & Clean Exports',
            desc: 'Download daily & festival posters with your custom photo and designation from Poster Hub completely watermark-free.'
          },
          {
            icon: FileText,
            title: 'Full 16 PDF Tools & Legal Doc Writer',
            desc: 'Unlimited access to Doc Scanner, OCR, Merge, Compress, Split, Password Lock/Unlock, RTI A4 PDF & Doc Writer.'
          },
          {
            icon: Printer,
            title: 'Bahi Khata, Quick Billing & Calculators',
            desc: 'A4 PDF Ledger Reports, Quick Scan Billing with Bluetooth Thermal Print, Consultation Timer & 28-State Land Converter.'
          },
          {
            icon: CloudUpload,
            title: 'Encrypted Drive Backup & Lifetime Restore',
            desc: 'Permanently bound to your registered Email ID via Razorpay / Google Play — restore anytime on any Android device.'
          }
        ];

  const comparisonRows = isHindi
    ? [
        { feature: 'विज्ञापन (Ads Inside App)', free: 'विज्ञापन सहित', pro: '100% विज्ञापन-मुक्त' },
        { feature: 'प्रोफाइल वेरिफाइड बैज', free: 'सामान्य खाता', pro: 'Verified Pro Badge' },
        { feature: 'पोस्टर हब डाउनलोड', free: 'वॉटरमार्क के साथ', pro: 'बिना वॉटरमार्क (HD)' },
        { feature: 'सभी PDF, बही खाता व कन्वर्टर टूल्स', free: 'सीमित / ऐड-सपोर्टेड', pro: 'असीमित आजीवन एक्सेस' },
        { feature: 'पेमेंट मॉडल', free: 'मुफ्त', pro: 'केवल ₹99 (एक बार, ऑटो-रिन्यू नहीं)' }
      ]
    : isBengali
      ? [
          { feature: 'অ্যাপের ভেতরে বিজ্ঞাপন', free: 'বিজ্ঞাপন সহ', pro: '১০০% বিজ্ঞাপন-মুক্ত' },
          { feature: 'প্রোফাইল ভেরিফায়েড ব্যাজ', free: 'সাধারণ অ্যাকাউন্ট', pro: 'Verified Pro Badge' },
          { feature: 'পোস্টার হাব ডাউনলোড', free: 'ওয়াটারমার্ক সহ', pro: 'ওয়াটারমার্ক ছাড়া (HD)' },
          { feature: 'সকল PDF, বহি খাতা ও কনভার্টার টুলস', free: 'বিজ্ঞাপন-সমর্থিত', pro: 'সীমাহীন আজীবন অ্যাক্সেস' },
          { feature: 'পেমেন্ট মডেল', free: 'বিনামূল্যে', pro: 'মাত্র ₹৯৯ (একবার, অটো-রিনিউ নেই)' }
        ]
      : [
          { feature: 'In-App Experience', free: 'Ad-Supported', pro: '100% Ad-Free Forever' },
          { feature: 'Profile Identity', free: 'Standard Account', pro: 'Verified Blue Pro Badge' },
          { feature: 'Poster Hub Exports', free: 'With Watermark', pro: 'Watermark-Free HD' },
          { feature: 'PDF, Bahi Khata & Utility Suite', free: 'Ad-Supported Access', pro: 'Uninterrupted Pro Access' },
          { feature: 'Billing Model', free: 'Free', pro: '₹99 One-Time (Zero Auto-Renewal)' }
        ];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-28 space-y-7 text-[#111827]">
      {/* Header with Less Legal App Identity & Download Pill */}
      <div className="flex justify-end">
        <button
          onClick={() => onNavigate('download')}
          className="text-xs font-bold text-[#16A34A] hover:text-[#15803D] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap bg-[#ECFDF5] border border-emerald-200 px-3.5 py-1.5 rounded-full"
        >
          <Smartphone className="w-3.5 h-3.5 shrink-0" />
          <span>{pick('Download Less Legal App', 'Less Legal App डाउनलोड करें', 'Less Legal App ডাউনলোড করুন')}</span>
        </button>
      </div>

      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#E0F2FE] border border-sky-200 shadow-2xs">
          <img
            src="/icons/less-legal-app.png"
            alt="Less Legal Android App"
            className="w-5 h-5 rounded-md object-cover shrink-0"
          />
          <span className="text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider text-[#2563EB]">
            {pick(
              'LESS LEGAL ANDROID APP • LIFETIME VIP PASS',
              'LESS LEGAL ANDROID APP • आजीवन वीआईपी पास',
              'LESS LEGAL ANDROID APP • আজীবন ভিআইপি পাস'
            )}
          </span>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight [text-wrap:balance]">
          {pick(
            'Unlock Less Legal App Forever for ₹99',
            'Less Legal App को ₹99 में आजीवन अनलॉक करें',
            'মাত্র ₹৯৯-এ আজীবনের জন্য Less Legal App আনলক করুন'
          )}
        </h1>

        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          {pick(
            'This one-time ₹99 Lifetime Pass unlocks Pro & Ad-Free access inside the Less Legal Android App. Using lesscreation.com website remains 100% free for everyone.',
            'यह ₹99 का एकमुश्त लाइफटाइम पास विशेष रूप से Less Legal Android App (विज्ञापन-मुक्त + Verified Pro Badge + प्रो टूल्स) के लिए है। lesscreation.com वेबसाइट का उपयोग सभी के लिए 100% मुफ्त है।',
            'এই এককালীন ₹৯৯ লাইফটাইম পাসটি শুধুমাত্র Less Legal Android App-এর Pro এবং বিজ্ঞাপন-মুক্ত সুবিধার জন্য। lesscreation.com ওয়েবসাইট সবার জন্য ১০০% বিনামূল্যে ব্যবহারযোগ্য।'
          )}
        </p>
      </div>

      {/* Main White VIP Pricing & Rolling Countdown Card */}
      <div className="max-w-lg mx-auto relative rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-[0_14px_40px_rgba(15,23,42,0.08)] p-6 sm:p-8 text-center space-y-6 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#1DB96E] via-[#2563EB] to-[#1DB96E]"
        />

        {/* App Lockup + Price */}
        <div className="flex flex-col items-center space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
              <img
                src="/icons/less-legal-app.png"
                alt="Less Legal App"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-left">
              <div className="font-display text-sm font-bold text-[#111827]">Less Legal Android App</div>
              <div className="text-[11px] text-[#16A34A] font-semibold">
                {pick('Special Lifetime Pro Pass', 'स्पेशल आजीवन सदस्यता ऑफर', 'বিশেষ আজীবন প্রো পাস')}
              </div>
            </div>
          </div>

          <div className="pt-1">
            <div className="flex items-baseline justify-center gap-2">
              <span className="font-display text-4xl sm:text-5xl font-extrabold text-[#16A34A] font-mono tabular-nums">
                ₹99
              </span>
              <span className="text-sm text-[#94A3B8] line-through font-mono">₹999</span>
            </div>
            <span className="block text-[11px] font-mono text-[#64748B] uppercase tracking-widest mt-1">
              {pick(
                'One-Time Payment • Never Recurring',
                'एक बार का भुगतान • कोई मासिक शुल्क नहीं',
                'এককালীন পেমেন্ট • কোনো মাসিক চার্জ নেই'
              )}
            </span>
          </div>
        </div>

        {/* Stylish Animated Rolling Countdown Timer */}
        <div className="space-y-2">
          <div className="text-[10px] font-mono uppercase tracking-widest text-[#2563EB] font-bold">
            {pick('Special Offer Ends In', 'सीमित समय विशेष ऑफर समाप्त होने में शेष:', 'বিশেষ অফার শেষ হতে বাকি:')}
          </div>
          <div className="grid grid-cols-4 gap-2 sm:gap-2.5 p-2.5 rounded-2xl bg-[#F1F5F9]/80 border border-slate-200/80">
            <RollingCountdownUnit value={timeLeft.days} label={pick('Days', 'दिन', 'দিন')} />
            <RollingCountdownUnit value={timeLeft.hours} label={pick('Hours', 'घंटे', 'ঘণ্টা')} />
            <RollingCountdownUnit value={timeLeft.minutes} label={pick('Mins', 'मिनट', 'মিনিট')} />
            <RollingCountdownUnit value={timeLeft.seconds} label={pick('Secs', 'सेकंड', 'সেকেন্ড')} />
          </div>
        </div>

        {/* Key Value Highlights inside Card */}
        <ul className="text-left space-y-2.5 text-xs text-[#334155] border-t border-slate-100 pt-4">
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#1DB96E] shrink-0" />
            <span>
              {pick(
                '100% Ad-Free Less Legal Android App Forever',
                'Less Legal App में 100% विज्ञापन-मुक्त अनुभव (आजीवन)',
                'Less Legal App-এ আজীবন ১০০% বিজ্ঞাপন-মুক্ত অভিজ্ঞতা'
              )}
            </span>
          </li>
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#1DB96E] shrink-0" />
            <span>
              {pick(
                'Verified Blue Badge & Watermark-Free Poster Exports',
                'Verified Blue Pro Badge व वॉटरमार्क-रहित पोस्टर डाउनलोड',
                'Verified Blue Badge ও ওয়াটারমার্ক-মুক্ত পোস্টার এক্সপোর্ট'
              )}
            </span>
          </li>
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#1DB96E] shrink-0" />
            <span>
              {pick(
                '16 PDF Tools, Bahi Khata A4 Reports & Bill Memo',
                '16 PDF टूल्स, बही खाता PDF लेजर व कंसल्टेशन बिल मेमो',
                '১৬টি PDF টুলস, বহি খাতা A4 রিপোর্ট ও কনসালটেশন বিল মেমো'
              )}
            </span>
          </li>
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#1DB96E] shrink-0" />
            <span>
              {pick(
                'Forever Linked to Your Email ID via App Checkout',
                'आपकी ईमेल आईडी से स्थायी रूप से लिंक • Razorpay / Play Billing',
                'আপনার ইমেইল আইডির সাথে স্থায়ীভাবে যুক্ত • Razorpay / Play বিলিং'
              )}
            </span>
          </li>
        </ul>

        {/* Primary Claim Button */}
        <div className="space-y-2.5 pt-1">
          <button
            onClick={handleClaimClick}
            className="w-full py-3.5 px-5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs sm:text-sm shadow-sm cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all active:scale-[0.99]"
          >
            <span>
              {pick(
                'Claim ₹99 Pass in Less Legal App',
                'Less Legal App में ₹99 पास क्लेम करें',
                'Less Legal App-এ ₹৯৯ পাস ক্লেম করুন'
              )}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>

          <p className="text-[11px] text-[#64748B] leading-relaxed">
            {pick(
              'Opens the Membership section inside your installed Less Legal app, or directs you to Google Play Store to install.',
              'क्लिक करने पर आपके फ़ोन में इंस्टॉल Less Legal App का Membership सेक्शन खुलेगा। ऐप इंस्टॉल न होने पर Google Play Store पर रीडायरेक्ट किया जाएगा।',
              'ক্লিক করলে আপনার ফোনে ইনস্টল থাকা Less Legal App-এর Membership সেকশন খুলবে, অথবা ইনস্টল না থাকলে Google Play Store-এ নিয়ে যাবে।'
            )}
          </p>
        </div>
      </div>

      {/* Why Upgrade Grid */}
      <section className="space-y-4 pt-2">
        <div className="border-b border-slate-200/80 pb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#111827] tracking-tight">
            {pick(
              'What You Unlock Forever with ₹99 Lifetime Pass',
              '₹99 लाइफटाइम पास लेने के प्रमुख फायदे',
              '₹৯৯ লাইফটাইম পাসের মাধ্যমে আজীবনের সুবিধাসমূহ'
            )}
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[11px] font-mono font-bold">
            {pick(
              'One-Time Purchase • Lifetime Validity',
              'सिर्फ एक बार • आजीवन वैधता',
              'এককালীন ক্রয় • আজীবন মেয়াদ'
            )}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {passBenefits.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="mod-card p-5 space-y-2.5"
              >
                <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex items-start gap-2">
                  <span aria-hidden="true" className="w-[3px] rounded-full bg-[#1DB96E] shrink-0 self-stretch my-0.5" />
                  <h3 className="font-display text-sm font-bold text-[#111827] leading-snug">{item.title}</h3>
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Free Account vs ₹99 Lifetime Pro Comparison */}
      <section className="rounded-2xl bg-white border border-slate-200/90 overflow-hidden shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between gap-3 bg-[#F8FAFC]">
          <h2 className="font-display text-sm sm:text-base font-bold text-[#111827]">
            {pick(
              'Free Account vs ₹99 Lifetime Pro Pass',
              'फ्री अकाउंट बनाम ₹99 लाइफटाइम प्रो पास',
              'ফ্রি অ্যাকাউন্ট বনাম ₹৯৯ লাইফটাইম প্রো পাস'
            )}
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[11px] font-mono font-bold">Less Legal App</span>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {comparisonRows.map((row, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 px-4 sm:px-5 py-3.5 items-center">
              <div className="col-span-12 sm:col-span-5 font-semibold text-[#111827]">{row.feature}</div>
              <div className="col-span-6 sm:col-span-3 text-[#64748B]">{row.free}</div>
              <div className="col-span-6 sm:col-span-4 font-bold text-[#16A34A]">{row.pro}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Transparent Billing Guarantees & Policy Links */}
      <section className="mod-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#1DB96E] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-display font-bold text-[#111827]">
              {pick(
                '100% Transparent: Zero Auto-Debit or Hidden Charges',
                'पूर्ण पारदर्शिता: कोई ऑटो-डेबिट या छिपा शुल्क नहीं',
                '১০০% স্বচ্ছ: কোনো অটো-ডেবিট বা গোপন চার্জ নেই'
              )}
            </div>
            <p className="text-[#475569] leading-relaxed">
              {pick(
                'Checkout happens directly inside the Less Legal Android App via certified Razorpay / Google Play Billing.',
                'पेमेंट सीधे Less Legal Android App के अंदर प्रमाणित Razorpay / Google Play Billing से होता है।',
                'পেমেন্ট সরাসরি Less Legal Android App-এর ভেতরে নিরাপদ Razorpay / Google Play Billing-এর মাধ্যমে সম্পন্ন হয়।'
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 font-semibold">
          <button
            onClick={() => onNavigate('refund')}
            className="text-[#16A34A] hover:underline cursor-pointer whitespace-nowrap"
          >
            {pick('Refund Policy', 'रिफंड नीति पढ़ें', 'রিফান্ড নীতি')}
          </button>
          <span aria-hidden="true" className="text-slate-300">•</span>
          <button
            onClick={() => onNavigate('terms')}
            className="text-[#475569] hover:text-[#111827] cursor-pointer whitespace-nowrap"
          >
            {pick('Terms', 'नियम व शर्तें', 'শর্তাবলী')}
          </button>
        </div>
      </section>

      {/* In-Page Modal when Less Legal App is NOT Installed */}
      <AnimatePresence>
        {installPromptOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-5 text-center relative"
            >
              <button
                onClick={closeInstallPrompt}
                aria-label="Close modal"
                className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-[#64748B] hover:text-[#111827] hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-16 h-16 mx-auto rounded-2xl overflow-hidden">
                <img
                  src="/icons/less-legal-app.png"
                  alt="Less Legal Android App"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#E0F2FE] text-[10px] font-mono uppercase tracking-wider text-[#2563EB] font-bold">
                  <Lock className="w-3.5 h-3.5" />
                  <span>{pick('LESS LEGAL APP REQUIRED', 'ऐप इंस्टॉल आवश्यक है', 'অ্যাপ ইনস্টল প্রয়োজন')}</span>
                </div>

                <h3 className="font-display text-lg font-bold text-[#111827]">
                  {pick('Install Less Legal App First', 'पहले Less Legal App इंस्टॉल करें', 'প্রথমে Less Legal App ইনস্টল করুন')}
                </h3>

                <p className="text-xs text-[#475569] leading-relaxed">
                  {pick(
                    'Less Legal App was not detected on this device. Please install Less Legal from Google Play Store to unlock your ₹99 Lifetime Pass inside the app.',
                    'आपके फ़ोन में Less Legal App इंस्टॉल नहीं मिला। ₹99 लाइफटाइम पास लेने और अनलॉक करने के लिए कृपया Google Play Store से Less Legal ऐप इंस्टॉल करें।',
                    'আপনার ডিভাইসে Less Legal App পাওয়া যায়নি। অ্যাপের ভেতরে ₹৯৯ লাইফটাইম পাস আনলক করতে Google Play Store থেকে Less Legal ইনস্টল করুন।'
                  )}
                </p>

                {redirectSeconds > 0 && (
                  <p className="text-[11px] font-mono text-[#16A34A] font-semibold pt-1">
                    {pick(
                      `Redirecting to Google Play Store in ${redirectSeconds}s...`,
                      `${redirectSeconds} सेकंड में Play Store पर रीडायरेक्ट हो रहा है...`,
                      `${redirectSeconds} সেকেন্ডের মধ্যে Play Store-এ রিডাইরেক্ট হচ্ছে...`
                    )}
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <a
                  href={playStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeInstallPrompt}
                  className="flex-1 py-3 px-4 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  <span>{pick('Install on Google Play', 'Play Store से इंस्टॉल करें', 'Play Store থেকে ইনস্টল করুন')}</span>
                </a>

                <button
                  onClick={() => {
                    closeInstallPrompt();
                    onNavigate('download');
                  }}
                  className="py-3 px-4 rounded-xl bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-slate-200 hover:border-emerald-300 text-[#111827] hover:text-[#16A34A] font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>{pick('App Details', 'ऐप विवरण', 'অ্যাপের বিবরণ')}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
