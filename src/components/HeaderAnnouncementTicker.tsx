import React, { useState, useEffect } from 'react';
import { ArrowRight, Megaphone } from './icons/XmlIcons';
import { motion } from 'motion/react';
import { adminStorage, SiteAppConfig } from '../utils/adminStorage';
import { useLanguage } from '../context/LanguageContext';
import { PageRoute } from '../types';

interface HeaderAnnouncementTickerProps {
  onNavigate: (route: PageRoute, params?: any) => void;
}

export const HeaderAnnouncementTicker: React.FC<HeaderAnnouncementTickerProps> = ({ onNavigate }) => {
  const { language, pick } = useLanguage();
  const isHindi = language === 'hi';

  const [config, setConfig] = useState<SiteAppConfig>(() => adminStorage.getSiteAppConfig());

  useEffect(() => {
    adminStorage.fetchSiteAppConfigFromCloud(false).then((res) => {
      if (res) setConfig(res);
    }).catch(() => {});

    const unsub = adminStorage.subscribeToSiteAppConfig((updated) => {
      setConfig(updated);
    });

    return () => unsub();
  }, []);

  if (!config.announcementActive) return null;

  const rawText = (isHindi ? config.announcementTextHi : config.announcementTextEn)?.trim()
    || config.announcementTextEn?.trim()
    || config.announcementTextHi?.trim()
    || '';

  const text = rawText.replace(/✨/g, '').trim();
  if (!text) return null;

  const handleLinkClick = () => {
    const raw = (config.announcementLink || 'articles').trim();
    if (raw.startsWith('http://') || raw.startsWith('https://')) {
      window.open(raw, '_blank', 'noopener,noreferrer');
    } else {
      onNavigate(raw as PageRoute);
    }
  };

  return (
    <div
      role="region"
      aria-label={pick('Live Announcement Ticker', 'ताज़ा घोषणा टिकर', 'লাইভ ঘোষণা টিকার')}
      className="w-full px-3 sm:px-6 lg:px-8 mb-2 pointer-events-none"
    >
      {/* Animated Website-Matched Emerald-Teal-Sapphire Border Frame */}
      <motion.div
        onClick={handleLinkClick}
        animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        style={{ backgroundSize: '200% 200%' }}
        className="max-w-7xl mx-auto relative rounded-xl sm:rounded-2xl p-[1.5px] bg-gradient-to-r from-[#1DB96E] via-[#0EA5E9] to-[#0D9488] shadow-[0_12px_30px_-8px_rgba(29,185,110,0.28),0_6px_16px_-4px_rgba(14,165,233,0.18)] pointer-events-auto cursor-pointer group"
      >
        {/* Crisp Executive Light Surface Matching Website Theme */}
        <div className="relative rounded-[calc(0.75rem-1.5px)] sm:rounded-[calc(1rem-1.5px)] bg-gradient-to-r from-[#ECFDF5] via-white to-[#EFF6FF] px-3 sm:px-4 py-2 overflow-hidden">
          {/* Smooth Passing Light Sheen Animation */}
          <motion.div
            aria-hidden="true"
            animate={{ x: ['-120%', '220%'] }}
            transition={{ duration: 4.2, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-emerald-200/35 to-transparent skew-x-[-20deg]"
          />

          <div className="flex items-center gap-2.5 sm:gap-3 relative z-10">
            {/* Animated Emerald-Teal Broadcast Icon Badge */}
            <span className="relative w-7 h-7 rounded-lg bg-gradient-to-br from-[#1DB96E] via-[#10B981] to-[#0284C7] text-white inline-flex items-center justify-center shrink-0 shadow-[0_4px_12px_-2px_rgba(29,185,110,0.45)]">
              <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-80" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#16A34A] border border-white" />
              </span>
              <Megaphone className="w-3.5 h-3.5 shrink-0" />
            </span>

            {/* Adjusted Readable Typography Marquee Track */}
            <div
              className="flex-1 min-w-0 overflow-hidden relative mask-edges-x"
              title={text}
            >
              <div className="flex items-center w-max will-change-transform animate-marquee-left pause-on-hover">
                {[0, 1].map((halfIdx) => (
                  <div key={halfIdx} aria-hidden={halfIdx === 1} className="flex items-center gap-7 pr-7 shrink-0">
                    <span className="text-[12.5px] sm:text-[13.5px] font-bold text-[#0F172A] group-hover:text-[#065F46] whitespace-nowrap tracking-[0.01em] leading-snug transition-colors">
                      {text}
                    </span>
                    <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#1DB96E] to-[#0EA5E9] shrink-0" />
                    <span className="text-[12.5px] sm:text-[13.5px] font-bold text-[#0F172A] group-hover:text-[#065F46] whitespace-nowrap tracking-[0.01em] leading-snug transition-colors">
                      {text}
                    </span>
                    <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#1DB96E] to-[#0EA5E9] shrink-0" />
                  </div>
                ))}
              </div>
            </div>

            {/* Subtle Animated Right Indicator */}
            <span className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#16A34A] group-hover:bg-[#1DB96E] group-hover:text-white group-hover:border-[#1DB96E] inline-flex items-center justify-center shrink-0 transition-all">
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
