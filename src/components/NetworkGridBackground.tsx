import React from 'react';

export default function NetworkGridBackground() {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-[#161820]"
      aria-hidden="true"
    >
      {/* Subtle dot grid */}
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            'radial-gradient(circle, #c8fa37 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Network nodes & connections */}
      <div className="absolute inset-0 opacity-[0.18]">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 1200 800"
          preserveAspectRatio="none"
          className="inset-0"
        >
          <defs>
            <circle id="node" r="1.75" fill="#c8fa37" />
          </defs>

          {/* Connections */}
          <g stroke="#c8fa37" strokeWidth="1" fill="none">
            <line x1="120" y1="200" x2="340" y2="260" strokeOpacity="0.35" />
            <line x1="340" y1="260" x2="560" y2="210" strokeOpacity="0.35" />
            <line x1="560" y1="210" x2="780" y2="300" strokeOpacity="0.35" />
            <line x1="780" y1="300" x2="1020" y2="240" strokeOpacity="0.35" />
            <line x1="1020" y1="240" x2="1120" y2="420" strokeOpacity="0.35" />
            <line x1="1120" y1="420" x2="980" y2="560" strokeOpacity="0.35" />
            <line x1="980" y1="560" x2="760" y2="620" strokeOpacity="0.35" />
            <line x1="760" y1="620" x2="540" y2="540" strokeOpacity="0.35" />
            <line x1="540" y1="540" x2="320" y2="600" strokeOpacity="0.35" />
            <line x1="320" y1="600" x2="140" y2="520" strokeOpacity="0.35" />
            <line x1="140" y1="520" x2="260" y2="360" strokeOpacity="0.35" />
            <line x1="260" y1="360" x2="440" y2="420" strokeOpacity="0.35" />
            <line x1="440" y1="420" x2="620" y2="480" strokeOpacity="0.35" />
            <line x1="620" y1="480" x2="860" y2="440" strokeOpacity="0.35" />
            <line x1="860" y1="440" x2="1080" y2="340" strokeOpacity="0.35" />
          </g>

          {/* Nodes */}
          <g>
            <use href="#node" x="120" y="200" fillOpacity="0.5" />
            <use href="#node" x="340" y="260" fillOpacity="0.65" />
            <use href="#node" x="560" y="210" fillOpacity="0.55" />
            <use href="#node" x="780" y="300" fillOpacity="0.6" />
            <use href="#node" x="1020" y="240" fillOpacity="0.5" />
            <use href="#node" x="1120" y="420" fillOpacity="0.45" />
            <use href="#node" x="980" y="560" fillOpacity="0.55" />
            <use href="#node" x="760" y="620" fillOpacity="0.5" />
            <use href="#node" x="540" y="540" fillOpacity="0.6" />
            <use href="#node" x="320" y="600" fillOpacity="0.5" />
            <use href="#node" x="140" y="520" fillOpacity="0.45" />
            <use href="#node" x="260" y="360" fillOpacity="0.55" />
            <use href="#node" x="440" y="420" fillOpacity="0.5" />
            <use href="#node" x="620" y="480" fillOpacity="0.55" />
            <use href="#node" x="860" y="440" fillOpacity="0.5" />
            <use href="#node" x="1080" y="340" fillOpacity="0.45" />
            <use href="#node" x="600" y="120" fillOpacity="0.4" />
            <use href="#node" x="300" y="100" fillOpacity="0.35" />
            <use href="#node" x="900" y="100" fillOpacity="0.35" />
            <use href="#node" x="500" y="700" fillOpacity="0.4" />
          </g>
        </svg>
      </div>

      {/* Depth vignette so content stays readable */}
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse 72% 58% at 50% 34%, rgba(22, 24, 32, 0.12) 0%, rgba(22, 24, 32, 0.38) 58%, rgba(22, 24, 32, 0.82) 100%)',
        }}
      />
    </div>
  );
}
