import React from 'react';
import { makeXmlIcon } from './xmlNavUiIcons';

export const FileText = makeXmlIcon(() => (
  <>
    <path fillOpacity="0.2" d="M6 2.5h8.2L19.5 7.8V20a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20V4A1.5 1.5 0 0 1 6 2.5Z" />
    <path d="M6 2.5A1.5 1.5 0 0 0 4.5 4v16A1.5 1.5 0 0 0 6 21.5h12a1.5 1.5 0 0 0 1.5-1.5V7.8L14.2 2.5Zm8 1.8 3.7 3.7H14ZM7.5 11h9v1.8h-9Zm0 3.4h9v1.8h-9Zm0 3.4h6v1.8h-6Z" />
  </>
));

export const FileCheck = makeXmlIcon(() => (
  <path d="M6 2.5A1.5 1.5 0 0 0 4.5 4v16A1.5 1.5 0 0 0 6 21.5h12a1.5 1.5 0 0 0 1.5-1.5V7.8L14.2 2.5Zm8 1.8 3.7 3.7H14Zm-3.1 13-3.1-3.1 1.4-1.4 1.7 1.7 4-4 1.4 1.4Z" />
));

export const FileCheck2 = FileCheck;

export const FileImage = makeXmlIcon(() => (
  <path d="M6 2.5A1.5 1.5 0 0 0 4.5 4v16A1.5 1.5 0 0 0 6 21.5h12a1.5 1.5 0 0 0 1.5-1.5V7.8L14.2 2.5Zm8 1.8 3.7 3.7H14ZM9.5 11.5a1.5 1.5 0 1 1-1.5 1.5 1.5 1.5 0 0 1 1.5-1.5ZM7 19l3.2-3.8 2.2 2.4 2.4-3 2.5 4.4Z" />
));

export const FileSearch = makeXmlIcon(() => (
  <path d="M6 2.5A1.5 1.5 0 0 0 4.5 4v16A1.5 1.5 0 0 0 6 21.5h12a1.5 1.5 0 0 0 1.5-1.5V7.8L14.2 2.5Zm8 1.8 3.7 3.7H14Zm-2.6 12.9a3.4 3.4 0 1 1 2.4-1l2.1 2.1-1.3 1.3-2.1-2.1a3.4 3.4 0 0 1-1.1.7Zm0-5.1a1.7 1.7 0 1 0 1.7 1.7 1.7 1.7 0 0 0-1.7-1.7Z" />
));

export const FileSpreadsheet = makeXmlIcon(() => (
  <path d="M6 2.5A1.5 1.5 0 0 0 4.5 4v16A1.5 1.5 0 0 0 6 21.5h12a1.5 1.5 0 0 0 1.5-1.5V7.8L14.2 2.5Zm8 1.8 3.7 3.7H14ZM7.5 11h4v2.3h-4Zm5.2 0h4v2.3h-4Zm-5.2 3.4h4v2.3h-4Zm5.2 0h4v2.3h-4Zm-5.2 3.4h4v2h-4Zm5.2 0h4v2h-4Z" />
));

export const FolderOpen = makeXmlIcon(() => (
  <>
    <path fillOpacity="0.25" d="M3 5.5A1.5 1.5 0 0 1 4.5 4h5l2 2H19a1.5 1.5 0 0 1 1.5 1.5V10H3Z" />
    <path d="M2.5 9.5h19l-2 9.5a1.5 1.5 0 0 1-1.5 1.2H5A1.5 1.5 0 0 1 3.5 19Z" />
  </>
));

export const Archive = makeXmlIcon(() => (
  <>
    <rect x="2.5" y="4" width="19" height="4.2" rx="1.2" />
    <path d="M4 9.5h16V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19Zm5.5 3.3v2h5v-2Z" />
  </>
));

export const Layers = makeXmlIcon(() => (
  <>
    <polygon points="12,3 2.5,8.2 12,13.4 21.5,8.2" />
    <polygon fillOpacity="0.55" points="4.5,12 2.5,13.1 12,18.3 21.5,13.1 19.5,12 12,16.1" />
    <polygon fillOpacity="0.35" points="4.5,15.8 2.5,16.9 12,21.5 21.5,16.9 19.5,15.8 12,19.3" />
  </>
));

