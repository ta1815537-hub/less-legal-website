import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ListOrdered, ChevronDown, ChevronRight } from './icons/XmlIcons';
import { TocItem } from '../utils/tocHelper';
import { useLanguage } from '../context/LanguageContext';

interface TableOfContentsProps {
  items: TocItem[];
  activeId?: string;
  onItemClick?: (id: string) => void;
  variant?: 'card' | 'sidebar' | 'preview';
  defaultExpanded?: boolean;
  className?: string;
}

export const TableOfContents: React.FC<TableOfContentsProps> = ({
  items,
  activeId,
  onItemClick,
  variant = 'card',
  defaultExpanded = true,
  className = ''
}) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const [isExpanded, setIsExpanded] = useState<boolean>(defaultExpanded);

  if (!items || items.length === 0) {
    return null;
  }

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    if (onItemClick) {
      onItemClick(id);
    } else {
      const el = document.getElementById(id);
      if (el) {
        const navOffset = 96;
        const elementPosition = el.getBoundingClientRect().top + window.scrollY;
        const offsetPosition = elementPosition - navOffset;
        window.scrollTo({
          top: Math.max(0, offsetPosition),
          behavior: 'smooth'
        });
        try {
          window.history.replaceState(null, '', `#${id}`);
        } catch {}
      }
    }
  };

  if (variant === 'preview') {
    return (
      <div className={`rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 space-y-2.5 ${className}`}>
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#ECFDF5] text-[#16A34A] flex items-center justify-center shrink-0">
              <ListOrdered className="w-3.5 h-3.5" />
            </div>
            <h4 className="text-xs font-bold text-[#111827] tracking-tight">
              {isHindi ? "विषय-सूची पूर्वावलोकन (TOC Preview)" : "Table of Contents Preview"}
            </h4>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[10px] font-mono font-bold">
            {items.length} {items.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        <nav aria-label="Table of Contents Preview" className="space-y-1 max-h-[300px] overflow-y-auto pr-1">
          <ol className="space-y-1">
            {items.map((item) => {
              const isH3 = item.level === 3;
              const isH4 = item.level === 4;

              return (
                <li
                  key={item.id}
                  className={`text-xs transition-colors flex items-start gap-1.5 py-1 px-2 rounded-lg ${
                    isH4 ? 'pl-7 text-[11px] text-[#64748B]' :
                    isH3 ? 'pl-4 text-[11.5px] text-[#475569] font-medium' :
                    'font-semibold text-[#111827] bg-white border border-slate-100'
                  }`}
                >
                  <span className="font-mono font-bold text-[#16A34A] shrink-0 text-[11px] select-none pt-0.5">
                    {item.numbering}.
                  </span>
                  <span className="leading-snug break-words">{item.text}</span>
                  <span className="ml-auto text-[9px] font-mono text-[#94A3B8] shrink-0 pl-1">
                    #{item.id}
                  </span>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    );
  }

  if (variant === 'sidebar') {
    return (
      <aside aria-label="Table of Contents Sidebar" className={`space-y-3 ${className}`}>
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2 text-[#64748B] text-[11px] font-black uppercase tracking-wider">
            <ListOrdered className="w-3.5 h-3.5 text-[#1DB96E]" />
            <span>{isHindi ? "अनुक्रमणिका" : "On This Page"}</span>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-mono font-bold text-[#475569]">
            {items.length}
          </span>
        </div>

        <nav aria-label="Table of Contents" className="space-y-1">
          <ol className="space-y-1">
            {items.map((item) => {
              const isH3 = item.level === 3;
              const isH4 = item.level === 4;
              const isActive = activeId === item.id;

              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => handleClick(e, item.id)}
                    className={`group w-full text-left py-1.5 px-2 rounded-lg text-xs leading-normal transition-all flex items-start gap-1.5 ${
                      isH4 ? 'pl-6 text-[11px]' :
                      isH3 ? 'pl-4 text-[11.5px]' :
                      'font-bold'
                    } ${
                      isActive
                        ? 'bg-[#ECFDF5] text-[#16A34A] font-extrabold border-l-2 border-[#1DB96E] pl-3'
                        : 'text-[#475569] hover:text-[#111827] hover:bg-slate-50'
                    }`}
                  >
                    <span className={`font-mono text-[10.5px] font-bold shrink-0 pt-0.5 ${
                      isActive ? 'text-[#16A34A]' : 'text-[#94A3B8] group-hover:text-[#1DB96E]'
                    }`}>
                      {item.numbering}.
                    </span>
                    <span className="line-clamp-2 leading-tight">{item.text}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      </aside>
    );
  }

  return (
    <nav
      aria-label="Table of Contents"
      className={`my-6 sm:my-8 rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden transition-all duration-200 ${className}`}
    >
      <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#ECFDF5] text-[#16A34A] border border-emerald-200 flex items-center justify-center shrink-0">
            <ListOrdered className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-display text-sm sm:text-base font-extrabold text-[#111827] tracking-tight truncate">
                {isHindi ? "विषय सूची" : "Table of Contents"}
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-[#E0F2FE] text-[10.5px] font-mono font-bold text-[#2563EB] shrink-0">
                {items.length} {items.length === 1 ? (isHindi ? 'खंड' : 'Section') : (isHindi ? 'खंड' : 'Sections')}
              </span>
            </div>
            <p className="text-[11px] text-[#64748B] hidden sm:block truncate">
              {isHindi ? "सीधे किसी भी अनुभाग पर जाने के लिए क्लिक करें" : "Jump directly to any section of this article"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          aria-expanded={isExpanded}
          aria-label={isExpanded ? "Collapse Table of Contents" : "Expand Table of Contents"}
          className="p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-bold text-[#334155] hover:bg-[#ECFDF5] hover:text-[#16A34A] transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs shrink-0"
        >
          <span className="hidden sm:inline text-[11px]">
            {isExpanded ? (isHindi ? "छुपाएं" : "Hide") : (isHindi ? "देखें" : "Show")}
          </span>
          <ChevronDown className={`w-4 h-4 text-[#64748B] transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="border-t border-slate-100 overflow-hidden"
          >
            <div className="p-3 sm:p-5 pt-3 sm:pt-4">
              <ol className="space-y-1.5 max-h-[480px] overflow-y-auto pr-1">
                {items.map((item) => {
                  const isH3 = item.level === 3;
                  const isH4 = item.level === 4;
                  const isActive = activeId === item.id;

                  return (
                    <li key={item.id} className="relative">
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => handleClick(e, item.id)}
                        className={`group w-full text-left py-2 px-2.5 sm:px-3 rounded-xl text-xs sm:text-[13px] transition-all flex items-start gap-2.5 cursor-pointer ${
                          isH4 ? 'ml-6 sm:ml-8 pl-3 border-l-2 border-slate-200 text-[11.5px] sm:text-xs' :
                          isH3 ? 'ml-3 sm:ml-4 pl-3 border-l-2 border-slate-200 text-xs sm:text-[12.5px]' :
                          'font-bold'
                        } ${
                          isActive
                            ? 'bg-[#ECFDF5] text-[#16A34A] font-extrabold shadow-2xs border-[#1DB96E]'
                            : 'text-[#334155] hover:text-[#16A34A] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <span className={`font-mono text-xs font-bold shrink-0 pt-0.5 tracking-tight ${
                          isActive ? 'text-[#16A34A] font-black' : 'text-[#1DB96E]'
                        }`}>
                          {item.numbering}.
                        </span>

                        <span className="leading-snug break-words flex-1">
                          {item.text}
                        </span>

                        <ChevronRight className={`w-3.5 h-3.5 shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity ${
                          isActive ? 'opacity-100 text-[#16A34A]' : 'text-[#94A3B8]'
                        }`} />
                      </a>
                    </li>
                  );
                })}
              </ol>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
