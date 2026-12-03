import React, { useState, useEffect, useRef } from 'react';
import { PageRoute, AdviceTopic, AdviceThread } from '../types';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  Send,
  AlertCircle,
  RefreshCw,
  LogOut,
  Phone,
  MapPin,
  User,
  CheckCircle2,
  ArrowRight,
  FacebookBlueVerifiedBadge,
} from '../components/icons/XmlIcons';
import { auth, googleProvider } from '../lib/firebase';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import {
  adviceChatService,
  DAILY_USER_MESSAGE_LIMIT,
  MAX_MESSAGES_PER_THREAD,
  MESSAGE_COOLDOWN_SECONDS,
  verifyAdviceConnection,
} from '../services/adviceChatService';
import {
  getTodayDateKey,
  validateMeaningfulAdviceMessage,
  AdviceMessageRejectionReason,
} from '../utils/security';
import { useLanguage } from '../context/LanguageContext';

interface AdviceChatRoomPageProps {
  onNavigate: (route: PageRoute, params?: any) => void;
  onBack?: () => void;
}

const INDIAN_STATES_AND_UTS = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman & Nicobar Islands',
  'Chandigarh',
  'Dadra & Nagar Haveli and Daman & Diu',
  'Delhi (NCT)',
  'Jammu & Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

const normalizeMobileDigits = (val: string): string => {
  const digits = val.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits.slice(0, 10);
};

const isValidIndianMobile = (val: string): boolean => /^[6-9]\d{9}$/.test(normalizeMobileDigits(val));

const getProfileStorageKey = (uid: string) => `lc_advice_profile_v1_${uid}`;

