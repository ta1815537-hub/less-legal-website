import React, { useState, useEffect, useRef, useMemo } from 'react';
import { PageRoute, AdviceTopic, AdviceThread } from '../types';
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

/** Classic WhatsApp double-check XML indicator */
const DoubleCheckIcon: React.FC<{ seen?: boolean }> = ({ seen = false }) => (
  <svg
    viewBox="0 0 18 11"
    className={`w-4 h-2.5 shrink-0 ${seen ? 'text-[#38BDF8]' : 'text-emerald-200/70'}`}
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

  // Topic, Optional Contact Details & Composer State
  const [selectedTopic, setSelectedTopic] = useState<AdviceTopic>('cyber_fraud');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerCity, setOwnerCity] = useState('');
  const [showDetailsBar, setShowDetailsBar] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [validationError, setValidationError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const TOPIC_OPTIONS: { id: AdviceTopic; label: string }[] = useMemo(
    () => [
      {
        id: 'cyber_fraud',
        label: pick('Cyber Fraud / 1930', 'साइबर धोखाधड़ी / 1930', 'সাইবার প্রতারণা / ১৯৩০'),
      },
      {
        id: 'digital_arrest',
        label: pick('Digital Arrest', 'डिजिटल अरेस्ट', 'ডিজিটাল অ্যারেস্ট'),
      },
      {
        id: 'loan_app',
        label: pick('Loan App Help', 'लोन ऐप उत्पीड़न', 'লোন অ্যাপ হয়রানি'),
      },
      {
        id: 'consumer_rti',
        label: pick('Consumer / RTI', 'उपभोक्ता / RTI', 'ভোক্তা / RTI'),
      },
      {
        id: 'app_pass',
        label: pick('App & Pass', 'ऐप व पास सहायता', 'অ্যাপ ও পাস'),
      },
    ],
    [pick]
  );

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

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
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
          setOwnerPhone((prev) => prev || loaded.ownerPhone || '');
        }
        if (loaded?.ownerCity) {
          setOwnerCity((prev) => prev || loaded.ownerCity || '');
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
    if (thread?.messages?.length) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [thread?.messages?.length]);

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

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setThread(null);
      setDraftText('');
      setValidationError('');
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
    if (!currentUser || isSending || cooldownLeft > 0) return;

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
    if (remainingToday <= 0) {
      setValidationError(
        pick(
          'Daily limit of 15 messages reached for today. Please wait for our reply.',
          'आज की 15 संदेशों की सीमा पूरी हो चुकी है। कृपया उत्तर की प्रतीक्षा करें।',
          'আজকের ১৫টি বার্তার সীমা পূর্ণ হয়েছে। অনুগ্রহ করে উত্তরের অপেক্ষা করুন।'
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
        ownerPhone: ownerPhone.trim(),
        ownerCity: ownerCity.trim(),
        preferredLang: language,
      });
      setDraftText('');
      setCooldownLeft(MESSAGE_COOLDOWN_SECONDS);
    } catch (err: any) {
      if (err?.message === 'DAILY_QUOTA_REACHED') {
        setValidationError(
          pick(
            'Daily message limit (15/day) reached. Please come back tomorrow.',
            'आज की दैनिक संदेश सीमा (15 संदेश) पूरी हो गई है।',
            'আজকের দৈনিক বার্তা সীমা (১৫টি) পূর্ণ হয়েছে।'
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
      if (humanVerified && !isSending && cooldownLeft === 0 && remainingToday > 0 && draftText.trim()) {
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
      return pick('Official Guidance Desk · 10 AM – 7 PM IST', 'आधिकारिक सहायता डेस्क · सुबह 10 – शाम 7 IST', 'অফিসিয়াল সহায়তা ডেস্ক');
    }
    if (thread?.status === 'replied') {
      return pick('replied · official support', 'उत्तर प्राप्त · आधिकारिक सहायता', 'উত্তর দেওয়া হয়েছে');
    }
    if (thread?.status === 'resolved') {
      return pick('resolved · private chat', 'निस्तारित · निजी चैट', 'সমাধান হয়েছে');
    }
    return pick('online · 10 AM – 7 PM IST', 'ऑनलाइन · सुबह 10 – शाम 7 IST', 'অনলাইন · সকাল ১০ – সন্ধ্যা ৭');
  };

  const handleBackNavigation = () => {
    if (onBack) {
      onBack();
    } else {
      onNavigate('home');
    }
  };

  return (
    <div className="fixed top-0 left-0 right-0 h-[var(--chat-vh,100dvh)] w-full flex flex-col bg-[#EFEAE2] text-[#111B21] overflow-hidden z-30 select-text">
      {/* LOCKED WHATSAPP-STYLE TOP GREEN HEADER ("Less Legal Team" + Website Icon + Facebook Blue Tick) */}
      <header className="shrink-0 bg-[#075E54] text-white px-2.5 sm:px-5 py-2.5 shadow-md z-20">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          {/* Left: Back Arrow + Website Icon Avatar + Less Legal Team + Blue Verified Tick */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={handleBackNavigation}
              aria-label={pick('Go Back', 'वापस जाएं', 'ফিরে যান')}
              className="p-2 rounded-full hover:bg-white/10 active:bg-white/20 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>

            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-full bg-white p-1 border border-white/90 shadow-xs overflow-hidden flex items-center justify-center">
                <img
                  src="/icons/less-creation-logo.png"
                  alt="Less Creation Team"
                  className="w-full h-full object-contain select-none pointer-events-none"
                />
              </div>
              <span
                className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#25D366] border-2 border-[#075E54]"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="font-bold text-sm sm:text-base text-white truncate leading-tight">
                  Less Creation Team
                </h1>
                <FacebookBlueVerifiedBadge className="w-4 h-4" title="Official Verified Less Creation Team" />
              </div>
              <p className="text-[11px] text-emerald-100/90 truncate leading-tight mt-0.5">
                {getHeaderSubtitle()}
              </p>
            </div>
          </div>

          {/* Right: Compact Details & Sign Out Controls */}
          {currentUser && (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowDetailsBar((v) => !v)}
                className={`px-2.5 py-1.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  showDetailsBar
                    ? 'bg-white text-[#075E54]'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
                title={pick('Your Contact Details', 'आपका विवरण जोड़ें', 'আপনার তথ্য যোগ করুন')}
              >
                <User className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">
                  {pick('My Details', 'मेरा विवरण', 'আমার তথ্য')}
                </span>
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
                title={pick('Sign Out', 'लॉग आउट', 'সাইন আউট')}
                aria-label={pick('Sign Out', 'लॉग आउट', 'সাইন আউট')}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* PRIVACY NOTICE BAR LOCKED RIGHT BELOW GREEN HEADER */}
      <div className="shrink-0 bg-[#FFEECD] border-b border-amber-200/80 px-3 sm:px-5 py-1.5 text-center z-10">
        <p className="max-w-3xl mx-auto text-[11px] font-medium text-[#54656F] leading-snug">
          {pick(
            'Messages in this chat are private between you and Less Creation Team. Please avoid sharing bank PINs or OTPs.',
            'इस चैट के संदेश केवल आपके और Less Creation Team के बीच निजी हैं। कभी भी OTP या बैंक पिन साझा न करें।',
            'এই চ্যাটের বার্তাগুলি কেবল আপনার ও Less Creation Team-এর মধ্যে গোপনীয়। কখনোই OTP বা পিন শেয়ার করবেন না।'
          )}
        </p>
      </div>

      {/* TOPIC BAR + OPTIONAL USER DETAILS DRAWER (ONLY WHEN SIGNED IN) */}
      {currentUser && (
        <div className="shrink-0 bg-[#F0F2F5] border-b border-slate-200/90 px-3 sm:px-5 py-2 z-10">
          <div className="max-w-5xl mx-auto space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {TOPIC_OPTIONS.map((t) => {
                  const active = selectedTopic === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTopic(t.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
                        active
                          ? 'bg-[#00A884] text-white border-[#00A884] shadow-2xs'
                          : 'bg-white text-[#54656F] hover:text-[#111B21] border-slate-200'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <span className="text-[10px] font-mono font-bold text-[#54656F] whitespace-nowrap shrink-0 hidden sm:inline">
                {remainingToday}/{DAILY_USER_MESSAGE_LIMIT}
              </span>
            </div>

            {showDetailsBar && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-[#54656F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    maxLength={20}
                    value={ownerPhone}
                    onChange={(e) => setOwnerPhone(e.target.value)}
                    placeholder={pick(
                      'Phone / WhatsApp (Optional)',
                      'मोबाइल / व्हाट्सएप नंबर (वैकल्पिक)',
                      'ফোন / হোয়াটসঅ্যাপ (ঐচ্ছিক)'
                    )}
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-[#111B21] placeholder-slate-400 outline-none focus:border-[#00A884]"
                  />
                </div>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-[#54656F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    maxLength={80}
                    value={ownerCity}
                    onChange={(e) => setOwnerCity(e.target.value)}
                    placeholder={pick(
                      'City / State (Optional)',
                      'शहर / राज्य (वैकल्पिक)',
                      'শহর / রাজ্য (ঐচ্ছিক)'
                    )}
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-[#111B21] placeholder-slate-400 outline-none focus:border-[#00A884]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* EXECUTIVE FORMAL SCROLLABLE CHAT CANVAS */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 sm:px-6 py-4 bg-gradient-to-b from-[#ECEAE4] via-[#F2F0EB] to-[#E9E6DF]">
        <div className="max-w-3xl mx-auto min-h-full flex flex-col justify-end space-y-3">
          {!authReady ? (
            <div className="my-auto py-12 text-center space-y-2.5">
              <RefreshCw className="w-6 h-6 text-[#075E54] animate-spin mx-auto" />
              <p className="text-xs font-medium text-[#54656F]">
                {pick('Loading chat...', 'चैट लोड हो रही है...', 'চ্যাট লোড হচ্ছে...')}
              </p>
            </div>
          ) : !currentUser ? (
            /* GOOGLE SIGN-IN CARD INSIDE FULL-SCREEN CHAT */
            <div className="my-auto mx-auto w-full max-w-md rounded-2xl bg-white border border-slate-200/80 shadow-md p-6 sm:p-8 text-center space-y-5">
              <div className="w-14 h-14 rounded-full bg-[#E7FCEB] border border-emerald-200 text-[#075E54] flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>

              <div className="space-y-1.5">
                <h2 className="text-base sm:text-lg font-extrabold text-[#111B21] inline-flex items-center justify-center gap-1.5 flex-wrap">
                  <span>
                    {pick(
                      'Chat Privately with Less Creation Team',
                      'Less Creation Team से सीधे निजी चैट शुरू करें',
                      'Less Creation Team-এর সাথে সরাসরি চ্যাট শুরু করুন'
                    )}
                  </span>
                  <FacebookBlueVerifiedBadge className="w-4 h-4" />
                </h2>
                <p className="text-xs sm:text-sm text-[#54656F] leading-relaxed">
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

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                className="w-full py-3 px-5 rounded-full bg-[#00A884] hover:bg-[#008F6F] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2.5 shadow-sm transition-all cursor-pointer whitespace-nowrap disabled:opacity-60"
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
              </button>
            </div>
          ) : (
            <>
              {/* Compact Security Sum Check Inside Chat (Before First Message Unlock) */}
              {!humanVerified && (
                <div className="mx-auto w-full max-w-md rounded-2xl bg-white border border-emerald-200/80 shadow-sm p-4 space-y-3">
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

                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#111B21]">
                      <ShieldCheck className="w-4 h-4 text-[#00A884] shrink-0" />
                      <span>
                        {pick('Quick Security Check', 'त्वरित सुरक्षा जांच', 'দ্রুত নিরাপত্তা যাচাই')}
                      </span>
                    </div>

                    <p className="text-[11px] text-[#54656F]">
                      {pick(
                        'Solve this quick sum once to enable sending messages:',
                        'संदेश भेजना शुरू करने के लिए यह सरल जोड़ हल करें:',
                        'বার্তা পাঠানো চালু করতে এই সহজ যোগফলটি লিখুন:'
                      )}
                    </p>

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1.5 rounded-xl bg-[#F0F2F5] font-mono text-xs font-extrabold text-[#111B21] shrink-0">
                        {mathNums.a} + {mathNums.b} = ?
                      </span>
                      <input
                        type="number"
                        inputMode="numeric"
                        required
                        value={captchaInput}
                        onChange={(e) => setCaptchaInput(e.target.value)}
                        placeholder={pick('Answer', 'उत्तर', 'উত্তর')}
                        className="w-24 px-3 py-1.5 rounded-xl bg-[#F0F2F5] text-xs font-bold text-[#111B21] outline-none focus:ring-2 focus:ring-[#00A884]"
                      />
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-full bg-[#00A884] hover:bg-[#008F6F] text-white font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {pick('Unlock', 'अनलॉक', 'চালু করুন')}
                      </button>
                      <button
                        type="button"
                        onClick={regenerateMath}
                        className="p-1.5 rounded-full bg-[#F0F2F5] text-[#54656F] hover:text-[#111B21] cursor-pointer shrink-0"
                        title={pick('New question', 'नया प्रश्न', 'নতুন প্রশ্ন')}
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {captchaError && (
                      <p className="text-[11px] font-semibold text-red-600">{captchaError}</p>
                    )}
                  </form>
                </div>
              )}

              {/* Chat Feed */}
              {threadLoading ? (
                <div className="py-10 text-center space-y-2">
                  <RefreshCw className="w-5 h-5 text-[#075E54] animate-spin mx-auto" />
                  <p className="text-xs text-[#54656F]">
                    {pick('Syncing conversation...', 'बातचीत लोड हो रही है...', 'কথোপকথন লোড হচ্ছে...')}
                  </p>
                </div>
              ) : threadError ? (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{threadError}</span>
                </div>
              ) : !thread || thread.messages.length === 0 ? (
                <div className="mx-auto my-3 px-4 py-2 rounded-xl bg-white/90 text-[#54656F] text-xs text-center shadow-2xs max-w-md">
                  {pick(
                    `Type your question clearly below (15–600 chars). Up to ${MAX_MESSAGES_PER_THREAD} recent messages stay saved here.`,
                    `नीचे अपनी समस्या स्पष्ट लिखकर भेजें (15–600 अक्षर)। आपके नवीनतम ${MAX_MESSAGES_PER_THREAD} संदेश यहाँ सुरक्षित रहते हैं।`,
                    `নিচে আপনার সমস্যা পরিষ্কারভাবে লিখুন (১৫–৬০০ অক্ষর)। সর্বশেষ ${MAX_MESSAGES_PER_THREAD}টি বার্তা এখানে সংরক্ষিত থাকে।`
                  )}
                </div>
              ) : (
                thread.messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  const isSeen = thread.status === 'replied' || thread.status === 'resolved';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`relative max-w-[86%] sm:max-w-[74%] px-4 py-3 text-[13.5px] sm:text-sm leading-relaxed transition-shadow ${
                          isUser
                            ? 'bg-gradient-to-br from-[#0B4F43] to-[#073B32] text-white rounded-2xl rounded-br-[4px] border border-emerald-400/20 shadow-[0_10px_24px_-8px_rgba(7,59,50,0.38)]'
                            : 'bg-white text-[#111827] rounded-2xl rounded-tl-[4px] border border-slate-200/90 border-l-[3.5px] border-l-[#1877F2] shadow-[0_10px_24px_-8px_rgba(15,23,42,0.13)]'
                        }`}
                      >
                        {!isUser && (
                          <div className="flex items-center gap-1.5 mb-1.5 pb-1.5 border-b border-slate-100 flex-wrap">
                            <span className="text-[11px] font-extrabold text-[#075E54] tracking-tight">
                              {msg.senderName || 'Less Creation Team'}
                            </span>
                            <FacebookBlueVerifiedBadge className="w-3.5 h-3.5" title="Official Verified" />
                            <span className="text-[9px] font-bold uppercase tracking-wider text-[#1877F2] bg-blue-50 border border-blue-100 px-1.5 py-0.5 rounded">
                              Official
                            </span>
                          </div>
                        )}
                        <p className={`whitespace-pre-wrap break-words ${isUser ? 'text-white/95' : 'text-[#1E293B]'}`}>
                          {msg.text}
                        </p>
                        <div className="flex items-center justify-end gap-1.5 mt-1.5 -mb-0.5">
                          <span
                            className={`text-[10px] font-mono tabular-nums ${
                              isUser ? 'text-emerald-100/75' : 'text-slate-400'
                            }`}
                          >
                            {formatTimestamp(msg.createdAt)}
                          </span>
                          {isUser && <DoubleCheckIcon seen={isSeen} />}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
      </div>

      {/* WHATSAPP-STYLE BOTTOM COMPOSER (FLUSH WITH KEYBOARD — ZERO WHITE GAP) */}
      {currentUser && (
        <footer className="shrink-0 bg-[#F0F2F5] border-t border-slate-200/90 px-3 sm:px-5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] z-20">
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

            <div className="flex items-end gap-2">
              <div className="flex-1 bg-white rounded-3xl border border-slate-200/90 px-4 py-2 shadow-2xs flex items-center gap-2">
                <textarea
                  rows={1}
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
                  className="w-full bg-transparent text-xs sm:text-sm text-[#111B21] placeholder-[#667781] outline-none resize-none max-h-28 leading-snug disabled:opacity-60"
                />
                {draftText.length > 0 && (
                  <span className="text-[10px] font-mono text-[#667781] tabular-nums shrink-0">
                    {draftText.trim().length}/600
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={!humanVerified || isSending || cooldownLeft > 0 || remainingToday <= 0}
                aria-label={pick('Send Message', 'संदेश भेजें', 'বার্তা পাঠান')}
                title={
                  cooldownLeft > 0
                    ? `${pick('Wait', 'प्रतीक्षा', 'অপেক্ষা')} ${cooldownLeft}s`
                    : pick('Send Message', 'संदेश भेजें', 'বার্তা পাঠান')
                }
                className="w-11 h-11 rounded-full bg-[#00A884] hover:bg-[#008F6F] text-white flex items-center justify-center shadow-sm transition-all cursor-pointer shrink-0 disabled:opacity-50"
              >
                {cooldownLeft > 0 ? (
                  <span className="text-[11px] font-mono font-bold">{cooldownLeft}s</span>
                ) : isSending ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </div>
          </form>
        </footer>
      )}
    </div>
  );
};