export const Copy = makeXmlIcon(() => (
  <>
    <rect x="8.5" y="7.5" width="11.5" height="13.5" rx="1.8" />
    <path fillOpacity="0.45" d="M5.5 3.5h10V6H7.2a1.2 1.2 0 0 0-1.2 1.2v9.8H4V5A1.5 1.5 0 0 1 5.5 3.5Z" />
  </>
));

export const Save = makeXmlIcon(() => (
  <path d="M4.5 3.5A1.5 1.5 0 0 0 3 5v14a1.5 1.5 0 0 0 1.5 1.5h15A1.5 1.5 0 0 0 21 19V7.5L17 3.5Zm2.5 2h7.5v4H7Zm5 12.2a3.1 3.1 0 1 1 3.1-3.1 3.1 3.1 0 0 1-3.1 3.1Z" />
));

export const Trash2 = makeXmlIcon(() => (
  <>
    <path d="M9 3.2h6l1 1.5h4V7H4V4.7h4Z" />
    <path d="M5.5 8.2h13l-1 11.3a1.5 1.5 0 0 1-1.5 1.4H8a1.5 1.5 0 0 1-1.5-1.4Zm4.2 2.8v6.5h1.8V11Zm3.1 0v6.5h1.8V11Z" />
  </>
));

export const Edit3 = makeXmlIcon(() => (
  <>
    <polygon points="3.5,16.2 3.5,20.2 7.5,20.2 18.2,9.5 14.2,5.5" />
    <polygon fillOpacity="0.65" points="19.8,7.9 15.8,3.9 17.5,2.2 21.5,6.2" />
    <rect x="11.5" y="18.2" width="9" height="2" rx="1" />
  </>
));

export const PenTool = makeXmlIcon(() => (
  <path d="M14.5 3.5 20.5 9.5l-2.3 2.3-6-6Zm-3.6 3.6 6 6L9 20.5H3.5V15Zm-1.2 6.1a1.4 1.4 0 1 0 1.4 1.4 1.4 1.4 0 0 0-1.4-1.4Z" />
));

export const Scissors = makeXmlIcon(() => (
  <path d="M7 5a2.8 2.8 0 1 0 2.6 3.8l2.4 2.4-2.4 2.4A2.8 2.8 0 1 0 11 16l3-3 5.5 5.5h2L15.4 11.5 21.5 5.5h-2L13.5 11.5 9.6 7.6A2.8 2.8 0 0 0 7 5Zm0 1.5a1.3 1.3 0 1 1-1.3 1.3A1.3 1.3 0 0 1 7 6.5Zm0 10a1.3 1.3 0 1 1-1.3 1.3A1.3 1.3 0 0 1 7 16.5Z" />
));

export const Crop = makeXmlIcon(() => (
  <path d="M6.5 3v3.5H3v2.3h3.5v8.7a1.5 1.5 0 0 0 1.5 1.5h8.7V22H19v-3h2.5v-2.3H19V8a1.5 1.5 0 0 0-1.5-1.5H8.8V3Zm2.3 5.8h7.9v7.9H8.8Z" />
));

export const Printer = makeXmlIcon(() => (
  <>
    <rect x="6" y="3" width="12" height="4" rx="0.8" />
    <path d="M4.5 8.2h15A2 2 0 0 1 21.5 10.2v5.5a1.5 1.5 0 0 1-1.5 1.5h-2v-3.5H6v3.5H4a1.5 1.5 0 0 1-1.5-1.5v-5.5a2 2 0 0 1 2-2Z" />
    <rect x="7" y="15" width="10" height="6" rx="0.8" fillOpacity="0.35" />
  </>
));

