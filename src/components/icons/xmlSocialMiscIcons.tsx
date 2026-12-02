import React from 'react';
import { makeXmlIcon } from './xmlNavUiIcons';

export const Mail = makeXmlIcon(() => (
  <path d="M4 5.5A1.5 1.5 0 0 0 2.5 7v10A1.5 1.5 0 0 0 4 18.5h16a1.5 1.5 0 0 0 1.5-1.5V7A1.5 1.5 0 0 0 20 5.5Zm0 2.2 8 4.9 8-4.9v1.9l-8 4.9-8-4.9Z" />
));

export const Phone = makeXmlIcon(() => (
  <path d="M6.6 3.5a1.5 1.5 0 0 1 1.4.9l1.3 3.2a1.4 1.4 0 0 1-.3 1.5l-1.7 1.7a12.4 12.4 0 0 0 5.9 5.9l1.7-1.7a1.4 1.4 0 0 1 1.5-.3l3.2 1.3a1.5 1.5 0 0 1 .9 1.4V20a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 2.5 5.1 1.5 1.5 0 0 1 4 3.5Z" />
));

export const Send = makeXmlIcon(() => (
  <path d="M3.2 4.2 21 12 3.2 19.8l1.6-6.2 9.4-1.6-9.4-1.6Z" />
));

export const Share2 = makeXmlIcon(() => (
  <>
    <circle cx="17.5" cy="5.5" r="2.8" />
    <circle cx="6.5" cy="12" r="2.8" />
    <circle cx="17.5" cy="18.5" r="2.8" />
    <polygon points="8.6,10.2 15.8,6 16.8,7.7 9.6,11.9" />
    <polygon points="9.6,12.1 16.8,16.3 15.8,18 8.6,13.8" />
  </>
));

export const MessageCircle = makeXmlIcon(() => (
  <path d="M12 3.2A8.8 8.8 0 0 0 4.3 16.2L3 20.8l4.7-1.2A8.8 8.8 0 1 0 12 3.2Zm-3.8 7.6h7.6v2H8.2Zm0 3.2h5.2v2H8.2Z" />
));

export const MessageSquare = makeXmlIcon(() => (
  <path d="M4.5 3.5h15A1.5 1.5 0 0 1 21 5v11a1.5 1.5 0 0 1-1.5 1.5H8L3.5 21V5A1.5 1.5 0 0 1 4.5 3.5Z" />
));

export const Headphones = makeXmlIcon(() => (
  <path d="M12 3.5a8.5 8.5 0 0 0-8.5 8.5v5.5A2.5 2.5 0 0 0 6 20h2.5v-6.5H5.8V12a6.2 6.2 0 0 1 12.4 0v1.5h-2.7V20H18a2.5 2.5 0 0 0 2.5-2.5V12A8.5 8.5 0 0 0 12 3.5Z" />
));

export const Globe = makeXmlIcon(() => (
  <path d="M12 2.5A9.5 9.5 0 1 0 21.5 12 9.5 9.5 0 0 0 12 2.5Zm6.8 6h-3.1a12.5 12.5 0 0 0-1.5-3.4 7.5 7.5 0 0 1 4.6 3.4ZM12 4.6a10.4 10.4 0 0 1 1.8 3.9h-3.6A10.4 10.4 0 0 1 12 4.6ZM4.8 14a7.6 7.6 0 0 1 0-4h3.3a15 15 0 0 0 0 4Zm.4 1.5h3.1a12.5 12.5 0 0 0 1.5 3.4 7.5 7.5 0 0 1-4.6-3.4ZM8.3 8.5H5.2a7.5 7.5 0 0 1 4.6-3.4 12.5 12.5 0 0 0-1.5 3.4Zm3.7 10.9a10.4 10.4 0 0 1-1.8-3.9h3.6a10.4 10.4 0 0 1-1.8 3.9Zm2.1-5.4H9.9a13 13 0 0 1 0-4h4.2a13 13 0 0 1 0 4Zm.1 4.9a12.5 12.5 0 0 0 1.5-3.4h3.1a7.5 7.5 0 0 1-4.6 3.4ZM15.9 14a15 15 0 0 0 0-4h3.3a7.6 7.6 0 0 1 0 4Z" />
));

export const Facebook = makeXmlIcon(() => (
  <path d="M14.5 21.5v-8h2.6l.4-3.1h-3V8.5c0-.9.3-1.5 1.6-1.5h1.6V4.2c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.2H8.8v3.1h2.5v8Z" />
));

