import React, { useState, useEffect } from 'react';
import { PageRoute } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../translations';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Scale,
  Quote,
  BookOpen,
  ShieldCheck,
  Award,
  CheckCircle,
  AlertTriangle,
  Compass,
  Landmark,
  FileCheck,
  UserCheck,
  Smartphone,
  FacebookBlueVerifiedBadge,
  Mail,
  Phone,
  ExternalLink,
} from '../components/icons/XmlIcons';
import founderPortrait from '../assets/images/founder_portrait.jpg';
import { adminStorage, SocialChannelLink, DEFAULT_SOCIAL_CHANNELS } from '../utils/adminStorage';

interface FounderPageProps {
  onNavigate: (route: PageRoute) => void;
}

const FOUNDER_PORTRAIT_URL = 'https://www.lesscreation.com/advocate-anurag-gurauli.jpg';
const FOUNDER_EMAIL = 'advocatetiwaribaba@gmail.com';
const FOUNDER_PHONE_DISPLAY = '+91 8400687272';
const FOUNDER_PHONE_SCHEMA = '+91-8400687272';
const FOUNDER_PHONE_TEL = 'tel:+918400687272';

const FALLBACK_IMAGES = [
  '/advocate-anurag-gurauli.jpg',
  founderPortrait,
  '/Founder1.jpg',
  '/images/anurag_tiwari.jpg',
  '/images/founder.jpg'
];

const GENERIC_SOCIAL_ROOTS = new Set([
  'https://facebook.com',
  'https://www.facebook.com',
  'https://instagram.com',
  'https://www.instagram.com',
  'https://youtube.com',
  'https://www.youtube.com',
  'https://x.com',
  'https://twitter.com',
  'https://linkedin.com',
  'https://www.linkedin.com',
]);

