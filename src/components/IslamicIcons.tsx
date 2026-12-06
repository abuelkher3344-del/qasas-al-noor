import React from 'react';

interface IconProps {
  className?: string;
  size?: number;
}

export const AppEmblemSVG: React.FC<IconProps> = ({ className = '', size = 44 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="emblemBg" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#065F46" />
        <stop offset="55%" stopColor="#047857" />
        <stop offset="100%" stopColor="#1E3A5F" />
      </linearGradient>
      <linearGradient id="goldFill" x1="25" y1="15" x2="95" y2="105" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F5D37A" />
        <stop offset="50%" stopColor="#C69320" />
        <stop offset="100%" stopColor="#9C6F10" />
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="112" height="112" rx="28" fill="url(#emblemBg)" stroke="url(#goldFill)" strokeWidth="3.5" />
    {/* 8-point Islamic geometric star */}
    <polygon
      points="60,12 72,28 92,28 92,48 108,60 92,72 92,92 72,92 60,108 48,92 28,92 28,72 12,60 28,48 28,28 48,28"
      fill="none"
      stroke="#E0B24C"
      strokeOpacity="0.28"
      strokeWidth="1.5"
    />
    {/* Crescent at top */}
    <path
      d="M65 20C57.5 20 51.5 25.8 51.5 33C51.5 40.2 57.5 46 65 46C61 44.5 58.2 39.4 58.2 33C58.2 26.6 61 21.5 65 20Z"
      fill="url(#goldFill)"
    />
    {/* Hanging lantern of light */}
    <path d="M60 36V44" stroke="#F5D37A" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M53 46H67L65 62H55L53 46Z" fill="url(#goldFill)" stroke="#FBF8F1" strokeWidth="1.2" />
    <circle cx="60" cy="54" r="3.5" fill="#FFFBEB" />
    {/* Open Story Book */}
    <path
      d="M28 74C38 69 50 71 60 77C70 71 82 69 92 74V94C82 89 70 91 60 96C50 91 38 89 28 94V74Z"
      fill="#FBF8F1"
      stroke="url(#goldFill)"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path d="M60 77V96" stroke="#C69320" strokeWidth="2" />
    <path d="M36 80H52M36 86H50M68 80H84M70 86H84" stroke="#047857" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const StoryIconSVG: React.FC<{ iconKey: string; className?: string }> = ({
  iconKey,
  className = 'w-6 h-6'
}) => {
  switch (iconKey) {
    case 'cosmos':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" strokeLinecap="round" />
        </svg>
      );
    case 'kaaba':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="1.8">
          <path d="M4 7l8-4 8 4v10l-8 4-8-4V7z" strokeLinejoin="round" />
          <path d="M4 11l8 4 8-4M12 15v6" strokeLinecap="round" />
        </svg>
      );
    case 'ship':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="1.8">
          <path d="M3 15l2 4h14l2-4H3z" strokeLinejoin="round" />
          <path d="M12 4v11M12 5l6 6h-6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M2 21c2-1 4-1 6 0s4 1 6 0 4-1 6 0" strokeLinecap="round" />
        </svg>
      );
    case 'scales':
    case 'balance':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="1.8">
          <path d="M12 3v18M5 21h14M4 7h16" strokeLinecap="round" />
          <path d="M6 7l-3 6h6l-3-6zM18 7l-3 6h6l-3-6z" strokeLinejoin="round" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="1.8">
          <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3z" strokeLinejoin="round" />
          <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'sword':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="1.8">
          <path d="M19 5l-9 9M19 5h-4M19 5v4M8 12l4 4M5 19l4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'lamp':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="1.8">
          <path d="M12 2v3M8 7h8l-1.5 10h-5L8 7zM9 20h6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'crescent':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="1.8">
          <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" strokeLinejoin="round" />
          <path d="M16 5l.8 1.6L18.5 7l-1.3 1.1.3 1.7L16 9l-1.5.8.3-1.7L13.5 7l1.7-.4L16 5z" fill="currentColor" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="1.8">
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v18H6.5A2.5 2.5 0 0 1 4 18.5v-13z" />
          <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v18h5.5a2.5 2.5 0 0 0 2.5-2.5v-13z" />
        </svg>
      );
    case 'crown':
    case 'gem':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="1.8">
          <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z" strokeLinejoin="round" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="1.8">
          <path d="M12 20s-7-4.5-9-8.5C1.5 8 3.5 5 7 5c2 0 3.7 1.1 5 2.8C13.3 6.1 15 5 17 5c3.5 0 5.5 3 4 6.5-2 4-9 8.5-9 8.5z" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="1.8">
          <path d="M12 3l2.6 5.4L20.5 9l-4.3 4.2 1 5.8L12 16.2 6.8 19l1-5.8L3.5 9l5.9-.6L12 3z" strokeLinejoin="round" />
        </svg>
      );
  }
};