export const Instagram = makeXmlIcon(() => (
  <>
    <path d="M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3Zm0 2.2A2.3 2.3 0 0 0 5.2 7.5v9a2.3 2.3 0 0 0 2.3 2.3h9a2.3 2.3 0 0 0 2.3-2.3v-9a2.3 2.3 0 0 0-2.3-2.3Z" />
    <circle cx="12" cy="12" r="3.6" fillOpacity="0.28" />
    <path d="M12 8.2a3.8 3.8 0 1 0 3.8 3.8A3.8 3.8 0 0 0 12 8.2Zm0 5.6a1.8 1.8 0 1 1 1.8-1.8 1.8 1.8 0 0 1-1.8 1.8Z" />
    <circle cx="16.4" cy="7.6" r="1.1" />
  </>
));

export const Youtube = makeXmlIcon(() => (
  <>
    <rect x="2.2" y="5.2" width="19.6" height="13.6" rx="4" />
    <polygon points="10,9 16,12 10,15" fill="#FFFFFF" />
  </>
));

export const Download = makeXmlIcon(() => (
  <>
    <polygon points="10.75,3.5 13.25,3.5 13.25,11.6 16.8,8.1 18.5,9.8 12,16.3 5.5,9.8 7.2,8.1 10.75,11.6" />
    <rect x="4" y="17.8" width="16" height="2.6" rx="1" />
  </>
));

export const Upload = makeXmlIcon(() => (
  <>
    <polygon points="10.75,16.3 13.25,16.3 13.25,8.2 16.8,11.7 18.5,10 12,3.5 5.5,10 7.2,11.7 10.75,8.2" />
    <rect x="4" y="17.8" width="16" height="2.6" rx="1" />
  </>
));

export const Cloud = makeXmlIcon(() => (
  <path d="M18.2 10.2A5.8 5.8 0 0 0 7.1 8.6a4.5 4.5 0 0 0 .4 8.9h10.5a3.7 3.7 0 0 0 .2-7.3Z" />
));

export const CloudUpload = makeXmlIcon(() => (
  <>
    <path fillOpacity="0.28" d="M18.2 10.2A5.8 5.8 0 0 0 7.1 8.6a4.5 4.5 0 0 0 .4 8.9h10.5a3.7 3.7 0 0 0 .2-7.3Z" />
    <polygon points="11,17.5 13,17.5 13,12.5 15.5,15 16.9,13.6 12,8.7 7.1,13.6 8.5,15 11,12.5" />
  </>
));

export const UploadCloud = CloudUpload;

export const Database = makeXmlIcon(() => (
  <>
    <ellipse cx="12" cy="5.8" rx="7.5" ry="2.6" />
    <path d="M4.5 9v3.6c0 1.4 3.4 2.6 7.5 2.6s7.5-1.2 7.5-2.6V9c-1.8 1-4.5 1.5-7.5 1.5S6.3 10 4.5 9Z" fillOpacity="0.7" />
    <path d="M4.5 14.8v3.6c0 1.4 3.4 2.6 7.5 2.6s7.5-1.2 7.5-2.6v-3.6c-1.8 1-4.5 1.5-7.5 1.5s-5.7-.5-7.5-1.5Z" />
  </>
));

export const Server = makeXmlIcon(() => (
  <>
    <rect x="3" y="4" width="18" height="6.8" rx="1.6" />
    <rect x="3" y="13.2" width="18" height="6.8" rx="1.6" fillOpacity="0.75" />
    <circle cx="6.5" cy="7.4" r="1.2" fill="#FFFFFF" />
    <circle cx="6.5" cy="16.6" r="1.2" fill="#FFFFFF" />
  </>
));

export const HardDrive = makeXmlIcon(() => (
  <>
    <path d="M5.5 4.5h13l2.5 8.5v5.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5V13Z" />
    <rect x="6" y="14.5" width="7" height="2.2" rx="1" fill="#FFFFFF" />
    <circle cx="17.2" cy="15.6" r="1.2" fill="#FFFFFF" />
  </>
));

export const Smartphone = makeXmlIcon(() => (
  <>
    <rect x="6.5" y="2.5" width="11" height="19" rx="2" />
    <rect x="8.3" y="5" width="7.4" height="12.5" rx="0.6" fill="#FFFFFF" fillOpacity="0.28" />
    <circle cx="12" cy="19.3" r="1" fill="#FFFFFF" />
  </>
));

