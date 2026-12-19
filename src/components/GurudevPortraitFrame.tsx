import React from 'react';
import { motion } from 'motion/react';
import { FacebookBlueVerifiedBadge } from './icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';

const GURUDEV_IMAGE_SRC = '/assets/aistudio/fe2b1c69b25ac30094c85ec76f454f60_0f603cba.jpg';

const CornerFiligree: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={`w-4 h-4 pointer-events-none select-none ${className}`}
  >
    <path
      d="M2 14V5C2 3.343 3.343 2 5 2H14"
      stroke="url(#gurudevGoldLine)"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M5 10V6.5C5 5.672 5.672 5 6.5 5H10"
      stroke="url(#gurudevGoldLine)"
      strokeWidth="1"
      strokeLinecap="round"
      opacity="0.85"
    />
    <circle cx="5.5" cy="5.5" r="1.2" fill="#FDE68A" />
    <defs>
      <linearGradient id="gurudevGoldLine" x1="2" y1="2" x2="14" y2="14" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFFBEB" />
        <stop offset="0.5" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#B45309" />
      </linearGradient>
    </defs>
  </svg>
);

export const GurudevPortraitFrame: React.FC = () => {
  const { pick } = useLanguage();

  const fullName = pick(
    'Shri Hit Premanand Govind Sharan Ji Maharaj',
    'श्री हित प्रेमानंद गोविंद शरण जी महाराज',
    'শ্রী হিত প্রেমানন্দ গোবিন্দ শরণ জি মহারাজ'
  );

  const originalNameLine = pick(
    'Original Name: Aniruddh Kumar Pandey',
    'पूर्वाश्रम नाम: अनिरुद्ध कुमार पांडेय',
    'পূর্বাশ্রম নাম: অনিরুদ্ধ কুমার পাণ্ডে'
  );

  const sampradayaLine = pick(
    'Radha Vallabh Sampradaya · Vrindavan',
    'राधा वल्लभ सम्प्रदाय · वृन्दावन धाम',
    'রাধা বল্লভ সম্প্রদায় · বৃন্দাবন ধাম'
  );

  const blessingLine = pick('Radhe Radhe', '॥ राधे राधे ॥', '॥ রাধে রাধে ॥');

  return (
    <div className="w-full flex flex-col items-center">
      {/* Outer Antique Gold Double-Bezel Museum Frame */}
      <figure className="relative w-full m-0 rounded-2xl p-[2.5px] bg-gradient-to-br from-[#FDE68A] via-[#B45309] to-[#78350F] shadow-[0_14px_34px_-10px_rgba(120,53,15,0.38),0_4px_14px_-4px_rgba(245,158,11,0.28)]">
        {/* Inner Soft Ivory Mat */}
        <div className="relative rounded-[13.5px] bg-gradient-to-b from-[#FFFDF7] via-[#FFF8E6] to-[#FEF3C7]/85 p-1.5 space-y-1.5 overflow-hidden">
          {/* Portrait Container with Subtle Hairline Gold Frame & Corner Filigrees */}
          <div className="relative w-full aspect-[4/5] rounded-[10px] overflow-hidden border border-amber-700/40 bg-[#1C2418] shadow-[inset_0_0_0_1px_rgba(253,230,138,0.45)]">
            <img
              src={GURUDEV_IMAGE_SRC}
              alt={fullName}
              title={fullName}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              draggable={false}
              className="w-full h-full object-cover object-[50%_18%] select-none block"
            />

            {/* Soft Lower Edge Vignette for Seamless Transition into Nameplate */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#1A120A]/60 via-[#1A120A]/15 to-transparent"
            />

            {/* Tasteful Delicate Corner Filigrees */}
            <CornerFiligree className="absolute top-1.5 left-1.5" />
            <CornerFiligree className="absolute top-1.5 right-1.5 rotate-90" />
            <CornerFiligree className="absolute bottom-1.5 left-1.5 -rotate-90" />
            <CornerFiligree className="absolute bottom-1.5 right-1.5 rotate-180" />
          </div>

          {/* Royal Obsidian Engraved Nameplate */}
          <figcaption className="rounded-[9px] bg-gradient-to-b from-[#1F1711] via-[#17110C] to-[#120D09] border border-amber-400/40 px-1.5 py-2 text-center space-y-1 shadow-[inset_0_1px_0_rgba(253,230,138,0.22)]">
            {/* Single-Line Full Original Name + Official Blue Verified Badge Across All 3 Screens */}
            <div className="flex items-center justify-center gap-1 w-full min-w-0">
              <motion.span
                animate={{ backgroundPosition: ['200% 0%', '-200% 0%'] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                style={{
                  backgroundImage:
                    'linear-gradient(110deg, #F59E0B 0%, #FDE68A 34%, #FFFBEB 50%, #FDE68A 66%, #D97706 100%)',
                  backgroundSize: '220% 100%',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                }}
                className="font-display font-extrabold whitespace-nowrap tracking-[-0.025em] leading-[1.2] text-[clamp(8.3px,2.75vw,10.5px)] sm:text-[10.8px] lg:text-[8.6px] xl:text-[9.5px]"
              >
                {fullName}
              </motion.span>
              <FacebookBlueVerifiedBadge
                className="w-3 h-3 sm:w-3.5 sm:h-3.5 lg:w-[11.5px] lg:h-[11.5px] xl:w-3 xl:h-3 shrink-0 drop-shadow-[0_1px_3px_rgba(24,119,242,0.45)]"
                title={pick('Verified Profile', 'सत्यापित प्रोफ़ाइल', 'যাচাইকৃত প্রোফাইল')}
              />
            </div>

            {/* Subtle Unboxed Hairline Divider */}
            <div
              aria-hidden="true"
              className="mx-auto w-2/3 h-[1px] bg-gradient-to-r from-transparent via-amber-400/45 to-transparent"
            />

            {/* Quiet Single-Line Lineage & Birth Name Metadata */}
            <div className="space-y-0.5 text-amber-100/85">
              <p className="text-[9.5px] sm:text-[10px] lg:text-[8.8px] xl:text-[9.5px] font-medium tracking-[0.01em] whitespace-nowrap truncate leading-tight">
                {sampradayaLine}
              </p>
              <p className="text-[9px] sm:text-[9.5px] lg:text-[8.3px] xl:text-[9px] font-normal text-amber-200/75 whitespace-nowrap truncate leading-tight">
                {originalNameLine}
              </p>
            </div>
          </figcaption>
        </div>
      </figure>

      {/* Serene Devotional Salutation Below Frame */}
      <p
        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        className="mt-2.5 text-xs sm:text-[13px] font-semibold italic text-[#92400E] tracking-wide whitespace-nowrap"
      >
        {blessingLine}
      </p>
    </div>
  );
};
