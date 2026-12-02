import React from 'react';

export interface XmlIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
}

export const makeXmlIcon = (
  renderPaths: () => React.ReactNode,
  defaultViewBox = '0 0 24 24'
): React.FC<XmlIconProps> => {
  return ({ className = 'w-4 h-4', size, width, height, ...rest }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={defaultViewBox}
      fill="currentColor"
      width={size ?? width}
      height={size ?? height}
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {renderPaths()}
    </svg>
  );
};

export const ArrowLeft = makeXmlIcon(() => (
  <polygon points="20,10.75 8.2,10.75 13.4,5.55 11.6,3.75 3.35,12 11.6,20.25 13.4,18.45 8.2,13.25 20,13.25" />
));

export const ArrowRight = makeXmlIcon(() => (
  <polygon points="4,10.75 15.8,10.75 10.6,5.55 12.4,3.75 20.65,12 12.4,20.25 10.6,18.45 15.8,13.25 4,13.25" />
));

export const ArrowUp = makeXmlIcon(() => (
  <polygon points="10.75,20 10.75,8.2 5.55,13.4 3.75,11.6 12,3.35 20.25,11.6 18.45,13.4 13.25,8.2 13.25,20" />
));

export const ArrowDown = makeXmlIcon(() => (
  <polygon points="10.75,4 10.75,15.8 5.55,10.6 3.75,12.4 12,20.65 20.25,12.4 18.45,10.6 13.25,15.8 13.25,4" />
));

export const ArrowUpRight = makeXmlIcon(() => (
  <polygon points="7,5 19,5 19,17 16.5,17 16.5,9.25 6.85,18.9 5.1,17.15 14.75,7.5 7,7.5" />
));

export const ArrowUpDown = makeXmlIcon(() => (
  <>
    <polygon points="7.5,3 3.5,7.5 6.25,7.5 6.25,15 8.75,15 8.75,7.5 11.5,7.5" />
    <polygon points="16.5,21 20.5,16.5 17.75,16.5 17.75,9 15.25,9 15.25,16.5 12.5,16.5" />
  </>
));

export const ChevronLeft = makeXmlIcon(() => (
  <polygon points="15.25,4.75 8,12 15.25,19.25 17,17.5 11.5,12 17,6.5" />
));

export const ChevronRight = makeXmlIcon(() => (
  <polygon points="8.75,4.75 16,12 8.75,19.25 7,17.5 12.5,12 7,6.5" />
));

export const ChevronDown = makeXmlIcon(() => (
  <polygon points="4.75,8.75 12,16 19.25,8.75 17.5,7 12,12.5 6.5,7" />
));

export const ChevronUp = makeXmlIcon(() => (
  <polygon points="4.75,15.25 12,8 19.25,15.25 17.5,17 12,11.5 6.5,17" />
));

export const MoveUp = makeXmlIcon(() => (
  <polygon points="12,3 6,9 9.75,9 9.75,20.5 14.25,20.5 14.25,9 18,9" />
));

export const MoveDown = makeXmlIcon(() => (
  <polygon points="12,21 6,15 9.75,15 9.75,3.5 14.25,3.5 14.25,15 18,15" />
));

export const CornerDownRight = makeXmlIcon(() => (
  <polygon points="4.5,4 7,4 7,13.5 15.2,13.5 11.8,10.1 13.5,8.4 19.8,14.75 13.5,21 11.8,19.3 15.2,16 4.5,16" />
));

export const Check = makeXmlIcon(() => (
  <polygon points="9.2,18.2 3.8,12.8 5.6,11 9.2,14.6 18.4,5.4 20.2,7.2" />
));

export const CheckCircle = makeXmlIcon(() => (
  <>
    <circle cx="12" cy="12" r="10" fillOpacity="0.18" />
    <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm-1.5 14.6-4.2-4.2 1.75-1.75 2.45 2.45 5.45-5.45 1.75 1.75Z" />
  </>
));

export const CheckCircle2 = CheckCircle;

export const CheckSquare = makeXmlIcon(() => (
  <path d="M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm6.5 13.6 6.7-6.7-1.75-1.75-4.95 4.95-2.2-2.2-1.75 1.75Z" />
));

export const X = makeXmlIcon(() => (
  <polygon points="18.7,7.05 16.95,5.3 12,10.25 7.05,5.3 5.3,7.05 10.25,12 5.3,16.95 7.05,18.7 12,13.75 16.95,18.7 18.7,16.95 13.75,12" />
));

export const Plus = makeXmlIcon(() => (
  <polygon points="19,10.75 13.25,10.75 13.25,5 10.75,5 10.75,10.75 5,10.75 5,13.25 10.75,13.25 10.75,19 13.25,19 13.25,13.25 19,13.25" />
));

export const Ban = makeXmlIcon(() => (
  <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm0 2.5a7.45 7.45 0 0 1 4.4 1.44L5.94 16.4A7.49 7.49 0 0 1 12 4.5Zm0 15a7.45 7.45 0 0 1-4.4-1.44L18.06 7.6A7.49 7.49 0 0 1 12 19.5Z" />
));

