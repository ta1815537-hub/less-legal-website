import React, { useState, useEffect } from 'react';
import { PageRoute } from '../types';
import {
  ShieldCheck,
  Download,
  FileText,
  Calculator,
  Scale,
  ExternalLink,
  Smartphone,
  HardDrive,
  Lock,
  CheckCircle2,
  ArrowRight,
  Layers,
  BookOpen,
  CloudUpload,
  BadgeCheck,
  Search,
  Timer,
  Ban,
  BarChart3,
  Users
} from '../components/icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';
import { adminStorage, SiteAppConfig } from '../utils/adminStorage';
import { DEFAULT_PLAY_STORE_URL } from '../utils/deepLink';

interface DownloadPageProps {
  onNavigate: (route: PageRoute, params?: any) => void;
  initialApp?: 'less-legal' | 'aura';
}

type FeatureGroupKey = 'all' | 'legal' | 'pdf' | 'calc' | 'tools';

interface FeatureGroup {
  key: Exclude<FeatureGroupKey, 'all'>;
  titleHi: string;
  titleEn: string;
  titleBn: string;
  subtitleHi: string;
  subtitleEn: string;
  subtitleBn: string;
  icon: React.ComponentType<{ className?: string }>;
  items: {
    headingHi: string;
    headingEn: string;
    headingBn: string;
    pointsHi: string[];
    pointsEn: string[];
    pointsBn: string[];
  }[];
}

