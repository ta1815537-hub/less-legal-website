import React, { useState } from 'react';
import { ToolDefinition } from '../../types';
import {
  ShieldCheck, Share2, Check, Award,
  HelpCircle, ChevronDown, ChevronUp
} from '../icons/XmlIcons';
import { useLanguage } from '../../context/LanguageContext';
import { getLocalizedTool } from '../../tools/toolRegistry';

interface ToolShellProps {
  tool: ToolDefinition;
  onBack?: () => void;
  onSelectRelated?: (slug: string) => void;
  children: React.ReactNode;
}

export const ToolShell: React.FC<ToolShellProps> = ({
  tool,
  onSelectRelated,
  children,
}) => {
  const { language, pick } = useLanguage();
  const [copiedLink, setCopiedLink] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const loc = getLocalizedTool(tool, language);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: loc.name,
          text: loc.description,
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-3 sm:pt-5 pb-10 animate-in fade-in duration-200 text-[#111827]">
      {/* Header Block */}
      <div className="mb-6 text-left space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] uppercase tracking-wider">
              {loc.categoryLabel}
            </span>
            {tool.isPopular && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#16A34A] flex items-center gap-1">
                <Award className="w-3 h-3" />
                <span>{pick('Popular', 'लोकप्रिय', 'জনপ্রিয়')}</span>
              </span>
            )}
          </div>

          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-[#111827] hover:border-[#1DB96E] hover:text-[#16A34A] transition-colors cursor-pointer whitespace-nowrap shadow-xs"
            title={pick('Share this tool', 'इस टूल को शेयर करें', 'এই টুলটি শেয়ার করুন')}
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-[#1DB96E]" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copiedLink ? pick('Copied!', 'कॉपी हो गया', 'কপি হয়েছে!') : pick('Share', 'शेयर करें', 'শেয়ার করুন')}</span>
          </button>
        </div>

        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="w-1 rounded-full bg-[#1DB96E] shrink-0 self-stretch my-1" />
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#111827] tracking-tight">
            {loc.name}
          </h1>
        </div>
        <p className="text-sm sm:text-base text-[#475569] max-w-2xl leading-relaxed">
          {loc.description}
        </p>

        {/* Privacy Note Badge */}
        <div className="pt-1">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#ECFDF5] border border-emerald-200 text-[#15803D] text-xs font-medium">
            <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span>
              {language === 'en' && tool.privacyNote
                ? tool.privacyNote
                : pick(
                    '100% local processing. Your files never leave your device.',
                    '100% ऑन-डिवाइस प्रोसेसिंग। आपकी फाइलें आपके डिवाइस पर सुरक्षित रहती हैं।',
                    '১০০% অন-ডিভাইস প্রসেসিং। আপনার ফাইল আপনার ডিভাইসেই সুরক্ষিত থাকে।'
                  )}
            </span>
          </div>
        </div>
      </div>

      {/* Main Tool Working Canvas */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_8px_28px_rgba(15,23,42,0.055)] p-5 sm:p-8 mb-8">
        {children}
      </div>

      {/* FAQ Accordion Section */}
      {tool.faq && tool.faq.length > 0 && (
        <div className="mb-10 bg-white rounded-2xl border border-slate-200/85 p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#111827] flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#1DB96E]" />
            <span>{pick('Frequently Asked Questions', 'अक्सर पूछे जाने वाले सवाल (FAQ)', 'সাধারণ জিজ্ঞাসিত প্রশ্নাবলি')}</span>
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
            {pick('Related Tools', 'संबंधित टूल्स', 'সম্পর্কিত টুলস')}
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
