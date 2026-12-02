import React from 'react';
import { PageRoute } from '../types';
import { ShieldCheck, FileText, Trash2, ArrowLeft, ExternalLink } from 'lucide-react';

interface AuraLegalHeaderProps {
  activePage: 'aura-privacy' | 'aura-terms' | 'aura-delete-account';
  title: string;
  subtitle: string;
  onNavigate: (route: PageRoute, params?: any) => void;
}

export const AuraLegalHeader: React.FC<AuraLegalHeaderProps> = ({
  activePage,
  title,
  subtitle,
  onNavigate,
}) => {
  const navTabs: { route: 'aura-privacy' | 'aura-terms' | 'aura-delete-account'; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { route: 'aura-privacy', label: 'Privacy Policy', icon: ShieldCheck },
    { route: 'aura-terms', label: 'Terms & Conditions', icon: FileText },
    { route: 'aura-delete-account', label: 'Delete Account', icon: Trash2 },
  ];

  return (
    <div className="space-y-5">
      {/* Top Breadcrumb & Quick App Link */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-stone-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-red-400 shrink-0" />
          <span>Back to Home</span>
        </button>

        <a
          href="https://play.google.com/store/apps/details?id=com.aurablock"
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-1.5 rounded-full bg-red-600/15 hover:bg-red-600/25 border border-red-500/30 text-xs font-bold text-red-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
        >
          <span>Google Play (Aug Pro)</span>
          <ExternalLink className="w-3 h-3 shrink-0" />
        </a>
      </div>

      {/* Hero Metadata Card */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#030509] bg-gradient-to-br from-[#14060A] via-[#060913] to-[#030509] border border-red-500/30 p-5 sm:p-8 shadow-2xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-red-500/60 to-transparent"
        />

        <div className="flex flex-col sm:flex-row sm:items-center gap-5 relative z-10">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#070B12] border border-white/15 overflow-hidden flex items-center justify-center shrink-0 shadow-xl">
            <img
              src="/assets/aistudio/Picsart_26-11-22_06-12-39-859_9b335e74.png"
              alt="AURA — Aug Pro : Distraction Blocker Icon"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[#C9A24B]">
              <span>AURA • AUG PRO : DISTRACTION BLOCKER</span>
              <span aria-hidden="true">•</span>
              <span className="text-red-400">com.aurablock</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
              {title}
            </h1>

            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed max-w-2xl">
              {subtitle}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-stone-400 font-medium">
              <span>Developer: <strong className="text-stone-200">LessCreation</strong></span>
              <span aria-hidden="true">·</span>
              <span>Effective Date: <strong className="text-stone-200">December 2026</strong></span>
              <span aria-hidden="true">·</span>
              <span>
                Contact:{' '}
                <a href="mailto:support@lesscreation.com" className="text-red-400 hover:underline font-mono">
                  support@lesscreation.com
                </a>
              </span>
            </div>
          </div>
        </div>

        {/* Single-Line Quick Navigation Pills */}
        <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activePage === tab.route;
            return (
              <button
                key={tab.route}
                type="button"
                onClick={() => onNavigate(tab.route)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'bg-red-600 text-white border-red-500 shadow-lg shadow-red-600/20'
                    : 'bg-[#0D1220] text-stone-300 border-white/10 hover:border-red-500/40 hover:text-white'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-red-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