export const DownloadPage: React.FC<DownloadPageProps> = ({ onNavigate, initialApp }) => {
  const { language, pick } = useLanguage();
  const isHindi = language === 'hi';
  const isBengali = language === 'bn';

  const [config, setConfig] = useState<SiteAppConfig>(() => adminStorage.getSiteAppConfig());
  const [activeApp, setActiveApp] = useState<'less-legal' | 'aura'>(initialApp === 'aura' ? 'aura' : 'less-legal');
  const [activeGroup, setActiveGroup] = useState<FeatureGroupKey>('all');

  useEffect(() => {
    if (initialApp === 'aura' || initialApp === 'less-legal') {
      setActiveApp(initialApp);
    }
  }, [initialApp]);

  useEffect(() => {
    adminStorage
      .fetchSiteAppConfigFromCloud(false)
      .then((res) => {
        if (res) setConfig(res);
      })
      .catch(() => {});

    const unsub = adminStorage.subscribeToSiteAppConfig((updated) => {
      setConfig(updated);
    });
    return () => unsub();
  }, []);

  const featureGroups: FeatureGroup[] = [
    {
      key: 'legal',
      titleHi: 'विधिक सेवाएं, अध्ययन एवं गाइड्स',
      titleEn: 'Legal Services, Study & Guides',
      titleBn: 'আইনি সেবা, অধ্যয়ন ও গাইড',
      subtitleHi: '14 प्रमुख कानूनी सेवाएं, कोर्सेज, डेली क्विज़ एवं करियर अपडेट्स',
      subtitleEn: '14 core legal services, study reader, daily quiz & career hub',
      subtitleBn: '১৪টি প্রধান আইনি সেবা, কোর্স রিডার, ডেইলি কুইজ এবং ক্যারিয়ার হাব',
      icon: Scale,
      items: [
        {
          headingHi: '14 प्रमुख कानूनी सेवाएं व त्वरित खोज',
          headingEn: '14 Core Legal Services & Voice Search',
          headingBn: '১৪টি প্রধান আইনি সেবা ও ভয়েস সার্চ',
          pointsHi: [
            'RTI जनरेटर (A4 PDF प्रारूप), नवीनतम निर्णय (बुकमार्क सहित) व लैंडमार्क साइटेशन',
            'अधिकार क्षेत्र खोजक (Jurisdiction Finder — राज्य, जिला एवं ग्राम स्तर)',
            'लीगल आर्टिकल्स, हाउ-टू गाइड्स, ट्रैफिक नियम व चालान, अपने अधिकार जानें, साइबर क्राइम गाइड व आधिकारिक पोर्टल',
            'ग्लोबल लाइव सर्च, वॉयस माइक, लीगल शब्दावली, कोर्ट शिष्टाचार व पुराने-नए कानून (BNS) कन्वर्टर'
          ],
          pointsEn: [
            'RTI Generator (A4 PDF), Latest Judgments with Bookmarks & Landmark Citations',
            'Jurisdiction Finder across Indian States, Districts & Villages',
            'Legal Articles, How-To Guides, Traffic Rules & Challan, Know Your Rights, Cyber Crime Guide & Official Portals',
            'Global Live & Voice Search across Legal Glossary, Courtroom Etiquette & Old-to-New Law (BNS) Converter'
          ],
          pointsBn: [
            'RTI জেনারেটর (A4 PDF), বুকমার্ক সহ সাম্প্রতিক রায় এবং ল্যান্ডমার্ক সাইটেশন',
            'ভারতের রাজ্য, জেলা ও গ্রাম স্তরে এখতিয়ার খুঁজুন (Jurisdiction Finder)',
            'আইনি প্রবন্ধ, হাউ-টু গাইড, ট্রাফিক নিয়ম ও চালান, আপনার অধিকার জানুন, সাইবার ক্রাইম গাইড ও সরকারি পোর্টাল',
            'গ্লোবাল লাইভ ও ভয়েস সার্চ — আইনি শব্দকোষ, কোর্ট শিষ্টাচার ও পুরনো-নতুন আইন (BNS) কনভার্টার সহ'
          ]
        },
        {
          headingHi: 'लीगल कोर्स रीडर, डेली क्विज़ एवं लॉयर डेस्क',
          headingEn: 'Legal Course Reader, Daily Quiz & Lawyer Desk',
          headingBn: 'লিগ্যাল কোর্স রিডার, ডেইলি কুইজ ও লয়ার ডেস্ক',
          pointsHi: [
            'कोर्स लेसन रीडर: Day / Sepia / Night / Focus थीम्स, फॉन्ट साइज कंट्रोल, ऑडियो रीड-अलाउड (TTS), हाइलाइटर व फ्रीहैंड स्केच कैनवास',
            'डेली लीगल क्विज़ (टाइमर, XP पॉइंट्स व इतिहास) और जॉब्स/इंटर्नशिप अलर्ट्स',
            'लॉयर डेस्क डायरेक्टरी, पसंदीदा अधिवक्ता बुकमार्क व नागरिक अनुभव (Citizen Stories)'
          ],
          pointsEn: [
            'Course & Lesson Reader with Day/Sepia/Night/Focus themes, TTS Audio Read-Aloud, Marker Highlighter & Sketch Canvas',
            'Daily Timed Quiz with XP & History plus Legal Jobs and Internships Alerts',
            'Lawyer Desk Directory, Favorite Counsel bookmarks & Community Stories'
          ],
          pointsBn: [
            'কোর্স লেসন রিডার: Day / Sepia / Night / Focus থিম, অডিও রিড-অ্যালাউড (TTS), হাইলাইটার ও স্কেচ ক্যানভাস',
            'টাইমার ও XP পয়েন্ট সহ ডেইলি লিগ্যাল কুইজ এবং আইন-সংক্রান্ত চাকরি ও ইন্টার্নশিপ অ্যালার্ট',
            'লয়ার ডেস্ক ডিরেক্টরি, পছন্দের অ্যাডভোকেট বুকমার্ক এবং নাগরিক অভিজ্ঞতা (Community Stories)'
          ]
        }
      ]
    },
    {
      key: 'pdf',
      titleHi: 'PDF, डॉक्यूमेंट राइटर व टेक्स्ट टूल्स',
      titleEn: '16 PDF Tools, Doc Writer & 10 Text Tools',
      titleBn: '১৬টি PDF টুলস, ডক রাইটার ও ১০টি টেক্সট টুলস',
      subtitleHi: '100% ऑन-डिवाइस दस्तावेज़ प्रोसेसिंग और बिल्ट-इन रीडर',
      subtitleEn: 'On-device document processing, rich legal writer & multi-format reader',
      subtitleBn: 'অন-ডিভাইস নথি প্রক্রিয়াকরণ, রিচ লিগ্যাল রাইটার ও মাল্টি-ফরম্যাট রিডার',
      icon: FileText,
      items: [
        {
          headingHi: '16 स्मार्ट PDF टूल्स (ऑन-डिवाइस)',
          headingEn: '16 On-Device PDF Utilities',
          headingBn: '১৬টি স্মার্ট অন-ডিভাইস PDF টুলস',
          pointsHi: [
            'Doc Scanner, Merge PDF, Compress PDF, Image to PDF, Split PDF, PDF to Image एवं Text to PDF',
            'Organize Pages, PDF to Text (OCR), Share Long Image, PDF to ZIP, Protect Password व Unlock PDF',
            'Excel-to-PDF, सीधे प्रिंट व WhatsApp शेयर सपोर्ट और Google Drive लिंक टूल्स'
          ],
          pointsEn: [
            'Doc Scanner, Merge PDF, Compress PDF, Image to PDF, Split PDF, PDF to Image & Text to PDF',
            'Organize Pages, PDF to Text (OCR), Share Long Image, PDF to ZIP, Protect Password & Unlock PDF',
            'Excel-to-PDF conversion, instant print, WhatsApp sharing & Drive links'
          ],
          pointsBn: [
            'Doc Scanner, Merge PDF, Compress PDF, Image to PDF, Split PDF, PDF to Image ও Text to PDF',
            'Organize Pages, PDF to Text (OCR), লং ইমেজ শেয়ার, PDF to ZIP, পাসওয়ার্ড লক ও আনলক PDF',
            'Excel-to-PDF রূপান্তর, সরাসরি প্রিন্ট, WhatsApp শেয়ার ও Google Drive লিংক টুলস'
          ]
        },
        {
          headingHi: 'लीगल डॉक राइटर, PDF रीडर एवं 10 टेक्स्ट टूल्स',
          headingEn: 'Legal Doc Writer, PDF Reader & 10 Text Tools',
          headingBn: 'লিগ্যাল ডক রাইটার, PDF রিডার ও ১০টি টেক্সট টুলস',
          pointsHi: [
            'Legal Doc Writer: रिच फॉर्मेटिंग एडिटर, कोर्ट/एफिडेविट/वेरिफिकेशन हेडर टेम्पलेट्स, Undo/Redo व PDF एक्सपोर्ट',
            'PDF वर्कस्पेस व रीडर: वर्टिकल/हॉरिजॉन्टल/सिंगल पेज मोड, इन-PDF सर्च, एनोटेशन, बुकमार्क व Keep-Screen-On',
            'बाहरी फाइल ओपनर (Word, Excel, PPT, TXT, CSV, RTF, ODT) एवं 10 टेक्स्ट टूल्स (वर्ड काउंटर, केस बदलें, Find & Replace, Text Art)'
          ],
          pointsEn: [
            'Legal Doc Writer with Rich Formatting, Court/Affidavit/Verification headers & PDF export/print',
            'PDF Reader with 3 reading modes, In-PDF Search, Annotations, Bookmarks, TOC & Keep-Screen-On',
            'Open Word, Excel, PPT, TXT, CSV & RTF directly + 10 Text Tools (Counter, Case Convert, Find & Replace, ASCII Art)'
          ],
          pointsBn: [
            'Legal Doc Writer: রিচ ফরম্যাটিং এডিটর, কোর্ট/অ্যাফিডেভিট/ভেরিফিকেশন হেডার টেমপ্লেট ও PDF এক্সপোর্ট',
            'PDF রিডার: ৩টি রিডিং মোড, ইন-PDF সার্চ, অ্যানোটেশন, বুকমার্ক ও Keep-Screen-On মোড',
            'Word, Excel, PPT, TXT, CSV ও RTF সরাসরি খুলুন + ১০টি টেক্সট টুলস (কাউন্টার, কেস কনভার্ট, Find & Replace)'
          ]
        }
      ]
    },
    {
      key: 'calc',
      titleHi: 'कैलकुलेटर, बही खाता एवं स्मार्ट बिलिंग',
      titleEn: 'Calculators, Bahi Khata & Smart Billing',
      titleBn: 'ক্যালকুলেটর, বহি খাতা ও স্মার্ট বিলিং',
      subtitleHi: '18 कैलकुलेटर, 28 राज्यों का भूमि कन्वर्टर, लेजर व कंसल्टेशन बिलिंग',
      subtitleEn: '18 calculators, 28-state land converter, digital Bahi Khata & GST billing',
      subtitleBn: '১৮টি ক্যালকুলেটর, ২৮ রাজ্যের জমি কনভার্টার, ডিজিটাল বহি খাতা ও GST বিলিং',
      icon: Calculator,
      items: [
        {
          headingHi: 'कैलकुलेटर हब एवं भूमि इकाई कन्वर्टर',
          headingEn: '18 Calculators & 28-State Land Converter',
          headingBn: '১৮টি ক্যালকুলেটর ও ২৮ রাজ্যের জমি কনভার্টার',
          pointsHi: [
            '6 श्रेणियों में 18 कैलकुलेटर — सर्च, पसंदीदा और गणना इतिहास के साथ',
            '28 भारतीय राज्यों/क्षेत्रों के लिए सटीक भूमि कन्वर्टर (बीघा, बिस्वा, कट्ठा, गुंठा, सेंट आदि)',
            'विधिक उपयोगिता कैलकुलेटर (Limitation Period, Court Fee, Stamp Duty) एवं आयु कैलकुलेटर'
          ],
          pointsEn: [
            '18 Calculators across 6 categories with search, favorites & calculation history',
            'Land Converter covering 28 Indian states & regional units (Bigha, Biswa, Katha, Guntha, Cent, etc.)',
            'Legal Utility Calculators for Limitation Period, Court Fee, Stamp Duty & Age Calculator'
          ],
          pointsBn: [
            '৬টি ক্যাটাগরিতে ১৮টি ক্যালকুলেটর — সার্চ, পছন্দের তালিকা এবং হিসাবের ইতিহাস সহ',
            'ভারতের ২৮টি রাজ্যের আঞ্চলিক জমি পরিমাপ কনভার্টার (বিঘা, কাঠা, বিশ্ব, শতক, একর ইত্যাদি)',
            'আইনি ক্যালকুলেটর: লিমিটেশন পিরিয়ড, কোর্ট ফি, স্ট্যাম্প ডিউটি ও বয়স ক্যালকুলেটর'
          ]
        },
        {
          headingHi: 'बही खाता प्रो, क्विक स्कैन बिलिंग व कंसल्टेशन टाइमर',
          headingEn: 'Bahi Khata, Quick Scan Billing & Consultation Timer',
          headingBn: 'বহি খাতা, কুইক স্ক্যান বিলিং ও কনসালটেশন টাইমার',
          pointsHi: [
            'बही खाता: आय/व्यय/लेन-देन/एडवांस/लोन प्रविष्टियाँ, वॉयस एंट्री, A4 PDF लेजर रिपोर्ट व WhatsApp पेमेंट रिमाइंडर',
            'Quick Scan Billing: बारकोड कैमरा स्कैन, GST इन्वेंटरी, PDF रसीद व ब्लूटूथ थर्मल प्रिंटर सपोर्ट',
            'Consultation Timer: लाइव स्टॉपवॉच, प्रति-मिनट बिलिंग, QR स्कैनर व PDF बिल मेमो जनरेशन'
          ],
          pointsEn: [
            'Bahi Khata: Income/Expense/Advance/Loan ledgers, Voice Entry, A4 PDF Ledger Report & WhatsApp Reminders',
            'Quick Scan Billing: Barcode Camera Scan, GST Inventory, PDF Invoice & Bluetooth Thermal Printer Support',
            'Consultation Timer: Live Stopwatch, per-minute billing, QR scan & shareable PDF Bill Memo'
          ],
          pointsBn: [
            'বহি খাতা: আয়/ব্যয়/বাকি/লোন এন্ট্রি, ভয়েস এন্ট্রি, A4 PDF লেজার রিপোর্ট ও WhatsApp পেমেন্ট রিমাইন্ডার',
            'কুইক স্ক্যান বিলিং: বারকোড ক্যামেরা স্ক্যান, GST ইনভেন্টরি, PDF রসিদ ও ব্লুটুথ থার্মাল প্রিন্টার সাপোর্ট',
            'কনসালটেশন টাইমার: লাইভ স্টপওয়াচ, প্রতি মিনিটের বিলিং, QR স্ক্যান এবং PDF বিল মেমো তৈরি'
          ]
        }
      ]
    },
    {
      key: 'tools',
      titleHi: 'नोट्स, Less Share, पोस्टर हब एवं बैकअप',
      titleEn: 'Quick Notes, Less Share, Poster Hub & Backup',
      titleBn: 'নোটস, Less Share, পোস্টার হাব ও ব্যাকআপ',
      subtitleHi: 'ऑफलाइन P2P शेयर, QR सेंटर, Info Vault, सुरक्षित ऐप लॉक व क्लाउड बैकअप',
      subtitleEn: 'Offline file transfer, QR center, Info Vault, App Lock & Google Drive backup',
      subtitleBn: 'অফলাইন ফাইল ট্রান্সফার, QR সেন্টার, Info Vault, অ্যাপ লক ও Google Drive ব্যাকআপ',
      icon: Layers,
      items: [
        {
          headingHi: 'क्विक नोट्स, Info Vault, QR सेंटर एवं Less Share',
          headingEn: 'Quick Notes, Info Vault, QR Center & Less Share',
          headingBn: 'কুইক নোটস, Info Vault, QR সেন্টার ও Less Share',
          pointsHi: [
            'Quick Notes व Checklists (+ होम स्क्रीन विजेट): पिन, रिमाइंडर अलार्म, वॉयस नोट और पासवर्ड-लॉक्ड नोट्स',
            'Less Share: बिना इंटरनेट ऑफलाइन P2P व QR फाइल ट्रांसफर एवं 9 प्रकार के QR कोड निर्माण (UPI, Wi-Fi, vCard आदि)',
            'Info Vault: व्यक्तिगत, आपातकालीन, वाहन, बीमा व महत्वपूर्ण दस्तावेज़ों की सुरक्षित श्रेणियाँ'
          ],
          pointsEn: [
            'Quick Notes & Checklists with Home Screen Widget, Voice Notes, Reminders & Note Password Lock',
            'Less Share offline P2P & QR File Transfer + QR Generator (9 types: UPI, Wi-Fi, vCard, Website, etc.)',
            'Searchable Info Vault across 8 categories (Personal, Emergency, Docs, Vehicle, Insurance, Dates & Custom)'
          ],
          pointsBn: [
            'কুইক নোটস ও চেকলিস্ট (হোম স্ক্রিন উইজেট, ভয়েস নোট, রিমাইন্ডার অ্যালার্ম ও পাসওয়ার্ড লক সহ)',
            'Less Share অফলাইন P2P ও QR ফাইল ট্রান্সফার এবং ৯ ধরনের QR কোড তৈরি (UPI, Wi-Fi, vCard ইত্যাদি)',
            'সার্চযোগ্য Info Vault: ব্যক্তিগত, জরুরি, যানবাহন, বীমা ও গুরুত্বপূর্ণ নথির সুরক্ষিত ক্যাটাগরি'
          ]
        },
        {
          headingHi: 'पोस्टर हब, भाषा, ऐप लॉक व Google Drive बैकअप',
          headingEn: 'Poster Hub, Multilingual UI, App Lock & Drive Backup',
          headingBn: 'পোস্টার হাব, বহুভাষা, অ্যাপ লক ও Drive ব্যাকআপ',
          pointsHi: [
            'Poster Hub: दैनिक व त्योहार पोस्टर एडिटर — अपनी फोटो, नाम व पद के साथ (Pro के लिए वॉटरमार्क-रहित)',
            'डायरेक्ट व्हाट्सएप (क्विक क्लाइंट टेक्स्ट टेम्पलेट्स), हिंदी/English भाषा व लाइट/डार्क थीम',
            'PIN / पैटर्न / बायोमेट्रिक ऐप लॉक, 24×7 इन-ऐप सहायता व Google Drive बैकअप / ऑफलाइन JSON एक्सपोर्ट'
          ],
          pointsEn: [
            'Poster Hub with daily/festival frames, custom photo & designation (Watermark-Free for Pro)',
            'Direct Client WhatsApp Templates, English/हिन्दी Instant Switch & Light/Dark App Theme',
            'PIN/Pattern/Biometric App Lock, 24×7 In-App Help Support & Google Drive / Offline JSON Backup'
          ],
          pointsBn: [
            'Poster Hub: দৈনিক ও উৎসবের পোস্টার এডিটর — নিজের ছবি, নাম ও পদবি সহ (Pro-তে ওয়াটারমার্ক-মুক্ত)',
            'ডাইরেক্ট WhatsApp ক্লায়েন্ট টেমপ্লেট, সহজ ভাষা পরিবর্তন ও লাইট/ডার্ক থিম',
            'PIN / প্যাটার্ন / বায়োমেট্রিক অ্যাপ লক, ২৪×৭ ইন-অ্যাপ সহায়তা ও Google Drive / অফলাইন JSON ব্যাকআপ'
          ]
        }
      ]
    }
  ];

  const tabs: { key: FeatureGroupKey; labelHi: string; labelEn: string; labelBn: string }[] = [
    { key: 'all', labelHi: 'सभी सुविधाएँ', labelEn: 'All Features', labelBn: 'সব সুবিধা' },
    { key: 'legal', labelHi: 'विधिक सेवाएं', labelEn: 'Legal Services', labelBn: 'আইনি সেবা' },
    { key: 'pdf', labelHi: 'PDF व टेक्स्ट', labelEn: 'PDF & Text', labelBn: 'PDF ও টেক্সট' },
    { key: 'calc', labelHi: 'कैलकुलेटर व बही खाता', labelEn: 'Calculators & Billing', labelBn: 'ক্যালকুলেটর ও বিলিং' },
    { key: 'tools', labelHi: 'नोट्स, शेयर व बैकअप', labelEn: 'Daily Tools & Backup', labelBn: 'নোটস, শেয়ার ও ব্যাকআপ' }
  ];

  const visibleGroups = activeGroup === 'all' ? featureGroups : featureGroups.filter((g) => g.key === activeGroup);

  const permissionsList = isHindi
    ? [
        'स्टोरेज एक्सेस — केवल आपके द्वारा चुनी गई PDF और दस्तावेज़ फ़ाइलों को स्थानीय रूप से पढ़ने व संपादित करने के लिए।',
        'कैमरा (वैकल्पिक) — डॉक्यूमेंट स्कैनर, QR/बारकोड स्कैनर व प्रोफाइल फोटो क्रॉप करने के लिए।',
        'वाई-फ़ाई और लोकल नेटवर्क — बिना इंटरनेट के Less Share द्वारा डिवाइस-टू-डिवाइस फ़ाइल ट्रांसफर के लिए।',
        'नोटिफ़िकेशन व माइक्रोफ़ोन (वैकल्पिक) — केस डायरी/बही खाता रिमाइंडर एवं वॉयस सर्च/वॉयस एंट्री के लिए।'
      ]
    : isBengali
      ? [
          'স্টোরেজ অ্যাক্সেস — শুধুমাত্র আপনার নির্বাচিত PDF ও নথি ফাইল ডিভাইসে পড়তে ও সম্পাদনা করতে ব্যবহৃত হয়।',
          'ক্যামেরা (ঐচ্ছিক) — কেবল ডকুমেন্ট স্ক্যানার, QR/বারকোড স্ক্যানিং এবং প্রোফাইল ছবি ক্রপ করার জন্য।',
          'ওয়াই-ফাই ও লোকাল নেটওয়ার্ক — ইন্টারনেট ছাড়াই Less Share দিয়ে সরাসরি ফাইল পাঠানোর জন্য।',
          'নোটিফিকেশন ও মাইক্রোফোন (ঐচ্ছিক) — কেস ডায়েরি/বহি খাতা রিমাইন্ডার এবং ভয়েস সার্চ/ভয়েস এন্ট্রির জন্য।'
        ]
      : [
          'Storage Access — strictly used locally to open, edit, merge, and save PDFs you select.',
          'Camera (Optional) — used only for Document Scanner, QR/Barcode scanning, and profile photo framing.',
          'Wi-Fi & Local Network — used exclusively for direct offline Less Share device-to-device file transfer.',
          'Notifications & Microphone (Optional) — used for Case Diary/Payment reminders and voice search/entry.'
        ];

  const apkUrl = config.apkDownloadUrl?.trim() || 'https://github.com/lesscreation/app/releases/latest';
  const playStoreUrl = config.playStoreUrl?.trim() || DEFAULT_PLAY_STORE_URL;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-28 space-y-6 text-[#111827]">
      {/* App Selector Bar + Lifetime Pass Link (No top Back button) */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar pb-1">
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveApp('less-legal')}
            className={`px-4 py-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-all ${
              activeApp === 'less-legal'
                ? 'bg-[#1DB96E] text-white border-[#1DB96E] shadow-xs'
                : 'bg-white text-[#334155] border-slate-200 hover:border-emerald-300 hover:text-[#16A34A]'
            }`}
          >
            <img src="/icons/less-legal-app.png" alt="" className="w-5 h-5 rounded-md object-cover shrink-0" />
            <span>Less Legal</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveApp('aura')}
            className={`px-4 py-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-all ${
              activeApp === 'aura'
                ? 'bg-[#1DB96E] text-white border-[#1DB96E] shadow-xs'
                : 'bg-white text-[#334155] border-slate-200 hover:border-emerald-300 hover:text-[#16A34A]'
            }`}
          >
            <img
              src="/icons/aura-app.png"
              alt=""
              className="w-5 h-5 rounded-md object-cover shrink-0"
            />
            <span>AURA (Aug Pro : Distraction Blocker)</span>
          </button>
        </div>

        <button
          onClick={() => onNavigate('premium')}
          className="text-xs font-bold text-[#16A34A] hover:text-[#15803D] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors bg-[#ECFDF5] border border-emerald-200 px-3.5 py-2 rounded-xl"
        >
          <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
          <span>{pick('₹99 Lifetime Pass', '₹99 लाइफटाइम पास', '₹৯৯ লাইফটাইম পাস')}</span>
        </button>
      </div>

      {activeApp === 'aura' ? (
        <div className="space-y-7">
          {/* AURA Main Hero Card */}
          <section className="relative rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-[0_6px_24px_rgba(15,23,42,0.05)] space-y-6 overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#1DB96E] via-[#2563EB] to-[#1DB96E]"
            />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden flex items-center justify-center shrink-0">
                  <img
                    src="/icons/aura-app.png"
                    alt="AURA — Aug Pro : Distraction Blocker Icon"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-2">
                  <div className="inline-flex px-3 py-0.5 rounded-full bg-[#ECFDF5] text-[#16A34A] text-[11px] font-bold uppercase tracking-wider">
                    {pick(
                      'DIGITAL WELLBEING ANDROID APP • LESSCREATION',
                      'डिजिटल वेलबीइंग एंड्रॉइड ऐप • LESSCREATION',
                      'ডিজিটাল ওয়েলবিয়িং অ্যান্ড্রয়েড অ্যাপ • LESSCREATION'
                    )}
                  </div>

                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
                    AURA — Aug Pro : Distraction Blocker
                  </h1>

                  <p className="text-xs sm:text-sm text-[#475569] max-w-xl leading-relaxed">
                    {pick(
                      'Personal digital wellbeing, screen time analytics, distraction & Reels/Shorts blocker, focus timer, study schedules, and Focus Rooms — 100% Ad-Free and privacy-first.',
                      'स्क्रीन टाइम कंट्रोल, रील्स/शॉर्ट्स व डिस्ट्रैक्शन ब्लॉकिंग, फोकस टाइमर, स्टडी अलार्म, फोकस रूम्स और ऑन-डिवाइस गोपनीयता — 100% विज्ञापन-मुक्त।',
                      'স্ক্রিন টাইম কন্ট্রোল, রিলস/শর্টস ও বিভ্রান্তি ব্লকার, ফোকাস টাইমার, স্টাডি অ্যালার্ম, ফোকাস রুম এবং অন-ডিভাইস প্রাইভেসি — ১০০% বিজ্ঞাপন-মুক্ত।'
                    )}
                  </p>

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-[11px] text-[#64748B] pt-1">
                    <span className="font-mono font-bold text-[#2563EB] bg-[#E0F2FE] px-2.5 py-0.5 rounded-full">com.aurablock</span>
                    <span aria-hidden="true">•</span>
                    <span>{pick('100% Ad-Free (No AD_ID)', '100% विज्ञापन-मुक्त', '১০০% বিজ্ঞাপন-মুক্ত')}</span>
                    <span aria-hidden="true">•</span>
                    <span>Developer: LessCreation</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
                <a
                  href="https://play.google.com/store/apps/details?id=com.aurablock"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs whitespace-nowrap transition-colors"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  <span>{pick('Get it on Google Play', 'Google Play पर डाउनलोड करें', 'Google Play থেকে ডাউনলোড করুন')}</span>
                </a>

                <button
                  type="button"
                  onClick={() => onNavigate('aura-privacy')}
                  className="px-5 py-3 rounded-xl bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-slate-200 hover:border-emerald-300 text-[#111827] hover:text-[#16A34A] font-semibold text-xs inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#1DB96E] shrink-0" />
                  <span>{pick('AURA Privacy Policy', 'AURA गोपनीयता नीति', 'AURA গোপনীয়তা নীতি')}</span>
                </button>
              </div>
            </div>
          </section>

          {/* AURA Key Features Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="mod-card p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-[#1DB96E] font-bold text-sm">
                <Ban className="w-5 h-5 shrink-0" />
                <span className="font-display text-[#111827]">
                  {pick(
                    'Distraction, App, Website & Reels/Shorts Blocker',
                    'ऐप, वेबसाइट व रील्स/शॉर्ट्स ब्लॉकर',
                    'অ্যাপ, ওয়েবসাইট ও রিলস/শর্টস ব্লকার'
                  )}
                </span>
              </div>
              <ul className="space-y-2 text-xs text-[#475569] leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1DB96E] shrink-0 mt-0.5" />
                  <span>
                    {pick(
                      'Block distracting apps, custom website domains, and short-form video feeds with real-time focus shields.',
                      'विचलित करने वाले ऐप्स, कस्टम वेबसाइट डोमेन और शॉर्ट-वीडियो फ़ीड्स को रियल-टाइम फोकस शील्ड से ब्लॉक करें।',
                      'অমনোযোগী অ্যাপ, কাস্টম ওয়েবসাইট ও শর্ট-ভিডিও ফিড রিয়েল-টাইম ফোকাস শিল্ড দিয়ে ব্লক করুন।'
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1DB96E] shrink-0 mt-0.5" />
                  <span>
                    {pick(
                      'Set daily app usage caps and automatic focus schedules with DND notification silencing.',
                      'दैनिक ऐप उपयोग सीमा और DND नोटिफिकेशन साइलेंसिंग के साथ स्वचालित फोकस शेड्यूल सेट करें।',
                      'দৈনিক অ্যাপ ব্যবহারের সীমা ও DND সহ স্বয়ংক্রিয় ফোকাস সময়সূচি সেট করুন।'
                    )}
                  </span>
                </li>
              </ul>
            </div>

            <div className="mod-card p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-[#2563EB] font-bold text-sm">
                <BarChart3 className="w-5 h-5 shrink-0" />
                <span className="font-display text-[#111827]">
                  {pick(
                    'Screen Time Tracking & Usage Charts',
                    'स्क्रीन टाइम एनालिटिक्स व उपयोग चार्ट',
                    'স্ক্রিন টাইম অ্যানালিটিক্স ও ব্যবহার চার্ট'
                  )}
                </span>
              </div>
              <ul className="space-y-2 text-xs text-[#475569] leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
                  <span>
                    {pick(
                      'Inspect daily screen time breakdowns, hourly usage patterns, and app launch frequency stored strictly on-device.',
                      'दैनिक स्क्रीन टाइम विवरण, प्रति घंटा उपयोग और ऐप लॉन्च आवृत्ति को पूरी तरह अपने फ़ोन में देखें।',
                      'দৈনিক স্ক্রিন টাইম ও অ্যাপ ব্যবহারের তথ্য সম্পূর্ণ আপনার ডিভাইসেই দেখুন।'
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
                  <span>
                    {pick(
                      'Export & restore local JSON backups anytime with zero cloud surveillance.',
                      'बिना किसी क्लाउड ट्रैकिंग के कभी भी लोकल JSON बैकअप एक्सपोर्ट और रिस्टोर करें।',
                      'কোনো ক্লাউড ট্র্যাকিং ছাড়াই যেকোনো সময় লোকাল JSON ব্যাকআপ নিন এবং রিস্টোর করুন।'
                    )}
                  </span>
                </li>
              </ul>
            </div>

            <div className="mod-card p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-[#16A34A] font-bold text-sm">
                <Timer className="w-5 h-5 shrink-0" />
                <span className="font-display text-[#111827]">
                  {pick(
                    'Focus Timer, Study Alarms & XP Levels',
                    'फोकस टाइमर, स्टडी अलार्म और XP प्रगति',
                    'ফোকাস টাইমার, স্টাডি অ্যালার্ম ও XP লেভেল'
                  )}
                </span>
              </div>
              <ul className="space-y-2 text-xs text-[#475569] leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>
                    {pick(
                      'Reliable foreground Focus Timers, scheduled study reminders, and post-reboot schedule restoration.',
                      'विश्वसनीय फोरग्राउंड फोकस टाइमर, निर्धारित स्टडी रिमाइंडर और रीबूट के बाद भी शेड्यूल की सुरक्षा।',
                      'নির্ভরযোগ্য ফোকাস টাইমার, স্টাডি রিমাইন্ডার এবং ফোন রিস্টার্টের পরও স্বয়ংক্রিয় রিস্টোর।'
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>
                    {pick(
                      'Earn local XP and milestone levels as you complete distraction-free deep work blocks.',
                      'बिना भटकाव के फोकस सत्र पूरे करने पर लोकल XP और माइलस्टोन लेवल अर्जित करें।',
                      'মনোযোগ সহকারে ফোকাস সেশন সম্পন্ন করে লোকাল XP এবং নতুন লেভেল অর্জন করুন।'
                    )}
                  </span>
                </li>
              </ul>
            </div>

            <div className="mod-card p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-sky-600 font-bold text-sm">
                <Users className="w-5 h-5 shrink-0" />
                <span className="font-display text-[#111827]">
                  {pick(
                    'Focus Rooms & Zero-Keystroke Guarantee',
                    'कोलैबोरेटिव फोकस रूम्स व गोपनीयता सुरक्षा',
                    'ফোকাস রুম ও সম্পূর্ণ গোপনীয়তা সুরক্ষা'
                  )}
                </span>
              </div>
              <ul className="space-y-2 text-xs text-[#475569] leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                  <span>
                    {pick(
                      'Join or host shared Focus Rooms with theme labels, room codes, and live study session countdowns.',
                      'रूम कोड और लाइव स्टडी टाइमर के साथ साझा फोकस रूम्स में शामिल हों या होस्ट करें।',
                      'রুম কোড এবং লাইভ স্টাডি কাউন্টডাউন সহ ফোকাস রুমে যোগ দিন বা হোস্ট করুন।'
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                  <span>
                    {pick(
                      '100% Ad-Free (no AD_ID). Never reads, logs, or transmits passwords, banking info, messages, or keystrokes.',
                      '100% विज्ञापन-मुक्त। पासवर्ड, बैंकिंग जानकारी, संदेश या कीस्ट्रोक कभी नहीं पढ़ता या भेजता।',
                      '১০০% বিজ্ঞাপন-মুক্ত। পাসওয়ার্ড, ব্যাংক তথ্য, বার্তা বা কীস্ট্রোক কখনোই সংগ্রহ করে না।'
                    )}
                  </span>
                </li>
              </ul>
            </div>
          </section>

          {/* AURA Google Play Compliance & Legal Bar */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/85 flex flex-wrap items-center justify-between gap-3 text-xs shadow-2xs">
            <span className="text-[#64748B] font-medium">
              AURA (<code className="font-mono text-[#111827] font-semibold">com.aurablock</code>){' '}
              {pick('Official Legal Pages:', 'आधिकारिक विधिक पृष्ठ:', 'অফিসিয়াল আইনি পৃষ্ঠাসমূহ:')}
            </span>
            <div className="flex flex-wrap items-center gap-4 font-semibold">
              <button onClick={() => onNavigate('aura-privacy')} className="text-[#334155] hover:text-[#16A34A] cursor-pointer whitespace-nowrap">
                {pick('Privacy Policy', 'गोपनीयता नीति', 'গোপনীয়তা নীতি')}
              </button>
              <button onClick={() => onNavigate('aura-terms')} className="text-[#334155] hover:text-[#16A34A] cursor-pointer whitespace-nowrap">
                {pick('Terms & Conditions', 'नियम व शर्तें', 'শর্তাবলী')}
              </button>
              <button onClick={() => onNavigate('aura-delete-account')} className="text-red-600 hover:text-red-700 cursor-pointer whitespace-nowrap">
                {pick('Delete Account & Data', 'खाता व डेटा हटाएं', 'অ্যাকাউন্ট ও ডেটা মুছুন')}
              </button>
            </div>
          </section>
        </div>
      ) : (
        <>
      {/* Main App Card with Authentic Doordarshan-Style Blue & White Less Legal Icon */}
      <section className="relative rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-[0_6px_24px_rgba(15,23,42,0.05)] space-y-6 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#1DB96E] via-[#2563EB] to-[#1DB96E]"
        />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden flex items-center justify-center shrink-0">
              <img
                src="/icons/less-legal-app.png"
                alt="Less Legal Official Android App Logo"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-2">
              <div className="inline-flex px-3 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[11px] font-bold uppercase tracking-wider">
                {pick('OFFICIAL ANDROID APPLICATION', 'आधिकारिक एंड्रॉइड एप्लिकेशन', 'অফিসিয়াল অ্যান্ড্রয়েড অ্যাপ্লিকেশন')}
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
                Less Legal
              </h1>

              <p className="text-xs sm:text-sm text-[#475569] max-w-xl leading-relaxed">
                {pick(
                  'Complete all-in-one legal & daily utility Android suite for advocates, law students, and citizens — 14 legal services, 16 on-device PDF tools, Bahi Khata, 28-state Land Converter, Poster Hub & Drive backup.',
                  'अधिवक्ताओं, विधि छात्रों और नागरिकों के लिए संपूर्ण ऑल-इन-वन विधिक एवं दैनिक उपयोगिता ऐप — 14 विधिक सेवाएं, 16 ऑन-डिवाइस PDF टूल्स, बही खाता, भूमि कन्वर्टर, पोस्टर हब और क्लाउड बैकअप।',
                  'আইনজীবী, আইন শিক্ষার্থী ও নাগরিকদের জন্য সম্পূর্ণ অল-ইন-ওয়ান আইনি ও দৈনন্দিন অ্যান্ড্রয়েড অ্যাপ — ১৪টি আইনি সেবা, ১৬টি অন-ডিভাইস PDF টুলস, বহি খাতা, ২৮ রাজ্যের জমি কনভার্টার ও Drive ব্যাকআপ।'
                )}
              </p>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-[11px] text-[#64748B] pt-1">
                <span>{config.appVersion ? `v${config.appVersion.replace(/^v/i, '')}` : 'Official Release'}</span>
                <span aria-hidden="true">•</span>
                <span>{config.minAndroidVersion || 'Android 7.0+'}</span>
                <span aria-hidden="true">•</span>
                <span>{pick('English & हिन्दी', 'English व हिन्दी समर्थित', 'English ও বাংলা / हिन्दी')}</span>
              </div>
            </div>
          </div>

          {/* Primary Download Buttons */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
            <a
              href={playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs whitespace-nowrap transition-colors"
            >
              <ExternalLink className="w-4 h-4 shrink-0" />
              <span>{pick('Get it on Google Play', 'Google Play पर डाउनलोड करें', 'Google Play থেকে ডাউনলোড করুন')}</span>
            </a>

            <a
              href={apkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-xl bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-slate-200 hover:border-emerald-300 text-[#111827] hover:text-[#16A34A] font-semibold text-xs inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Download className="w-4 h-4 text-[#1DB96E] shrink-0" />
              <span>{pick('Direct APK Download', 'सीधा APK डाउनलोड', 'সরাসরি APK ডাউনলোড')}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Complete Organized Less Legal App Features (Clean User-Facing Only) */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#111827] tracking-tight">
              {pick(
                'Complete Less Legal App Features',
                'Less Legal App की संपूर्ण कार्यरत सुविधाएँ',
                'Less Legal App-এর সম্পূর্ণ কার্যকরী সুবিধাসমূহ'
              )}
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              {pick(
                'Explore every user-facing tool and legal utility currently active inside the Android app.',
                'ऐप में वर्तमान में उपलब्ध सभी प्रमुख टूल्स व सेवाएं श्रेणी के अनुसार देखें।',
                'অ্যান্ড্রয়েড অ্যাপের ভেতরে বর্তমানে সক্রিয় সকল টুলস এবং আইনি সেবা বিভাগ অনুযায়ী দেখুন।'
              )}
            </p>
          </div>

          <button
            onClick={() => onNavigate('features')}
            className="text-xs font-bold text-[#16A34A] hover:text-[#15803D] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{pick('Interactive Catalog', 'विस्तृत कैटलॉग', 'সম্পূর্ণ ক্যাটালগ')}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {/* Clean Single-Line Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {tabs.map((tab) => {
            const isSelected = activeGroup === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveGroup(tab.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
                  isSelected
                    ? 'bg-[#1DB96E] text-white border-[#1DB96E] shadow-xs'
                    : 'bg-white text-[#475569] border-slate-200 hover:border-emerald-300 hover:text-[#16A34A]'
                }`}
              >
                {pick(tab.labelEn, tab.labelHi, tab.labelBn)}
              </button>
            );
          })}
        </div>

        {/* Organized Feature Category Cards */}
        <div className="space-y-5">
          {visibleGroups.map((group) => {
            const GroupIcon = group.icon;
            return (
              <div
                key={group.key}
                className="mod-card p-5 sm:p-6 space-y-5"
              >
                <div className="flex items-start gap-3.5 pb-3 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] flex items-center justify-center shrink-0">
                    <GroupIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#111827]">
                      {pick(group.titleEn, group.titleHi, group.titleBn)}
                    </h3>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      {pick(group.subtitleEn, group.subtitleHi, group.subtitleBn)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {group.items.map((sub, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-4 space-y-3"
                    >
                      <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#111827]">
                        <span aria-hidden="true" className="w-[3px] h-4 rounded-full bg-[#1DB96E] shrink-0" />
                        <span>{pick(sub.headingEn, sub.headingHi, sub.headingBn)}</span>
                      </div>
                      <ul className="space-y-2 text-xs text-[#475569] leading-relaxed">
                        {(isHindi ? sub.pointsHi : isBengali ? sub.pointsBn : sub.pointsEn).map((pt, pIdx) => (
                          <li key={pIdx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#1DB96E] shrink-0 mt-0.5" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Highlight Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="mod-card p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#111827]">
            <Search className="w-4 h-4 text-[#1DB96E] shrink-0" />
            <span>{pick('Fast 4-Tab & Less Share Dock', 'कर्व्ड बॉटम नेविगेशन व क्विक टैब', 'দ্রুত ৪-ট্যাব ও Less Share ডক')}</span>
          </div>
          <p className="text-[11px] text-[#475569] leading-relaxed">
            {pick(
              'Instant switching between Home, Calculator Hub, Notes/Checklists, Profile & center Less Share button.',
              'Home, Calculator, Notes, Profile और बीच में झटपट Less Share फ्लोटिंग बटन।',
              'Home, Calculator, Notes, Profile ও মাঝে দ্রুত Less Share ফ্লোটিং বাটন।'
            )}
          </p>
        </div>

        <div className="mod-card p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#111827]">
            <BookOpen className="w-4 h-4 text-[#2563EB] shrink-0" />
            <span>{pick('Offline Hindi & Encrypted Vault', 'ऑफ़लाइन हिंदी अनुवाद व डायरी', 'অফলাইন অনুবাদ ও এনক্রিপ্টেড ভল্ট')}</span>
          </div>
          <p className="text-[11px] text-[#475569] leading-relaxed">
            {pick(
              'Instant bilingual English/हिन्दी experience with password-protected Quick Notes and Info Vault.',
              'English / हिन्दी सपोर्ट, ऑफ़लाइन हिंदी मॉडल और पासवर्ड-लॉक्ड नोट्स व Info Vault।',
              'সহজ ভাষা সাপোর্ট এবং পাসওয়ার্ড-সুরক্ষিত কুইক নোটস ও Info Vault।'
            )}
          </p>
        </div>

        <div className="mod-card p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#111827]">
            <CloudUpload className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span>{pick('Drive Cloud & Offline JSON Backup', 'Google Drive और JSON बैकअप', 'Google Drive ও অফলাইন JSON ব্যাকআপ')}</span>
          </div>
          <p className="text-[11px] text-[#475569] leading-relaxed">
            {pick(
              'Back up & restore Case Diary, Bahi Khata, Quick Notes, Invoices, QR History & Saved Judgments anytime.',
              'केस डायरी, बही खाता, नोट्स, QR इतिहास और इनवॉइस को सुरक्षित ZIP/JSON में बैकअप और रिस्टोर करें।',
              'কেস ডায়েরি, বহি খাতা, নোটস, ইনভয়েস ও QR ইতিহাস যেকোনো সময় নিরাপদ ব্যাকআপ ও রিস্টোর করুন।'
            )}
          </p>
        </div>
      </section>

      {/* System Requirements & Permissions Transparency */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="mod-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-[#1DB96E] shrink-0" />
            <h2 className="font-display text-sm sm:text-base font-bold text-[#111827]">
              {pick('System Requirements', 'सिस्टम आवश्यकताएँ (System Requirements)', 'সিস্টেম আবশ্যকতা (System Requirements)')}
            </h2>
          </div>

          <ul className="space-y-2.5 text-xs text-[#475569]">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#1DB96E] shrink-0" />
              <span>
                {config.minAndroidVersion ||
                  pick('Android 7.0 (Nougat) or higher', 'Android 7.0 (Nougat) या उससे ऊपर', 'Android 7.0 (Nougat) বা তার উপরে')}
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <HardDrive className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span>
                {pick(
                  'Lightweight storage footprint • Smartphones & Tablets',
                  'हल्का साइज • स्मार्टफ़ोन व टैबलेट समर्थित',
                  'হালকা সাইজ • স্মার্টফোন ও ট্যাবলেট সমর্থিত'
                )}
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#16A34A] shrink-0" />
              <span>
                {pick(
                  'Optional ₹99 Lifetime Ad-Free Pass (exclusively inside Android app)',
                  '₹99 आजीवन विज्ञापन-मुक्त पास (वैकल्पिक, केवल ऐप के भीतर)',
                  'ঐচ্ছিক ₹৯৯ আজীবন বিজ্ঞাপন-মুক্ত পাস (শুধুমাত্র অ্যান্ড্রয়েড অ্যাপের ভেতরে)'
                )}
              </span>
            </li>
          </ul>
        </div>

        <div className="mod-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#2563EB] shrink-0" />
            <h2 className="font-display text-sm sm:text-base font-bold text-[#111827]">
              {pick(
                'App Permissions & Privacy Transparency',
                'ऐप अनुमतियाँ एवं गोपनीयता पारदर्शिता',
                'অ্যাপ অনুমতি ও গোপনীয়তা স্বচ্ছতা'
              )}
            </h2>
          </div>

          <ul className="space-y-2.5 text-xs text-[#475569] leading-relaxed">
            {permissionsList.map((perm, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-[#1DB96E] font-bold mt-0.5">•</span>
                <span>{perm}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* App Legal & Account Compliance Links */}
      <section className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/85 flex flex-wrap items-center justify-between gap-3 text-xs shadow-2xs">
        <span className="text-[#64748B] font-medium">
          {pick('App Compliance & Policy Links:', 'ऐप अनुपालन एवं सहायता लिंक:', 'অ্যাপ নীতিমালা ও সহায়তা লিংক:')}
        </span>
        <div className="flex flex-wrap items-center gap-4 font-semibold">
          <button onClick={() => onNavigate('app-privacy')} className="text-[#334155] hover:text-[#16A34A] cursor-pointer whitespace-nowrap">
            {pick('App Privacy Policy', 'ऐप गोपनीयता नीति', 'অ্যাপ গোপনীয়তা নীতি')}
          </button>
          <button onClick={() => onNavigate('refund')} className="text-[#334155] hover:text-[#16A34A] cursor-pointer whitespace-nowrap">
            {pick('₹99 Refund Policy', '₹99 रिफंड नीति', '₹৯৯ রিফান্ড নীতি')}
          </button>
          <button onClick={() => onNavigate('app-delete-account')} className="text-red-600 hover:text-red-700 cursor-pointer whitespace-nowrap">
            {pick('Delete Account & Data', 'डेटा हटाएं', 'অ্যাকাউন্ট ও ডেটা মুছুন')}
          </button>
        </div>
      </section>
        </>
      )}
    </div>
  );
};
