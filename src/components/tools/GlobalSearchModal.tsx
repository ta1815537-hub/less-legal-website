import React, { useState, useEffect, useRef } from 'react';
import { ToolDefinition } from '../../types';
import { searchTools, TOOLS_REGISTRY } from '../../tools/toolRegistry';
import { Search, X, Tag, ArrowRight, Clock } from '../icons/XmlIcons';
import { useLanguage } from '../../context/LanguageContext';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTool: (tool: ToolDefinition) => void;
}

const STORAGE_RECENT_KEY = 'less_creation_recent_tools';

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectTool,
}) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const [query, setQuery] = useState('');
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_RECENT_KEY);
      if (stored) {
        setRecentSlugs(JSON.parse(stored));
      }
    } catch {}
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Global keydown listener for Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const results = query.trim() ? searchTools(query) : [];
  const recentTools = recentSlugs
    .map(slug => TOOLS_REGISTRY.find(t => t.slug === slug))
    .filter((t): t is ToolDefinition => Boolean(t))
    .slice(0, 4);

  const popularTags = [
    { label: 'PDF Merge', slug: 'pdf-merge' },
    { label: 'Compress Image', slug: 'image-compressor' },
    { label: 'Word Counter', slug: 'word-counter' },
    { label: 'EMI Calculator', slug: 'emi-calculator' },
    { label: 'QR Generator', slug: 'qr-generator' },
    { label: 'GST Calculator', slug: 'gst-calculator' },
  ];

  const handleSelect = (tool: ToolDefinition) => {
    // Save to recent
    try {
      const updated = [tool.slug, ...recentSlugs.filter(s => s !== tool.slug)].slice(0, 6);
      localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(updated));
    } catch {}

    onSelectTool(tool);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/45 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Bar Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200">
          <Search className="w-5 h-5 text-[#1DB96E] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isHindi ? 'कोई भी टूल, कैलकुलेटर या दस्तावेज़ खोजें...' : 'Search 40+ tools, calculators, PDF utilities...'}
            className="w-full bg-transparent text-sm sm:text-base text-[#111827] placeholder-[#94A3B8] focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-[#111827] rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs px-2 py-1 rounded bg-slate-100 text-[#475569] font-mono cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Content Area */}
        <div className="overflow-y-auto p-4 space-y-4">
          {query.trim() ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
                {results.length} {isHindi ? 'परिणाम मिले' : 'Tools Found'}
              </p>
              {results.length > 0 ? (
                <div className="space-y-1.5">
                  {results.map((tool) => (
                    <button
                      key={tool.id}
                      onClick={() => handleSelect(tool)}
                      className="w-full text-left p-3 rounded-xl hover:bg-[#ECFDF5] transition-colors flex items-center justify-between gap-3 group cursor-pointer border border-transparent hover:border-emerald-200"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[#111827] group-hover:text-[#16A34A] transition-colors">
                            {isHindi && tool.nameHi ? tool.nameHi : tool.name}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] font-semibold">
                            {isHindi && tool.categoryLabelHi ? tool.categoryLabelHi : tool.categoryLabel}
                          </span>
                        </div>
                        <p className="text-xs text-[#64748B] truncate mt-0.5">
                          {isHindi && tool.descriptionHi ? tool.descriptionHi : tool.description}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#64748B] group-hover:text-[#1DB96E] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-[#64748B] text-sm">
                  {isHindi ? 'कोई टूल नहीं मिला। कृपया दूसरा शब्द खोजें।' : 'No tools found matching your search.'}
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Recently Used Tools */}
              {recentTools.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{isHindi ? 'हाल ही में उपयोग किए गए' : 'Recently Used'}</span>
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {recentTools.map((tool) => (
                      <button
                        key={tool.id}
                        onClick={() => handleSelect(tool)}
                        className="text-left p-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-slate-200/80 hover:border-emerald-200 transition-all flex items-center justify-between gap-2 cursor-pointer group"
                      >
                        <span className="text-xs font-bold text-[#111827] group-hover:text-[#16A34A] truncate">
                          {isHindi && tool.nameHi ? tool.nameHi : tool.name}
                        </span>
                        <span className="text-[10px] text-[#64748B] shrink-0 font-medium">
                          {tool.categoryLabel}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular Searches */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#1DB96E]" />
                  <span>{isHindi ? 'लोकप्रिय खोजें' : 'Popular Utilities'}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {popularTags.map((item) => (
                    <button
                      key={item.slug}
                      onClick={() => {
                        const target = TOOLS_REGISTRY.find(t => t.slug === item.slug);
                        if (target) handleSelect(target);
                      }}
                      className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#F8FAFC] hover:bg-[#ECFDF5] text-[#334155] hover:text-[#16A34A] border border-slate-200 hover:border-emerald-300 transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer Tip */}
        <div className="p-3 bg-[#F8FAFC] border-t border-slate-200 text-center text-xs text-[#64748B] flex items-center justify-center gap-2">
          <span>{isHindi ? 'टिप: सभी टूल्स 100% आपके डिवाइस पर प्रोसेस होते हैं' : 'Tip: All files are processed 100% on your device for absolute privacy.'}</span>
        </div>
      </div>
    </div>
  );
};