export const AlertCircle = makeXmlIcon(() => (
  <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm1.15 15h-2.3v-2.3h2.3Zm0-4.2h-2.3V6.8h2.3Z" />
));

export const AlertTriangle = makeXmlIcon(() => (
  <path d="M12 3 2 20.5h20Zm1.15 14.5h-2.3v-2.2h2.3Zm0-4.1h-2.3V9.3h2.3Z" />
));

export const Info = makeXmlIcon(() => (
  <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm1.2 15h-2.4v-6.2h2.4Zm0-8.2h-2.4V6.6h2.4Z" />
));

export const HelpCircle = makeXmlIcon(() => (
  <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm1.15 15.8h-2.3v-2.2h2.3Zm1.65-6.15-.95.95c-.6.58-.85 1-.85 1.9h-2.2v-.45c0-1.15.45-1.95 1.2-2.65l.9-.85a1.55 1.55 0 0 0 .5-1.15 1.65 1.65 0 0 0-3.3 0H8a3.85 3.85 0 0 1 7.7 0 3.4 3.4 0 0 1-.9 2.25Z" />
));

export const Shield = makeXmlIcon(() => (
  <path d="M12 2.2 4 5.4v5.7c0 5.15 3.4 9.75 8 10.95 4.6-1.2 8-5.8 8-10.95V5.4Z" />
));

export const ShieldCheck = makeXmlIcon(() => (
  <>
    <path fillOpacity="0.2" d="M12 2.2 4 5.4v5.7c0 5.15 3.4 9.75 8 10.95 4.6-1.2 8-5.8 8-10.95V5.4Z" />
    <path d="M12 2.2 4 5.4v5.7c0 5.15 3.4 9.75 8 10.95 4.6-1.2 8-5.8 8-10.95V5.4Zm-1.35 13.75-3.4-3.4 1.6-1.6 1.8 1.8 4.6-4.6 1.6 1.6Z" />
  </>
));

export const ShieldAlert = makeXmlIcon(() => (
  <path d="M12 2.2 4 5.4v5.7c0 5.15 3.4 9.75 8 10.95 4.6-1.2 8-5.8 8-10.95V5.4Zm1.15 10.6h-2.3V7.3h2.3Zm0 3.7h-2.3v-2.1h2.3Z" />
));

export const Lock = makeXmlIcon(() => (
  <path d="M17 9h-.75V7a4.25 4.25 0 0 0-8.5 0v2H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2Zm-7-2a2 2 0 0 1 4 0v2h-4Zm2 10.2a1.7 1.7 0 1 1 1.7-1.7 1.7 1.7 0 0 1-1.7 1.7Z" />
));

export const Key = makeXmlIcon(() => (
  <path d="M13 10.2A5.5 5.5 0 1 0 13 13.8h3.5V17h3v-3.2h2v-3.6ZM7.5 14a2 2 0 1 1 2-2 2 2 0 0 1-2 2Z" />
));

export const KeyRound = Key;

export const Home = makeXmlIcon(() => (
  <path d="M12 3.2 3 10.8h2.5V20h5v-5.5h3V20h5v-9.2H21Z" />
));

export const Search = makeXmlIcon(() => (
  <path d="M15.4 13.7a6.6 6.6 0 1 0-1.7 1.7l4.6 4.6 1.7-1.7Zm-5.4.8a4.5 4.5 0 1 1 4.5-4.5 4.5 4.5 0 0 1-4.5 4.5Z" />
));

export const User = makeXmlIcon(() => (
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20.5c0-3.7 3.35-6 7.5-6s7.5 2.3 7.5 6Z" />
  </>
));

export const UserCheck = makeXmlIcon(() => (
  <>
    <circle cx="10" cy="8" r="3.8" />
    <path d="M3 20.5c0-3.5 3.1-5.8 7-5.8s7 2.3 7 5.8Z" />
    <polygon points="17.8,14.5 15.2,11.9 16.7,10.4 17.8,11.5 20.8,8.5 22.3,10" />
  </>
));

export const Users = makeXmlIcon(() => (
  <>
    <circle cx="9" cy="8.2" r="3.4" />
    <path d="M2.5 19.8c0-3.1 2.9-5.2 6.5-5.2s6.5 2.1 6.5 5.2Z" />
    <circle cx="16.5" cy="9" r="2.7" fillOpacity="0.65" />
    <path fillOpacity="0.65" d="M16.2 14.8c2.9.2 5.3 1.9 5.3 4.8v.2h-4.3c-.1-2-.8-3.6-2.1-4.8Z" />
  </>
));

export const LogOut = makeXmlIcon(() => (
  <>
    <polygon points="4,4 12,4 12,6.5 6.5,6.5 6.5,17.5 12,17.5 12,20 4,20" />
    <polygon points="15.8,7.2 21,12 15.8,16.8 14.1,15.1 16.3,13.2 9.5,13.2 9.5,10.8 16.3,10.8 14.1,8.9" />
  </>
));

