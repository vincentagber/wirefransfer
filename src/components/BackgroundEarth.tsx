import React from 'react';
import Image from 'next/image';

export default function BackgroundEarth() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-[#06070a]">
      {/* High-Resolution Night Earth Background */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/earth-bg.jpg"
          alt="Earth from space"
          fill
          priority
          sizes="100vw"
          className="object-cover object-bottom sm:object-center opacity-70 filter brightness-90 contrast-110"
        />
      </div>

      {/* Atmospheric blue curve & night glow */}
      <div 
        className="absolute inset-0 z-10 opacity-60 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 100%, rgba(14, 165, 233, 0.18) 0%, rgba(2, 6, 23, 0.4) 50%, rgba(6, 7, 10, 0.9) 100%)',
        }}
      />

      {/* Deep Vignette Overlay to focus on the center card */}
      <div 
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(6, 7, 10, 0.2) 0%, rgba(6, 7, 10, 0.75) 75%, rgba(6, 7, 10, 0.95) 100%)',
        }}
      />
    </div>
  );
}
