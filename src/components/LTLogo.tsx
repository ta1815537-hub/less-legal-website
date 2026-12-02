import React from 'react';

interface LTLogoProps {
  className?: string;
  size?: number;
}

export const LTLogo: React.FC<LTLogoProps> = ({ className = 'w-8 h-8', size }) => {
  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center shrink-0 ${className}`}
      style={size ? { width: size, height: size } : undefined}
    >
      <img
        src="/icons/less-creation-logo.png"
        alt="Less Creation"
        className="w-full h-full object-contain select-none pointer-events-none"
        loading="eager"
      />
    </div>
  );
};
