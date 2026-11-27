import React from 'react';

export default function Logo({ dark = false }) {
  return (
    <span className={`brand-logo ${dark ? 'dark' : ''}`}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="9" fill="#2563EB" />
        <path
          d="M7 22.5L10.5 14.2C11.1 12.8 12.4 12 13.9 12H22.1C23.6 12 24.9 12.8 25.5 14.2L29 22.5"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6.5 22.5H29.5V25.5C29.5 26.3 28.8 27 28 27H25.5C24.7 27 24 26.3 24 25.5V24.5H12V25.5C12 26.3 11.3 27 10.5 27H8C7.2 27 6.5 26.3 6.5 25.5V22.5Z"
          fill="white"
        />
        <circle cx="11.5" cy="20" r="1.4" fill="#0F172A" />
        <circle cx="24.5" cy="20" r="1.4" fill="#0F172A" />
        <path d="M12 8.5H24" stroke="#93C5FD" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span>DriveEase</span>
    </span>
  );
}
