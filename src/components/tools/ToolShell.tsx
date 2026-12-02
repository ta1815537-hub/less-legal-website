import React, { useState } from 'react';
import { ToolDefinition } from '../../types';
import { 
  ShieldCheck, Share2, ArrowLeft, Check, Award, 
  HelpCircle, ChevronDown, ChevronUp
} from '../icons/XmlIcons';
import { useLanguage } from '../../context/LanguageContext';

interface ToolShellProps {
  tool: ToolDefinition;
  onBack?: () => void;
  onSelectRelated?: (slug: string) => void;
  children: React.ReactNode;
}

export const ToolShell: React.FC<ToolShellProps> = ({
  tool,
  onBack,
  onSelectRelated,
  children,
}) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const [copiedLink, setCopiedLink] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: tool.name,
          text: tool.description,
          url: url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      }
    } catch {
      // User dismissed share dialog
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 animate-in fade-in duration-200 text-[#111827]">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200/80">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold text-[#64748B]">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1 text-[#111827] hover:text-[#16A34A] transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 text-[#1DB96E] group-hover:-translate-x-0.5 transition-transform" />
            <span>{isHindi ? 'सभी टूल्स' : 'All Tools'}</span>
          </button>
          <span className="text-slate-300">/</span>
          <span className="text-[#2563EB] bg-[#E0F2FE] px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
            {isHindi && tool.categoryLabelHi ? tool.categoryLabelHi : tool.categoryLabel}
          </span>
          <span className="text-slate-300">/</span>
          <span className="text-[#16A34A] font-bold truncate max-w-[160px] sm:max-w-none">
            {isHindi && tool.nameHi ? tool.nameHi : tool.name}
          </span>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[#111827] hover:border-[#1DB96E] hover:text-[#16A34A] transition-colors cursor-pointer"
            title="Share this tool"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-[#1DB96E]" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copiedLink ? (isHindi ? 'लिंक कॉपी हो गया' : 'Copied!') : (isHindi ? 'शेयर करें' : 'Share')}</span>
          </button>
        </div>
      </div>

      {/* Header Block */}
      <div className="mb-8 text-left space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] uppercase tracking-wider">
            {isHindi && tool.categoryLabelHi ? tool.categoryLabelHi : tool.categoryLabel}
          </span>
          {tool.isPopular && (
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#16A34A] flex items-center gap-1">
              <Award className="w-3 h-3" />
              <span>{isHindi ? 'लोकप्रिय' : 'Popular'}</span>
            </span>
          )}
        </div>

        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="w-1 rounded-full bg-[#1DB96E] shrink-0 self-stretch my-1" />
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#111827] tracking-tight">
            {isHindi && tool.nameHi ? tool.nameHi : tool.name}
          </h1>
        </div>
        <p className="text-sm sm:text-base text-[#475569] max-w-2xl leading-relaxed">
          {isHindi && tool.descriptionHi ? tool.descriptionHi : tool.description}
        </p>

        {/* Privacy Note Badge */}
        <div className="pt-1">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#ECFDF5] border border-emerald-200 text-[#15803D] text-xs font-medium">
            <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span>{tool.privacyNote || (isHindi ? '100% ऑन-डिवाइस प्रोसेसिंग। आपकी फाइलें आपके डिवाइस पर सुरक्षित रहती हैं।' : '100% local processing. Your files never leave your device.')}</span>
          </div>
        </div>
      </div>

      {/* Main Tool Working Canvas */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_6px_24px_rgba(15,23,42,0.045)] p-5 sm:p-8 mb-8">
        {children}
      </div>

      {/* FAQ Accordion Section */}
      {tool.faq && tool.faq.length > 0 && (
        <div className="mb-10 bg-white rounded-2xl border border-slate-200/85 p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#111827] flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#1DB96E]" />
            <span>{isHindi ? 'अक्सर पूछे जाने वाले सवाल (FAQ)' : 'Frequently Asked Questions'}</span>
          </h2>
          <div className="space-y-2.5">
            {tool.faq.map((item, idx) => {
              const isExpanded = expandedFaq === idx;
              return (
                <div 
                  key={idx} 
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] overflow-hidden"
                >
                  <button
                    onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                    className="w-full text-left px-4 py-3 flex items-center justify-between gap-3 text-sm font-semibold text-[#111827] hover:text-[#16A34A] transition-colors cursor-pointer"
                  >
                    <span>{item.question}</span>
                    {isExpanded ? <ChevronUp className="w-4 h-4 shrink-0 text-[#1DB96E]" /> : <ChevronDown className="w-4 h-4 shrink-0 text-[#64748B]" />}
                  </button>
                  {isExpanded && (
                    <div className="px-4 pb-3.5 text-xs sm:text-sm text-[#475569] border-t border-slate-200/70 pt-2.5 leading-relaxed font-normal bg-white">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Related Tools */}
      {tool.relatedSlugs && tool.relatedSlugs.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">
            {isHindi ? 'संबंधित टूल्स' : 'Related Tools'}
          </h3>
          <div className="flex flex-wrap gap-2">
            {tool.relatedSlugs.map((slug) => (
              <button
                key={slug}
                onClick={() => onSelectRelated && onSelectRelated(slug)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-[#334155] hover:border-[#1DB96E] hover:text-[#16A34A] transition-colors cursor-pointer"
              >
                {slug.replace(/-/g, ' ')}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
