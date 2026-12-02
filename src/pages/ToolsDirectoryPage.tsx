import React, { useState, useMemo, useEffect } from 'react';
import { PageRoute, ToolDefinition } from '../types';
import {
  Search,
  ArrowRight,
  Layers,
  Scissors,
  Minimize2,
  RotateCw,
  FileImage,
  FileSearch,
  Hash,
  Maximize2,
  Crop,
  RefreshCw,
  Sliders,
  Type,
  ArrowUpDown,
  Edit3,
  ListFilter,
  GitCompare,
  Link2,
  Percent,
  Calendar,
  Clock,
  CreditCard,
  Receipt,
  Tag,
  Compass,
  QrCode,
  Scan,
  Key,
  Code,
  Binary,
  Link,
  Palette,
  CheckSquare,
  Shuffle,
  FileCheck,
  CheckCircle,
  Scale,
  Hourglass,
  BookMarked,
  Wrench,
} from '../components/icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';
import { TOOLS_REGISTRY, TOOL_CATEGORIES, getLocalizedTool } from '../tools/toolRegistry';
import { ToolDispatcher } from '../components/tools/ToolDispatcher';

interface ToolsDirectoryPageProps {
  onNavigate: (route: PageRoute, params?: any) => void;
  initialToolSlug?: string;
  onToolChange?: (slug?: string) => void;
}

const TOOL_ICON_MAP: Record<string, React.ElementType> = {
  Layers,
  Scissors,
  Minimize2,
  RotateCw,
  FileImage,
  FileSearch,
  Hash,
  Maximize2,
  Crop,
  RefreshCw,
  Sliders,
  Type,
  ArrowUpDown,
  Edit3,
  ListFilter,
  Search,
  GitCompare,
  Link2,
  Percent,
  Calendar,
  Clock,
  CreditCard,
  Receipt,
  Tag,
  Compass,
  QrCode,
  Scan,
  Key,
  Code,
  Binary,
  Link,
  Palette,
  CheckSquare,
  Shuffle,
  FileCheck,
  CheckCircle,
  Scale,
  Hourglass,
  BookMarked,
  Wrench,
};

