import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, PenTool, ArrowUp, ThumbsUp, ThumbsDown, Share2, Copy, Check } from './icons/XmlIcons';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { getDirectCloudImageUrl } from '../utils/adminStorage';

interface ArticleRendererProps {
  title: string;
  excerpt: string;
  content: string;
  category: string;
  publishedAt?: string;
  createdAt?: string;
  readingTime?: string;
  featuredImage?: string;
  tags?: string[];
  onBack?: () => void;
  feedbackSystem?: {
    usefulYesCount: number;
    usefulNoCount: number;
    userVote: 'yes' | 'no' | null;
    feedbackSubmitted: boolean;
    onVote: (type: 'yes' | 'no') => void;
  };
  socialShareSystem?: {
    currentUrl: string;
    onCopyLink: () => void;
    copiedShare: boolean;
    onShareWhatsApp: () => void;
    onShareTelegram: () => void;
    onShareX: () => void;
  };
}

export const ArticleRenderer: React.FC<ArticleRendererProps> = ({
  title,
  excerpt,
  content,
  category,
  publishedAt,
  createdAt,
  readingTime,
  featuredImage,
  tags,
  onBack,
  feedbackSystem,
  socialShareSystem
}) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const formatArticleDate = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(isHindi ? 'hi-IN' : 'en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 text-[#111827] space-y-6">
      {/* Back Button & Meta Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 gap-3 flex-wrap">
        {onBack ? (
          <button
            onClick={onBack}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#ECFDF5] border border-slate-200 hover:border-emerald-300 text-xs font-bold text-[#334155] hover:text-[#16A34A] inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shadow-2xs"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#1DB96E]" />
            <span>{isHindi ? "सभी लेख" : "Back to Articles"}</span>
          </button>
        ) : <div />}

        <div className="flex items-center gap-3 text-xs text-[#64748B]">
          <span className="flex items-center gap-1.5 whitespace-nowrap font-medium">
            <Clock className="w-3.5 h-3.5 text-[#1DB96E]" />
            {readingTime || '4 minute read'}
          </span>
          <span className="px-3 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] font-semibold text-xs whitespace-nowrap">
            {category}
          </span>
        </div>
      </div>

      {/* Main White Reading Card */}
      <div className="rounded-2xl bg-white border border-slate-200/85 shadow-[0_6px_24px_rgba(15,23,42,0.045)] p-5 sm:p-8 space-y-6">
        {/* Article Title Header */}
        <header className="space-y-4">
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="w-1 rounded-full bg-[#1DB96E] shrink-0 self-stretch my-1" />
            <h1 className="font-display text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#111827] leading-snug">
              {title}
            </h1>
          </div>

          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed bg-[#F8FAFC] border border-slate-200/70 rounded-xl p-4 italic">
            {excerpt}
          </p>

          <div className="flex items-center gap-2 pt-1 text-xs text-[#64748B] font-medium">
            <PenTool className="w-3.5 h-3.5 text-[#1DB96E]" />
            <span className="text-[#111827] font-semibold">Advocate Anurag Gurauli</span>
            <span>•</span>
            <span>{formatArticleDate(publishedAt || createdAt)}</span>
          </div>
        </header>

        {/* Featured Image */}
        {featuredImage && (
          <div className="rounded-xl overflow-hidden border border-slate-200/80 max-h-[380px] w-full bg-slate-100 flex items-center justify-center">
            <img
              src={getDirectCloudImageUrl(featuredImage)}
              alt={title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Content Body */}
        <article className="prose prose-slate max-w-none text-sm sm:text-[15px] leading-relaxed text-[#334155] space-y-4 whitespace-pre-line font-normal">
          {content}
        </article>

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="pt-5 border-t border-slate-100 flex flex-wrap gap-2">
            {tags.map((tag, idx) => (
              <span key={idx} className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[11px] font-mono text-[#64748B]">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Social Share Bar */}
      {socialShareSystem && (
        <div className="mod-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#111827]">
            <Share2 className="w-4 h-4 text-[#1DB96E]" />
            <span>{isHindi ? "इस लेख को साझा करें" : "Share this guide"}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={socialShareSystem.onShareWhatsApp}
              className="px-3 py-1.5 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-emerald-200 text-[#15803D] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              WhatsApp
            </button>
            <button
              onClick={socialShareSystem.onShareTelegram}
              className="px-3 py-1.5 rounded-lg bg-[#E0F2FE] hover:bg-[#BAE6FD] border border-sky-200 text-[#0369A1] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Telegram
            </button>
            <button
              onClick={socialShareSystem.onShareX}
              className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-[#111827] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              𝕏
            </button>
            <button
              onClick={socialShareSystem.onCopyLink}
              className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-[#334155] text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              {socialShareSystem.copiedShare ? <Check className="w-3.5 h-3.5 text-[#1DB96E]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{socialShareSystem.copiedShare ? (isHindi ? 'कॉपी हुआ' : 'Copied') : (isHindi ? 'लिंक कॉपी' : 'Copy')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Helpful Vote Section */}
      <div className="mod-card p-6 text-center space-y-3">
        <h3 className="font-display text-xs sm:text-sm font-bold text-[#111827]">
          {isHindi ? "क्या यह विधिक मार्गदर्शिका आपके लिए उपयोगी रही?" : "Was this cyber guide helpful?"}
        </h3>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => feedbackSystem?.onVote('yes')}
            className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 whitespace-nowrap transition-colors ${
              feedbackSystem?.userVote === 'yes'
                ? 'bg-[#1DB96E] border-[#1DB96E] text-white shadow-xs'
                : 'bg-[#F8FAFC] hover:bg-[#ECFDF5] border-slate-200 text-[#334155] hover:text-[#16A34A] hover:border-emerald-300'
            }`}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>{isHindi ? "हाँ, उपयोगी" : "Yes, Helpful"}</span>
            {feedbackSystem && feedbackSystem.usefulYesCount > 0 && (
              <span className="text-[10px] font-mono opacity-85">({feedbackSystem.usefulYesCount})</span>
            )}
          </button>
          <button
            onClick={() => feedbackSystem?.onVote('no')}
            className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 whitespace-nowrap transition-colors ${
              feedbackSystem?.userVote === 'no'
                ? 'bg-slate-800 border-slate-800 text-white'
                : 'bg-[#F8FAFC] hover:bg-slate-100 border-slate-200 text-[#64748B] hover:text-[#111827]'
            }`}
          >
            <ThumbsDown className="w-3.5 h-3.5" />
            <span>{isHindi ? "सुधार चाहिए" : "Needs Detail"}</span>
          </button>
        </div>
      </div>

      {/* Scroll to Top FAB */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-16 sm:bottom-8 right-4 sm:right-6 p-3 rounded-2xl bg-[#1DB96E] text-white shadow-lg hover:bg-[#16A34A] transition-all z-40 cursor-pointer active:scale-95"
            aria-label="Scroll to top"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
