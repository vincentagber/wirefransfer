import React from 'react';

export default function NetworkGridBackground() {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-white"
      aria-hidden="true"
    >
      <div className="absolute inset-0">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <g stroke="#d8dae0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M-120 320 L430 150 L690 510 L470 780 L-30 610 Z" opacity=".8" />
            <path d="M430 150 L720 80 L930 320 L690 510 Z" opacity=".55" />
            <path d="M690 510 L980 610 L790 900 L470 780 Z" opacity=".65" />
            <path d="M470 780 L790 900 L650 1120" opacity=".5" />
            <path d="M-30 610 L470 780 L-40 1040" opacity=".5" />
            <path d="M430 150 L180 30" opacity=".35" />
            <path d="M690 510 L1120 430" opacity=".45" />
          </g>

          <g fill="#cfd2da" opacity=".75">
            <circle cx="430" cy="150" r="7" />
            <circle cx="690" cy="510" r="7" />
            <circle cx="470" cy="780" r="7" />
            <circle cx="790" cy="900" r="7" />
            <circle cx="-30" cy="610" r="7" />
          </g>

          <g fill="none" stroke="#bfc3cd" strokeWidth="2" opacity=".85">
            <circle cx="470" cy="780" r="24" />
            <circle cx="-30" cy="610" r="20" />
            <circle cx="790" cy="900" r="18" />
          </g>
        </svg>
      </div>

    </div>
  );
}
