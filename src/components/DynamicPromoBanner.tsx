import React, { useState, useEffect } from 'react';
import { Award, ArrowRight, X } from './icons/XmlIcons';
import { adminStorage, SiteAppConfig, convertCloudStorageUrl } from '../utils/adminStorage';
import { useLanguage } from '../context/LanguageContext';
import { PageRoute } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface DynamicPromoBannerProps {
  onNavigate?: (route: PageRoute) => void;
  className?: string;
}

export const DynamicPromoBanner: React.FC<DynamicPromoBannerProps> = ({
  onNavigate,
  className = ""
}) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';

  const [config, setConfig] = useState<SiteAppConfig>(adminStorage.getSiteAppConfig());
  const [dismissed, setDismissed] = useState<boolean>(false);

  useEffect(() => {
    adminStorage.fetchSiteAppConfigFromCloud().then(res => {
      if (res) setConfig(res);
    });

    const unsub = adminStorage.subscribeToSiteAppConfig((updated) => {
      setConfig(updated);
    });
    return () => unsub();
  }, []);

  if (!config.bannerActive || dismissed) return null;

  const handleActionClick = () => {
    if (!onNavigate) return;
    const targetLink = config.bannerLink || 'features';
    if (targetLink.startsWith('http://') || targetLink.startsWith('https://')) {
      window.open(targetLink, '_blank', 'noopener,noreferrer');
    } else {
      onNavigate(targetLink as PageRoute);
    }
  };

  const convertedImg = config.bannerImageUrl ? convertCloudStorageUrl(config.bannerImageUrl).directUrl : '';
  const convertedVideo = config.bannerVideoUrl ? convertCloudStorageUrl(config.bannerVideoUrl).embedUrl : '';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.3 }}
        className={`w-full ${className}`}
      >
        <div className="relative overflow-hidden rounded-2xl bg-white text-[#111827] shadow-[0_18px_40px_-10px_rgba(15,23,42,0.16),0_6px_16px_-4px_rgba(29,185,110,0.12)] border border-slate-200/90 p-5 sm:p-6">
          <div className="absolute top-0 inset-x-0 h-[2.5px] bg-gradient-to-r from-[#1DB96E] via-[#2563EB] to-[#1DB96E]" />

          {/* Dismiss button */}
          <button
            onClick={() => setDismissed(true)}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-[#64748B] hover:text-[#111827] transition-colors cursor-pointer z-10"
            aria-label="Dismiss banner"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative z-10 flex flex-col md:flex-row items-center gap-4 sm:gap-6">
            {(convertedImg || convertedVideo) && (
              <div className="w-full md:w-5/12 max-w-sm rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 shadow-xs">
                {convertedVideo ? (
                  <div className="relative aspect-video w-full">
                    <iframe
                      src={convertedVideo}
                      title="Promotional Video"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  </div>
                ) : (
                  <img
                    src={convertedImg}
                    alt={config.bannerTitle || "Promotional Banner"}
                    referrerPolicy="no-referrer"
                    className="w-full h-40 sm:h-48 object-cover object-center transform hover:scale-102 transition-transform duration-500"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                )}
              </div>
            )}

            <div className="flex-1 text-center md:text-left space-y-2 sm:space-y-2.5 min-w-0">
              {config.bannerTag && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider whitespace-nowrap shadow-xs">
                  <Award className="w-3 h-3 text-[#1DB96E] shrink-0" />
                  <span className="whitespace-nowrap">{config.bannerTag}</span>
                </div>
              )}

              <h3 className="font-display text-lg sm:text-2xl font-extrabold text-[#111827] tracking-tight leading-tight">
                {config.bannerTitle || (isHindi ? "विशेष अपडेट एवं घोषणा" : "Special Announcement")}
              </h3>

              {config.bannerSubtitle && (
                <p className="text-xs sm:text-sm text-[#475569] font-medium leading-relaxed max-w-xl">
                  {config.bannerSubtitle}
                </p>
              )}

              <div className="pt-1.5 flex flex-wrap items-center justify-center md:justify-start gap-3">
                <button
                  onClick={handleActionClick}
                  className="px-5 py-2.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer shadow-xs transition-all whitespace-nowrap"
                >
                  <span className="whitespace-nowrap">{isHindi ? "विस्तार से देखें" : "Explore Now"}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
