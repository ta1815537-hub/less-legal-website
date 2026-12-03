import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { PageRoute, AdviceImpactStats } from '../types';
import { adviceChatService } from '../services/adviceChatService';
import { useLanguage } from '../context/LanguageContext';
import { ArrowRight, MessageSquare, ShieldCheck, CheckCircle2 } from './icons/XmlIcons';

interface AdviceImpactDashboardProps {
  onNavigate: (route: PageRoute, params?: any) => void;
}

interface CountUpValueProps {
  target: number;
  active: boolean;
  delayMs?: number;
}

const CountUpValue: React.FC<CountUpValueProps> = ({ target, active, delayMs = 0 }) => {
  const [displayValue, setDisplayValue] = useState<number>(0);
  const previousTargetRef = useRef<number>(0);

  useEffect(() => {
    if (!active) return;

    const cleanTarget = Math.max(0, Math.floor(target));
    const startVal = previousTargetRef.current;
    if (startVal === cleanTarget && displayValue === cleanTarget) return;

    let rafId = 0;
    let delayTimer: ReturnType<typeof setTimeout> | null = null;

    const runAnimation = () => {
      const durationMs = cleanTarget === 0 ? 350 : 1250;
      const startedAt = performance.now();

      const step = (now: number) => {
        const elapsed = now - startedAt;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startVal + (cleanTarget - startVal) * eased);
        setDisplayValue(current);

        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setDisplayValue(cleanTarget);
          previousTargetRef.current = cleanTarget;
        }
      };

      rafId = requestAnimationFrame(step);
    };

    if (delayMs > 0 && startVal === 0) {
      delayTimer = setTimeout(runAnimation, delayMs);
    } else {
      runAnimation();
    }

    return () => {
      if (delayTimer) clearTimeout(delayTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target, active, delayMs]);

  return <span className="tabular-nums">{displayValue.toLocaleString('en-IN')}</span>;
};

