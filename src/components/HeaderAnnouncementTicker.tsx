import React, { useState, useEffect } from 'react';
import { ArrowRight, Megaphone } from './icons/XmlIcons';
import { adminStorage, SiteAppConfig } from '../utils/adminStorage';
import { useLanguage } from '../context/LanguageContext';
import { PageRoute } from '../types';

interface HeaderAnnouncementTickerProps {
  onNavigate: (route: PageRoute, params?: any) => void;
}

export const HeaderAnnouncementTicker: React.FC<HeaderAnnouncementTickerProps> = ({ onNavigate }) => {
  const { language } = useLanguage();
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

  const text = (isHindi ? config.announcementTextHi : config.announcementTextEn)?.trim()
    || config.announcementTextEn?.trim()
    || config.announcementTextHi?.trim();

  if (!text) return null;

  const badge = (isHindi ? config.announcementBadgeHi : config.announcementBadgeEn)?.trim()
    || (isHindi ? 'ताज़ा सूचना' : 'NOTICE');

  const btnText = (isHindi ? config.announcementButtonTextHi : config.announcementButtonTextEn)?.trim();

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
      aria-label={isHindi ? 'ताज़ा घोषणा टिकर' : 'Live Announcement Ticker'}
      className="sticky top-[62px] sm:top-[68px] z-40 w-full px-3 sm:px-6 lg:px-8 mb-2 pointer-events-none"
    >
      <div className="max-w-7xl mx-auto relative rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#22050C] via-[#090B11] to-[#22050C] backdrop-blur-xl border border-red-500/50 shadow-[0_16px_38px_-8px_rgba(185,28,28,0.45),0_8px_20px_-4px_rgba(9,11,17,0.55)] px-3 sm:px-4 py-2 overflow-hidden pointer-events-auto">
        {/* Diagonal Broadcast Stripe Graphic Texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-45deg, rgba(239,68,68,0.07) 0px, rgba(239,68,68,0.07) 6px, transparent 6px, transparent 15px)',
          }}
        />

        {/* Ambient Crimson Spotlight Graphics Behind Left Badge & Right Action */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-8 -top-8 w-36 h-28 rounded-full bg-red-600/25 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -bottom-8 w-36 h-28 rounded-full bg-rose-600/20 blur-2xl"
        />

        {/* Precision Left Accent Ribbon + Top/Bottom Crimson Specular Rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-red-400 via-red-600 to-rose-700 shadow-[2px_0_12px_rgba(239,68,68,0.65)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-red-500/40 via-rose-400/90 to-red-500/40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-red-600/55 to-transparent"
        />

        <div className="flex items-center justify-between gap-2.5 sm:gap-3.5 relative z-10 pl-1.5">
          {/* Crimson Broadcast Notice Badge with Deep Shadow */}
          <button
            type="button"
            onClick={handleLinkClick}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg bg-gradient-to-r from-[#EF4444] via-[#DC2626] to-[#B91C1C] text-white border border-red-300/40 shadow-[0_6px_18px_rgba(220,38,38,0.55)] text-[10px] font-extrabold uppercase tracking-wider shrink-0 whitespace-nowrap cursor-pointer hover:brightness-110 transition-all"
          >
            <Megaphone className="w-3.5 h-3.5 shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]" />
            <span>{badge}</span>
          </button>

          <span aria-hidden="true" className="hidden sm:block w-[1px] h-5 bg-gradient-to-b from-transparent via-red-500/45 to-transparent shrink-0" />

          {/* Smooth Pause-on-Hover Marquee Window (Edge Masked) */}
          <div
            onClick={handleLinkClick}
            className="flex-1 min-w-0 overflow-hidden cursor-pointer relative group mask-edges-x"
            title={text}
          >
            <div className="flex items-center w-max will-change-transform animate-marquee-left pause-on-hover">
              {[0, 1].map((halfIdx) => (
                <div key={halfIdx} aria-hidden={halfIdx === 1} className="flex items-center gap-7 pr-7 shrink-0">
                  <span className="text-[11.5px] sm:text-[13px] font-semibold text-white/95 whitespace-nowrap group-hover:text-white tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)]">
                    {text}
                  </span>
                  <span aria-hidden="true" className="text-red-400 text-[10px] font-bold drop-shadow-[0_0_6px_rgba(248,113,113,0.8)]">
                    ◆
                  </span>
                  <span className="text-[11.5px] sm:text-[13px] font-semibold text-white/95 whitespace-nowrap group-hover:text-white tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)]">
                    {text}
                  </span>
                  <span aria-hidden="true" className="text-red-400 text-[10px] font-bold drop-shadow-[0_0_6px_rgba(248,113,113,0.8)]">
                    ◆
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Single-Line Action Button with Shadow (No close/cut button) */}
          {btnText && (
            <button
              type="button"
              onClick={handleLinkClick}
              className="px-3 sm:px-3.5 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap shrink-0 bg-gradient-to-r from-[#DC2626] to-[#E11D48] hover:from-[#EF4444] hover:to-[#F43F5E] text-white border border-red-300/35 shadow-[0_6px_18px_rgba(225,29,72,0.5)]"
            >
              <span>{btnText}</span>
              <ArrowRight className="w-3 h-3 shrink-0" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