export const Laptop = makeXmlIcon(() => (
  <>
    <rect x="4" y="4.5" width="16" height="11" rx="1.5" />
    <rect x="2" y="16.5" width="20" height="2.6" rx="1" />
  </>
));

export const Wifi = makeXmlIcon(() => (
  <>
    <path d="M12 5C7.6 5 3.7 6.8 1.5 9.6l1.9 1.9C5.3 9.2 8.5 7.8 12 7.8s6.7 1.4 8.6 3.7l1.9-1.9C20.3 6.8 16.4 5 12 5Z" />
    <path d="M12 10.2c-2.7 0-5.1 1.1-6.8 2.9l1.9 1.9c1.2-1.3 3-2.1 4.9-2.1s3.7.8 4.9 2.1l1.9-1.9c-1.7-1.8-4.1-2.9-6.8-2.9Z" />
    <circle cx="12" cy="17.8" r="2" />
  </>
));

export const Cpu = makeXmlIcon(() => (
  <>
    <rect x="6.5" y="6.5" width="11" height="11" rx="1.8" />
    <rect x="9.5" y="9.5" width="5" height="5" rx="0.8" fill="#FFFFFF" fillOpacity="0.35" />
    <path d="M9 3h2v2.5H9Zm4 0h2v2.5h-2ZM9 18.5h2V21H9Zm4 0h2V21h-2ZM3 9h2.5v2H3Zm0 4h2.5v2H3Zm15.5-4H21v2h-2.5Zm0 4H21v2h-2.5Z" />
  </>
));

export const Wrench = makeXmlIcon(() => (
  <path d="M20.5 7.5a5 5 0 0 1-6.9 4.6l-7.2 7.2a1.8 1.8 0 0 1-2.5-2.5l7.2-7.2a5 5 0 0 1 6.7-6.4l-2.8 2.8 2.1 2.1 2.8-2.8a5 5 0 0 1 .6 2.2Z" />
));

export const Mic = makeXmlIcon(() => (
  <>
    <rect x="9" y="3" width="6" height="10.5" rx="3" />
    <path d="M5.5 11.5h2a4.5 4.5 0 0 0 9 0h2a6.5 6.5 0 0 1-5.5 6.4V20.5h3v2H8v-2h3v-2.6a6.5 6.5 0 0 1-5.5-6.4Z" />
  </>
));

export const Play = makeXmlIcon(() => (
  <polygon points="7,4.5 19.5,12 7,19.5" />
));

export const Pause = makeXmlIcon(() => (
  <>
    <rect x="6" y="4.5" width="4.2" height="15" rx="1" />
    <rect x="13.8" y="4.5" width="4.2" height="15" rx="1" />
  </>
));

export const Film = makeXmlIcon(() => (
  <path d="M4.5 4A1.5 1.5 0 0 0 3 5.5v13A1.5 1.5 0 0 0 4.5 20h15a1.5 1.5 0 0 0 1.5-1.5v-13A1.5 1.5 0 0 0 19.5 4Zm1 2.5h2.2V9H5.5Zm10.8 0h2.2V9h-2.2ZM5.5 10.8h2.2v2.4H5.5Zm10.8 0h2.2v2.4h-2.2ZM5.5 15h2.2v2.5H5.5Zm10.8 0h2.2v2.5h-2.2Z" />
));

export const Palette = makeXmlIcon(() => (
  <path d="M12 3a9 9 0 0 0 0 18c1.1 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.1 0-.9.8-1.7 1.8-1.7H17a4 4 0 0 0 4-4c0-4.5-4-8.2-9-8.2ZM7.5 12a1.4 1.4 0 1 1 1.4-1.4A1.4 1.4 0 0 1 7.5 12Zm2.8-3.8a1.4 1.4 0 1 1 1.4-1.4 1.4 1.4 0 0 1-1.4 1.4Zm4.4 0a1.4 1.4 0 1 1 1.4-1.4 1.4 1.4 0 0 1-1.4 1.4Zm2.6 3.5a1.4 1.4 0 1 1 1.4-1.4 1.4 1.4 0 0 1-1.4 1.4Z" />
));

export const BarChart3 = makeXmlIcon(() => (
  <>
    <rect x="4" y="11" width="3.8" height="9" rx="1" />
    <rect x="10.1" y="5" width="3.8" height="15" rx="1" />
    <rect x="16.2" y="8.5" width="3.8" height="11.5" rx="1" />
  </>
));