export const Calculator = makeXmlIcon(() => (
  <>
    <rect x="4.5" y="2.5" width="15" height="19" rx="2" fillOpacity="0.2" />
    <path d="M6.5 2.5A2 2 0 0 0 4.5 4.5v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-15a2 2 0 0 0-2-2Zm1 3h9v3.5h-9Zm0 5.5h2.2v2.2H7.5Zm3.4 0h2.2v2.2h-2.2Zm3.4 0h2.2v2.2h-2.2Zm-6.8 3.5h2.2v2.2H7.5Zm3.4 0h2.2v2.2h-2.2Zm3.4 0h2.2v5.5h-2.2Zm-6.8 3.3h2.2v2.2H7.5Zm3.4 0h2.2v2.2h-2.2Z" />
  </>
));

export const Calendar = makeXmlIcon(() => (
  <>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" fillOpacity="0.2" />
    <path d="M7.5 2.5h2v2.5h5V2.5h2V5h2a2 2 0 0 1 2 2v12.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2ZM5.5 10.2v8.8h13v-8.8Z" />
    <rect x="7.5" y="12.2" width="3" height="2.6" rx="0.5" />
    <rect x="12" y="12.2" width="3" height="2.6" rx="0.5" />
  </>
));

export const Clock = makeXmlIcon(() => (
  <>
    <circle cx="12" cy="12" r="9.5" fillOpacity="0.18" />
    <path d="M12 2.5A9.5 9.5 0 1 0 21.5 12 9.5 9.5 0 0 0 12 2.5Zm.9 10.4-3.8 2.3-1.1-1.8 2.9-1.7V7h2Z" />
  </>
));

export const Timer = makeXmlIcon(() => (
  <>
    <rect x="9" y="2.2" width="6" height="2.2" rx="0.8" />
    <path d="M12 5.5a8.5 8.5 0 1 0 8.5 8.5 8.5 8.5 0 0 0-8.5-8.5Zm1 9.3h-2V9.2h2Z" />
  </>
));

export const Hourglass = makeXmlIcon(() => (
  <path d="M6 3h12v2.5c0 2.5-2.1 4.6-4.2 6.5 2.1 1.9 4.2 4 4.2 6.5V21H6v-2.5c0-2.5 2.1-4.6 4.2-6.5C8.1 10.1 6 8 6 5.5Zm2.5 2.5c0 1.4 1.6 3 3.5 4.6 1.9-1.6 3.5-3.2 3.5-4.6Z" />
));

export const Scale = makeXmlIcon(() => (
  <>
    <rect x="11" y="4" width="2" height="15" />
    <rect x="6" y="18.5" width="12" height="2.5" rx="1" />
    <rect x="4" y="6" width="16" height="2" rx="1" />
    <path d="M5.5 8 2.8 14h5.4Zm13 0L15.8 14h5.4Z" fillOpacity="0.8" />
  </>
));

export const Landmark = makeXmlIcon(() => (
  <>
    <polygon points="12,3 3,7.8 21,7.8" />
    <rect x="4.5" y="9.5" width="2.4" height="8" />
    <rect x="10.8" y="9.5" width="2.4" height="8" />
    <rect x="17.1" y="9.5" width="2.4" height="8" />
    <rect x="3" y="18.5" width="18" height="2.5" rx="0.8" />
  </>
));

export const BookOpen = makeXmlIcon(() => (
  <>
    <path d="M3 5.5C3 4.7 3.7 4 4.5 4c2.8 0 5.3.9 6.8 2.2v12.8C9.8 17.8 7.3 17 4.5 17A1.5 1.5 0 0 1 3 15.5Z" />
    <path fillOpacity="0.65" d="M21 5.5c0-.8-.7-1.5-1.5-1.5-2.8 0-5.3.9-6.8 2.2v12.8c1.5-1.2 4-2 6.8-2a1.5 1.5 0 0 0 1.5-1.5Z" />
  </>
));

export const BookMarked = makeXmlIcon(() => (
  <path d="M6 3h12.5A1.5 1.5 0 0 1 20 4.5v15a1.5 1.5 0 0 1-1.5 1.5H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm6.5 2v6.5l2.2-1.5 2.3 1.5V5Zm-6 11v2.5h11V16Z" />
));

