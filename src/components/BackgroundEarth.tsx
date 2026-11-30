import React from 'react';
import Image from 'next/image';

export default function BackgroundEarth() {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-[#06070a]"
      aria-hidden="true"
    >
      {/* Night Earth horizon backdrop */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/earth-bg.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-bottom sm:object-center opacity-65 brightness-[0.88] contrast-[1.08]"
        />
      </div>

      {/* Measured atmospheric depth gradient */}
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse 85% 65% at 50% 100%, rgba(14, 165, 233, 0.12) 0%, rgba(6, 7, 10, 0.45) 55%, rgba(6, 7, 10, 0.92) 100%)',
        }}
      />

      {/* Focused radial scrim behind primary utility card */}
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(6, 7, 10, 0.18) 0%, rgba(6, 7, 10, 0.68) 68%, rgba(6, 7, 10, 0.95) 100%)',
        }}
      />
    </div>
  );
}