export const Eye = makeXmlIcon(() => (
  <path d="M12 5C6.7 5 2.5 8.1 1.2 12c1.3 3.9 5.5 7 10.8 7s9.5-3.1 10.8-7C21.5 8.1 17.3 5 12 5Zm0 10.8A3.8 3.8 0 1 1 15.8 12 3.8 3.8 0 0 1 12 15.8Zm0-5.8a2 2 0 1 0 2 2 2 2 0 0 0-2-2Z" />
));

export const Bell = makeXmlIcon(() => (
  <path d="M18 15.2V10.5A6 6 0 0 0 13.2 4.6V3.5a1.2 1.2 0 0 0-2.4 0v1.1A6 6 0 0 0 6 10.5v4.7L4 17.5V19h16v-1.5ZM12 22a2.4 2.4 0 0 0 2.4-2.2H9.6A2.4 2.4 0 0 0 12 22Z" />
));

export const Megaphone = makeXmlIcon(() => (
  <>
    <path d="M4 9.2h3.5l7.5-4v13.6l-7.5-4H4a1.5 1.5 0 0 1-1.5-1.5v-2.6A1.5 1.5 0 0 1 4 9.2Z" />
    <rect x="5" y="15.2" width="2.6" height="4.5" rx="0.8" />
    <rect x="17" y="10.8" width="4" height="2.4" rx="1" />
  </>
));

export const Filter = makeXmlIcon(() => (
  <polygon points="3.5,4.5 20.5,4.5 14,12.2 14,19.5 10,17.5 10,12.2" />
));

export const ListFilter = makeXmlIcon(() => (
  <>
    <rect x="3" y="5" width="18" height="2.5" rx="1" />
    <rect x="6" y="10.75" width="12" height="2.5" rx="1" />
    <rect x="9.5" y="16.5" width="5" height="2.5" rx="1" />
  </>
));

export const Sliders = makeXmlIcon(() => (
  <>
    <rect x="3" y="5" width="18" height="2.2" rx="1" />
    <circle cx="9" cy="6.1" r="2.3" />
    <rect x="3" y="10.9" width="18" height="2.2" rx="1" />
    <circle cx="15" cy="12" r="2.3" />
    <rect x="3" y="16.8" width="18" height="2.2" rx="1" />
    <circle cx="8.5" cy="17.9" r="2.3" />
  </>
));

export const SlidersHorizontal = Sliders;
export const Settings2 = Sliders;

export const ToggleLeft = makeXmlIcon(() => (
  <>
    <rect x="2" y="6.5" width="20" height="11" rx="5.5" fillOpacity="0.28" />
    <circle cx="7.5" cy="12" r="3.8" />
  </>
));

export const ToggleRight = makeXmlIcon(() => (
  <>
    <rect x="2" y="6.5" width="20" height="11" rx="5.5" />
    <circle cx="16.5" cy="12" r="3.6" fill="#FFFFFF" />
  </>
));

export const ExternalLink = makeXmlIcon(() => (
  <>
    <path d="M18.5 19H5a1.5 1.5 0 0 1-1.5-1.5V6A1.5 1.5 0 0 1 5 4.5h6V7H6v9.5h10V12h2.5v5.5a1.5 1.5 0 0 1-1.5 1.5Z" />
    <polygon points="13.5,4 20.5,4 20.5,11 18.2,11 18.2,7.8 11.4,14.6 9.8,13 16.6,6.2 13.5,6.2" />
  </>
));

export const Maximize2 = makeXmlIcon(() => (
  <>
    <polygon points="14,3 21,3 21,10 18.7,10 18.7,6.8 14.3,11.2 12.8,9.7 17.2,5.3 14,5.3" />
    <polygon points="10,21 3,21 3,14 5.3,14 5.3,17.2 9.7,12.8 11.2,14.3 6.8,18.7 10,18.7" />
  </>
));

export const Minimize2 = makeXmlIcon(() => (
  <>
    <polygon points="20.5,5.1 16.3,9.3 19.5,9.3 19.5,11.5 12.5,11.5 12.5,4.5 14.7,4.5 14.7,7.7 18.9,3.5" />
    <polygon points="3.5,18.9 7.7,14.7 4.5,14.7 4.5,12.5 11.5,12.5 11.5,19.5 9.3,19.5 9.3,16.3 5.1,20.5" />
  </>
));

export const Command = makeXmlIcon(() => (
  <path d="M16.5 3a3.2 3.2 0 0 0-3.2 3.2v2.6h-2.6V6.2a3.2 3.2 0 1 0-3.2 3.2h2.6v2.6H7.5a3.2 3.2 0 1 0 3.2 3.2v-2.6h2.6v2.6a3.2 3.2 0 1 0 3.2-3.2h-2.6V9.4h2.6a3.2 3.2 0 0 0 0-6.4Zm-5.8 9v-2.6h2.6V12Z" />
));
