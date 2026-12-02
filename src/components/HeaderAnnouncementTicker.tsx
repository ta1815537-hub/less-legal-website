import React, { useState, useEffect } from 'react';
import { ArrowRight, Megaphone } from './icons/XmlIcons';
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
      <div
        onClick={handleLinkClick}
        className="max-w-7xl mx-auto relative rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#22050C] via-[#090B11] to-[#22050C] backdrop-blur-xl border border-red-500/50 shadow-[0_14px_34px_-8px_rgba(185,28,28,0.42),0_6px_16px_-4px_rgba(9,11,17,0.5)] px-3 sm:px-4 py-2 overflow-hidden pointer-events-auto cursor-pointer group"
      >
        {/* Subtle Broadcast Stripe Texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-55"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-45deg, rgba(239,68,68,0.06) 0px, rgba(239,68,68,0.06) 6px, transparent 6px, transparent 15px)',
          }}
        />

        {/* Top & Left Crimson Accent Hairlines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-red-400 via-red-600 to-rose-700"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-red-500/35 via-rose-400/80 to-red-500/35"
        />

        <div className="flex items-center gap-2.5 sm:gap-3 relative z-10 pl-1">
          {/* Compact XML Broadcast Icon Only (No Special Pass card blocking text) */}
          <span className="w-6 h-6 rounded-lg bg-red-600/25 border border-red-400/35 text-red-400 inline-flex items-center justify-center shrink-0">
            <Megaphone className="w-3.5 h-3.5 shrink-0" />
          </span>

          {/* Full-Width Unobstructed Scrolling Announcement Text */}
          <div className="flex-1 min-w-0 overflow-hidden relative" title={text}>
            <div className="flex items-center w-max will-change-transform animate-marquee-left pause-on-hover">
              {[0, 1].map((halfIdx) => (
                <div key={halfIdx} aria-hidden={halfIdx === 1} className="flex items-center gap-8 pr-8 shrink-0">
                  <span className="text-[12px] sm:text-[13px] font-semibold text-white/95 whitespace-nowrap group-hover:text-white tracking-wide">
                    {text}
                  </span>
                  <span aria-hidden="true" className="text-red-400 text-[10px] font-bold">
                    •
                  </span>
                  <span className="text-[12px] sm:text-[13px] font-semibold text-white/95 whitespace-nowrap group-hover:text-white tracking-wide">
                    {text}
                  </span>
                  <span aria-hidden="true" className="text-red-400 text-[10px] font-bold">
                    •
                  </span>
                </div>
              ))}
            </div>
          </div>

          <ArrowRight className="w-3.5 h-3.5 text-red-300 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" />
        </div>
      </div>
    </div>
  );
};