/** Crisp double-check XML indicator */
const DoubleCheckIcon: React.FC<{ seen?: boolean }> = ({ seen = false }) => (
  <svg
    viewBox="0 0 18 11"
    className={`w-4 h-2.5 shrink-0 ${seen ? 'text-[#E0F2FE]' : 'text-emerald-100/75'}`}
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M11.6 1.5L5.3 8.4L2.4 5.5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15.8 1.5L9.5 8.4L8.1 7"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const AdviceChatRoomPage: React.FC<AdviceChatRoomPageProps> = ({ onNavigate, onBack }) => {
  const { language, pick } = useLanguage();

  // Auth & Live Thread State
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  const [thread, setThread] = useState<AdviceThread | null>(null);
  const [threadLoading, setThreadLoading] = useState(false);
  const [threadError, setThreadError] = useState('');

  // Mandatory State & Mobile Number Onboarding State (after Google Sign-In)
  const [ownerState, setOwnerState] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerCity, setOwnerCity] = useState('');
  const [profileCompleted, setProfileCompleted] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Security check state (Session Scoped)
  const [mathNums, setMathNums] = useState<{ a: number; b: number }>(() => ({
    a: Math.floor(Math.random() * 8) + 2,
    b: Math.floor(Math.random() * 8) + 2,
  }));
  const [captchaInput, setCaptchaInput] = useState('');
  const [humanVerified, setHumanVerified] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('lc_advice_human_ok') === '1';
    } catch {
      return false;
    }
  });
  const [captchaError, setCaptchaError] = useState('');

  // Hidden field & rapid-submit guard
  const [honeypot, setHoneypot] = useState('');
  const mountedAtRef = useRef<number>(Date.now());

  // Topic, Optional Details Drawer & Composer State
  const [selectedTopic, setSelectedTopic] = useState<AdviceTopic>('cyber_fraud');
  const [showDetailsBar, setShowDetailsBar] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [validationError, setValidationError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const [markingSatisfied, setMarkingSatisfied] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Lock top green header & keep composer flush above virtual keyboard on iOS & Android
  useEffect(() => {
    const syncViewport = () => {
      const vv = window.visualViewport;
      if (vv) {
        document.documentElement.style.setProperty('--chat-vh', `${vv.height}px`);
        if (vv.offsetTop > 0) {
          window.scrollTo(0, 0);
        }
      } else {
        document.documentElement.style.setProperty('--chat-vh', `${window.innerHeight}px`);
      }
    };

    syncViewport();
    const vv = window.visualViewport;
    vv?.addEventListener('resize', syncViewport);
    vv?.addEventListener('scroll', syncViewport);
    window.addEventListener('resize', syncViewport);

    return () => {
      vv?.removeEventListener('resize', syncViewport);
      vv?.removeEventListener('scroll', syncViewport);
      window.removeEventListener('resize', syncViewport);
      document.documentElement.style.removeProperty('--chat-vh');
    };
  }, []);

  // Verify live connection once on page load
  useEffect(() => {
    verifyAdviceConnection();
  }, []);

  // Auth listener + restore cached onboarding profile if already completed by this user
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
      if (user) {
        try {
          const savedRaw = localStorage.getItem(getProfileStorageKey(user.uid));
          if (savedRaw) {
            const parsed = JSON.parse(savedRaw) as { state?: string; phone?: string; city?: string };
            if (parsed.state && parsed.phone && isValidIndianMobile(parsed.phone)) {
              setOwnerState(parsed.state);
              setOwnerPhone(normalizeMobileDigits(parsed.phone));
              if (parsed.city) setOwnerCity(parsed.city);
              setProfileCompleted(true);
              return;
            }
          }
        } catch {}
        setProfileCompleted(false);
      } else {
        setOwnerState('');
        setOwnerPhone('');
        setOwnerCity('');
        setProfileCompleted(false);
      }
    });
    return () => unsub();
  }, []);

  // Single-document live listener (`advice_threads/{uid}`)
  useEffect(() => {
    if (!currentUser) {
      setThread(null);
      setThreadLoading(false);
      return;
    }

    setThreadLoading(true);
    setThreadError('');

    const unsub = adviceChatService.listenUserAdviceThread(
      currentUser.uid,
      (loaded) => {
        setThread(loaded);
        if (loaded?.topic) {
          setSelectedTopic(loaded.topic);
        }
        if (loaded?.ownerPhone) {
          const normalized = normalizeMobileDigits(loaded.ownerPhone);
          setOwnerPhone((prev) => prev || normalized);
        }
        if (loaded?.ownerState) {
          setOwnerState((prev) => prev || loaded.ownerState || '');
        }
        if (loaded?.ownerCity) {
          setOwnerCity((prev) => prev || loaded.ownerCity || '');
        }

        // If user already has saved state/location + valid phone in their thread, mark profile complete
        const loadedState = loaded?.ownerState || loaded?.ownerCity || '';
        const loadedPhone = loaded?.ownerPhone || '';
        if (loadedState.trim() && isValidIndianMobile(loadedPhone)) {
          setOwnerState((prev) => prev || loadedState);
          setOwnerPhone((prev) => prev || normalizeMobileDigits(loadedPhone));
          setProfileCompleted(true);
          try {
            localStorage.setItem(
              getProfileStorageKey(currentUser.uid),
              JSON.stringify({
                state: loadedState,
                phone: normalizeMobileDigits(loadedPhone),
                city: loaded?.ownerCity || '',
              })
            );
          } catch {}
        }

        setThreadLoading(false);
      },
      () => {
        setThreadError(
          pick(
            'Unable to sync your chat right now. Please refresh or check your network.',
            'अभी चैट सिंक नहीं हो सकी। कृपया पेज रीफ्रेश करें या इंटरनेट जांचें।',
            'এখন চ্যাট সিঙ্ক করা যাচ্ছে না। অনুগ্রহ করে পেজ রিফ্রেশ করুন।'
          )
        );
        setThreadLoading(false);
      }
    );

    return () => unsub();
  }, [currentUser, pick]);

  // Auto-scroll to newest message
  useEffect(() => {
    if (thread?.messages?.length && profileCompleted) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [thread?.messages?.length, profileCompleted]);

  // Send cooldown timer
  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const t = setTimeout(() => setCooldownLeft((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldownLeft]);

  const regenerateMath = () => {
    setMathNums({
      a: Math.floor(Math.random() * 8) + 2,
      b: Math.floor(Math.random() * 8) + 2,
    });
    setCaptchaInput('');
    setCaptchaError('');
  };

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      setAuthError(
        err?.message?.includes('popup-closed')
          ? pick(
              'Sign-in popup was closed before completing verification.',
              'सत्यापन पूरा होने से पहले साइन-इन विंडो बंद कर दी गई।',
              'যাচাই সম্পন্ন হওয়ার আগেই সাইন-ইন পপআপ বন্ধ করা হয়েছে।'
            )
          : pick(
              'Google Sign-In could not be completed. Please allow popups and try again.',
              'Google साइन-इन पूरा नहीं हो सका। कृपया पॉपअप अनुमति देकर पुनः प्रयास करें।',
              'Google সাইন-ইন সম্পন্ন হয়নি। পপআপ অনুমতি দিয়ে আবার চেষ্টা করুন।'
            )
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleCompleteOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || savingProfile) return;

    const cleanState = ownerState.trim();
    const cleanPhone = normalizeMobileDigits(ownerPhone);

    if (!cleanState) {
      setProfileError(
        pick(
          'Please select your State or Union Territory to continue.',
          'आगे बढ़ने के लिए कृपया अपना राज्य (State) चुनें।',
          'এগিয়ে যেতে অনুগ্রহ করে আপনার রাজ্য নির্বাচন করুন।'
        )
      );
      return;
    }

    if (!isValidIndianMobile(cleanPhone)) {
      setProfileError(
        pick(
          'Please enter a valid 10-digit Indian mobile number.',
          'कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।',
          'অনুগ্রহ করে সঠিক ১০ সংখ্যার মোবাইল নম্বর লিখুন।'
        )
      );
      return;
    }

    setProfileError('');
    setSavingProfile(true);
    try {
      await adviceChatService.saveUserOnboardingProfile({
        user: currentUser,
        ownerState: cleanState,
        ownerPhone: cleanPhone,
        ownerCity: ownerCity.trim() || cleanState,
      });
      try {
        localStorage.setItem(
          getProfileStorageKey(currentUser.uid),
          JSON.stringify({ state: cleanState, phone: cleanPhone, city: ownerCity.trim() })
        );
      } catch {}
      setOwnerState(cleanState);
      setOwnerPhone(cleanPhone);
      setProfileCompleted(true);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setThread(null);
      setDraftText('');
      setValidationError('');
      setProfileCompleted(false);
    } catch {}
  };

  const handleVerifyHuman = (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot.trim() !== '') return;

    const expected = mathNums.a + mathNums.b;
    const parsed = parseInt(captchaInput.trim(), 10);
    if (Number.isNaN(parsed) || parsed !== expected) {
      setCaptchaError(
        pick(
          'Incorrect answer. Please solve the simple sum to continue.',
          'उत्तर गलत है। कृपया सही जोड़ लिखकर आगे बढ़ें।',
          'উত্তর সঠিক নয়। অনুগ্রহ করে সঠিক যোগফল লিখুন।'
        )
      );
      regenerateMath();
      return;
    }

    setHumanVerified(true);
    setCaptchaError('');
    try {
      sessionStorage.setItem('lc_advice_human_ok', '1');
    } catch {}
  };

  const handleMarkSatisfied = async () => {
    if (!currentUser || !thread || thread.userSatisfied || markingSatisfied) return;
    setMarkingSatisfied(true);
    try {
      await adviceChatService.markThreadSatisfied(currentUser.uid);
    } catch {
      // Handled gracefully
    } finally {
      setMarkingSatisfied(false);
    }
  };

  const getRejectionMessage = (reason?: AdviceMessageRejectionReason): string => {
    switch (reason) {
      case 'too_short':
      case 'few_words':
      case 'empty':
        return pick(
          'Please write a clear question (at least 15 characters and 3 words) explaining what happened and what help you need.',
          'कृपया कम से कम 15 अक्षर और 3 शब्दों में अपनी समस्या स्पष्ट लिखें।',
          'অনুগ্রহ করে অন্তত ১৫ অক্ষর ও ৩ শব্দে আপনার সমস্যা বিস্তারিত লিখুন।'
        );
      case 'filler_spam':
        return pick(
          'Greetings alone ("Hi", "Hello", "Ok") are blocked. Please write your full question directly.',
          'केवल "Hi", "Hello" या "Ok" न भेजें। कृपया सीधे अपना मुख्य प्रश्न और विवरण लिखें।',
          'শুধুমাত্র "Hi", "Hello" বা "Ok" পাঠাবেন না। সরাসরি আপনার মূল প্রশ্ন লিখুন।'
        );
      case 'repeated_chars':
      case 'gibberish':
        return pick(
          'Please type a meaningful message in English, Hindi, or Bengali.',
          'कृपया हिंदी, अंग्रेजी या बांग्ला में सार्थक संदेश लिखें।',
          'অনুগ্রহ করে অর্থপূর্ণ বার্তা লিখুন।'
        );
      case 'too_many_links':
        return pick(
          'Please describe your issue in plain words without multiple website links.',
          'कृपया बिना लिंक के अपनी बात सामान्य शब्दों में लिखें।',
          'অনুগ্রহ করে একাধিক লিংক ছাড়া সাধারণ ভাষায় লিখুন।'
        );
      case 'duplicate':
        return pick(
          'This exact message was already sent. Please wait for the Less Creation Team reply or add new details.',
          'यह संदेश पहले ही भेजा जा चुका है। कृपया Less Creation Team के उत्तर की प्रतीक्षा करें या नया विवरण जोड़ें।',
          'এই একই বার্তা আগে পাঠানো হয়েছে। অনুগ্রহ করে উত্তরের অপেক্ষা করুন।'
        );
      case 'too_long':
        return pick(
          'Please keep your message under 600 characters.',
          'कृपया अपना संदेश 600 अक्षरों के भीतर रखें।',
          'অনুগ্রহ করে বার্তাটি ৬০০ অক্ষরের মধ্যে রাখুন।'
        );
      default:
        return pick(
          'Please enter a valid, meaningful question.',
          'कृपया एक सार्थक और स्पष्ट प्रश्न लिखें।',
          'অনুগ্রহ করে একটি স্পষ্ট প্রশ্ন লিখুন।'
        );
    }
  };

  const todayKey = getTodayDateKey();
  const usedToday = thread && thread.dailyDate === todayKey ? Number(thread.dailyCount || 0) : 0;
  const remainingToday = Math.max(0, DAILY_USER_MESSAGE_LIMIT - usedToday);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !profileCompleted || isSending || cooldownLeft > 0) return;

    if (honeypot.trim() !== '') {
      return;
    }
    if (Date.now() - mountedAtRef.current < 1500) {
      return;
    }
    if (!humanVerified) {
      setValidationError(
        pick(
          'Please complete the quick security check first.',
          'संदेश भेजने से पहले कृपया त्वरित सुरक्षा जांच पूरी करें।',
          'বার্তা পাঠানোর আগে অনুগ্রহ করে দ্রুত নিরাপত্তা যাচাই সম্পন্ন করুন।'
        )
      );
      return;
    }
    if (!ownerState.trim() || !isValidIndianMobile(ownerPhone)) {
      setProfileCompleted(false);
      return;
    }
    if (remainingToday <= 0) {
      setValidationError(
        pick(
          'Daily message limit reached for today. Please wait for our reply.',
          'आज की संदेश सीमा पूरी हो चुकी है। कृपया उत्तर की प्रतीक्षा करें।',
          'আজকের বার্তার সীমা পূর্ণ হয়েছে। অনুগ্রহ করে উত্তরের অপেক্ষা করুন।'
        )
      );
      return;
    }

    const previousUserTexts = (thread?.messages || [])
      .filter((m) => m.sender === 'user')
      .map((m) => m.text);

    const check = validateMeaningfulAdviceMessage(draftText, previousUserTexts);
    if (!check.valid) {
      setValidationError(getRejectionMessage(check.reason));
      return;
    }

    setValidationError('');
    setIsSending(true);
    try {
      await adviceChatService.sendUserAdviceMessage({
        user: currentUser,
        topic: selectedTopic,
        text: check.cleaned,
        currentThread: thread,
        ownerPhone: normalizeMobileDigits(ownerPhone),
        ownerState: ownerState.trim(),
        ownerCity: ownerCity.trim() || ownerState.trim(),
        preferredLang: language,
      });
      setDraftText('');
      setCooldownLeft(MESSAGE_COOLDOWN_SECONDS);
    } catch (err: any) {
      if (err?.message === 'DAILY_QUOTA_REACHED') {
        setValidationError(
          pick(
            'Daily message limit reached. Please come back tomorrow.',
            'आज की दैनिक संदेश सीमा पूरी हो गई है।',
            'আজকের দৈনিক বার্তা সীমা পূর্ণ হয়েছে।'
          )
        );
      } else {
        setValidationError(
          pick(
            'Message could not be sent. Please check your connection and try again.',
            'संदेश भेजा नहीं जा सका। कृपया इंटरनेट जांचकर पुनः प्रयास करें।',
            'বার্তা পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
          )
        );
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (profileCompleted && humanVerified && !isSending && cooldownLeft === 0 && remainingToday > 0 && draftText.trim()) {
        handleSendMessage(e as unknown as React.FormEvent);
      }
    }
  };

  const handleInputFocus = () => {
    setTimeout(() => {
      window.scrollTo(0, 0);
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 120);
  };

  const formatTimestamp = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    } catch {
      return '';
    }
  };

  const getHeaderSubtitle = () => {
    if (!currentUser) {
      return pick('Official Guidance Desk · 10 AM – 2 PM IST', 'आधिकारिक सहायता डेस्क · सुबह 10 – दोपहर 2 IST', 'অফিসিয়াল সহায়তা ডেস্ক · সকাল ১০ – দুপুর ২');
    }
    if (thread?.status === 'replied') {
      return pick('Replied · Official Support', 'उत्तर प्राप्त · आधिकारिक सहायता', 'উত্তর দেওয়া হয়েছে');
    }
    if (thread?.status === 'resolved') {
      return pick('Resolved · Private Chat', 'निस्तारित · निजी चैट', 'সমাধান হয়েছে');
    }
    return pick('Online · 10 AM – 2 PM IST', 'ऑनलाइन · सुबह 10 – दोपहर 2 IST', 'অনলাইন · সকাল ১০ – দুপুর ২');
  };

  const handleBackNavigation = () => {
    if (onBack) {
      onBack();
    } else {
      onNavigate('home');
    }
  };

  const hasTeamReply = Boolean(thread?.messages?.some((m) => m.sender === 'admin'));

  return (
    <div className="fixed top-0 left-0 right-0 h-[var(--chat-vh,100dvh)] w-full flex flex-col bg-[#F7F9FB] text-[#111827] overflow-hidden z-30 select-text">
      {/* LOCKED WEBSITE-MATCHED MODERN WHITE/MINT TOP HEADER */}
      <header className="shrink-0 bg-white/95 backdrop-blur-xl border-b border-slate-200/90 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.08)] z-20 relative">
        <div
          aria-hidden="true"
          className="h-[3px] w-full bg-gradient-to-r from-[#1DB96E] via-[#10B981] to-[#2563EB]"
        />
        <div className="max-w-5xl mx-auto px-2.5 sm:px-5 py-2.5 flex items-center justify-between gap-2">
          {/* Left: Back Arrow + Website Icon Avatar + Less Creation Team + Blue Verified Tick */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <motion.button
              type="button"
              onClick={handleBackNavigation}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              aria-label={pick('Go Back', 'वापस जाएं', 'ফিরে যান')}
              className="p-2 rounded-xl bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-slate-200/80 hover:border-emerald-300 text-[#111827] hover:text-[#16A34A] transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </motion.button>

            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-full bg-white p-1 border border-emerald-200 shadow-xs overflow-hidden flex items-center justify-center">
                <img
                  src="/icons/less-creation-logo.png"
                  alt="Less Creation Team"
                  className="w-full h-full object-contain select-none pointer-events-none"
                />
              </div>
              <span
                className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#1DB96E] border-2 border-white"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="font-display font-extrabold text-sm sm:text-base text-[#111827] truncate leading-tight">
                  Less Creation Team
                </h1>
                <FacebookBlueVerifiedBadge className="w-4 h-4" title="Official Verified Less Creation Team" />
              </div>
              <p className="text-[11px] font-semibold text-[#16A34A] truncate leading-tight mt-0.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1DB96E] shrink-0" />
                <span className="truncate">{getHeaderSubtitle()}</span>
              </p>
            </div>
          </div>

          {/* Right: Modern Details Pill & Sign Out Controls */}
          {currentUser && (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {profileCompleted && (
                <button
                  type="button"
                  onClick={() => setShowDetailsBar((v) => !v)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 border transition-colors ${
                    showDetailsBar
                      ? 'bg-[#1DB96E] text-white border-[#1DB96E]'
                      : 'bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#16A34A] border-emerald-200'
                  }`}
                  title={pick('Your Contact Details', 'आपका विवरण देखें/बदलें', 'আপনার তথ্য দেখুন')}
                >
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">
                    {pick('My Details', 'मेरा विवरण', 'আমার তথ্য')}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={handleSignOut}
                className="p-2 rounded-xl bg-[#F8FAFC] hover:bg-red-50 border border-slate-200 hover:border-red-200 text-[#475569] hover:text-red-600 transition-colors cursor-pointer shrink-0"
                title={pick('Sign Out', 'लॉग आउट', 'সাইন আউট')}
                aria-label={pick('Sign Out', 'लॉग आउट', 'সাইন আউট')}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* LOCKED MINT PRIVACY NOTICE STRIP RIGHT BELOW HEADER */}
      <div className="shrink-0 bg-[#ECFDF5]/95 border-b border-emerald-200/80 px-3 sm:px-5 py-1.5 z-10">
        <p className="max-w-3xl mx-auto text-[11px] font-semibold text-[#065F46] leading-snug flex items-center justify-center gap-1.5 text-center">
          <ShieldCheck className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />
          <span>
            {pick(
              'Messages in this chat are private between you and Less Creation Team. Never share bank PINs or OTPs.',
              'इस चैट के संदेश केवल आपके और Less Creation Team के बीच निजी हैं। कभी भी OTP या बैंक पिन साझा न करें।',
              'এই চ্যাটের বার্তাগুলি কেবল আপনার ও Less Creation Team-এর মধ্যে গোপনীয়। কখনোই OTP বা পিন শেয়ার করবেন না।'
            )}
          </span>
        </p>
      </div>

      {/* EDITABLE DETAILS DRAWER (ONLY WHEN "MY DETAILS" IS TOGGLED IN HEADER) */}
      {currentUser && profileCompleted && showDetailsBar && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="shrink-0 bg-white border-b border-slate-200/90 px-3 sm:px-5 py-2.5 z-10 shadow-xs"
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!ownerState.trim() || !isValidIndianMobile(ownerPhone)) return;
              const cleanState = ownerState.trim();
              const cleanPhone = normalizeMobileDigits(ownerPhone);
              const cleanCity = ownerCity.trim() || cleanState;
              setSavingProfile(true);
              try {
                await adviceChatService.saveUserOnboardingProfile({
                  user: currentUser,
                  ownerState: cleanState,
                  ownerPhone: cleanPhone,
                  ownerCity: cleanCity,
                });
                try {
                  localStorage.setItem(
                    getProfileStorageKey(currentUser.uid),
                    JSON.stringify({ state: cleanState, phone: cleanPhone, city: cleanCity })
                  );
                } catch {}
                setShowDetailsBar(false);
              } finally {
                setSavingProfile(false);
              }
            }}
            className="max-w-5xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
          >
            <div className="relative flex-1">
              <MapPin className="w-3.5 h-3.5 text-[#1DB96E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={ownerState}
                onChange={(e) => setOwnerState(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-medium text-[#111827] outline-none focus:border-[#1DB96E] focus:bg-white"
              >
                <option value="">{pick('Select State *', 'राज्य चुनें *', 'রাজ্য নির্বাচন করুন *')}</option>
                {INDIAN_STATES_AND_UTS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="relative flex-1">
              <Phone className="w-3.5 h-3.5 text-[#1DB96E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={ownerPhone}
                onChange={(e) => setOwnerPhone(normalizeMobileDigits(e.target.value))}
                placeholder={pick(
                  '10-digit Mobile *',
                  '10 अंकों का मोबाइल नंबर *',
                  '১০ সংখ্যার মোবাইল নম্বর *'
                )}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-medium text-[#111827] placeholder-slate-400 outline-none focus:border-[#1DB96E] focus:bg-white"
              />
            </div>
            <div className="relative flex-1">
              <MapPin className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                maxLength={80}
                value={ownerCity}
                onChange={(e) => setOwnerCity(e.target.value)}
                placeholder={pick(
                  'City / District (Optional)',
                  'शहर / जिला (वैकल्पिक)',
                  'শহর / জেলা (ঐচ্ছিক)'
                )}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-medium text-[#111827] placeholder-slate-400 outline-none focus:border-[#1DB96E] focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile || !ownerState.trim() || !isValidIndianMobile(ownerPhone)}
              className="px-4 py-1.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 transition-colors"
            >
              {savingProfile ? pick('Saving...', 'सहेजें...', 'সংরক্ষণ...') : pick('Save', 'सहेजें', 'সংরক্ষণ')}
            </button>
          </form>
        </motion.div>
      )}

      {/* MODERN LIGHT WEBSITE-MATCHED SCROLLABLE CHAT CANVAS */}
      <div
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 sm:px-6 py-4 relative bg-[#F7F9FB]"
        style={{
          backgroundImage: 'radial-gradient(circle at 1.5px 1.5px, rgba(29, 185, 110, 0.14) 1.5px, transparent 0)',
          backgroundSize: '26px 26px',
        }}
      >
        <div className="max-w-3xl mx-auto min-h-full flex flex-col justify-end space-y-3 relative z-10">
          {!authReady ? (
            <div className="my-auto py-12 text-center space-y-2.5">
              <RefreshCw className="w-6 h-6 text-[#1DB96E] animate-spin mx-auto" />
              <p className="text-xs font-semibold text-[#64748B]">
                {pick('Loading chat...', 'चैट लोड हो रही है...', 'চ্যাট লোড হচ্ছে...')}
              </p>
            </div>
          ) : !currentUser ? (
            /* STEP 1: WEBSITE-MATCHED MODERN GOOGLE SIGN-IN CARD */
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="my-auto mx-auto w-full max-w-md rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-[0_18px_46px_-14px_rgba(15,23,42,0.12),0_6px_20px_-8px_rgba(29,185,110,0.14)] overflow-hidden text-center"
            >
              <div
                aria-hidden="true"
                className="h-[3px] w-full bg-gradient-to-r from-[#1DB96E] via-[#10B981] to-[#2563EB]"
              />
              <div className="p-6 sm:p-8 space-y-5">
                <div className="w-14 h-14 rounded-2xl bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] flex items-center justify-center mx-auto shadow-xs">
                  <Lock className="w-6 h-6" />
                </div>

                <div className="space-y-1.5">
                  <h2 className="font-display text-base sm:text-lg font-extrabold text-[#111827] inline-flex items-center justify-center gap-1.5 flex-wrap">
                    <span>
                      {pick(
                        'Chat Privately with Less Creation Team',
                        'Less Creation Team से सीधे निजी चैट शुरू करें',
                        'Less Creation Team-এর সাথে সরাসরি চ্যাট শুরু করুন'
                      )}
                    </span>
                    <FacebookBlueVerifiedBadge className="w-4 h-4" />
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    {pick(
                      'Sign in once with your Google account to open your private 1-on-1 conversation.',
                      'अपना निजी संवाद शुरू करने के लिए अपने Google खाते से साइन इन करें।',
                      'আপনার ব্যক্তিগত কথোপকথন শুরু করতে Google অ্যাকাউন্ট দিয়ে সাইন ইন করুন।'
                    )}
                  </p>
                </div>

                {authError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2 text-left">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                <motion.button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isSigningIn}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-[#1DB96E] to-[#16A34A] hover:from-[#16A34A] hover:to-[#15803D] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2.5 shadow-[0_10px_24px_-6px_rgba(29,185,110,0.45)] transition-all cursor-pointer whitespace-nowrap disabled:opacity-60"
                >
                  <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                    </svg>
                  </span>
                  <span>
                    {isSigningIn
                      ? pick('Signing in...', 'साइन-इन हो रहा है...', 'সাইন-ইন হচ্ছে...')
                      : pick('Continue with Google', 'Google से जारी रखें', 'Google দিয়ে চালিয়ে যান')}
                  </span>
                </motion.button>
              </div>
            </motion.div>
          ) : !profileCompleted ? (
            /* STEP 2: MANDATORY STATE SELECTION & COMPULSORY MOBILE NUMBER AFTER GOOGLE SIGN-IN */
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="my-auto mx-auto w-full max-w-md rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-[0_18px_46px_-14px_rgba(15,23,42,0.12),0_6px_20px_-8px_rgba(29,185,110,0.14)] overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="h-[3px] w-full bg-gradient-to-r from-[#1DB96E] via-[#10B981] to-[#2563EB]"
              />
              <div className="p-6 sm:p-7 space-y-5">
                {/* Signed-In Profile Summary */}
                <div className="flex items-center gap-3 pb-3.5 border-b border-slate-100">
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.displayName || 'User'}
                      className="w-11 h-11 rounded-full object-cover border border-emerald-200 shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-[#ECFDF5] text-[#16A34A] font-extrabold text-sm flex items-center justify-center shrink-0">
                      {(currentUser.displayName || 'U').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold text-sm text-[#111827] truncate">
                      {currentUser.displayName || currentUser.email}
                    </div>
                    <div className="text-[11px] text-[#64748B] truncate">
                      {currentUser.email}
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-[#16A34A] bg-[#ECFDF5] border border-emerald-200 px-2.5 py-1 rounded-full shrink-0">
                    {pick('Step 2/2', 'चरण 2/2', 'ধাপ ২/২')}
                  </span>
                </div>

                <div className="space-y-1">
                  <h2 className="font-display text-base font-extrabold text-[#111827]">
                    {pick(
                      'Complete Your Contact Details',
                      'अपना राज्य और मोबाइल नंबर दर्ज करें',
                      'আপনার রাজ্য এবং মোবাইল নম্বর দিন'
                    )}
                  </h2>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {pick(
                      'Selecting your State and entering a valid 10-digit Mobile Number is mandatory before entering the Advice Chat.',
                      'सलाह चैट रूम में आगे बढ़ने के लिए अपना राज्य चुनना और 10 अंकों का मोबाइल नंबर भरना अनिवार्य है।',
                      'পরামর্শ চ্যাটে প্রবেশের আগে আপনার রাজ্য নির্বাচন এবং ১০ সংখ্যার মোবাইল নম্বর দেওয়া বাধ্যতামূলক।'
                    )}
                  </p>
                </div>

                <form onSubmit={handleCompleteOnboarding} className="space-y-4">
                  {/* Compulsory State Selection */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-[#111827]">
                      {pick('Select Your State / UT', 'अपना राज्य / केंद्र शासित प्रदेश चुनें', 'আপনার রাজ্য নির্বাচন করুন')}{' '}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-[#1DB96E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        required
                        value={ownerState}
                        onChange={(e) => {
                          setOwnerState(e.target.value);
                          if (profileError) setProfileError('');
                        }}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 focus:border-[#1DB96E] focus:bg-white focus:ring-2 focus:ring-[#1DB96E]/20 text-xs sm:text-sm font-medium text-[#111827] outline-none transition-all cursor-pointer"
                      >
                        <option value="">
                          {pick('-- Select State / Union Territory --', '-- राज्य / केंद्र शासित प्रदेश चुनें --', '-- রাজ্য / কেন্দ্রশাসিত অঞ্চল বাছুন --')}
                        </option>
                        {INDIAN_STATES_AND_UTS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Compulsory 10-Digit Mobile Number */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-[#111827]">
                      {pick('Mobile Number (Compulsory)', 'मोबाइल नंबर (अनिवार्य)', 'মোবাইল নম্বর (বাধ্যতামূলক)')}{' '}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center rounded-xl bg-[#F8FAFC] border border-slate-200 focus-within:border-[#1DB96E] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1DB96E]/20 overflow-hidden transition-all">
                      <span className="px-3 py-2.5 bg-slate-100 border-r border-slate-200 text-xs font-bold text-[#334155] shrink-0">
                        +91
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        required
                        maxLength={10}
                        value={ownerPhone}
                        onChange={(e) => {
                          setOwnerPhone(normalizeMobileDigits(e.target.value));
                          if (profileError) setProfileError('');
                        }}
                        placeholder={pick('10-digit mobile number', '10 अंकों का मोबाइल नंबर लिखें', '১০ সংখ্যার মোবাইল নম্বর লিখুন')}
                        className="w-full px-3.5 py-2.5 bg-transparent text-xs sm:text-sm font-semibold text-[#111827] placeholder-slate-400 outline-none tabular-nums"
                      />
                    </div>
                  </div>

                  {profileError && (
                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{profileError}</span>
                    </div>
                  )}

                  <motion.button
                    type="submit"
                    disabled={savingProfile}
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-[#1DB96E] to-[#16A34A] hover:from-[#16A34A] hover:to-[#15803D] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-[0_12px_28px_-8px_rgba(29,185,110,0.48)] cursor-pointer whitespace-nowrap disabled:opacity-60 transition-all"
                  >
                    <span>
                      {savingProfile
                        ? pick('Saving details...', 'सहेजा जा रहा है...', 'সংরক্ষণ হচ্ছে...')
                        : pick('Continue to Chat Room', 'चैट रूम में प्रवेश करें', 'চ্যাট রুমে প্রবেশ করুন')}
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </motion.button>
                </form>
              </div>
            </motion.div>
          ) : (
            <>
              {/* Compact Security Sum Check Inside Chat (Before First Message Unlock) */}
              {!humanVerified && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mx-auto w-full max-w-md rounded-2xl bg-white border border-emerald-200 shadow-[0_8px_24px_-8px_rgba(29,185,110,0.15)] p-4 space-y-3"
                >
                  <form onSubmit={handleVerifyHuman} className="space-y-2.5">
                    <div className="opacity-0 pointer-events-none h-0 w-0 overflow-hidden" aria-hidden="true">
                      <input
                        type="text"
                        name="reference_note"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#111827]">
                      <ShieldCheck className="w-4 h-4 text-[#1DB96E] shrink-0" />
                      <span>
                        {pick('Quick Security Check', 'त्वरित सुरक्षा जांच', 'দ্রুত নিরাপত্তা যাচাই')}
                      </span>
                    </div>

                    <p className="text-[11px] text-[#475569]">
                      {pick(
                        'Solve this quick sum once to enable sending messages:',
                        'संदेश भेजना शुरू करने के लिए यह सरल जोड़ हल करें:',
                        'বার্তা পাঠানো চালু করতে এই সহজ যোগফলটি লিখুন:'
                      )}
                    </p>

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1.5 rounded-xl bg-[#ECFDF5] border border-emerald-200 font-mono text-xs font-extrabold text-[#16A34A] shrink-0">
                        {mathNums.a} + {mathNums.b} = ?
                      </span>
                      <input
                        type="number"
                        inputMode="numeric"
                        required
                        value={captchaInput}
                        onChange={(e) => setCaptchaInput(e.target.value)}
                        placeholder={pick('Answer', 'उत्तर', 'উত্তর')}
                        className="w-24 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-bold text-[#111827] outline-none focus:border-[#1DB96E] focus:ring-2 focus:ring-[#1DB96E]/20"
                      />
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                      >
                        {pick('Unlock', 'अनलॉक', 'চালু করুন')}
                      </button>
                      <button
                        type="button"
                        onClick={regenerateMath}
                        className="p-1.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[#475569] hover:text-[#16A34A] cursor-pointer shrink-0 transition-colors"
                        title={pick('New question', 'नया प्रश्न', 'নতুন প্রশ্ন')}
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {captchaError && (
                      <p className="text-[11px] font-semibold text-red-600">{captchaError}</p>
                    )}
                  </form>
                </motion.div>
              )}

              {/* Chat Feed */}
              {threadLoading ? (
                <div className="py-10 text-center space-y-2">
                  <RefreshCw className="w-5 h-5 text-[#1DB96E] animate-spin mx-auto" />
                  <p className="text-xs font-medium text-[#64748B]">
                    {pick('Syncing conversation...', 'बातचीत लोड हो रही है...', 'কথোপকথন লোড হচ্ছে...')}
                  </p>
                </div>
              ) : threadError ? (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{threadError}</span>
                </div>
              ) : !thread || thread.messages.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mx-auto my-3 px-4 py-3 rounded-2xl bg-white border border-slate-200/90 text-[#475569] text-xs text-center shadow-xs max-w-md"
                >
                  {pick(
                    `Type your question clearly below (15–600 chars). Up to ${MAX_MESSAGES_PER_THREAD} recent messages stay saved here.`,
                    `नीचे अपनी समस्या स्पष्ट लिखकर भेजें (15–600 अक्षर)। आपके नवीनतम ${MAX_MESSAGES_PER_THREAD} संदेश यहाँ सुरक्षित रहते हैं।`,
                    `নিচে আপনার সমস্যা পরিষ্কারভাবে লিখুন (১৫–৬০০ অক্ষর)। সর্বশেষ ${MAX_MESSAGES_PER_THREAD}টি বার্তা এখানে সংরক্ষিত থাকে।`
                  )}
                </motion.div>
              ) : (
                <>
                  {thread.messages.map((msg) => {
                    const isUser = msg.sender === 'user';
                    const isSeen = thread.status === 'replied' || thread.status === 'resolved';
                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`relative max-w-[86%] sm:max-w-[74%] px-4 py-3 text-[13.5px] sm:text-sm leading-relaxed transition-shadow ${
                            isUser
                              ? 'bg-gradient-to-br from-[#1DB96E] to-[#16A34A] text-white rounded-2xl rounded-br-[4px] border border-emerald-400/30 shadow-[0_10px_24px_-8px_rgba(29,185,110,0.42)]'
                              : 'bg-white text-[#111827] rounded-2xl rounded-tl-[4px] border border-slate-200/90 border-l-[3.5px] border-l-[#1DB96E] shadow-[0_8px_22px_-8px_rgba(15,23,42,0.08)]'
                          }`}
                        >
                          {!isUser && (
                            <div className="flex items-center gap-1.5 mb-1.5 pb-1.5 border-b border-slate-100 flex-wrap">
                              <span className="text-[11px] font-extrabold text-[#16A34A] tracking-tight">
                                {msg.senderName || 'Less Creation Team'}
                              </span>
                              <FacebookBlueVerifiedBadge className="w-3.5 h-3.5" title="Official Verified" />
                              <span className="text-[9px] font-bold uppercase tracking-wider text-[#2563EB] bg-[#E0F2FE] px-1.5 py-0.5 rounded">
                                Official
                              </span>
                            </div>
                          )}
                          <p className={`whitespace-pre-wrap break-words ${isUser ? 'text-white' : 'text-[#1E293B]'}`}>
                            {msg.text}
                          </p>
                          <div className="flex items-center justify-end gap-1.5 mt-1.5 -mb-0.5">
                            <span
                              className={`text-[10px] font-mono tabular-nums ${
                                isUser ? 'text-emerald-50/85' : 'text-slate-400'
                              }`}
                            >
                              {formatTimestamp(msg.createdAt)}
                            </span>
                            {isUser && <DoubleCheckIcon seen={isSeen} />}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}

                  {/* Satisfaction Confirmation Prompt When Team Has Replied */}
                  {hasTeamReply && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex justify-center pt-1"
                    >
                      {thread.userSatisfied ? (
                        <div className="px-4 py-2 rounded-full bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] text-[11px] font-bold inline-flex items-center gap-1.5 shadow-2xs">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1DB96E]" />
                          <span>
                            {pick(
                              'Marked Helpful — Thank you for your feedback!',
                              'सहायता उपयोगी रही — आपकी प्रतिक्रिया के लिए धन्यवाद!',
                              'সহায়তা উপকারী হয়েছে — আপনার মতামতের জন্য ধন্যবাদ!'
                            )}
                          </span>
                        </div>
                      ) : (
                        <motion.button
                          type="button"
                          onClick={handleMarkSatisfied}
                          disabled={markingSatisfied}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.96 }}
                          className="px-4 py-2 rounded-full bg-white hover:bg-[#ECFDF5] border border-emerald-200 text-[#111827] hover:text-[#16A34A] text-[11px] font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1DB96E]" />
                          <span>
                            {markingSatisfied
                              ? pick('Saving...', 'सहेजा जा रहा है...', 'সংরক্ষণ হচ্ছে...')
                              : pick(
                                  'Was this advice helpful? Mark Happy',
                                  'क्या यह सलाह उपयोगी रही? हाँ, मैं संतुष्ट हूँ',
                                  'এই পরামর্শ কি উপকারী ছিল? হ্যাঁ, আমি সন্তুষ্ট'
                                )}
                          </span>
                        </motion.button>
                      )}
                    </motion.div>
                  )}
                </>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
      </div>

      {/* WEBSITE-MATCHED BOTTOM COMPOSER (ONLY SHOWN AFTER GOOGLE SIGN-IN & STATE + MOBILE COMPLETION) */}
      {currentUser && profileCompleted && (
        <footer className="shrink-0 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-3 sm:px-5 pt-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] z-20">
          <form onSubmit={handleSendMessage} className="max-w-3xl mx-auto space-y-1.5">
            <div className="opacity-0 pointer-events-none h-0 w-0 overflow-hidden" aria-hidden="true">
              <input
                type="text"
                name="secondary_reference_note"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            {validationError && (
              <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>{validationError}</span>
              </div>
            )}

            <div className="flex items-end gap-2.5">
              <div className="flex-1 bg-[#F8FAFC] rounded-2xl border border-slate-200/95 focus-within:bg-white focus-within:border-[#1DB96E] focus-within:ring-2 focus-within:ring-[#1DB96E]/20 px-4 py-2.5 shadow-2xs flex items-end gap-2 transition-all">
                <textarea
                  rows={2}
                  disabled={!humanVerified || isSending || remainingToday <= 0}
                  maxLength={600}
                  value={draftText}
                  onFocus={handleInputFocus}
                  onKeyDown={handleTextareaKeyDown}
                  onChange={(e) => {
                    setDraftText(e.target.value);
                    if (validationError) setValidationError('');
                  }}
                  placeholder={
                    !humanVerified
                      ? pick(
                          'Complete the quick security check above to type...',
                          'लिखने के लिए ऊपर दी गई सुरक्षा जांच पूरी करें...',
                          'লিখতে উপরের নিরাপত্তা যাচাই সম্পন্ন করুন...'
                        )
                      : pick(
                          'Type your message clearly (min 15 chars)...',
                          'अपनी समस्या स्पष्ट लिखें (कम से कम 15 अक्षर)...',
                          'আপনার সমস্যা পরিষ্কারভাবে লিখুন (কমপক্ষে ১৫ অক্ষর)...'
                        )
                  }
                  className="w-full bg-transparent text-[13.5px] sm:text-sm text-[#111827] placeholder-[#64748B] outline-none resize-none min-h-[44px] max-h-36 leading-relaxed disabled:opacity-60"
                />
                {draftText.length > 0 && (
                  <span className="text-[10px] font-mono text-[#64748B] tabular-nums shrink-0 pb-0.5">
                    {draftText.trim().length}/600
                  </span>
                )}
              </div>

              <div className="relative shrink-0 mb-0.5">
                {humanVerified && !isSending && cooldownLeft === 0 && remainingToday > 0 && draftText.trim().length >= 15 && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [1, 1.24, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-0 rounded-full bg-[#1DB96E]"
                  />
                )}
                <motion.button
                  type="submit"
                  disabled={!humanVerified || isSending || cooldownLeft > 0 || remainingToday <= 0}
                  whileHover={
                    !humanVerified || isSending || cooldownLeft > 0 || remainingToday <= 0
                      ? undefined
                      : { scale: 1.07, y: -1 }
                  }
                  whileTap={
                    !humanVerified || isSending || cooldownLeft > 0 || remainingToday <= 0
                      ? undefined
                      : { scale: 0.92 }
                  }
                  aria-label={pick('Send Message', 'संदेश भेजें', 'বার্তা পাঠান')}
                  title={
                    cooldownLeft > 0
                      ? `${pick('Wait', 'प्रतीक्षा', 'অপেক্ষা')} ${cooldownLeft}s`
                      : pick('Send Message', 'संदेश भेजें', 'বার্তা পাঠান')
                  }
                  className="relative w-12 h-12 rounded-full bg-gradient-to-tr from-[#1DB96E] to-[#16A34A] hover:from-[#16A34A] hover:to-[#15803D] text-white flex items-center justify-center shadow-[0_10px_24px_-6px_rgba(29,185,110,0.52)] border border-white/60 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {cooldownLeft > 0 ? (
                    <span className="text-[11px] font-mono font-bold">{cooldownLeft}s</span>
                  ) : isSending ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <motion.span
                      animate={
                        draftText.trim().length >= 15
                          ? { x: [0, 1.5, 0], y: [0, -1.5, 0] }
                          : { x: 0, y: 0 }
                      }
                      transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                      className="inline-flex items-center justify-center"
                    >
                      <Send className="w-4 h-4" />
                    </motion.span>
                  )}
                </motion.button>
              </div>
            </div>
          </form>
        </footer>
      )}
    </div>
  );
};