export const QrCode = makeXmlIcon(() => (
  <>
    <path d="M3 3h7.5v7.5H3Zm2.2 2.2v3.1h3.1V5.2ZM13.5 3H21v7.5h-7.5Zm2.2 2.2v3.1h3.1V5.2ZM3 13.5h7.5V21H3Zm2.2 2.2v3.1h3.1v-3.1Z" />
    <rect x="13.5" y="13.5" width="3" height="3" />
    <rect x="18" y="13.5" width="3" height="3" />
    <rect x="13.5" y="18" width="3" height="3" />
    <rect x="18" y="18" width="3" height="3" />
  </>
));

export const Scan = makeXmlIcon(() => (
  <>
    <path d="M4 7.5V4.5A1.5 1.5 0 0 1 5.5 3h3v2.2H6.2v2.3Zm11.5-4.5h3A1.5 1.5 0 0 1 20 4.5v3h-2.2V5.2h-2.3ZM4 16.5h2.2v2.3h2.3V21h-3A1.5 1.5 0 0 1 4 19.5Zm13.8 0H20v3a1.5 1.5 0 0 1-1.5 1.5h-3v-2.2h2.3Z" />
    <rect x="5" y="11" width="14" height="2" rx="1" />
  </>
));

export const Tag = makeXmlIcon(() => (
  <path d="M3.5 4.8A1.3 1.3 0 0 1 4.8 3.5h6.4l9.3 9.3a1.5 1.5 0 0 1 0 2.1l-5.6 5.6a1.5 1.5 0 0 1-2.1 0L3.5 11.2Zm4.2 2.9a1.4 1.4 0 1 0 1.4 1.4 1.4 1.4 0 0 0-1.4-1.4Z" />
));

export const CreditCard = makeXmlIcon(() => (
  <>
    <rect x="2.5" y="5" width="19" height="14" rx="2" fillOpacity="0.22" />
    <path d="M4.5 5a2 2 0 0 0-2 2v1.8h19V7a2 2 0 0 0-2-2Zm-2 6.2V17a2 2 0 0 0 2 2h15a2 2 0 0 0 2-2v-5.8Zm3.2 3.8h5v1.8h-5Z" />
  </>
));

export const Receipt = makeXmlIcon(() => (
  <path d="M5 3.5 6.8 5 8.5 3.5 10.3 5 12 3.5 13.7 5 15.5 3.5 17.2 5 19 3.5v17l-1.8-1.5-1.7 1.5-1.8-1.5L12 20.5l-1.7-1.5-1.8 1.5L6.8 19 5 20.5ZM8 8.5h8v2H8Zm0 3.6h8v2H8Zm0 3.6h5v2H8Z" />
));

export const DollarSign = makeXmlIcon(() => (
  <path d="M13 2.5v2.1c1.9.3 3.4 1.5 3.6 3.4h-2.3c-.2-.9-.9-1.5-2.1-1.5-1.3 0-2.1.6-2.1 1.5s.7 1.3 2.6 1.8c2.4.6 4.1 1.5 4.1 3.8 0 2-1.5 3.4-3.8 3.8v2.1h-2v-2.1c-2.2-.3-3.7-1.6-3.9-3.7h2.3c.2 1.1 1.1 1.8 2.5 1.8 1.5 0 2.3-.7 2.3-1.6 0-1-.7-1.5-2.7-2-2.4-.6-4-1.5-4-3.7 0-1.9 1.5-3.2 3.6-3.5V2.5Z" />
));

export const Percent = makeXmlIcon(() => (
  <>
    <polygon points="17.8,4.6 19.4,6.2 6.2,19.4 4.6,17.8" />
    <circle cx="7.5" cy="7.5" r="2.6" />
    <circle cx="16.5" cy="16.5" r="2.6" />
  </>
));