export const Gauge = makeXmlIcon(() => (
  <>
    <path fillOpacity="0.25" d="M12 4.5a9 9 0 0 0-9 9c0 2 .6 3.8 1.7 5.3h14.6A8.9 8.9 0 0 0 21 13.5a9 9 0 0 0-9-9Z" />
    <path d="M12 4.5a9 9 0 0 0-9 9c0 2 .6 3.8 1.7 5.3l2-1.5A6.6 6.6 0 0 1 5.5 13.5a6.5 6.5 0 0 1 13 0 6.6 6.6 0 0 1-1.2 3.8l2 1.5A8.9 8.9 0 0 0 21 13.5a9 9 0 0 0-9-9Zm-.8 9.8 4.4-4.4 1.4 1.4-4.4 4.4a1.8 1.8 0 1 1-1.4-1.4Z" />
  </>
));

export const Target = makeXmlIcon(() => (
  <>
    <circle cx="12" cy="12" r="9.5" fillOpacity="0.2" />
    <circle cx="12" cy="12" r="5.5" fillOpacity="0.38" />
    <circle cx="12" cy="12" r="2.3" />
  </>
));

export const Compass = makeXmlIcon(() => (
  <>
    <circle cx="12" cy="12" r="9.5" fillOpacity="0.22" />
    <polygon points="15.8,8.2 10.6,10.6 8.2,15.8 13.4,13.4" />
  </>
));

export const MapPin = makeXmlIcon(() => (
  <path d="M12 2.5A6.8 6.8 0 0 0 5.2 9.3c0 4.9 6.8 12.2 6.8 12.2s6.8-7.3 6.8-12.2A6.8 6.8 0 0 0 12 2.5Zm0 9.4a2.6 2.6 0 1 1 2.6-2.6 2.6 2.6 0 0 1-2.6 2.6Z" />
));

export const Lightbulb = makeXmlIcon(() => (
  <>
    <path d="M12 3a6.5 6.5 0 0 0-4.3 11.4c.7.6 1.1 1.4 1.3 2.1h6c.2-.7.6-1.5 1.3-2.1A6.5 6.5 0 0 0 12 3Z" />
    <rect x="9" y="17.8" width="6" height="1.8" rx="0.8" />
    <rect x="10" y="20.4" width="4" height="1.6" rx="0.8" />
  </>
));

export const Briefcase = makeXmlIcon(() => (
  <>
    <path d="M8.5 4h7a1.5 1.5 0 0 1 1.5 1.5V7h2.5A1.5 1.5 0 0 1 21 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-10A1.5 1.5 0 0 1 4.5 7H7V5.5A1.5 1.5 0 0 1 8.5 4Zm.8 3h5.4V5.8H9.3Z" />
  </>
));

export const Award = makeXmlIcon(() => (
  <>
    <circle cx="12" cy="9" r="5.8" />
    <polygon fillOpacity="0.7" points="8.5,14 7,21.5 12,18.8 17,21.5 15.5,14" />
  </>
));

export const BadgeCheck = makeXmlIcon(() => (
  <>
    <path d="m12 2.4 2.4 1.7 2.9-.3 1 2.7 2.5 1.4-.6 2.8 1.5 2.4-2 2-.2 2.9-2.8.8-1.6 2.4-2.8-.8-2.8.8-1.6-2.4-2.8-.8-.2-2.9-2-2 1.5-2.4-.6-2.8 2.5-1.4 1-2.7 2.9.3Z" />
    <polygon points="10.6,15.4 7.4,12.2 8.8,10.8 10.6,12.6 15.2,8 16.6,9.4" fill="#FFFFFF" />
  </>
));

export const Crown = makeXmlIcon(() => (
  <path d="M3.5 17.5 2.5 7.5l5.2 4.2L12 5l4.3 6.7 5.2-4.2-1 10Zm1 1.8h15v2h-15Z" />
));

export const Star = makeXmlIcon(() => (
  <polygon points="12,2.8 14.9,8.7 21.4,9.6 16.7,14.2 17.8,20.7 12,17.6 6.2,20.7 7.3,14.2 2.6,9.6 9.1,8.7" />
));

export const Heart = makeXmlIcon(() => (
  <path d="M12 20.5s-7.5-4.7-9.2-9.2A5.3 5.3 0 0 1 12 6.2a5.3 5.3 0 0 1 9.2 5.1c-1.7 4.5-9.2 9.2-9.2 9.2Z" />
));

export const HeartHandshake = Heart;

