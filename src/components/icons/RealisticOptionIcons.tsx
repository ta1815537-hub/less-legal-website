import React from 'react';
import iconEmail3d from '../../assets/icons/icon_email_3d.jpg';
import iconPhone3d from '../../assets/icons/icon_phone_call_3d.jpg';
import iconLiveChat3d from '../../assets/icons/icon_live_chat_3d.jpg';
import iconLegalScale3d from '../../assets/icons/icon_legal_scale_3d.jpg';
import iconCyberShield3d from '../../assets/icons/icon_cyber_shield_3d.jpg';
import iconInquirySend3d from '../../assets/icons/icon_inquiry_send_3d.jpg';

// Preload compact 3D icon assets immediately so option cards render instantaneously with zero pop-in
if (typeof window !== 'undefined') {
  [
    iconEmail3d,
    iconPhone3d,
    iconLiveChat3d,
    iconLegalScale3d,
    iconCyberShield3d,
    iconInquirySend3d,
  ].forEach((src) => {
    const img = new Image();
    img.src = src;
  });
}

interface RealisticIconProps {
  className?: string;
  alt?: string;
}

const ICON_FRAME_CLASSES =
  'rounded-xl overflow-hidden bg-white border border-slate-200/90 shadow-[0_6px_14px_-4px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.9)] inline-flex items-center justify-center shrink-0 select-none';

export const RealisticEmailIcon: React.FC<RealisticIconProps> = ({
  className = 'w-10 h-10',
  alt = 'Official Email Icon',
}) => (
  <span className={`${ICON_FRAME_CLASSES} ${className}`}>
    <img src={iconEmail3d} alt={alt} className="w-full h-full object-cover scale-[1.08]" loading="eager" decoding="sync" />
  </span>
);

export const RealisticPhoneIcon: React.FC<RealisticIconProps> = ({
  className = 'w-10 h-10',
  alt = 'Direct Contact Phone Icon',
}) => (
  <span className={`${ICON_FRAME_CLASSES} ${className}`}>
    <img src={iconPhone3d} alt={alt} className="w-full h-full object-cover scale-[1.06]" loading="eager" decoding="sync" />
  </span>
);

export const RealisticLiveChatIcon: React.FC<RealisticIconProps> = ({
  className = 'w-10 h-10',
  alt = 'Live Advice Chat Icon',
}) => (
  <span className={`${ICON_FRAME_CLASSES} ${className}`}>
    <img src={iconLiveChat3d} alt={alt} className="w-full h-full object-cover scale-[1.08]" loading="eager" decoding="sync" />
  </span>
);

export const RealisticLegalScaleIcon: React.FC<RealisticIconProps> = ({
  className = 'w-10 h-10',
  alt = 'Legal Justice Scale Icon',
}) => (
  <span className={`${ICON_FRAME_CLASSES} ${className}`}>
    <img src={iconLegalScale3d} alt={alt} className="w-full h-full object-cover scale-[1.04]" loading="eager" decoding="sync" />
  </span>
);

export const RealisticCyberShieldIcon: React.FC<RealisticIconProps> = ({
  className = 'w-10 h-10',
  alt = 'Cyber Defense Shield Icon',
}) => (
  <span className={`${ICON_FRAME_CLASSES} ${className}`}>
    <img src={iconCyberShield3d} alt={alt} className="w-full h-full object-cover scale-[1.06]" loading="eager" decoding="sync" />
  </span>
);

export const RealisticInquirySendIcon: React.FC<RealisticIconProps> = ({
  className = 'w-10 h-10',
  alt = 'Send Inquiry Icon',
}) => (
  <span className={`${ICON_FRAME_CLASSES} ${className}`}>
    <img src={iconInquirySend3d} alt={alt} className="w-full h-full object-cover scale-[1.08]" loading="eager" decoding="sync" />
  </span>
);