export const Hash = makeXmlIcon(() => (
  <path d="M10 3.5 8.8 8H4.5v2.2h3.7l-.9 3.6H3.5V16h3.2l-1.1 4.5h2.2L8.9 16h3.8l-1.1 4.5h2.2l1.1-4.5h4.1v-2.2h-3.5l.9-3.6h3.6V8h-3l1.1-4.5h-2.2L14.8 8H11l1.1-4.5Zm.4 6.7h3.8l-.9 3.6H9.5Z" />
));

export const Type = makeXmlIcon(() => (
  <path d="M4 4.5h16v3.2h-2.4V6.8h-4.4v10.5h2.2v2.2H8.6v-2.2h2.2V6.8H6.4v.9H4Z" />
));

export const Heading = makeXmlIcon(() => (
  <polygon points="5,4.5 7.6,4.5 7.6,10.6 16.4,10.6 16.4,4.5 19,4.5 19,19.5 16.4,19.5 16.4,13 7.6,13 7.6,19.5 5,19.5" />
));

export const AlignLeft = makeXmlIcon(() => (
  <>
    <rect x="3.5" y="4.5" width="17" height="2.4" rx="1" />
    <rect x="3.5" y="9" width="12" height="2.4" rx="1" />
    <rect x="3.5" y="13.5" width="17" height="2.4" rx="1" />
    <rect x="3.5" y="18" width="10" height="2.4" rx="1" />
  </>
));

export const List = makeXmlIcon(() => (
  <>
    <circle cx="5" cy="6.2" r="1.4" />
    <rect x="8.5" y="5" width="12" height="2.4" rx="1" />
    <circle cx="5" cy="12" r="1.4" />
    <rect x="8.5" y="10.8" width="12" height="2.4" rx="1" />
    <circle cx="5" cy="17.8" r="1.4" />
    <rect x="8.5" y="16.6" width="12" height="2.4" rx="1" />
  </>
));

export const ListOrdered = makeXmlIcon(() => (
  <>
    <rect x="3.5" y="5" width="2.8" height="2.4" rx="0.6" />
    <rect x="8.5" y="5" width="12" height="2.4" rx="1" />
    <rect x="3.5" y="10.8" width="2.8" height="2.4" rx="0.6" />
    <rect x="8.5" y="10.8" width="12" height="2.4" rx="1" />
    <rect x="3.5" y="16.6" width="2.8" height="2.4" rx="0.6" />
    <rect x="8.5" y="16.6" width="12" height="2.4" rx="1" />
  </>
));

export const ListTree = makeXmlIcon(() => (
  <>
    <rect x="3.5" y="4.5" width="10" height="2.4" rx="1" />
    <rect x="9.5" y="10.8" width="11" height="2.4" rx="1" />
    <rect x="9.5" y="16.8" width="11" height="2.4" rx="1" />
    <path d="M5 7v11h4v-2H7v-4h2v-2H7V7Z" />
  </>
));

export const Table = makeXmlIcon(() => (
  <path d="M4.5 4A1.5 1.5 0 0 0 3 5.5v13A1.5 1.5 0 0 0 4.5 20h15a1.5 1.5 0 0 0 1.5-1.5v-13A1.5 1.5 0 0 0 19.5 4Zm1 4.5h5.2v3.8H5.5Zm7.8 0h5.2v3.8h-5.2Zm-7.8 5.8h5.2v3.7H5.5Zm7.8 0h5.2v3.7h-5.2Z" />
));

export const Code = makeXmlIcon(() => (
  <>
    <polygon points="8.2,7.2 3.2,12 8.2,16.8 9.8,15.2 6.4,12 9.8,8.8" />
    <polygon points="15.8,7.2 20.8,12 15.8,16.8 14.2,15.2 17.6,12 14.2,8.8" />
    <polygon points="13.2,5 10.2,19 12.2,19 15.2,5" />
  </>
));

export const Binary = makeXmlIcon(() => (
  <>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.4" />
    <rect x="13.5" y="4" width="3" height="6.5" rx="1" />
    <rect x="4" y="13.5" width="3" height="6.5" rx="1" />
    <rect x="11" y="13.5" width="6.5" height="6.5" rx="1.4" />
  </>
));

