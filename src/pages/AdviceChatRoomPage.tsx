import React, { useState, useEffect, useRef, useMemo } from 'react';
import { PageRoute, AdviceTopic, AdviceThread } from '../types';
import {
  ShieldCheck,
  Lock,
  Send,
  AlertCircle,
  CheckCircle2,
  Clock,
  RefreshCw,
  LogOut,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Scale,
  Info,
  HelpCircle,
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
}

const AdviceDeskEmblem: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 64 64"
    className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 drop-shadow-[0_6px_14px_rgba(22,163,74,0.22)]"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="adviceDeskBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#1DB96E" />
        <stop offset="100%" stopColor="#0F766E" />
      </linearGradient>
      <linearGradient id="adviceDeskShield" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#DCFCE7" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#adviceDeskBg)" />
    <rect x="7" y="7" width="50" height="50" rx="13" fill="none" stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="1.5" />
    <path
      d="M19 20h26a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H29l-8 6v-6h-2a4 4 0 0 1-4-4V24a4 4 0 0 1 4-4Z"
      fill="url(#adviceDeskShield)"
    />
    <path
      d="M32 23.5l6.5 2.4v4.4c0 4-2.8 7.5-6.5 8.5-3.7-1-6.5-4.5-6.5-8.5v-4.4L32 23.5Z"
      fill="#16A34A"
    />
    <path
      d="M29.4 31.2l1.9 1.9 3.6-3.6"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const AdviceChatRoomPage: React.FC<AdviceChatRoomPageProps> = ({ onNavigate }) => {
  const { pick } = useLanguage();

  // Auth & Firestore Live Thread State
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

  // Topic & Message Composer State
  const [selectedTopic, setSelectedTopic] = useState<AdviceTopic>('cyber_fraud');
  const [draftText, setDraftText] = useState('');
  const [validationError, setValidationError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  // Instant Self-Help Accordion State
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const TOPIC_OPTIONS: { id: AdviceTopic; label: string }[] = useMemo(
    () => [
      {
        id: 'cyber_fraud',
        label: pick('Cyber Fraud / 1930', 'साइबर धोखाधड़ी / 1930', 'সাইবার প্রতারণা / ১৯৩০'),
      },
      {
        id: 'digital_arrest',
        label: pick('Digital Arrest Help', 'डिजिटल अरेस्ट सहायता', 'ডিজিটাল অ্যারেস্ট সাহায্য'),
      },
      {
        id: 'loan_app',
        label: pick('Loan App Harassment', 'लोन ऐप उत्पीड़न', 'লোন অ্যাপ হয়রানি'),
      },
      {
        id: 'consumer_rti',
        label: pick('Consumer / RTI Query', 'उपभोक्ता / RTI मार्गदर्शन', 'ভোক্তা / RTI সহায়তা'),
      },
      {
        id: 'app_pass',
        label: pick('Less Legal App & Pass', 'ऐप व ₹99 पास सहायता', 'অ্যাপ ও ₹৯৯ পাস সহায়তা'),
      },
    ],
    [pick]
  );

  const SELF_HELP_ITEMS = useMemo(
    () => [
      {
        title: pick(
          'Urgent Cyber Fraud or UPI Loss? Act Within Golden Hour',
          'ऑनलाइन ठगी या UPI फ्रॉड हुआ? गोल्डन आवर में तुरंत कदम उठाएं',
          'অনলাইন প্রতারণা বা UPI জালিয়াতি হলে দ্রুত পদক্ষেপ নিন'
        ),
        body: pick(
          'Call National Cyber Helpline 1930 immediately and register your transaction details at cybercrime.gov.in. Notify your bank branch to freeze suspicious transfers right away.',
          'तुरंत राष्ट्रीय साइबर हेल्पलाइन 1930 पर कॉल करें और cybercrime.gov.in पर ट्रांज़ैक्शन विवरण दर्ज करें। अपने बैंक को भी तुरंत सूचित करके खाता/लेन-देन फ्रीज करवाएं।',
          'অবিলম্বে জাতীয় সাইবার হেল্পলাইন ১৯৩০-তে কল করুন এবং cybercrime.gov.in-এ অভিযোগ দায়ের করুন। আপনার ব্যাংককেও দ্রুত জানান।'
        ),
      },
      {
        title: pick(
          'Fake Police / CBI "Digital Arrest" Video Call Warning',
          'फर्जी पुलिस / CBI "डिजिटल अरेस्ट" वीडियो कॉल से बचाव',
          'ভুয়া পুলিশ / CBI "ডিজিটাল অ্যারেস্ট" কল থেকে সতর্কতা'
        ),
        body: pick(
          'No Indian law enforcement agency conducts arrests or asks for "verification deposits" via WhatsApp/Skype video calls. Disconnect immediately, never transfer money, and keep screenshots.',
          'कोई भी भारतीय पुलिस, CBI या ED अधिकारी वीडियो कॉल पर "डिजिटल अरेस्ट" नहीं करता और न ही जमानत के पैसे मांगता है। तुरंत कॉल काटें, कोई भुगतान न करें।',
          'কোনো সরকারি সংস্থা ভিডিও কলে "ডিজিটাল অ্যারেস্ট" করে না বা টাকা চায় না। সাথে সাথে কল কেটে দিন এবং স্ক্রিনশট সংরক্ষণ করুন।'
        ),
      },
      {
        title: pick(
          'Instant Recovery Loan App Threats & Blackmail',
          'फर्जी लोन ऐप की धमकी और ब्लैकमेल से कैसे निपटें',
          'ভুয়া লোন অ্যাপের হুমকি ও ব্ল্যাকমেইল মোকাবিলা'
        ),
        body: pick(
          'Do not pay repeated extortion demands. Revoke app permissions, preserve call/WhatsApp threat evidence, inform your trusted contacts calmly, and report on cybercrime.gov.in.',
          'धमकी के डर से बार-बार पैसे न भेजें। ऐप की परमिशन हटाएं, कॉल व मैसेज के स्क्रीनशॉट सुरक्षित रखें और cybercrime.gov.in पर शिकायत दर्ज करें।',
          'ভয় পেয়ে বারবার টাকা পাঠাবেন না। অ্যাপের পারমিশন বন্ধ করুন, হুমকির প্রমাণ রাখুন এবং সাইবার ক্রাইম পোর্টালে অভিযোগ করুন।'
        ),
      },
      {
        title: pick(
          'Less Legal App or ₹99 Ad-Free Pass Activation Help',
          'Less Legal ऐप या ₹99 विज्ञापन-मुक्त पास सक्रियण सहायता',
          'Less Legal অ্যাপ বা ₹৯৯ অ্যাড-ফ্রি পাস সক্রিয়করণ সহায়তা'
        ),
        body: pick(
          'Keep your Razorpay Payment ID or registered email ready when messaging below so our team can verify and activate your pass quickly.',
          'नीचे संदेश भेजते समय अपनी Razorpay पेमेंट आईडी या पंजीकृत ईमेल जरूर लिखें ताकि टीम आपका पास शीघ्र सत्यापित कर सके।',
          'নিচে বার্তা পাঠানোর সময় আপনার Razorpay পেমেন্ট আইডি বা নিবন্ধিত ইমেল লিখুন যাতে দ্রুত যাচাই করা যায়।'
        ),
      },
    ],
    [pick]
  );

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

  // Active single-thread listener only while user is signed in and viewing Advice Chat Room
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
        setThreadLoading(false);
      },
      () => {
        setThreadError(
          pick(
            'Unable to sync your advice room right now. Please refresh or check your network.',
            'अभी चैट रूम सिंक नहीं हो सका। कृपया पेज रीफ्रेश करें या इंटरनेट जांचें।',
            'এখন চ্যাট রুম সিঙ্ক করা যাচ্ছে না। অনুগ্রহ করে পেজ রিফ্রেশ করুন।'
          )
        );
        setThreadLoading(false);
      }
    );

    return () => unsub();
  }, [currentUser, pick]);

  // Smooth scroll to bottom when message count updates
  useEffect(() => {
    if (thread?.messages?.length) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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
          'Incorrect answer. Please solve the simple sum to confirm you are human.',
          'उत्तर गलत है। कृपया सही जोड़ लिखकर मानव सत्यापन पूरा करें।',
          'উত্তর সঠিক নয়। মানুষ যাচাই করতে সঠিক যোগফল লিখুন।'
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
          'Please write a clear, detailed question (at least 15 characters and 3 words) explaining what happened and what help you need.',
          'कृपया कम से कम 15 अक्षर और 3 शब्दों में अपनी समस्या व जरूरी जानकारी स्पष्ट लिखें (जैसे कब और क्या हुआ)।',
          'অনুগ্রহ করে অন্তত ১৫ অক্ষর ও ৩ শব্দে আপনার সমস্যা বিস্তারিত লিখুন।'
        );
      case 'filler_spam':
        return pick(
          'Greetings alone ("Hi", "Hello", "Ok") are blocked to save team slots. Please send your actual question in one clear message.',
          'केवल "Hi", "Hello" या "Ok" भेजने की अनुमति नहीं है। कृपया सीधे अपना असली प्रश्न और मुख्य विवरण एक साथ लिखें।',
          'শুধুমাত্র "Hi", "Hello" বা "Ok" অনুমোদিত নয়। অনুগ্রহ করে সরাসরি আপনার মূল প্রশ্ন লিখুন।'
        );
      case 'repeated_chars':
      case 'gibberish':
        return pick(
          'Random letters or repeated characters detected. Please type a meaningful message in English, Hindi, or Bengali.',
          'अस्पष्ट या बार-बार दोहराए गए अक्षर पाए गए। कृपया हिंदी, अंग्रेजी या बांग्ला में सार्थक संदेश लिखें।',
          'অর্থহীন বা পুনরাবৃত্তিমূলক অক্ষর শনাক্ত হয়েছে। অনুগ্রহ করে অর্থপূর্ণ বার্তা লিখুন।'
        );
      case 'too_many_links':
        return pick(
          'Please describe your issue in plain words without multiple website links.',
          'कृपया एक से अधिक लिंक के बिना अपनी बात सामान्य शब्दों में लिखें।',
          'অনুগ্রহ করে একাধিক লিংক ছাড়া সাধারণ ভাষায় আপনার সমস্যা লিখুন।'
        );
      case 'duplicate':
        return pick(
          'This exact message was already sent. Please wait for the team reply or add new details.',
          'यह संदेश पहले ही भेजा जा चुका है। कृपया टीम के उत्तर की प्रतीक्षा करें या नया विवरण जोड़ें।',
          'এই একই বার্তা আগে পাঠানো হয়েছে। অনুগ্রহ করে নতুন তথ্য লিখুন বা উত্তরের অপেক্ষা করুন।'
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

    // Anti-bot trap checks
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
          'Daily limit of 15 meaningful messages reached for today. Please wait for our reply or use the Contact page.',
          'आज की 15 संदेशों की सीमा पूरी हो चुकी है। कृपया टीम के उत्तर की प्रतीक्षा करें या संपर्क पेज का उपयोग करें।',
          'আজকের ১৫টি বার্তার দৈনিক সীমা পূর্ণ হয়েছে। অনুগ্রহ করে উত্তরের অপেক্ষা করুন।'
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
            'Message could not be saved. Make sure your Google email is verified and message meets length guidelines.',
            'संदेश भेजा नहीं जा सका। कृपया जांचें कि आपका Google ईमेल सत्यापित है और संदेश स्पष्ट है।',
            'বার্তা পাঠানো যায়নি। অনুগ্রহ করে নিশ্চিত করুন যে আপনার Google ইমেল যাচাইকৃত।'
          )
        );
      }
    } finally {
      setIsSending(false);
    }
  };

  const formatTimestamp = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    } catch {
      return '';
    }
  };

  const getStatusLabel = (status?: AdviceThread['status']) => {
    switch (status) {
      case 'replied':
        return pick('Team Replied', 'टीम का उत्तर प्राप्त', 'টিম উত্তর দিয়েছে');
      case 'resolved':
        return pick('Resolved', 'निस्तारित', 'সমাধান হয়েছে');
      default:
        return pick('In Review Queue', 'समीक्षा कतार में', 'পর্যালোচনা সারিতে');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-28 space-y-6 text-[#111827]">
      {/* Page Hero Header Card */}
      <section className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_14px_40px_-14px_rgba(15,23,42,0.10)] p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            <AdviceDeskEmblem />
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#16A34A]">
                {pick(
                  'Verified 1-on-1 Citizen Support Desk',
                  'सत्यापित 1-ऑन-1 नागरिक सहायता डेस्क',
                  'যাচাইকৃত ১-অন-১ নাগরিক সহায়তা ডেস্ক'
                )}
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#111827] tracking-tight leading-snug">
                {pick('Advice Chat Room', 'सलाह चैट रूम (लाइव सहायता)', 'পরামর্শ চ্যাট রুম')}
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-xl">
                {pick(
                  'Connect directly with the Less Creation & Less Legal guidance desk in a private thread.',
                  'लेस क्रिएशन और लेस लीगल सहायता टीम से सीधे अपने निजी थ्रेड में उपयोगी मार्गदर्शन प्राप्त करें।',
                  'আপনার ব্যক্তিগত থ্রেডে সরাসরি Less Creation ও Less Legal টিমের কাছ থেকে পরামর্শ পান।'
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-1.5 text-xs text-[#64748B] shrink-0">
            <div className="inline-flex items-center gap-1.5 font-semibold text-[#111827]">
              <Clock className="w-3.5 h-3.5 text-[#16A34A]" />
              <span>{pick('10:00 AM – 7:00 PM IST', 'सुबह 10:00 – शाम 7:00 IST', 'সকাল ১০:০০ – সন্ধ্যা ৭:০০ IST')}</span>
            </div>
            <div className="text-[11px]">
              {pick('Private 1-on-1 Thread', 'निजी 1-ऑन-1 सहायता कक्ष', 'ব্যক্তিগত ১-অন-১ সহায়তা কক্ষ')}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: Instant Self-Help Guidance (Saves user wait time & cuts routine queries) */}
      <section className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.08)] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-[#F8FAFC]">
          <div className="flex items-center gap-2.5">
            <Scale className="w-4 h-4 text-[#16A34A] shrink-0" />
            <h2 className="text-sm font-extrabold text-[#111827]">
              {pick(
                'Quick Self-Help Before Messaging',
                'मैसेज करने से पहले त्वरित समाधान देखें',
                'বার্তা পাঠানোর আগে দ্রুত সমাধান দেখুন'
              )}
            </h2>
          </div>
          <span className="text-[11px] font-medium text-[#64748B] hidden sm:inline">
            {pick('Tap any topic to read instant steps', 'तुरंत कदम पढ़ने के लिए विषय चुनें', 'তাৎক্ষণিক পদক্ষেপ দেখতে ক্লিক করুন')}
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {SELF_HELP_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={idx} className="px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-3 text-left cursor-pointer group"
                >
                  <span className="text-xs sm:text-sm font-bold text-[#111827] group-hover:text-[#16A34A] transition-colors">
                    {item.title}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#16A34A] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <p className="mt-2 text-xs text-[#475569] leading-relaxed pr-6">
                    {item.body}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: Google Verified Login + Anti-Bot Human Check + Live Thread */}
      <section className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_18px_45px_-16px_rgba(15,23,42,0.12)] overflow-hidden">
        {!authReady ? (
          <div className="p-10 text-center space-y-3">
            <RefreshCw className="w-6 h-6 text-[#16A34A] animate-spin mx-auto" />
            <p className="text-xs font-medium text-[#64748B]">
              {pick('Checking secure session...', 'सुरक्षित सत्र की जांच हो रही है...', 'নিরাপদ সেশন যাচাই হচ্ছে...')}
            </p>
          </div>
        ) : !currentUser ? (
          /* GATE A: GOOGLE SIGN-IN REQUIRED */
          <div className="p-6 sm:p-10 max-w-lg mx-auto text-center space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-extrabold text-[#111827]">
                {pick(
                  'Verify with Google to Open Your Private Chat',
                  'अपना निजी चैट रूम खोलने के लिए Google सत्यापन करें',
                  'ব্যক্তিগত চ্যাট খুলতে Google দিয়ে যাচাই করুন'
                )}
              </h2>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                {pick(
                  'Sign in with your Google account to start a private guidance conversation with the Less Creation team.',
                  'लेस क्रिएशन टीम से निजी मार्गदर्शन संवाद शुरू करने के लिए अपने Google खाते से साइन इन करें।',
                  'Less Creation টিমের সাথে ব্যক্তিগত পরামর্শ শুরু করতে আপনার Google অ্যাকাউন্ট দিয়ে সাইন ইন করুন।'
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
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2.5 shadow-sm transition-all cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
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

            <div className="pt-2 text-[11px] text-[#64748B]">
              {pick(
                'Private 1-on-1 thread · Only you and Less Creation Admins can read it.',
                'पूरी तरह निजी थ्रेड · इसे केवल आप और Less Creation एडमिन पढ़ सकते हैं।',
                'সম্পূর্ণ ব্যক্তিগত থ্রেড · শুধুমাত্র আপনি ও Less Creation টিম এটি দেখতে পারবেন।'
              )}
            </div>
          </div>
        ) : (
          /* SIGNED-IN WORKSPACE */
          <div className="flex flex-col">
            {/* Top Session Bar */}
            <div className="px-5 py-3.5 bg-[#F8FAFC] border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#111827] truncate">
                    {currentUser.displayName || currentUser.email}
                  </div>
                  <div className="text-[11px] text-[#64748B] truncate font-mono">
                    {currentUser.email}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {thread && (
                  <span className="text-[11px] font-bold text-[#16A34A]">
                    {getStatusLabel(thread.status)}
                  </span>
                )}
                <span className="text-[11px] font-mono text-[#64748B] tabular-nums">
                  {remainingToday}/{DAILY_USER_MESSAGE_LIMIT} {pick('left today', 'शेष आज', 'বাকি আজ')}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-red-50 border border-slate-200 hover:border-red-200 text-[11px] font-bold text-[#475569] hover:text-red-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>{pick('Sign Out', 'लॉग आउट', 'সাইন আউট')}</span>
                </button>
              </div>
            </div>

            {/* GATE B: 1-STEP HUMAN CHECK (BLOCKS BOTS BEFORE COMPOSER UNLOCKS) */}
            {!humanVerified && (
              <div className="p-5 sm:p-6 bg-[#F0FDF4]/60 border-b border-emerald-200/70">
                <form onSubmit={handleVerifyHuman} className="max-w-lg mx-auto space-y-3">
                  <div className="opacity-0 pointer-events-none h-0 w-0 overflow-hidden" aria-hidden="true">
                    <label htmlFor="advice-ref-field">Reference</label>
                    <input
                      id="advice-ref-field"
                      type="text"
                      name="reference_note"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#111827]">
                    <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
                    <span>
                      {pick(
                        'Quick Security Check',
                        'त्वरित सुरक्षा जांच',
                        'দ্রুত নিরাপত্তা যাচাই'
                      )}
                    </span>
                  </div>

                  <p className="text-xs text-[#475569]">
                    {pick(
                      'Solve this quick sum once to unlock sending messages:',
                      'संदेश भेजना शुरू करने के लिए कृपया यह सरल जोड़ हल करें:',
                      'বার্তা পাঠানো চালু করতে এই সহজ যোগফলটি লিখুন:'
                    )}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 font-mono text-sm font-extrabold text-[#111827] whitespace-nowrap shrink-0">
                      {mathNums.a} + {mathNums.b} = ?
                    </div>
                    <input
                      type="number"
                      inputMode="numeric"
                      required
                      value={captchaInput}
                      onChange={(e) => setCaptchaInput(e.target.value)}
                      placeholder={pick('Answer', 'उत्तर', 'উত্তর')}
                      className="w-28 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#111827] outline-none focus:border-[#1DB96E]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs cursor-pointer transition-colors whitespace-nowrap shrink-0"
                    >
                      {pick('Verify & Unlock Chat', 'सत्यापित करें', 'যাচাই করুন')}
                    </button>
                    <button
                      type="button"
                      onClick={regenerateMath}
                      className="p-2 rounded-xl bg-white border border-slate-200 text-[#64748B] hover:text-[#111827] cursor-pointer shrink-0"
                      title={pick('New question', 'नया प्रश्न', 'নতুন প্রশ্ন')}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {captchaError && (
                    <p className="text-xs font-semibold text-red-600">{captchaError}</p>
                  )}
                </form>
              </div>
            )}

            {/* Topic Selector Strip (Single-Line Tabs) */}
            <div className="px-5 py-3 border-b border-slate-100 bg-white">
              <div className="text-[11px] font-bold text-[#64748B] mb-2">
                {pick('Select Your Query Category:', 'अपनी सहायता श्रेणी चुनें:', 'আপনার প্রশ্নের বিভাগ নির্বাচন করুন:')}
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {TOPIC_OPTIONS.map((t) => {
                  const active = selectedTopic === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTopic(t.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
                        active
                          ? 'bg-[#ECFDF5] text-[#16A34A] border-[#1DB96E]/60'
                          : 'bg-[#F8FAFC] text-[#475569] hover:text-[#111827] border-slate-200'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Message Feed */}
            <div className="p-5 bg-[#F7F9FB] min-h-[260px] max-h-[430px] overflow-y-auto space-y-3.5">
              {threadLoading ? (
                <div className="py-12 text-center space-y-2">
                  <RefreshCw className="w-5 h-5 text-[#16A34A] animate-spin mx-auto" />
                  <p className="text-xs text-[#64748B]">
                    {pick('Loading your conversation...', 'आपकी बातचीत लोड हो रही है...', 'আপনার কথোপকথন লোড হচ্ছে...')}
                  </p>
                </div>
              ) : threadError ? (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{threadError}</span>
                </div>
              ) : !thread || thread.messages.length === 0 ? (
                <div className="py-10 px-4 text-center max-w-md mx-auto space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-[#16A34A] flex items-center justify-center mx-auto shadow-xs">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-[#111827]">
                    {pick('Start Your Meaningful Inquiry', 'अपनी मुख्य समस्या स्पष्ट लिखकर भेजें', 'আপনার মূল প্রশ্ন লিখে শুরু করুন')}
                  </h3>
                  <p className="text-xs text-[#64748B] leading-relaxed">
                    {pick(
                      `Write your issue clearly in 15–600 characters (avoid "Hi/Ok"). Up to ${MAX_MESSAGES_PER_THREAD} recent messages stay saved here cleanly.`,
                      `अपना पूरा प्रश्न 15–600 अक्षरों में लिखें ("Hi/Ok" न भेजें)। यहाँ आपके नवीनतम ${MAX_MESSAGES_PER_THREAD} संदेश सुरक्षित रहते हैं।`,
                      `১৫–৬০০ অক্ষরের মধ্যে পরিষ্কারভাবে সমস্যা লিখুন ("Hi/Ok" পাঠাবেন না)। সর্বশেষ ${MAX_MESSAGES_PER_THREAD}টি বার্তা এখানে সংরক্ষিত থাকে।`
                    )}
                  </p>
                </div>
              ) : (
                thread.messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[86%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-xs border ${
                          isUser
                            ? 'bg-[#111827] text-white border-[#111827] rounded-br-sm'
                            : 'bg-white text-[#111827] border-emerald-200/80 rounded-bl-sm'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 mb-1">
                          <span
                            className={`text-[10px] font-bold flex items-center gap-1 ${
                              isUser ? 'text-emerald-300' : 'text-[#16A34A]'
                            }`}
                          >
                            {!isUser && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                            <span>{msg.senderName}</span>
                          </span>
                          <span
                            className={`text-[10px] font-mono ${
                              isUser ? 'text-slate-400' : 'text-slate-400'
                            }`}
                          >
                            {formatTimestamp(msg.createdAt)}
                          </span>
                        </div>
                        <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Meaningful-Message Composer */}
            <form onSubmit={handleSendMessage} className="p-4 sm:p-5 bg-white border-t border-slate-200 space-y-3">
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
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>{validationError}</span>
                </div>
              )}

              <div className="space-y-2">
                <textarea
                  rows={3}
                  disabled={!humanVerified || isSending || remainingToday <= 0}
                  maxLength={600}
                  value={draftText}
                  onChange={(e) => {
                    setDraftText(e.target.value);
                    if (validationError) setValidationError('');
                  }}
                  placeholder={
                    !humanVerified
                      ? pick(
                          'Complete the quick security check above to type...',
                          'लिखने के लिए पहले ऊपर दी गई त्वरित सुरक्षा जांच पूरी करें...',
                          'লিখতে প্রথমে উপরের দ্রুত নিরাপত্তা যাচাই সম্পন্ন করুন...'
                        )
                      : pick(
                          'Describe your issue clearly (e.g., Date of incident, platform/app name, amount or problem details)...',
                          'अपनी समस्या स्पष्ट लिखें (जैसे घटना की तारीख, ऐप/बैंक का नाम और आपको किस सहायता की जरूरत है)...',
                          'আপনার সমস্যা পরিষ্কারভাবে লিখুন (যেমন ঘটনার তারিখ, অ্যাপ/ব্যাংকের নাম এবং কী ধরনের সাহায্য প্রয়োজন)...'
                        )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] placeholder-slate-400 outline-none focus:border-[#1DB96E] focus:bg-white transition-colors resize-none disabled:opacity-60"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3 text-[11px] text-[#64748B]">
                    <span className="font-mono tabular-nums">
                      {draftText.trim().length}/600
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Info className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                      <span>
                        {pick('Useful questions only (min 15 chars)', 'केवल काम का स्पष्ट संदेश (कम से कम 15 अक्षर)', 'শুধুমাত্র প্রয়োজনীয় প্রশ্ন (কমপক্ষে ১৫ অক্ষর)')}
                      </span>
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={!humanVerified || isSending || cooldownLeft > 0 || remainingToday <= 0}
                    className="px-5 py-2.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs inline-flex items-center gap-2 shadow-sm transition-all cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isSending
                        ? pick('Sending...', 'भेजा जा रहा है...', 'পাঠানো হচ্ছে...')
                        : cooldownLeft > 0
                          ? `${pick('Wait', 'प्रतीक्षा', 'অপেক্ষা')} ${cooldownLeft}s`
                          : pick('Send Message', 'संदेश भेजें', 'বার্তা পাঠান')}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </section>

      {/* Bottom Helper Links */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-[#64748B]">
        <div className="flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
          <span>
            {pick(
              'Replies are reviewed by Less Creation Team during 10 AM – 7 PM IST.',
              'लेस क्रिएशन टीम द्वारा सुबह 10 से शाम 7 बजे के बीच संदेशों का उत्तर दिया जाता है।',
              'সকাল ১০টা থেকে সন্ধ্যা ৭টার মধ্যে Less Creation টিম উত্তর দিয়ে থাকে।'
            )}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="font-bold text-[#16A34A] hover:underline cursor-pointer whitespace-nowrap shrink-0"
        >
          {pick('Need Email Ticket Instead?', 'ईमेल टिकट भेजना चाहते हैं?', 'ইমেল টিকিট পাঠাতে চান?')}
        </button>
      </div>
    </div>
  );
};