export const FounderPage: React.FC<FounderPageProps> = ({ onNavigate }) => {
  const { language, pick } = useLanguage();
  const f = translations[language].founder;
  const [imgIndex, setImgIndex] = useState(0);
  const [socialLinks, setSocialLinks] = useState<SocialChannelLink[]>(DEFAULT_SOCIAL_CHANNELS);

  useEffect(() => {
    const unsub = adminStorage.subscribeToSocialChannels((channels) => {
      if (Array.isArray(channels) && channels.length > 0) {
        setSocialLinks(channels);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Anurag Gurauli — Advocate & Founder of Less Creation';

    const upsertMeta = (attr: 'name' | 'property', key: string, value: string): (() => void) => {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      const created = !el;
      const prevVal = el?.getAttribute('content') ?? null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
      return () => {
        if (created) {
          el?.remove();
        } else if (prevVal !== null) {
          el?.setAttribute('content', prevVal);
        }
      };
    };

    const canonicalEl = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    const prevCanonical = canonicalEl?.getAttribute('href') ?? null;
    const createdCanonical = !canonicalEl;
    const targetCanonical = canonicalEl ?? document.createElement('link');
    targetCanonical.setAttribute('rel', 'canonical');
    targetCanonical.setAttribute('href', 'https://www.lesscreation.com/founder');
    if (createdCanonical) {
      document.head.appendChild(targetCanonical);
    }

    const restoreMeta = [
      upsertMeta(
        'name',
        'description',
        'Contact Advocate Anurag Gurauli (Allahabad High Court & Kaushambi, Founder of Less Creation) — Email: advocatetiwaribaba@gmail.com | Phone: +91 8400687272.'
      ),
      upsertMeta('property', 'og:title', 'Anurag Gurauli — Advocate & Founder of Less Creation'),
      upsertMeta(
        'property',
        'og:description',
        'Official profile & contact of Advocate Anurag Gurauli (Kaushambi & Allahabad High Court). Email: advocatetiwaribaba@gmail.com | Phone: +91 8400687272.'
      ),
      upsertMeta('property', 'og:url', 'https://www.lesscreation.com/founder'),
      upsertMeta('property', 'og:image', FOUNDER_PORTRAIT_URL),
      upsertMeta('property', 'og:image:alt', 'Anurag Gurauli - Advocate and Founder of Less Creation'),
      upsertMeta('name', 'twitter:image', FOUNDER_PORTRAIT_URL),
    ];

    const configuredSocialUrls = socialLinks
      .filter((ch) => ch.isActive && typeof ch.url === 'string' && ch.url.startsWith('http'))
      .map((ch) => ch.url.trim().replace(/\/+$/, ''))
      .filter((url) => !GENERIC_SOCIAL_ROOTS.has(url.toLowerCase()));

    const sameAs = Array.from(
      new Set([
        'https://www.lesscreation.com/founder',
        'https://www.lesscreation.com/author/anurag-gurauli',
        ...configuredSocialUrls,
      ])
    );

    const personSchema = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Anurag Gurauli',
      alternateName: ['Advocate Anurag Gurauli', 'Adv. Anurag Gurauli'],
      jobTitle: 'Advocate & Founder',
      description:
        'Advocate practicing at Allahabad High Court and Kaushambi, and Founder of Less Creation cyber defense and legal awareness platform.',
      url: 'https://www.lesscreation.com/founder',
      image: FOUNDER_PORTRAIT_URL,
      email: `mailto:${FOUNDER_EMAIL}`,
      telephone: FOUNDER_PHONE_SCHEMA,
      worksFor: {
        '@type': 'Organization',
        name: 'Less Creation',
        url: 'https://www.lesscreation.com',
      },
      affiliation: {
        '@type': 'Organization',
        name: 'Allahabad High Court',
      },
      workLocation: {
        '@type': 'Place',
        name: 'Kaushambi & Allahabad High Court, Uttar Pradesh, India',
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Kaushambi',
        addressRegion: 'Uttar Pradesh',
        addressCountry: 'IN',
      },
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: FOUNDER_PHONE_SCHEMA,
        email: FOUNDER_EMAIL,
        contactType: 'Legal Consultation & Office Inquiry',
        areaServed: 'IN',
        availableLanguage: ['Hindi', 'English', 'Bengali'],
      },
      sameAs,
    };

    const existingScript = document.getElementById('founder-person-schema');
    if (existingScript) existingScript.remove();
    const script = document.createElement('script');
    script.id = 'founder-person-schema';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(personSchema);
    document.head.appendChild(script);

    return () => {
      document.title = prevTitle;
      restoreMeta.forEach((fn) => fn());
      if (createdCanonical) {
        targetCanonical.remove();
      } else if (prevCanonical !== null) {
        targetCanonical.setAttribute('href', prevCanonical);
      }
      script.remove();
    };
  }, [socialLinks]);

  const handleImageError = () => {
    setImgIndex((prev) => (prev + 1 < FALLBACK_IMAGES.length ? prev + 1 : prev));
  };

  const visionFlow = [
    { step: '01', label: f.visionSteps.idea },
    { step: '02', label: f.visionSteps.problem },
    { step: '03', label: f.visionSteps.technology },
    { step: '04', label: f.visionSteps.product },
    { step: '05', label: f.visionSteps.impact }
  ];

  // Pre-filled Multilingual Email Redirect (Hindi / English / Bengali)
  const prefilledEmailSubject = pick(
    'Legal Consultation / Inquiry — Adv. Anurag Gurauli',
    'विधिक परामर्श / संपर्क — अधिवक्ता अनुराग गुरौली',
    'আইনি পরামর্শ / যোগাযোগ — অ্যাডভোকেট অনুরাগ গুরৌলি'
  );
  const prefilledEmailBody = pick(
    'Hello Advocate Anurag Gurauli,\n\nI visited your official profile on Less Creation and would like to contact you regarding:\n\nName:\nCity / State:\nSubject / Query:\n',
    'नमस्ते अधिवक्ता अनुराग गुरौली जी,\n\nमैंने Less Creation पर आपका आधिकारिक प्रोफ़ाइल देखा और निम्न विषय पर संपर्क करना चाहता/चाहती हूँ:\n\nनाम:\nशहर / राज्य:\nविषय / प्रश्न:\n',
    'নমস্কার অ্যাডভোকেট অনুরাগ গুরৌলি,\n\nআমি Less Creation-এ আপনার অফিশিয়াল প্রোফাইল দেখেছি এবং নিম্নলিখিত বিষয়ে যোগাযোগ করতে চাই:\n\nনাম:\nশহর / রাজ্য:\nবিষয় / প্রশ্ন:\n'
  );
  const mailtoFounderHref = `mailto:${FOUNDER_EMAIL}?subject=${encodeURIComponent(prefilledEmailSubject)}&body=${encodeURIComponent(prefilledEmailBody)}`;
  const gmailWebFounderHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(FOUNDER_EMAIL)}&su=${encodeURIComponent(prefilledEmailSubject)}&body=${encodeURIComponent(prefilledEmailBody)}`;

  // Shared Animated Golden Metallic Shine Style for Founder Name
  const goldenShineStyle: React.CSSProperties = {
    backgroundImage:
      'linear-gradient(110deg, #7C4D00 0%, #B7791F 22%, #F6AD55 38%, #FFF7CC 48%, #FBBF24 58%, #975A16 78%, #7C4D00 100%)',
    backgroundSize: '220% 100%',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
  };

  return (
    <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-28 space-y-8 text-[#111827]">

      {/* 1. ULTRA-PREMIUM EXECUTIVE FOUNDER HERO CARD */}
      <section className="relative rounded-3xl p-[1.5px] overflow-hidden shadow-[0_24px_60px_-14px_rgba(15,23,42,0.16),0_10px_30px_-8px_rgba(217,119,6,0.22)]">
        {/* Animated Luxury Gold & Emerald Metallic Rim */}
        <motion.div
          aria-hidden="true"
          animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
          style={{ backgroundSize: '220% 220%' }}
          className="absolute inset-0 bg-gradient-to-br from-[#D97706] via-[#FDE68A] to-[#1DB96E] opacity-80"
        />

        {/* Crisp Executive White Inner Surface */}
        <div className="relative rounded-[calc(1.5rem-1.5px)] bg-gradient-to-br from-white via-[#FFFDF8] to-[#F7FBF9] p-6 sm:p-10 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-amber-400/12 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Portrait Frame with Semantic Figure, Alt Text & Golden Signature Figcaption */}
            <div className="lg:col-span-5 flex justify-center">
              <motion.figure
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-full max-w-xs rounded-2xl p-[2px] bg-gradient-to-b from-[#F59E0B] via-[#FDE68A] to-[#B45309] shadow-[0_20px_44px_-10px_rgba(180,83,9,0.28),0_8px_20px_-4px_rgba(15,23,42,0.16)]"
              >
                <div className="rounded-[calc(1rem-2px)] overflow-hidden bg-slate-100 relative">
                  <img
                    src={FALLBACK_IMAGES[imgIndex]}
                    onError={handleImageError}
                    alt="Anurag Gurauli - Advocate and Founder of Less Creation"
                    title="Anurag Gurauli - Advocate and Founder of Less Creation"
                    loading="eager"
                    decoding="async"
                    className="w-full aspect-[4/5] object-cover object-top block"
                  />

                  {/* Luxury Dark-Gold Semantic Figcaption directly beneath the photo */}
                  <figcaption className="px-3.5 py-2.5 bg-[#0F172A] border-t border-amber-300/35 text-center">
                    <div className="inline-flex items-center justify-center gap-1.5 max-w-full">
                      <motion.span
                        animate={{ backgroundPosition: ['200% 0%', '-200% 0%'] }}
                        transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
                        style={{
                          backgroundImage:
                            'linear-gradient(110deg, #F59E0B 0%, #FDE68A 35%, #FFFFFF 50%, #FDE68A 65%, #D97706 100%)',
                          backgroundSize: '200% 100%',
                          WebkitBackgroundClip: 'text',
                          backgroundClip: 'text',
                          color: 'transparent',
                        }}
                        className="font-display text-xs sm:text-sm font-extrabold tracking-wide truncate"
                      >
                        {f.name}
                      </motion.span>
                      <FacebookBlueVerifiedBadge className="w-4 h-4 shrink-0" title="Verified Official Founder" />
                    </div>
                    <p className="text-[10.5px] text-amber-100/90 mt-0.5 font-medium">
                      {f.role} • Less Creation
                    </p>
                  </figcaption>
                </div>
              </motion.figure>
            </div>

            {/* Executive Summary & Golden Shine Heading */}
            <div className="lg:col-span-7 space-y-4 text-left">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#92400E] tracking-wide">
                <span className="w-7 h-7 rounded-lg bg-[#FFFBEB] border border-amber-200 text-amber-700 inline-flex items-center justify-center shrink-0">
                  <Scale className="w-4 h-4" />
                </span>
                <span>{f.badge}</span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
                  <motion.h1
                    initial={{ opacity: 0, y: 10 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      backgroundPosition: ['200% 0%', '-200% 0%'],
                    }}
                    transition={{
                      opacity: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
                      y: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
                      backgroundPosition: { duration: 4.8, repeat: Infinity, ease: 'linear' },
                    }}
                    style={goldenShineStyle}
                    className="font-display text-2xl sm:text-3xl lg:text-[2.35rem] font-extrabold tracking-tight leading-[1.15] drop-shadow-[0_2px_10px_rgba(217,119,6,0.18)]"
                  >
                    {f.name}
                  </motion.h1>
                  <FacebookBlueVerifiedBadge
                    className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 drop-shadow-[0_3px_10px_rgba(24,119,242,0.28)]"
                    title="Verified Official Founder"
                  />
                </div>

                <p className="text-xs sm:text-sm font-bold text-[#16A34A]">
                  {f.subtitle}
                </p>
                <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed">
                  {f.practice}
                </p>
              </div>

              {/* Executive Quote Callout with XML Quote Icon */}
              <blockquote className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#FFFDF5] to-[#F8FAFC] border border-amber-200/80 shadow-[0_6px_18px_rgba(180,83,9,0.06)] flex items-start gap-3.5">
                <span className="w-8 h-8 rounded-xl bg-[#FFFBEB] border border-amber-200 text-amber-700 inline-flex items-center justify-center shrink-0 mt-0.5">
                  <Quote className="w-4 h-4" />
                </span>
                <p className="text-xs sm:text-sm text-[#1E293B] italic leading-relaxed font-medium">
                  {f.shortQuote}
                </p>
              </blockquote>

              {/* Action Buttons with Crisp XML Icons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={() => onNavigate('articles')}
                  className="px-4.5 py-2.5 rounded-xl bg-gradient-to-r from-[#1DB96E] to-[#16A34A] hover:from-[#16A34A] hover:to-[#15803D] text-white font-bold text-xs inline-flex items-center gap-2 cursor-pointer shadow-[0_8px_20px_-4px_rgba(29,185,110,0.42)] whitespace-nowrap transition-all"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>{pick('Read Cyber Defense Guides', 'संस्थापक के लेख पढ़ें', 'সাইবার সুরক্ষা নিবন্ধ পড়ুন')}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>

                <button
                  onClick={() => onNavigate('tools')}
                  className="px-4.5 py-2.5 rounded-xl bg-white hover:bg-[#ECFDF5] border border-slate-200 hover:border-emerald-300 text-[#111827] font-semibold text-xs inline-flex items-center gap-2 cursor-pointer shadow-xs whitespace-nowrap transition-all"
                >
                  <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
                  <span>{pick('Explore On-Device Tools', 'निजी टूल्स देखें', 'অন-ডিভাইস টুলস দেখুন')}</span>
                </button>
              </div>

              {/* Clean Official Contact Strip with Semantic Microdata for Search Engines */}
              <div
                itemScope
                itemType="https://schema.org/Person"
                className="pt-2 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-2.5"
              >
                <meta itemProp="name" content="Anurag Gurauli" />
                <meta itemProp="jobTitle" content="Advocate & Founder of Less Creation" />
                <meta itemProp="url" content="https://www.lesscreation.com/founder" />

                {/* Official Email Card (Redirects to Email App or Gmail Web with Pre-written HI/EN/BN Message) */}
                <div className="p-3 rounded-2xl bg-white border border-slate-200/90 hover:border-emerald-300 transition-colors flex items-center justify-between gap-2.5 min-w-0">
                  <a
                    itemProp="email"
                    href={mailtoFounderHref}
                    className="flex items-center gap-2.5 min-w-0 flex-1 group"
                    title={pick('Send email via Mail App', 'ईमेल ऐप से भेजें', 'ইমেল অ্যাপ দিয়ে পাঠান')}
                  >
                    <span className="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] inline-flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                        {pick('Official Email', 'आधिकारिक ईमेल', 'অফিশিয়াল ইমেল')}
                      </div>
                      <div className="text-[11.5px] sm:text-xs font-bold text-[#111827] group-hover:text-[#16A34A] truncate transition-colors">
                        {FOUNDER_EMAIL}
                      </div>
                    </div>
                  </a>
                  <a
                    href={gmailWebFounderHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2 py-1 rounded-lg bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-slate-200 hover:border-emerald-300 text-[10px] font-bold text-[#16A34A] inline-flex items-center gap-1 shrink-0 whitespace-nowrap transition-colors"
                    title={pick('Compose in Gmail Web', 'Gmail वेब में खोलें', 'Gmail ওয়েবে খুলুন')}
                  >
                    <span>Web</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>

                {/* Official Contact Number Card */}
                <a
                  itemProp="telephone"
                  href={FOUNDER_PHONE_TEL}
                  className="p-3 rounded-2xl bg-white border border-slate-200/90 hover:border-emerald-300 transition-colors flex items-center gap-2.5 min-w-0 group"
                  title={pick('Call Official Contact Number', 'आधिकारिक संपर्क नंबर पर कॉल करें', 'অফিশিয়াল নম্বরে কল করুন')}
                >
                  <span className="w-9 h-9 rounded-xl bg-[#FFFBEB] border border-amber-200 text-amber-700 inline-flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                      {pick('Direct Contact Number', 'सीधा संपर्क नंबर', 'সরাসরি যোগাযোগ নম্বর')}
                    </div>
                    <div className="font-mono text-xs sm:text-[13px] font-extrabold text-[#111827] group-hover:text-[#16A34A] tabular-nums whitespace-nowrap transition-colors">
                      {FOUNDER_PHONE_DISPLAY}
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EXECUTIVE FOUNDER BIO & STORY */}
      <section className="rounded-3xl bg-white border border-slate-200/90 shadow-[0_14px_34px_-8px_rgba(15,23,42,0.08)] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <span className="w-10 h-10 rounded-xl bg-[#FFFBEB] border border-amber-200 text-amber-700 inline-flex items-center justify-center shrink-0">
            <Scale className="w-5 h-5" />
          </span>
          <h2 className="font-display text-base sm:text-xl font-extrabold text-[#111827] tracking-tight">
            {f.storyTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-[#475569] leading-relaxed">
          <div className="space-y-4">
            <p className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
              {f.storyP1}
            </p>
            <p className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
              {f.storyP2}
            </p>
          </div>

          <div className="space-y-4">
            <p className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
              {f.storyP3}
            </p>
            <p className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#ECFDF5]/60 to-[#F8FAFC] border border-emerald-200/80 text-[#1E293B] font-medium">
              {f.storyP4}
            </p>
          </div>
        </div>
      </section>

      {/* 3. WHY I CREATED LESS LEGAL + MY VISION */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Why Less Legal */}
        <div className="lg:col-span-6 rounded-3xl bg-white border border-slate-200/90 shadow-[0_14px_34px_-8px_rgba(15,23,42,0.08)] p-6 sm:p-7 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3.5">
              <span className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] inline-flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </span>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#111827] tracking-tight">
                {f.whyTitle}
              </h2>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm text-[#475569] leading-relaxed">
              <p>{f.whyP1}</p>
              <p>{f.whyP2}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {f.whyBullets.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-slate-200/90 text-xs text-[#111827] font-semibold"
                >
                  <CheckCircle className="w-4 h-4 text-[#16A34A] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 text-xs text-[#64748B] leading-relaxed pt-1">
              <p>{f.whyP3}</p>
              <p>{f.whyP4}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-amber-200 flex items-start gap-2.5 text-[11px] text-amber-900 leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{f.disclaimerNote}</span>
          </div>
        </div>

        {/* Right: My Vision & 5-Stage Framework */}
        <div className="lg:col-span-6 rounded-3xl bg-white border border-slate-200/90 shadow-[0_14px_34px_-8px_rgba(15,23,42,0.08)] p-6 sm:p-7 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3.5">
              <span className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-blue-200 text-[#2563EB] inline-flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </span>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#111827] tracking-tight">
                {f.visionTitle}
              </h2>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm text-[#475569] leading-relaxed">
              <p>{f.visionP1}</p>
              <p className="font-bold text-[#111827]">{f.visionP2}</p>
              <p>{f.visionP3}</p>
              <div className="pt-2 border-t border-slate-100 space-y-1">
                <p className="text-[#64748B]">{f.visionP4}</p>
                <p className="text-[#16A34A] font-bold">{f.visionP5}</p>
              </div>
            </div>
          </div>

          {/* 5-Stage Vision Pipeline */}
          <div className="space-y-2.5 pt-2">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B]">
              {pick('Founder Execution Pipeline', 'दृष्टिकोण की कार्यप्रणाली', 'প্রতিষ্ঠাতার কর্মপ্রণালী')}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              {visionFlow.map((node) => (
                <div
                  key={node.step}
                  className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/90 hover:border-emerald-300 transition-colors text-center space-y-1"
                >
                  <div className="text-[10px] font-mono font-bold text-[#16A34A] tabular-nums">
                    {node.step}
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-bold text-[#111827] leading-tight">
                    {node.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. A MESSAGE FROM THE FOUNDER WITH XML SEAL ICON */}
      <section className="p-6 sm:p-9 rounded-3xl bg-gradient-to-br from-[#FFFDF7] via-white to-[#ECFDF5]/60 border border-amber-200/80 shadow-[0_14px_34px_-8px_rgba(180,83,9,0.12)] text-center space-y-4">
        <div className="flex flex-col items-center gap-2">
          <span className="w-11 h-11 rounded-2xl bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] inline-flex items-center justify-center shrink-0 shadow-xs">
            <FileCheck className="w-5 h-5" />
          </span>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#92400E]">
            {f.messageTitle}
          </span>
        </div>

        <blockquote className="max-w-3xl mx-auto text-sm sm:text-lg font-semibold text-[#111827] leading-relaxed">
          “{f.messageQuote}”
        </blockquote>

        <motion.div
          animate={{ backgroundPosition: ['200% 0%', '-200% 0%'] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
          style={goldenShineStyle}
          className="text-xs sm:text-sm font-extrabold inline-block"
        >
          — {f.messageAuthor}
        </motion.div>
      </section>

      {/* 5. JOURNEY TIMELINE */}
      <section className="rounded-3xl bg-white border border-slate-200/90 shadow-[0_14px_34px_-8px_rgba(15,23,42,0.08)] p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <span className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] inline-flex items-center justify-center shrink-0">
            <Landmark className="w-5 h-5" />
          </span>
          <h2 className="font-display text-base sm:text-xl font-extrabold text-[#111827] tracking-tight">
            {f.timelineTitle}
          </h2>
        </div>

        <div className="space-y-3">
          {f.timelineItems.map((item) => (
            <div
              key={item.step}
              className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/90 hover:border-emerald-300 transition-colors flex items-start gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1DB96E] to-[#0D9488] text-white font-mono text-xs font-extrabold flex items-center justify-center shrink-0 shadow-[0_6px_14px_rgba(29,185,110,0.28)] tabular-nums">
                {item.step}
              </div>
              <div className="space-y-1 min-w-0">
                <h3 className="text-xs sm:text-sm font-bold text-[#111827]">
                  {item.title}
                </h3>
                <p className="text-xs text-[#475569] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. PRODUCT ECOSYSTEM CONNECTION */}
      <section className="rounded-3xl bg-white border border-slate-200/90 shadow-[0_14px_34px_-8px_rgba(15,23,42,0.08)] p-6 sm:p-8 space-y-5">
        <div className="text-center space-y-1">
          <h2 className="font-display text-base sm:text-xl font-extrabold text-[#111827] tracking-tight">
            {f.connectionTitle}
          </h2>
          <p className="text-xs text-[#64748B]">{f.connectionSub}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          <div className="p-5 rounded-2xl bg-gradient-to-b from-[#FFFDF7] to-[#F8FAFC] border border-amber-200/80 text-center space-y-2 flex flex-col items-center justify-center shadow-xs">
            <span className="w-11 h-11 rounded-2xl bg-[#FFFBEB] border border-amber-200 text-amber-700 inline-flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#92400E] font-bold">
              {f.founderLabel}
            </span>
            <motion.div
              animate={{ backgroundPosition: ['200% 0%', '-200% 0%'] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'linear' }}
              style={goldenShineStyle}
              className="text-sm sm:text-base font-extrabold"
            >
              {f.name}
            </motion.div>
            <div className="text-[11px] font-semibold text-[#16A34A]">
              {pick('Allahabad High Court', 'इलाहाबाद उच्च न्यायालय', 'এলাহাবাদ হাইকোর্ট')}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-gradient-to-b from-[#ECFDF5]/80 to-white border border-emerald-200 text-center space-y-2 flex flex-col items-center justify-center shadow-xs">
            <span className="w-11 h-11 rounded-2xl bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] inline-flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#16A34A] font-bold">
              {f.parentBrandLabel}
            </span>
            <div className="text-sm sm:text-base font-extrabold text-[#111827]">
              Less Creation
            </div>
            <div className="text-[11px] text-[#475569]">
              {pick('Cyber Defense & Legal Ecosystem', 'साइबर सुरक्षा व विधिक मंच', 'সাইবার সুরক্ষা ও আইনি প্ল্যাটফর্ম')}
            </div>
          </div>

          <div
            onClick={() => onNavigate('features')}
            className="p-5 rounded-2xl bg-gradient-to-b from-[#EFF6FF]/70 to-white border border-blue-200 hover:border-[#1DB96E] transition-colors text-center space-y-2 flex flex-col items-center justify-center cursor-pointer shadow-xs"
          >
            <span className="w-11 h-11 rounded-2xl bg-[#EFF6FF] border border-blue-200 text-[#2563EB] inline-flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#2563EB] font-bold">
              {f.flagshipProductLabel}
            </span>
            <div className="text-sm sm:text-base font-extrabold text-[#111827] inline-flex items-center justify-center gap-1.5">
              <span>Less Legal</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#1DB96E]" />
            </div>
            <div className="text-[11px] text-[#475569]">
              {pick('Offline Legal & 29+ Privacy Utilities', 'ऑफलाइन विधिक व 29+ टूल्स सूट', 'অফলাইন আইনি ও ২৯+ ইউটিলিটি স্যুট')}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