export const ToolsDirectoryPage: React.FC<ToolsDirectoryPageProps> = ({
  initialToolSlug,
  onToolChange,
}) => {
  const { language, pick } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTool, setActiveTool] = useState<ToolDefinition | null>(() => {
    const slug = initialToolSlug || new URLSearchParams(window.location.search).get('tool');
    if (slug) {
      return TOOLS_REGISTRY.find((t) => t.slug === slug) || null;
    }
    return null;
  });

  useEffect(() => {
    const slug = initialToolSlug || new URLSearchParams(window.location.search).get('tool');
    if (slug) {
      const matched = TOOLS_REGISTRY.find((t) => t.slug === slug);
      setActiveTool(matched || null);
    } else {
      setActiveTool(null);
    }
  }, [initialToolSlug]);

  const handleOpenTool = (tool: ToolDefinition) => {
    setActiveTool(tool);
    onToolChange?.(tool.slug);
    try {
      window.history.pushState({}, '', `/tools?tool=${encodeURIComponent(tool.slug)}`);
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToDirectory = () => {
    setActiveTool(null);
    onToolChange?.(undefined);
    try {
      window.history.pushState({}, '', '/tools');
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const categories = useMemo(
    () => [
      {
        id: 'all',
        label: pick(
          `All Utilities (${TOOLS_REGISTRY.length})`,
          `सभी टूल्स (${TOOLS_REGISTRY.length})`,
          `সমস্ত টুলস (${TOOLS_REGISTRY.length})`
        ),
      },
      ...TOOL_CATEGORIES.map((c) => ({
        id: c.id,
        label: language === 'bn' ? c.labelBn : language === 'hi' ? c.labelHi : c.label,
      })),
    ],
    [language, pick]
  );

  const filteredTools = useMemo(() => {
    return TOOLS_REGISTRY.filter((tool) => {
      const matchCat = selectedCategory === 'all' || tool.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        (tool.nameHi && tool.nameHi.toLowerCase().includes(q)) ||
        (tool.nameBn && tool.nameBn.toLowerCase().includes(q)) ||
        tool.description.toLowerCase().includes(q) ||
        (tool.descriptionBn && tool.descriptionBn.toLowerCase().includes(q)) ||
        tool.tags.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [selectedCategory, searchQuery]);

  if (activeTool) {
    return (
      <div className="pb-28">
        <ToolDispatcher
          tool={activeTool}
          onBackToDirectory={handleBackToDirectory}
          onSelectTool={handleOpenTool}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-28 space-y-5 text-[#111827]">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
            {pick(
              `Less Creation ${TOOLS_REGISTRY.length}+ Local Utilities`,
              `${TOOLS_REGISTRY.length}+ ऑन-डिवाइस सुरक्षित टूल्स`,
              `লেস ক্রিয়েশন ${TOOLS_REGISTRY.length}+ অন-ডিভাইস টুলস`
            )}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            {pick(
              '100% browser-based privacy • Confidential documents stay on your device',
              '100% क्लाइंट-साइड सुरक्षा • आपका डेटा कभी सर्वर पर अपलोड नहीं होता',
              '১০০% ব্রাউজার-ভিত্তিক গোপনীয়তা • আপনার ফাইল আপনার ডিভাইসেই নিরাপদ থাকে'
            )}
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72 shrink-0">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={pick('Search tools...', 'टूल्स खोजें...', 'টুলস খুঁজুন...')}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-[#111827] placeholder-[#94A3B8] outline-none focus:border-[#1DB96E] shadow-xs transition-colors"
          />
        </div>
      </div>

      {/* Category Tabs (Single-line nowrap pills) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 border ${
              selectedCategory === cat.id
                ? 'bg-[#1DB96E] text-white border-[#1DB96E] font-bold shadow-xs'
                : 'bg-white text-[#475569] hover:text-[#16A34A] hover:border-emerald-300 border-slate-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Tools Grid with Distinct XML Vector Icons */}
      {filteredTools.length === 0 ? (
        <div className="mod-card p-8 text-center text-xs sm:text-sm text-[#64748B]">
          {pick('No matching tools found for your search.', 'कोई मेल खाने वाला टूल नहीं मिला।', 'আপনার অনুসন্ধানের সাথে মিলে এমন কোনো টুল পাওয়া যায়নি।')}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredTools.map((tool) => {
            const ToolXmlIcon = TOOL_ICON_MAP[tool.iconName] || Wrench;
            const loc = getLocalizedTool(tool, language);
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => handleOpenTool(tool)}
                className="mod-card group text-left p-5 space-y-3.5 flex flex-col justify-between cursor-pointer"
              >
                <div className="space-y-3 w-full">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] group-hover:bg-[#1DB96E] group-hover:text-white transition-all flex items-center justify-center shrink-0 shadow-[0_8px_18px_-4px_rgba(22,163,74,0.25),0_2px_6px_-1px_rgba(15,23,42,0.08)]">
                      <ToolXmlIcon className="w-4.5 h-4.5" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[10px] font-semibold uppercase whitespace-nowrap">
                      {loc.categoryLabel}
                    </span>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span aria-hidden="true" className="w-[3px] rounded-full bg-[#1DB96E] shrink-0 self-stretch my-0.5" />
                    <h3 className="font-display text-sm sm:text-[15px] font-bold text-[#111827] group-hover:text-[#16A34A] transition-colors">
                      {loc.name}
                    </h3>
                  </div>

                  <p className="text-xs text-[#475569] leading-relaxed line-clamp-2">
                    {loc.description}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#16A34A] w-full">
                  <span className="whitespace-nowrap">{pick('Open Local Tool', 'टूल खोलें', 'টুল খুলুন')}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