export const AdviceImpactDashboard: React.FC<AdviceImpactDashboardProps> = ({ onNavigate }) => {
  const { pick } = useLanguage();
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  const [stats, setStats] = useState<AdviceImpactStats>(() =>
    adviceChatService.getCachedAdviceImpactStats()
  );

  useEffect(() => {
    let mounted = true;
    adviceChatService.fetchAdviceImpactStatsOnce().then((fresh) => {
      if (mounted) setStats(fresh);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const checkInView = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.top <= vh + 80) {
        setRevealed(true);
        return true;
      }
      return false;
    };

    if (checkInView()) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0, rootMargin: '80px 0px 80px 0px' }
    );

    io.observe(el);

    const onScroll = () => {
      if (checkInView()) {
        io.disconnect();
        window.removeEventListener('scroll', onScroll);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const cards = [
    {
      id: 'messages-received',
      value: stats.totalMessages,
      title: pick(
        'Messages for Free Advice',
        'मुफ्त सलाह हेतु प्राप्त संदेश',
        'বিনামূল্যে পরামর্শের বার্তা'
      ),
      subtitle: pick(
        'Questions submitted by citizens',
        'नागरिकों द्वारा पूछे गए कानूनी प्रश्न',
        'নাগরিকদের পাঠানো আইনি প্রশ্ন'
      ),
      icon: <MessageSquare className="w-5 h-5 text-white" />,
      cardGradient: 'bg-gradient-to-br from-[#EFF6FF] via-white to-[#F0F9FF]',
      borderClass: 'border-blue-200/85 hover:border-blue-300',
      topBarGradient: 'from-[#2563EB] via-[#0EA5E9] to-[#38BDF8]',
      iconGradient: 'from-[#2563EB] to-[#0284C7]',
      numberClass: 'text-[#1D4ED8]',
      shadowClass:
        'shadow-[0_18px_42px_-12px_rgba(37,99,235,0.26),0_6px_18px_-4px_rgba(15,23,42,0.08)] hover:shadow-[0_24px_52px_-12px_rgba(37,99,235,0.36),0_10px_24px_-6px_rgba(15,23,42,0.12)]',
      glowOrb: 'bg-blue-400/15',
      delay: 0.04,
      countDelayMs: 80,
    },
    {
      id: 'users-advised',
      value: stats.usersAdvised,
      title: pick(
        'Citizens Advised & Guided',
        'नागरिकों को दी गई सलाह',
        'নাগরিকদের প্রদত্ত পরামর্শ'
      ),
      subtitle: pick(
        'Cases answered by Less Creation Team',
        'Less Creation Team द्वारा विधिक मार्गदर्शन',
        'Less Creation Team কর্তৃক আইনি সহায়তা'
      ),
      icon: <ShieldCheck className="w-5 h-5 text-white" />,
      cardGradient: 'bg-gradient-to-br from-[#ECFDF5] via-white to-[#F0FDFA]',
      borderClass: 'border-emerald-200/90 hover:border-emerald-300',
      topBarGradient: 'from-[#16A34A] via-[#1DB96E] to-[#0D9488]',
      iconGradient: 'from-[#16A34A] to-[#0D9488]',
      numberClass: 'text-[#059669]',
      shadowClass:
        'shadow-[0_18px_42px_-12px_rgba(29,185,110,0.28),0_6px_18px_-4px_rgba(15,23,42,0.08)] hover:shadow-[0_24px_52px_-12px_rgba(29,185,110,0.40),0_10px_24px_-6px_rgba(15,23,42,0.12)]',
      glowOrb: 'bg-emerald-400/15',
      delay: 0.10,
      countDelayMs: 160,
    },
    {
      id: 'happy-users',
      value: stats.happyUsers,
      title: pick(
        'Happy & Satisfied Citizens',
        'सलाह पाकर संतुष्ट नागरिक',
        'পরামর্শে সন্তুষ্ট ও খুশি নাগরিক'
      ),
      subtitle: pick(
        'Citizens helped & satisfied with guidance',
        'सहायता पाकर लाभान्वित व संतुष्ट उपयोगकर्ता',
        'সহায়তা পেয়ে উপকৃত ও সন্তুষ্ট নাগরিক'
      ),
      icon: <CheckCircle2 className="w-5 h-5 text-white" />,
      cardGradient: 'bg-gradient-to-br from-[#FFFBEB] via-white to-[#FFF7ED]',
      borderClass: 'border-amber-200/90 hover:border-amber-300',
      topBarGradient: 'from-[#D97706] via-[#F59E0B] to-[#EA580C]',
      iconGradient: 'from-[#F59E0B] to-[#EA580C]',
      numberClass: 'text-[#D97706]',
      shadowClass:
        'shadow-[0_18px_42px_-12px_rgba(217,119,6,0.26),0_6px_18px_-4px_rgba(15,23,42,0.08)] hover:shadow-[0_24px_52px_-12px_rgba(217,119,6,0.38),0_10px_24px_-6px_rgba(15,23,42,0.12)]',
      glowOrb: 'bg-amber-400/18',
      delay: 0.16,
      countDelayMs: 240,
    },
  ];

  return (
    <div ref={sectionRef} data-flow-managed="true" className="w-full space-y-5 pt-1 pb-1">
      {/* Three Colored Impact Metric Plates */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        {cards.map((card) => (
          <motion.div
            key={card.id}
            data-flow-managed="true"
            initial={false}
            animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0.08, y: 16 }}
            transition={{
              duration: 0.46,
              delay: revealed ? card.delay : 0,
              ease: [0.22, 1, 0.36, 1],
            }}
            whileHover={{ y: -4, transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] } }}
            className={`relative rounded-2xl sm:rounded-3xl border overflow-hidden transition-shadow duration-300 ${card.cardGradient} ${card.borderClass} ${card.shadowClass}`}
          >
            {/* Top Colored Accent Ribbon */}
            <div className={`h-1.5 w-full bg-gradient-to-r ${card.topBarGradient}`} />

            {/* Subtle Radial Glow Accent */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full blur-2xl ${card.glowOrb}`}
            />

            <div className="relative z-10 p-5 sm:p-6 flex items-center justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <div className={`font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-none ${card.numberClass}`}>
                  <CountUpValue
                    target={card.value}
                    active={revealed}
                    delayMs={card.countDelayMs}
                  />
                  {card.value > 0 && <span className="text-xl sm:text-2xl font-bold ml-0.5">+</span>}
                </div>

                <h3 className="font-display text-xs sm:text-sm font-extrabold text-[#111827] leading-snug pt-1">
                  {card.title}
                </h3>

                <p className="text-[11px] sm:text-xs text-[#475569] leading-relaxed">
                  {card.subtitle}
                </p>
              </div>

              <div
                className={`w-12 h-12 sm:w-13 sm:h-13 rounded-2xl bg-gradient-to-br ${card.iconGradient} flex items-center justify-center shrink-0 shadow-[0_10px_24px_-6px_rgba(15,23,42,0.28)]`}
              >
                {card.icon}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Animated "Get Free Legal Advice" Action Button Directly Below Dashboard */}
      <motion.div
        data-flow-managed="true"
        initial={false}
        animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0.08, y: 14 }}
        transition={{ duration: 0.45, delay: revealed ? 0.2 : 0, ease: [0.22, 1, 0.36, 1] }}
        className="flex justify-center pt-0.5"
      >
        <motion.button
          type="button"
          onClick={() => onNavigate('advice-chat')}
          whileHover={{ scale: 1.025, y: -2 }}
          whileTap={{ scale: 0.97 }}
          animate={{
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
          }}
          transition={{
            backgroundPosition: { duration: 4.5, repeat: Infinity, ease: 'linear' },
          }}
          style={{ backgroundSize: '220% 220%' }}
          className="relative group overflow-hidden px-7 sm:px-9 py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-[#16A34A] via-[#0EA5E9] to-[#1DB96E] text-white font-display font-extrabold text-sm sm:text-base shadow-[0_16px_38px_-8px_rgba(29,185,110,0.48),0_8px_22px_-6px_rgba(14,165,233,0.34)] hover:shadow-[0_22px_48px_-8px_rgba(29,185,110,0.58),0_10px_26px_-6px_rgba(14,165,233,0.42)] inline-flex items-center justify-center gap-3 cursor-pointer whitespace-nowrap shrink-0 border border-white/25"
        >
          {/* Smooth Passing Light Sheen */}
          <motion.span
            aria-hidden="true"
            animate={{ x: ['-120%', '220%'] }}
            transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 1.6, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-20"
          />

          <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-white shrink-0 relative z-10" />
          <span className="relative z-10 tracking-tight">
            {pick(
              'Get Free Legal Advice',
              'मुफ्त कानूनी सलाह पाएं',
              'বিনামূল্যে আইনি পরামর্শ নিন'
            )}
          </span>
          <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-white shrink-0 relative z-10 group-hover:translate-x-1 transition-transform duration-200" />
        </motion.button>
      </motion.div>
    </div>
  );
};
