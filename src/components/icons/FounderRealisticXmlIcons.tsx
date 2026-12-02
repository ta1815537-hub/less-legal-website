import React from 'react';

interface EmblemProps {
  className?: string;
}

export const XmlGoldAdvocateCrest: React.FC<EmblemProps> = ({ className = 'w-6 h-6' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="f-crest-gold" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FDE68A" />
        <stop offset="45%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#92400E" />
      </linearGradient>
      <linearGradient id="f-crest-core" x1="12" y1="10" x2="36" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1DB96E" />
        <stop offset="100%" stopColor="#065F46" />
      </linearGradient>
    </defs>
    <path d="M24 3L7 10.5V23.2C7 34.4 14.3 43.2 24 46C33.7 43.2 41 34.4 41 23.2V10.5L24 3Z" fill="url(#f-crest-gold)" />
    <path d="M24 6.5L10.5 12.5V23.2C10.5 32.2 16.3 39.6 24 42.1C31.7 39.6 37.5 32.2 37.5 23.2V12.5L24 6.5Z" fill="url(#f-crest-core)" />
    <rect x="23" y="14" width="2" height="19" rx="1" fill="#FEF3C7" />
    <rect x="17" y="31.5" width="14" height="2.4" rx="1.2" fill="#FEF3C7" />
    <rect x="14" y="16.8" width="20" height="2" rx="1" fill="#FDE68A" />
    <path d="M16.5 18.8L13 26.5H20L16.5 18.8Z" fill="#FEF3C7" fillOpacity="0.3" stroke="#FEF3C7" strokeWidth="1.2" />
    <path d="M31.5 18.8L28 26.5H35L31.5 18.8Z" fill="#FEF3C7" fillOpacity="0.3" stroke="#FEF3C7" strokeWidth="1.2" />
  </svg>
);

export const XmlGoldQuotationEmblem: React.FC<EmblemProps> = ({ className = 'w-6 h-6' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="f-quote-gold" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="50%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="32" height="32" rx="9" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="1.5" />
    <path d="M9.5 11.5H16V18C16 21.3 14.1 23.6 10.6 24.7L9.4 22.5C11.4 21.8 12.5 20.6 12.8 18.7H9.5V11.5Z" fill="url(#f-quote-gold)" />
    <path d="M19.8 11.5H26.3V18C26.3 21.3 24.4 23.6 20.9 24.7L19.7 22.5C21.7 21.8 22.8 20.6 23.1 18.7H19.8V11.5Z" fill="url(#f-quote-gold)" />
  </svg>
);

export const XmlRealisticBookEmblem: React.FC<EmblemProps> = ({ className = 'w-5 h-5' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path d="M4 6.5C4 5.4 4.9 4.5 6 4.5C9.5 4.5 13.1 5.7 15.5 7.5V26C13.1 24.5 9.5 23.5 6 23.5C4.9 23.5 4 22.6 4 21.5V6.5Z" fill="#FFFFFF" fillOpacity="0.95" />
    <path d="M28 6.5C28 5.4 27.1 4.5 26 4.5C22.5 4.5 18.9 5.7 16.5 7.5V26C18.9 24.5 22.5 23.5 26 23.5C27.1 23.5 28 22.6 28 21.5V6.5Z" fill="#D1FAE5" />
    <path d="M7.5 10.5H12.5M7.5 14.5H12.5M7.5 18.5H11" stroke="#16A34A" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M19.5 10.5H24.5M19.5 14.5H24.5M19.5 18.5H23" stroke="#065F46" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const XmlRealisticShieldVaultEmblem: React.FC<EmblemProps> = ({ className = 'w-5 h-5' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="f-sv-grad" x1="5" y1="3" x2="27" y2="29" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1DB96E" />
        <stop offset="100%" stopColor="#0D9488" />
      </linearGradient>
    </defs>
    <path d="M16 3L5.5 7.4V15.4C5.5 22.2 10 27.7 16 29.4C22 27.7 26.5 22.2 26.5 15.4V7.4L16 3Z" fill="url(#f-sv-grad)" />
    <path d="M16 6.2L8.5 9.3V15.4C8.5 20.5 11.7 24.7 16 26.2C20.3 24.7 23.5 20.5 23.5 15.4V9.3L16 6.2Z" fill="#FFFFFF" fillOpacity="0.16" />
    <path d="M12.2 16L14.8 18.6L20.2 13.2" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const XmlRealisticScalesEmblem: React.FC<EmblemProps> = ({ className = 'w-9 h-9' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="f-sc-bg" x1="2" y1="2" x2="42" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FEF3C7" />
        <stop offset="100%" stopColor="#ECFDF5" />
      </linearGradient>
      <linearGradient id="f-sc-gold" x1="10" y1="8" x2="34" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="55%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#92400E" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="40" height="40" rx="12" fill="url(#f-sc-bg)" stroke="#FDE68A" strokeWidth="1.5" />
    <rect x="20.7" y="10" width="2.6" height="22" rx="1.3" fill="url(#f-sc-gold)" />
    <rect x="13" y="30.5" width="18" height="3" rx="1.5" fill="url(#f-sc-gold)" />
    <rect x="10" y="13" width="24" height="2.4" rx="1.2" fill="url(#f-sc-gold)" />
    <circle cx="22" cy="10.2" r="2.2" fill="#B45309" />
    <path d="M12.8 15.4L8.6 24.5H17L12.8 15.4Z" fill="#FDE68A" fillOpacity="0.45" stroke="#B45309" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M8 24.5C8 26.7 10.1 28.2 12.8 28.2C15.5 28.2 17.6 26.7 17.6 24.5H8Z" fill="url(#f-sc-gold)" />
    <path d="M31.2 15.4L27 24.5H35.4L31.2 15.4Z" fill="#FDE68A" fillOpacity="0.45" stroke="#B45309" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M26.4 24.5C26.4 26.7 28.5 28.2 31.2 28.2C33.9 28.2 36 26.7 36 24.5H26.4Z" fill="url(#f-sc-gold)" />
  </svg>
);

export const XmlRealisticRibbonSealEmblem: React.FC<EmblemProps> = ({ className = 'w-9 h-9' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="f-rb-em" x1="8" y1="6" x2="36" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1DB96E" />
        <stop offset="100%" stopColor="#047857" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="40" height="40" rx="12" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="1.5" />
    <path d="M16 27V38L22 35L28 38V27" fill="#D97706" />
    <circle cx="22" cy="18.5" r="10.5" fill="url(#f-rb-em)" stroke="#FDE68A" strokeWidth="2" />
    <path d="M17.5 18.8L20.5 21.8L26.8 15.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const XmlRealisticCheckSealIcon: React.FC<EmblemProps> = ({ className = 'w-5 h-5' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="f-cs-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1DB96E" />
        <stop offset="100%" stopColor="#15803D" />
      </linearGradient>
    </defs>
    <circle cx="12" cy="12" r="10" fill="url(#f-cs-grad)" />
    <circle cx="12" cy="12" r="8" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="1" />
    <path d="M8.2 12.3L10.7 14.8L16 9.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const XmlRealisticAmberNoticeEmblem: React.FC<EmblemProps> = ({ className = 'w-6 h-6' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="f-an-grad" x1="4" y1="3" x2="24" y2="25" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
    </defs>
    <path d="M14 2.5L4.5 6.4V13.8C4.5 19.6 8.5 24.4 14 26C19.5 24.4 23.5 19.6 23.5 13.8V6.4L14 2.5Z" fill="url(#f-an-grad)" />
    <rect x="12.8" y="8.2" width="2.4" height="2.4" rx="1.2" fill="#FFFFFF" />
    <rect x="12.8" y="12.2" width="2.4" height="7.5" rx="1.2" fill="#FFFFFF" />
  </svg>
);

export const XmlRealisticCompassEmblem: React.FC<EmblemProps> = ({ className = 'w-9 h-9' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="f-cp-blue" x1="4" y1="4" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#0284C7" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="40" height="40" rx="12" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.5" />
    <circle cx="22" cy="22" r="12" fill="url(#f-cp-blue)" />
    <circle cx="22" cy="22" r="9.5" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.2" />
    <polygon points="27.5,16.5 23.8,23.8 16.5,27.5 20.2,20.2" fill="#FEF3C7" />
    <polygon points="27.5,16.5 23.8,23.8 20.2,20.2" fill="#F59E0B" />
    <circle cx="22" cy="22" r="1.8" fill="#1E3A8A" />
  </svg>
);

export const XmlRealisticWaxSealEmblem: React.FC<EmblemProps> = ({ className = 'w-12 h-12' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="f-wax-gold" x1="6" y1="6" x2="46" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FDE68A" />
        <stop offset="45%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#78350F" />
      </linearGradient>
    </defs>
    <path
      d="M26 4L30.5 7.5L36.2 6.8L38.3 12.1L43.5 14.9L42.3 20.5L45.6 25.2L41.8 29.6L41.5 35.4L36 37.2L32.8 42L27.2 40.4L21.8 42.5L18.1 38L12.4 37.1L11.6 31.4L7.4 27.3L10.3 22.3L8.6 16.8L13.5 13.7L15.1 8.1L20.8 8.3L26 4Z"
      fill="url(#f-wax-gold)"
    />
    <circle cx="26" cy="24.5" r="12.5" fill="#065F46" stroke="#FEF3C7" strokeWidth="1.6" />
    <rect x="25" y="16.5" width="2" height="14" rx="1" fill="#FEF3C7" />
    <rect x="20.5" y="29" width="11" height="2" rx="1" fill="#FEF3C7" />
    <rect x="18.5" y="18.5" width="15" height="1.8" rx="0.9" fill="#FDE68A" />
  </svg>
);

export const XmlRealisticPillarTimelineEmblem: React.FC<EmblemProps> = ({ className = 'w-9 h-9' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="f-pl-grad" x1="8" y1="8" x2="36" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1DB96E" />
        <stop offset="100%" stopColor="#0D9488" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="40" height="40" rx="12" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="1.5" />
    <polygon points="22,9 10,16 34,16" fill="url(#f-pl-grad)" />
    <rect x="12.5" y="17.5" width="3.5" height="12.5" rx="1" fill="#16A34A" />
    <rect x="20.2" y="17.5" width="3.5" height="12.5" rx="1" fill="#0D9488" />
    <rect x="28" y="17.5" width="3.5" height="12.5" rx="1" fill="#16A34A" />
    <rect x="10" y="31.5" width="24" height="3.2" rx="1.4" fill="url(#f-pl-grad)" />
  </svg>
);

export const XmlRealisticAdvocateBadgeEmblem: React.FC<EmblemProps> = ({ className = 'w-11 h-11' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
    <circle cx="22" cy="22" r="20" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.8" />
    <circle cx="22" cy="17" r="5.5" fill="#1E293B" />
    <path d="M12.5 32.5C12.5 26.8 16.8 24 22 24C27.2 24 31.5 26.8 31.5 32.5H12.5Z" fill="#0F172A" />
    <path d="M19.5 24.3L22 29.5L24.5 24.3H19.5Z" fill="#FFFFFF" />
  </svg>
);

export const XmlRealisticBrandCrestEmblem: React.FC<EmblemProps> = ({ className = 'w-11 h-11' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="f-bc-grad" x1="6" y1="6" x2="38" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1DB96E" />
        <stop offset="100%" stopColor="#047857" />
      </linearGradient>
    </defs>
    <rect x="3" y="3" width="38" height="38" rx="12" fill="url(#f-bc-grad)" />
    <path d="M15 13V28H29V24.5H19V13H15Z" fill="#FFFFFF" />
    <circle cx="28.5" cy="15.5" r="3.2" fill="#FDE68A" />
  </svg>
);

export const XmlRealisticLegalAppEmblem: React.FC<EmblemProps> = ({ className = 'w-11 h-11' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="f-la-grad" x1="4" y1="4" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#0EA5E9" />
      </linearGradient>
    </defs>
    <rect x="3" y="3" width="38" height="38" rx="12" fill="url(#f-la-grad)" />
    <rect x="21" y="11" width="2" height="19" rx="1" fill="#FFFFFF" />
    <rect x="14.5" y="28.5" width="15" height="2.4" rx="1.2" fill="#FFFFFF" />
    <rect x="12" y="13.5" width="20" height="2" rx="1" fill="#E0F2FE" />
    <path d="M14.5 15.5L11.5 22.5H17.5L14.5 15.5Z" fill="#FFFFFF" fillOpacity="0.28" stroke="#FFFFFF" strokeWidth="1.2" />
    <path d="M29.5 15.5L26.5 22.5H32.5L29.5 15.5Z" fill="#FFFFFF" fillOpacity="0.28" stroke="#FFFFFF" strokeWidth="1.2" />
  </svg>
);