export const GitCompare = makeXmlIcon(() => (
  <>
    <circle cx="6.5" cy="6.5" r="2.6" />
    <circle cx="17.5" cy="17.5" r="2.6" />
    <path d="M5.4 9v8.5h2.2V9Zm11-2.5H13l2.2-2.2-1.4-1.4-4 4 4 4 1.4-1.4-2.2-2.2h3.4V15h2.2V6.5Z" />
  </>
));

export const Image = makeXmlIcon(() => (
  <path d="M4.5 4A1.5 1.5 0 0 0 3 5.5v13A1.5 1.5 0 0 0 4.5 20h15a1.5 1.5 0 0 0 1.5-1.5v-13A1.5 1.5 0 0 0 19.5 4ZM8.5 8.5A1.7 1.7 0 1 1 6.8 10.2 1.7 1.7 0 0 1 8.5 8.5ZM5.5 17.8l4.2-5 3 3.4 2.8-3.6 3.2 5.2Z" />
));

export const Quote = makeXmlIcon(() => (
  <path d="M5 7h5.2v5.5c0 2.7-1.6 4.7-4.5 5.6l-.9-1.9c1.6-.6 2.5-1.6 2.7-3.2H5Zm8.8 0H19v5.5c0 2.7-1.6 4.7-4.5 5.6l-.9-1.9c1.6-.6 2.5-1.6 2.7-3.2h-2.5Z" />
));

export const Copyright = makeXmlIcon(() => (
  <path d="M12 2.5A9.5 9.5 0 1 0 21.5 12 9.5 9.5 0 0 0 12 2.5Zm.2 13.8a4.3 4.3 0 1 1 3.2-7.1l-1.5 1.4a2.3 2.3 0 1 0 0 2.8l1.5 1.4a4.3 4.3 0 0 1-3.2 1.5Z" />
));

export const Link = makeXmlIcon(() => (
  <path d="M10.4 13.6a4.5 4.5 0 0 1 0-6.4l2.4-2.4a4.5 4.5 0 0 1 6.4 6.4l-1.5 1.5-1.6-1.6 1.5-1.5a2.3 2.3 0 0 0-3.2-3.2l-2.4 2.4a2.3 2.3 0 0 0 0 3.2Zm3.2-3.2a4.5 4.5 0 0 1 0 6.4l-2.4 2.4a4.5 4.5 0 0 1-6.4-6.4l1.5-1.5 1.6 1.6-1.5 1.5a2.3 2.3 0 0 0 3.2 3.2l2.4-2.4a2.3 2.3 0 0 0 0-3.2Z" />
));

export const Link2 = Link;

export const RefreshCw = makeXmlIcon(() => (
  <path d="M17.6 6.4A7.9 7.9 0 0 0 4.2 11h2.4a5.6 5.6 0 0 1 9.4-2.9L13.5 10.5H20V4Zm2.2 6.6h-2.4a5.6 5.6 0 0 1-9.4 2.9L10.5 13.5H4V20l2.4-2.4A7.9 7.9 0 0 0 19.8 13Z" />
));

export const RotateCw = makeXmlIcon(() => (
  <path d="M17.5 6.5A7.8 7.8 0 1 0 19.8 13h-2.4a5.4 5.4 0 1 1-1.5-4.8L13.5 10.5H20V4Z" />
));

export const RotateCcw = makeXmlIcon(() => (
  <path d="M6.5 6.5A7.8 7.8 0 1 1 4.2 13h2.4a5.4 5.4 0 1 0 1.5-4.8L10.5 10.5H4V4Z" />
));

export const Shuffle = makeXmlIcon(() => (
  <path d="M16 4.5 20.5 8 16 11.5V9.2h-2.6l-3 3.8-3.4-4.2H3.5V6.5h4.6l2.3 2.9 2.3-2.9H16Zm0 8 4.5 3.5-4.5 3.5v-2.3h-3.3l-2.3-2.9-2.3 2.9H3.5v-2.3h3.5l3.4-4.2 3 3.8H16Z" />
));
