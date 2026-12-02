import React from 'react';
import { PageRoute } from '../types';
import { ShieldCheck, FileText, Trash2, ArrowLeft, ExternalLink } from './icons/XmlIcons';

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
          className="px-3.5 py-1.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#1DB96E]/50 text-xs font-semibold text-[#475569] hover:text-[#111827] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />
          <span>Back to Home</span>
        </button>

        <a
          href="https://play.google.com/store/apps/details?id=com.aurablock"
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-1.5 rounded-full bg-[#E8F8F0] hover:bg-[#D1F2E2] border border-[#1DB96E]/30 text-xs font-bold text-[#16A34A] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
        >
          <span>Google Play (Aug Pro)</span>
          <ExternalLink className="w-3 h-3 shrink-0" />
        </a>
      </div>

      {/* Hero Metadata Card */}
      <section className="mod-card relative overflow-hidden p-5 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#1DB96E] via-[#16A34A] to-[#2563EB]"
        />

        <div className="flex flex-col sm:flex-row sm:items-center gap-5 relative z-10">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden flex items-center justify-center shrink-0">
            <img
              src="/icons/aura-app.png"
              alt="AURA — Aug Pro : Distraction Blocker Icon"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
              <span className="px-2.5 py-0.5 rounded-full bg-[#E8F8F0] text-[#16A34A]">
                AURA • AUG PRO : DISTRACTION BLOCKER
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] font-mono lowercase">
                com.aurablock
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#111827] tracking-tight leading-tight">
              {title}
            </h1>

            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-2xl">
              {subtitle}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#64748B] font-medium">
              <span>Developer: <strong className="text-[#111827]">LessCreation</strong></span>
              <span aria-hidden="true">·</span>
              <span>Effective Date: <strong className="text-[#111827]">December 2026</strong></span>
              <span aria-hidden="true">·</span>
              <span>
                Contact:{' '}
                <a href="mailto:support@lesscreation.com" className="text-[#16A34A] hover:underline font-mono font-semibold">
                  support@lesscreation.com
                </a>
              </span>
            </div>
          </div>
        </div>

        {/* Single-Line Quick Navigation Pills */}
        <div className="mt-6 pt-4 border-t border-slate-200 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activePage === tab.route;
            return (
              <button
                key={tab.route}
                type="button"
                onClick={() => onNavigate(tab.route)}
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'bg-[#1DB96E] text-white border-[#1DB96E] shadow-sm'
                    : 'bg-[#F8FAFC] text-[#475569] border-slate-200 hover:border-[#1DB96E]/50 hover:text-[#111827]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-[#1DB96E]'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