export const ThumbsUp = makeXmlIcon(() => (
  <path d="M4 10.5h3.2v9.5H4a1 1 0 0 1-1-1v-7.5a1 1 0 0 1 1-1Zm5.2-.5 3.6-6.2c.5-.8 1.8-.5 1.8.5v4.5h4.6a1.8 1.8 0 0 1 1.8 2.1l-1.2 7.5A2 2 0 0 1 17.8 20H9.2Z" />
));

export const ThumbsDown = makeXmlIcon(() => (
  <path d="M20 13.5h-3.2V4H20a1 1 0 0 1 1 1v7.5a1 1 0 0 1-1 1Zm-5.2.5-3.6 6.2c-.5.8-1.8.5-1.8-.5v-4.5H4.8A1.8 1.8 0 0 1 3 13.1l1.2-7.5A2 2 0 0 1 6.2 4h8.6Z" />
));

export const Flame = makeXmlIcon(() => (
  <path d="M12.8 2.8c.2 3.2-2.2 5.2-3.4 7.1-.7 1.1-.9 2.3-.4 3.4-.9-.5-1.4-1.4-1.5-2.4A6.7 6.7 0 0 0 5.5 15a6.5 6.5 0 0 0 13 0c0-4.4-2.8-8.7-5.7-12.2Z" />
));

export const Zap = makeXmlIcon(() => (
  <polygon points="13.2,2.5 4.8,13.5 11.4,13.5 10.2,21.5 19.2,10.2 12.6,10.2" />
));

export const WhatsApp = makeXmlIcon(() => (
  <path d="M17.472 14.382c-.301-.15-1.78-.878-2.056-.978-.276-.1-.476-.15-.677.15-.2.301-.777.978-.953 1.179-.175.2-.351.226-.652.075s-1.272-.469-2.423-1.496c-.896-.799-1.501-1.787-1.677-2.088-.175-.301-.019-.464.132-.614.136-.135.301-.351.451-.527.15-.176.2-.301.301-.502.1-.2.05-.376-.025-.526-.075-.15-.677-1.631-.928-2.233-.244-.587-.492-.507-.677-.517-.175-.009-.376-.011-.577-.011s-.527.075-.802.376c-.276.301-1.053 1.03-1.053 2.511s1.078 2.912 1.229 3.113c.15.2 2.122 3.24 5.141 4.544.718.31 1.279.495 1.716.634.721.229 1.377.197 1.895.12.577-.087 1.78-.727 2.03-1.43.251-.702.251-1.304.176-1.43-.075-.125-.276-.201-.577-.351zM12.04 2C6.52 2 2.03 6.49 2.03 12.01c0 1.76.46 3.48 1.33 5l-1.41 5.16 5.28-1.38a9.96 9.96 0 0 0 4.81 1.23h.01c5.52 0 10.01-4.49 10.01-10.01 0-2.67-1.04-5.19-2.93-7.08A9.94 9.94 0 0 0 12.04 2zm0 18.31h-.01a8.3 8.3 0 0 1-4.23-1.16l-.3-.18-3.14.82.84-3.06-.2-.31a8.3 8.3 0 1 1 7.04 3.89z" />
));

export const UserPlus = makeXmlIcon(() => (
  <>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <line x1="19" y1="8" x2="19" y2="14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <line x1="22" y1="11" x2="16" y2="11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </>
));

// Official Facebook / Meta Style Blue Scalloped Verified Seal
export const FacebookBlueVerifiedBadge: React.FC<{ className?: string; title?: string }> = ({
  className = 'w-4 h-4',
  title = 'Official Verified',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={`inline-block shrink-0 ${className}`}
    role="img"
    aria-label={title}
  >
    <path
      d="M20.9 12Q23.4 15.05 19.7 16.45Q20.3 20.3 16.45 19.7Q15.05 23.4 12 20.9Q8.95 23.4 7.55 19.7Q3.7 20.3 4.3 16.45Q0.6 15.05 3.1 12Q0.6 8.95 4.3 7.55Q3.7 3.7 7.55 4.3Q8.95 0.6 12 3.1Q15.05 0.6 16.45 4.3Q20.3 3.7 19.7 7.55Q23.4 8.95 20.9 12Z"
      fill="#1877F2"
    />
    <path
      d="M10.15 15.45L6.85 12.15L8.25 10.75L10.15 12.65L15.75 7.05L17.15 8.45L10.15 15.45Z"
      fill="#FFFFFF"
    />
  </svg>
);

// Non-AI authentic replacements for legacy Sparkles & Bot identifiers
export const Sparkles = BadgeCheck;
export const Bot = Cpu;
