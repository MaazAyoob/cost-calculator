import React, { useEffect, useRef } from 'react';
import { formatCurrency } from '../../utils/cn';
import { prefersReducedMotion } from '../../animations/motionTokens';

/**
 * Architectural Visual & Background Graphics Library
 * Calm architectural tones: Deep Forest #1B3D34, Warm Surface #F8F8F6,
 * Accent Orange #F28C28, Deep Carbon #18211E. Plain everyday labels.
 */

/* ─────────────────────────────────────────────────────────────────────────── *
 * 0. ARCHITECTURAL BACKGROUND GRAPHICS (HIGH-CRAFT EDITORIAL BACKDROPS)
 * ─────────────────────────────────────────────────────────────────────────── */
export const HeroArchitecturalBackdrop: React.FC = () => {
  const parallaxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion()) return;
    if (window.innerWidth < 1024) return; // Desktop only subtle depth shift

    let rafId = 0;
    const updateShift = () => {
      rafId = 0;
      if (!parallaxRef.current) return;
      const progress = Math.min(1, Math.max(0, window.scrollY / 700));
      const shiftY = (progress * 10).toFixed(2);
      parallaxRef.current.style.transform = `translate3d(0, ${shiftY}px, 0)`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateShift);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* Sun-Path Warm Sunlight Sweep & Forest Sage Washes */}
      <div className="arch-anim-sunpath absolute -top-36 right-[-8%] w-[700px] h-[700px] rounded-full bg-[radial-gradient(circle,rgba(27,61,52,0.10)_0%,transparent_66%)]" />
      <div className="arch-anim-sunpath absolute -bottom-32 left-[-10%] w-[580px] h-[580px] rounded-full bg-[radial-gradient(circle,rgba(242,140,40,0.10)_0%,transparent_68%)]" />
      <div className="arch-anim-breathe absolute top-1/3 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full bg-[radial-gradient(ellipse,rgba(255,255,255,0.65)_0%,transparent_72%)]" />

      {/* Edge-Masked Fine Architectural Drafting Grid */}
      <div
        className="arch-anim-grid absolute inset-0 opacity-[0.46]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(27, 61, 52, 0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(27, 61, 52, 0.065) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 92% 88% at 52% 48%, black 35%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 92% 88% at 52% 48%, black 35%, transparent 100%)',
        }}
      />

      {/* Top-Left Calibrated Architectural Compass & Sweeping Needle */}
      <svg
        viewBox="0 0 360 360"
        className="hidden sm:block absolute -top-10 -left-12 w-72 h-72 opacity-[0.20]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="150" cy="150" r="118" stroke="#1B3D34" strokeWidth="1.2" strokeDasharray="4 5" className="arch-anim-compass" />
        <circle cx="150" cy="150" r="82" stroke="#1B3D34" strokeWidth="1" />
        <circle cx="150" cy="150" r="42" stroke="#F28C28" strokeWidth="1.3" strokeDasharray="3 3" className="arch-anim-compass-slow" />
        <line x1="20" y1="150" x2="280" y2="150" stroke="#1B3D34" strokeWidth="0.9" />
        <line x1="150" y1="20" x2="150" y2="280" stroke="#1B3D34" strokeWidth="0.9" />
        {/* Calibrating Orange North Needle */}
        <g className="arch-anim-needle">
          <path d="M150 48 L161 150 L150 132 L139 150 Z" fill="#F28C28" fillOpacity="0.72" />
          <line x1="150" y1="150" x2="150" y2="210" stroke="#1B3D34" strokeWidth="1.1" strokeOpacity="0.45" />
        </g>
        <path d="M24 276 L276 24" stroke="#1B3D34" strokeWidth="0.8" strokeDasharray="3 6" />
      </svg>

      {/* Full-Width Architectural Elevation Silhouette & Blueprint Horizon */}
      <div ref={parallaxRef} className="absolute bottom-0 left-0 right-0 will-change-transform">
        <svg
          viewBox="0 0 1440 380"
          preserveAspectRatio="xMidYMax slice"
          className="w-full h-64 sm:h-80 opacity-[0.185]"
          style={{
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.72) 58%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.72) 58%, transparent 100%)',
          }}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Architectural Ground Datum & Glowing Survey Tracer */}
          <line x1="0" y1="364" x2="1440" y2="364" stroke="#1B3D34" strokeWidth="1.6" />
          <line x1="0" y1="364" x2="1440" y2="364" pathLength={1} stroke="#F28C28" strokeWidth="2.4" className="arch-anim-tracer" />
          <line x1="0" y1="372" x2="1440" y2="372" stroke="#1B3D34" strokeWidth="0.8" strokeDasharray="6 6" className="arch-anim-line-flow" />
          <path
            d="M120 120 V364 M380 90 V364 M1060 90 V364 M1340 120 V364"
            stroke="#1B3D34"
            strokeWidth="0.8"
            strokeDasharray="4 6"
          />

          {/* Left Courtyard Duplex Wireframe + CAD Line Sketch-In */}
          <g className="arch-anim-float">
            <path
              d="M36 364 V246 H102 V186 H254 V212 H356 V364"
              pathLength={1}
              stroke="#1B3D34"
              strokeWidth="1.9"
              className="arch-anim-sketch"
            />
            <path d="M92 186 H266 L254 166 H104 Z" stroke="#1B3D34" strokeWidth="1.4" fill="#1B3D34" fillOpacity="0.06" />
            <line x1="94" y1="166" x2="264" y2="166" pathLength={1} stroke="#F28C28" strokeWidth="3.2" className="arch-anim-sketch" />
            <rect x="128" y="204" width="102" height="42" stroke="#1B3D34" strokeWidth="1.3" fill="#F28C28" className="arch-anim-window-delay-1" />
            <line x1="179" y1="204" x2="179" y2="246" stroke="#1B3D34" strokeWidth="1" />
            <rect x="64" y="272" width="76" height="54" stroke="#1B3D34" strokeWidth="1.2" fill="#E8EFE9" fillOpacity="0.4" />
            <rect x="278" y="256" width="52" height="108" stroke="#1B3D34" strokeWidth="1.2" />
            <line x1="254" y1="212" x2="364" y2="212" stroke="#F28C28" strokeWidth="2.5" />
            {/* Architectural Stylized Trees (Left) */}
            <circle cx="404" cy="306" r="24" stroke="#1B3D34" strokeWidth="1.2" strokeDasharray="3 3" className="arch-anim-compass-slow" />
            <circle cx="404" cy="306" r="14" stroke="#1B3D34" strokeWidth="1" />
            <line x1="404" y1="306" x2="404" y2="364" stroke="#1B3D34" strokeWidth="1.5" />
          </g>

          {/* Center Subtle Dimension Span Line + Light Tracer */}
          <line x1="450" y1="348" x2="900" y2="348" stroke="#1B3D34" strokeWidth="0.9" strokeDasharray="3 5" className="arch-anim-line-flow" />
          <line x1="450" y1="348" x2="900" y2="348" pathLength={1} stroke="#F28C28" strokeWidth="2" className="arch-anim-tracer" />
          <circle cx="450" cy="348" r="3" fill="#F28C28" />
          <circle cx="900" cy="348" r="3" fill="#F28C28" />

          {/* Right Contemporary Multi-Level Residence Frame + CAD Sketch-In */}
          <g className="arch-anim-float-alt">
            <path
              d="M936 364 V238 H1036 V136 H1258 V190 H1388 V364"
              pathLength={1}
              stroke="#1B3D34"
              strokeWidth="1.9"
              className="arch-anim-sketch"
            />
            <line x1="1020" y1="136" x2="1272" y2="136" pathLength={1} stroke="#F28C28" strokeWidth="3.4" className="arch-anim-sketch" />
            <rect x="1064" y="158" width="166" height="54" stroke="#1B3D34" strokeWidth="1.3" fill="#F28C28" className="arch-anim-window-delay-2" />
            <line x1="1120" y1="158" x2="1120" y2="212" stroke="#1B3D34" strokeWidth="1" />
            <line x1="1176" y1="158" x2="1176" y2="212" stroke="#1B3D34" strokeWidth="1" />
            <rect x="1282" y="218" width="76" height="72" stroke="#1B3D34" strokeWidth="1.2" fill="#E8EFE9" fillOpacity="0.35" />
            <circle cx="1414" cy="296" r="26" stroke="#1B3D34" strokeWidth="1.2" strokeDasharray="3 3" className="arch-anim-compass-slow" />
            <line x1="1414" y1="296" x2="1414" y2="364" stroke="#1B3D34" strokeWidth="1.5" />
          </g>
        </svg>
      </div>
    </div>
  );
};

export type BackdropVariant = 'light' | 'warm' | 'steps' | 'report' | 'pricing' | 'calculator';

export const SectionDraftingBackdrop: React.FC<{ variant?: BackdropVariant }> = ({
  variant = 'light',
}) => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
    {/* Soft Surface Grid */}
    <div
      className="arch-anim-grid absolute inset-0 opacity-[0.48]"
      style={{
        backgroundImage:
          variant === 'warm' || variant === 'report'
            ? 'radial-gradient(rgba(27, 61, 52, 0.12) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(27, 61, 52, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(27, 61, 52, 0.045) 1px, transparent 1px)',
        backgroundSize: variant === 'warm' || variant === 'report' ? '22px 22px' : '44px 44px',
        maskImage: 'linear-gradient(to bottom, transparent 0%, black 18%, black 85%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 18%, black 85%, transparent 100%)',
      }}
    />

    {/* Ambient Warm & Forest Glows */}
    <div className="arch-anim-breathe absolute -top-24 left-[8%] w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(242,140,40,0.085)_0%,transparent_70%)]" />
    <div className="arch-anim-breathe absolute -bottom-24 right-[6%] w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(27,61,52,0.085)_0%,transparent_70%)]" />

    {/* Variant-Specific Architectural Motifs */}
    {variant === 'steps' && (
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-[0.18]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Base Dashed Blueprint Arcs */}
        <path
          d="M-40 240 C 260 110, 520 350, 740 210 C 960 70, 1180 300, 1480 150"
          stroke="#1B3D34"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          className="arch-anim-line-flow"
        />
        {/* Glowing Survey Tracer Following the Curve */}
        <path
          d="M-40 240 C 260 110, 520 350, 740 210 C 960 70, 1180 300, 1480 150"
          pathLength={1}
          stroke="#F28C28"
          strokeWidth="2.6"
          strokeLinecap="round"
          className="arch-anim-tracer"
        />
        <path
          d="M-40 256 C 260 126, 520 366, 740 226 C 960 86, 1180 316, 1480 166"
          stroke="#F28C28"
          strokeWidth="1.1"
          strokeDasharray="3 8"
          className="arch-anim-line-flow"
        />
        {/* Registration Ticks & Calibrated Corner Crosshairs */}
        <path d="M44 48 H84 M64 28 V68" stroke="#1B3D34" strokeWidth="1.2" />
        <circle cx="64" cy="48" r="14" stroke="#F28C28" strokeWidth="1.2" strokeDasharray="3 3" className="arch-anim-compass" />
        <path d="M1356 372 H1396 M1376 352 V392" stroke="#1B3D34" strokeWidth="1.2" />
        <circle cx="1376" cy="372" r="18" stroke="#1B3D34" strokeWidth="1.2" strokeDasharray="3 3" className="arch-anim-compass-slow" />
      </svg>
    )}

    {(variant === 'report' || variant === 'warm') && (
      <svg
        viewBox="0 0 1440 520"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 w-full h-full opacity-[0.17]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Top Drafting Scale Rule + Smooth Gliding CAD Cursor */}
        <line x1="0" y1="16" x2="1440" y2="16" stroke="#1B3D34" strokeWidth="0.9" />
        <path
          d="M60 10 V22 M120 12 V20 M180 10 V22 M240 12 V20 M300 10 V22 M360 12 V20 M420 10 V22 M480 12 V20 M540 10 V22 M600 12 V20 M660 10 V22 M720 12 V20 M780 10 V22 M840 12 V20 M900 10 V22 M960 12 V20 M1020 10 V22 M1080 12 V20 M1140 10 V22 M1200 12 V20 M1260 10 V22 M1320 12 V20 M1380 10 V22"
          stroke="#1B3D34"
          strokeWidth="1.1"
        />
        <g className="arch-anim-ruler-scan">
          <line x1="0" y1="4" x2="0" y2="34" stroke="#F28C28" strokeWidth="2" />
          <polygon points="-4,4 4,4 0,10" fill="#F28C28" />
        </g>

        {/* Isometric Building Wireframe in Outer Corners + CAD Sketch */}
        <g className="arch-anim-float">
          <path
            d="M-10 470 L90 415 L190 470 L90 525 Z M-10 470 V360 L90 305 L190 360 V470 M90 305 V415"
            pathLength={1}
            stroke="#1B3D34"
            strokeWidth="1.5"
            className="arch-anim-sketch"
          />
        </g>
        <g className="arch-anim-float-alt">
          <path
            d="M1240 465 L1350 405 L1460 465 L1350 525 Z M1240 465 V340 L1350 280 L1460 340 V465 M1350 280 V405"
            pathLength={1}
            stroke="#1B3D34"
            strokeWidth="1.5"
            className="arch-anim-sketch"
          />
          <line x1="1240" y1="340" x2="1350" y2="280" stroke="#F28C28" strokeWidth="2.6" />
        </g>
      </svg>
    )}

    {variant === 'pricing' && (
      <svg
        viewBox="0 0 1440 460"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 w-full h-full opacity-[0.18]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Symmetrical Framed Residence Silhouettes in Wide Side Margins */}
        <g className="arch-anim-float">
          <path d="M24 452 V328 L104 268 L184 328 V452" pathLength={1} stroke="#1B3D34" strokeWidth="1.7" className="arch-anim-sketch" />
          <line x1="18" y1="328" x2="190" y2="328" stroke="#F28C28" strokeWidth="2.6" />
          <rect x="64" y="346" width="80" height="44" stroke="#1B3D34" strokeWidth="1.1" fill="#F28C28" className="arch-anim-window-delay-1" />
        </g>
        <g className="arch-anim-float-alt">
          <path d="M1246 452 V298 H1316 V252 H1414 V452" pathLength={1} stroke="#1B3D34" strokeWidth="1.7" className="arch-anim-sketch" />
          <line x1="1238" y1="298" x2="1324" y2="298" stroke="#F28C28" strokeWidth="2.6" />
          <line x1="1308" y1="252" x2="1420" y2="252" stroke="#F28C28" strokeWidth="2.6" />
          <rect x="1334" y="274" width="54" height="36" stroke="#1B3D34" strokeWidth="1.1" fill="#F28C28" className="arch-anim-window-delay-2" />
        </g>
        {/* Concentric Architectural Frame Arcs behind Center Cards */}
        <circle cx="720" cy="240" r="340" stroke="#1B3D34" strokeWidth="1" strokeDasharray="5 7" className="arch-anim-ring" />
        <circle cx="720" cy="240" r="460" stroke="#F28C28" strokeWidth="0.9" strokeDasharray="3 9" className="arch-anim-compass-slow" />
      </svg>
    )}

    {variant === 'calculator' && (
      <svg
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMid slice"
        className="hidden lg:block absolute inset-0 w-full h-full opacity-[0.15]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Bottom-Left Survey Compass + Gentle Needle Sweep */}
        <circle cx="64" cy="740" r="140" stroke="#1B3D34" strokeWidth="1.3" strokeDasharray="4 5" className="arch-anim-compass" />
        <circle cx="64" cy="740" r="95" stroke="#F28C28" strokeWidth="1.1" className="arch-anim-ring" />
        <line x1="0" y1="740" x2="220" y2="740" stroke="#1B3D34" strokeWidth="1" />
        <line x1="64" y1="580" x2="64" y2="800" stroke="#1B3D34" strokeWidth="1" />
        <g className="arch-anim-needle">
          <path d="M64 662 L71 740 L64 726 L57 740 Z" fill="#F28C28" fillOpacity="0.65" />
        </g>

        {/* Bottom-Right Framed Elevation + Horizon Tracer */}
        <g className="arch-anim-float-alt">
          <path d="M1280 790 V680 H1340 V635 H1428 V790" pathLength={1} stroke="#1B3D34" strokeWidth="1.6" className="arch-anim-sketch" />
          <line x1="1332" y1="635" x2="1434" y2="635" stroke="#F28C28" strokeWidth="2.6" />
          <line x1="1250" y1="790" x2="1440" y2="790" pathLength={1} stroke="#F28C28" strokeWidth="2" className="arch-anim-tracer" />
        </g>

        {/* Top-Right Secondary Instrument Ring */}
        <circle cx="1390" cy="72" r="78" stroke="#1B3D34" strokeWidth="1.1" strokeDasharray="3 4" className="arch-anim-compass-slow" />
        <line x1="1312" y1="72" x2="1468" y2="72" stroke="#1B3D34" strokeWidth="0.8" />
        <line x1="1390" y1="-6" x2="1390" y2="150" stroke="#1B3D34" strokeWidth="0.8" />
      </svg>
    )}
  </div>
);

export const SkylineWatermarkBackdrop: React.FC = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 1440 210"
    preserveAspectRatio="xMidYMax slice"
    className="pointer-events-none absolute bottom-0 left-0 right-0 w-full h-36 sm:h-44 opacity-[0.26] select-none"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Subtle Architectural Grid Horizon + Travelling Dusk Pulse */}
    <line x1="0" y1="204" x2="1440" y2="204" stroke="#FFFFFF" strokeWidth="1.4" strokeOpacity="0.6" />
    <line x1="0" y1="204" x2="1440" y2="204" pathLength={1} stroke="#F28C28" strokeWidth="2.4" className="arch-anim-tracer" />
    <line x1="0" y1="154" x2="1440" y2="154" stroke="#FFFFFF" strokeWidth="0.6" strokeDasharray="4 6" strokeOpacity="0.35" className="arch-anim-line-flow" />

    {/* Twilight Survey Nodes Above Rooflines */}
    <g className="arch-anim-node-pulse">
      <circle cx="486" cy="58" r="2.2" fill="#F28C28" />
      <circle cx="486" cy="58" r="6" stroke="#FFFFFF" strokeWidth="0.7" strokeOpacity="0.5" />
    </g>
    <g className="arch-anim-node-pulse" style={{ animationDelay: '2.2s' }}>
      <path d="M936 42 H948 M942 36 V48" stroke="#F28C28" strokeWidth="1.1" />
    </g>
    <g className="arch-anim-node-pulse" style={{ animationDelay: '3.8s' }}>
      <circle cx="1192" cy="52" r="2" fill="#FFFFFF" />
      <circle cx="1192" cy="52" r="7" stroke="#F28C28" strokeWidth="0.7" strokeOpacity="0.55" />
    </g>

    <g className="arch-anim-float">
      {/* Contemporary Indian Neighborhood Skyline: CAD Sketch-In + Dusk Roof Accents */}
      <path
        d="M0 204 H72 V136 L138 88 L204 136 V204 H316 V118 H442 V154 H548 V204 H892 V134 H992 V94 H1136 V142 H1228 V204 H1310 V126 L1366 86 L1422 126 V204 H1440"
        pathLength={1}
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinejoin="round"
        className="arch-anim-sketch"
      />

      {/* Warm Glowing Architectural Roof Accents */}
      <line x1="114" y1="106" x2="138" y2="88" stroke="#F28C28" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="308" y1="118" x2="450" y2="118" stroke="#F28C28" strokeWidth="3" strokeLinecap="round" />
      <line x1="984" y1="94" x2="1144" y2="94" stroke="#F28C28" strokeWidth="3" strokeLinecap="round" />
      <line x1="1342" y1="104" x2="1366" y2="86" stroke="#F28C28" strokeWidth="2.8" strokeLinecap="round" />

      {/* Staggered Warm Lit Home Windows */}
      <rect x="118" y="150" width="40" height="22" rx="2" fill="#F28C28" stroke="#FFFFFF" strokeWidth="0.9" className="arch-anim-window-delay-1" />
      <rect x="348" y="138" width="54" height="24" rx="2" fill="#F28C28" stroke="#FFFFFF" strokeWidth="0.9" className="arch-anim-window-delay-2" />
      <rect x="1028" y="114" width="64" height="26" rx="2" fill="#F28C28" stroke="#FFFFFF" strokeWidth="0.9" className="arch-anim-window-delay-3" />
      <rect x="1348" y="142" width="36" height="22" rx="2" fill="#F28C28" stroke="#FFFFFF" strokeWidth="0.9" className="arch-anim-window-delay-1" />

      {/* Stylized Neighborhood Trees */}
      <circle cx="258" cy="166" r="16" stroke="#FFFFFF" strokeWidth="1.1" strokeDasharray="3 3" className="arch-anim-compass-slow" />
      <line x1="258" y1="166" x2="258" y2="204" stroke="#FFFFFF" strokeWidth="1.2" />
      <circle cx="1268" cy="164" r="18" stroke="#FFFFFF" strokeWidth="1.1" strokeDasharray="3 3" className="arch-anim-compass-slow" />
      <line x1="1268" y1="164" x2="1268" y2="204" stroke="#FFFFFF" strokeWidth="1.2" />
    </g>
  </svg>
);

/* ─────────────────────────────────────────────────────────────────────────── *
 * 1. HOW IT WORKS: THREE SIMPLE COORDINATED ILLUSTRATIONS
 * ─────────────────────────────────────────────────────────────────────────── */
export const HowItWorksStepVisual: React.FC<{
  step: 'plot' | 'home' | 'report';
  className?: string;
}> = ({ step, className = 'w-full h-auto' }) => {
  if (step === 'plot') {
    return (
      <svg viewBox="0 0 360 190" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Plot open space diagram">
        <rect width="360" height="190" rx="10" fill="#F8F8F6" />
        <path d="M0 38 H360 M0 76 H360 M0 114 H360 M0 152 H360 M72 0 V190 M144 0 V190 M216 0 V190 M288 0 V190" stroke="#1B3D34" strokeOpacity="0.055" />

        {/* Road in Front */}
        <rect x="44" y="152" width="272" height="24" rx="4" fill="#18211E" />
        <line x1="56" y1="164" x2="304" y2="164" stroke="#F28C28" strokeWidth="1.5" strokeDasharray="8 6" />
        <text x="180" y="167" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="700" fontFamily="monospace">
          ROAD IN FRONT (30 FT)
        </text>

        {/* Outer Plot Boundary */}
        <rect x="76" y="24" width="208" height="114" rx="3" fill="#FFFDF8" stroke="#1B3D34" strokeWidth="2" />
        <pattern id="howPlotHatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#F28C28" strokeOpacity="0.28" strokeWidth="1.5" />
        </pattern>
        <rect x="77" y="25" width="206" height="112" fill="url(#howPlotHatch)" />

        {/* Space for House */}
        <rect x="96" y="37" width="186" height="84" rx="3" fill="#E8EFE9" stroke="#1B3D34" strokeWidth="1.8" />
        <rect x="102" y="43" width="174" height="72" fill="none" stroke="#1B3D34" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="3 3" />

        <text x="189" y="75" textAnchor="middle" fill="#1B3D34" fontSize="10.5" fontWeight="800" fontFamily="sans-serif">
          SPACE FOR YOUR HOME
        </text>
        <text x="189" y="90" textAnchor="middle" fill="#18211E" fontSize="8.5" fontWeight="700" fontFamily="monospace">
          OPEN SPACE CHECKED
        </text>

        {/* Width Tag */}
        <line x1="76" y1="14" x2="284" y2="14" stroke="#1B3D34" strokeWidth="1" />
        <rect x="148" y="6" width="64" height="14" rx="3" fill="#F8F8F6" />
        <text x="180" y="16" textAnchor="middle" fill="#1B3D34" fontSize="8.5" fontWeight="700" fontFamily="monospace">
          YOUR PLOT
        </text>

        {/* Front Gap Tag */}
        <rect x="136" y="137" width="106" height="12" rx="3" fill="#FFF7ED" stroke="#F28C28" strokeWidth="0.8" />
        <text x="189" y="145.5" textAnchor="middle" fill="#C2410C" fontSize="7.5" fontWeight="700" fontFamily="monospace">
          FRONT OPEN SPACE
        </text>

        {/* North Compass (Calibrated Ring & Needle Sway Only — Plot Measurements Fixed) */}
        <g transform="translate(316, 36)">
          <circle cx="0" cy="0" r="13" fill="#FFFFFF" stroke="#1B3D34" strokeWidth="1.2" strokeDasharray="4 2" className="arch-anim-compass" />
          <polygon points="0,-8 3.5,1 0,-1.5 -3.5,1" fill="#F28C28" className="arch-anim-needle" />
          <text x="0" y="9" textAnchor="middle" fill="#1B3D34" fontSize="7.5" fontWeight="800" fontFamily="sans-serif">
            N
          </text>
        </g>
      </svg>
    );
  }

  if (step === 'home') {
    return (
      <svg viewBox="0 0 360 190" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Simple room layout illustration">
        <rect width="360" height="190" rx="10" fill="#F8F8F6" />
        <path d="M0 38 H360 M0 76 H360 M0 114 H360 M0 152 H360 M72 0 V190 M144 0 V190 M216 0 V190 M288 0 V190" stroke="#1B3D34" strokeOpacity="0.055" />

        {/* Simple Room Plan */}
        <rect x="44" y="20" width="272" height="146" rx="3" fill="#FFFFFF" stroke="#1B3D34" strokeWidth="4" />
        <rect x="188" y="20" width="5" height="146" fill="#1B3D34" />
        <rect x="44" y="102" width="144" height="5" fill="#1B3D34" />
        <rect x="193" y="94" width="123" height="5" fill="#1B3D34" />
        <rect x="118" y="107" width="5" height="59" fill="#1B3D34" />

        <rect x="47" y="23" width="141" height="79" fill="#E8EFE9" fillOpacity="0.48" />
        <rect x="193" y="23" width="121" height="71" fill="#FAF4E8" fillOpacity="0.7" />
        <rect x="193" y="99" width="121" height="64" fill="#E8EFE9" fillOpacity="0.48" />

        {/* Friendly Furniture Outlines */}
        <rect x="64" y="34" width="46" height="15" rx="2" fill="#FFFFFF" stroke="#1B3D34" strokeWidth="1.2" />
        <rect x="248" y="34" width="48" height="36" rx="2" fill="#FFFFFF" stroke="#1B3D34" strokeWidth="1.2" />
        <path d="M52 158 V116 H106 V129 H65 V158 Z" fill="#FAF4E8" stroke="#1B3D34" strokeWidth="1.1" />
        <rect x="128" y="116" width="54" height="42" fill="#F8F8F6" stroke="#1B3D34" strokeWidth="1" />
        <path d="M138 116 V158 M148 116 V158 M158 116 V158 M168 116 V158" stroke="#1B3D34" strokeOpacity="0.5" strokeWidth="1" />

        {/* Door Swing & Windows */}
        <path d="M100 166 V148 A18 18 0 0 1 118 166" stroke="#F28C28" strokeWidth="1.4" strokeDasharray="2 2" fill="none" className="arch-anim-line-flow" />
        <rect x="86" y="17" width="56" height="6" fill="#B7CDBB" stroke="#1B3D34" strokeWidth="1.2" />

        {/* Plain Room Labels */}
        <text x="122" y="84" textAnchor="middle" fill="#1B3D34" fontSize="8.5" fontWeight="800" fontFamily="sans-serif">
          LIVING ROOM
        </text>
        <text x="254" y="84" textAnchor="middle" fill="#1B3D34" fontSize="8.5" fontWeight="800" fontFamily="sans-serif">
          BEDROOM 1
        </text>
        <text x="254" y="134" textAnchor="middle" fill="#1B3D34" fontSize="8.5" fontWeight="800" fontFamily="sans-serif">
          BEDROOM 2
        </text>
        <text x="82" y="144" textAnchor="middle" fill="#1B3D34" fontSize="8" fontWeight="800" fontFamily="sans-serif">
          KITCHEN
        </text>

        <text x="180" y="180" textAnchor="middle" fill="#52605B" fontSize="8" fontFamily="monospace" fontWeight="700">
          FLOORS &bull; ROOMS &bull; LOOK &amp; FEEL
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 190" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Home cost and material report sheet preview">
      <rect width="360" height="190" rx="10" fill="#F8F8F6" />
      <rect x="120" y="18" width="192" height="154" rx="8" fill="#FFFFFF" stroke="#CBD5CB" strokeWidth="1.5" />
      <rect x="134" y="30" width="164" height="14" rx="3" fill="#E8EFE9" />
      {[56, 72, 88, 104, 120, 136].map((yPos, i) => (
        <g key={yPos}>
          <rect x="134" y={yPos} width={108 - (i % 2) * 18} height="5.5" rx="2" fill="#18211E" fillOpacity="0.14" />
          <rect x="258" y={yPos} width="38" height="5.5" rx="2" fill="#1B3D34" fillOpacity="0.22" />
        </g>
      ))}

      <rect x="48" y="24" width="186" height="146" rx="10" fill="#1B3D34" stroke="#18211E" strokeWidth="1.5" />
      <rect x="64" y="38" width="44" height="4" rx="2" fill="#F28C28" className="arch-anim-window-delay-1" />
      <text x="64" y="55" fill="#FFFFFF" fontSize="10" fontWeight="800" fontFamily="sans-serif">
        YOUR HOME REPORT
      </text>
      <text x="64" y="67" fill="#B7CDBB" fontSize="7.5" fontFamily="monospace">
        13-PAGE EASY PLAN PDF
      </text>

      <rect x="64" y="79" width="154" height="44" rx="6" fill="#245747" stroke="#347A62" strokeWidth="1" />
      <text x="74" y="94" fill="#B7CDBB" fontSize="7.5" fontFamily="monospace" fontWeight="700">
        TOTAL HOME COST
      </text>
      <text x="74" y="113" fill="#FFFFFF" fontSize="14.5" fontWeight="900" fontFamily="monospace">
        ₹ 51,80,492
      </text>

      <rect x="64" y="135" width="88" height="7" rx="2" fill="#E8EFE9" />
      <rect x="154" y="135" width="40" height="7" rx="2" fill="#F28C28" />
      <rect x="196" y="135" width="22" height="7" rx="2" fill="#C5A46D" />
      <text x="64" y="156" fill="#B7CDBB" fontSize="7" fontFamily="monospace">
        STEEL &bull; CEMENT &bull; PAY STEPS
      </text>
    </svg>
  );
};

/* ─────────────────────────────────────────────────────────────────────────── *
 * 2. WHY HUTTY: COMPACT TECHNICAL CONCEPT DIAGRAMS
 * ─────────────────────────────────────────────────────────────────────────── */
export const ConceptDiagramGraphic: React.FC<{
  kind: 'cost' | 'materials' | 'stages' | 'report';
}> = ({ kind }) => {
  switch (kind) {
    case 'cost':
      return (
        <svg viewBox="0 0 220 96" className="w-full h-auto" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect width="220" height="96" rx="8" fill="#F8F8F6" stroke="#E2E6E2" />
          <rect x="16" y="20" width="76" height="52" rx="3" fill="#FFFFFF" stroke="#1B3D34" strokeWidth="1.5" />
          <rect x="24" y="27" width="60" height="36" rx="2" fill="#E8EFE9" stroke="#1B3D34" strokeDasharray="3 2" strokeWidth="1" />
          <text x="54" y="48" textAnchor="middle" fill="#1B3D34" fontSize="8" fontWeight="800" fontFamily="monospace">
            ₹ / SQ.FT
          </text>
          <rect x="108" y="22" width="96" height="10" rx="3" fill="#1B3D34" />
          <rect x="108" y="40" width="64" height="10" rx="3" fill="#F28C28" />
          <rect x="108" y="58" width="44" height="10" rx="3" fill="#245747" fillOpacity="0.65" />
          <text x="108" y="83" fill="#5C6964" fontSize="7.5" fontFamily="monospace" fontWeight="700">
            STRUCTURE &bull; FINISH &bull; PIPES
          </text>
        </svg>
      );
    case 'materials':
      return (
        <svg viewBox="0 0 220 96" className="w-full h-auto" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect width="220" height="96" rx="8" fill="#F8F8F6" stroke="#E2E6E2" />
          <line x1="20" y1="26" x2="72" y2="26" stroke="#1B3D34" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="20" y1="35" x2="72" y2="35" stroke="#F28C28" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="20" y1="44" x2="72" y2="44" stroke="#1B3D34" strokeWidth="3.5" strokeLinecap="round" />
          <text x="46" y="64" textAnchor="middle" fill="#1B3D34" fontSize="7.5" fontFamily="monospace" fontWeight="700">
            STEEL
          </text>
          <rect x="92" y="18" width="38" height="34" rx="4" fill="#FFFFFF" stroke="#1B3D34" strokeWidth="1.5" />
          <path d="M98 30 H124 M98 38 H118" stroke="#F28C28" strokeWidth="2" />
          <text x="111" y="64" textAnchor="middle" fill="#1B3D34" fontSize="7.5" fontFamily="monospace" fontWeight="700">
            CEMENT
          </text>
          <g fill="#E8EFE9" stroke="#1B3D34" strokeWidth="1.2">
            <rect x="148" y="22" width="26" height="13" />
            <rect x="176" y="22" width="26" height="13" />
            <rect x="160" y="37" width="26" height="13" />
          </g>
          <text x="175" y="64" textAnchor="middle" fill="#1B3D34" fontSize="7.5" fontFamily="monospace" fontWeight="700">
            BLOCKS
          </text>
          <text x="110" y="83" textAnchor="middle" fill="#5C6964" fontSize="7.5" fontFamily="monospace" fontWeight="700">
            EXACT MATERIAL LIST
          </text>
        </svg>
      );
    case 'stages':
      return (
        <svg viewBox="0 0 220 96" className="w-full h-auto" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect width="220" height="96" rx="8" fill="#F8F8F6" stroke="#E2E6E2" />
          <rect x="18" y="20" width="46" height="9" rx="4.5" fill="#1B3D34" />
          <rect x="58" y="34" width="54" height="9" rx="4.5" fill="#F28C28" />
          <rect x="102" y="48" width="56" height="9" rx="4.5" fill="#1B3D34" />
          <rect x="148" y="62" width="54" height="9" rx="4.5" fill="#245747" />
          <text x="110" y="85" textAnchor="middle" fill="#5C6964" fontSize="7.5" fontFamily="monospace" fontWeight="700">
            PAY ONLY WHEN WORK FINISHES
          </text>
        </svg>
      );
    case 'report':
    default:
      return (
        <svg viewBox="0 0 220 96" className="w-full h-auto" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect width="220" height="96" rx="8" fill="#F8F8F6" stroke="#E2E6E2" />
          <rect x="26" y="14" width="58" height="62" rx="5" fill="#1B3D34" />
          <rect x="35" y="24" width="24" height="3" rx="1.5" fill="#F28C28" />
          <rect x="35" y="32" width="40" height="22" rx="3" fill="#245747" />
          <rect x="94" y="18" width="100" height="58" rx="5" fill="#FFFFFF" stroke="#CBD5CB" strokeWidth="1.2" />
          <rect x="104" y="28" width="48" height="5" rx="2" fill="#1B3D34" />
          <rect x="104" y="39" width="76" height="4" rx="2" fill="#E2E6E2" />
          <rect x="104" y="48" width="64" height="4" rx="2" fill="#E2E6E2" />
          <rect x="104" y="57" width="80" height="8" rx="2" fill="#E8EFE9" />
          <text x="110" y="87" textAnchor="middle" fill="#5C6964" fontSize="7.5" fontFamily="monospace" fontWeight="700">
            EASY 13-PAGE PDF GUIDE
          </text>
        </svg>
      );
  }
};

/* ─────────────────────────────────────────────────────────────────────────── *
 * 3. STEP 5 & REPORT PREVIEW: BUILDING SIDE VIEW & HEIGHT PROFILE
 * ─────────────────────────────────────────────────────────────────────────── */
export const BuildingElevationGraphic: React.FC<{
  floors?: number;
  isStilt?: boolean;
  houseType?: string;
  totalCost?: number;
  buaSqFt?: number;
  plotWidth?: number;
  plotLength?: number;
  compact?: boolean;
}> = ({
  floors = 2,
  isStilt = false,
  houseType = 'Duplex',
  totalCost = 5180492,
  buaSqFt = 1440,
  plotWidth = 30,
  plotLength = 40,
  compact = false,
}) => {
  const safeFloors = Math.max(1, Math.min(5, floors));
  const floorHeightFt = 10;
  const plinthFt = 2.5;
  const headroomFt = 7.5;
  const stiltFt = isStilt ? 8.5 : 0;
  const totalHeightFt = plinthFt + (isStilt ? safeFloors - 1 : safeFloors) * floorHeightFt + stiltFt + headroomFt;

  const groundY = 186;
  const pxPerFloor = safeFloors >= 4 ? 24 : 30;
  const plinthPx = 9;
  const roofH = 18;

  return (
    <div className="bg-[#FAF9F6] rounded-2xl border border-[#DCE3DE] p-4 space-y-2.5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#F28C28] block">
            Side View &amp; Total Height
          </span>
          <h4 className="text-xs sm:text-sm font-bold text-[#1B3D34] font-heading">
            {plotWidth}&apos; &times; {plotLength}&apos; Plot &bull; {safeFloors === 1 ? '1 Floor' : `${safeFloors} Floors`} {houseType}
          </h4>
        </div>
        {!compact && (
          <div className="text-right font-mono text-[11px]">
            <span className="font-bold text-[#1B3D34] block">{formatCurrency(totalCost)}</span>
            <span className="text-[#5C6964]">{buaSqFt.toLocaleString()} sq.ft total space</span>
          </div>
        )}
      </div>

      <svg
        viewBox="0 0 460 212"
        className="w-full h-auto rounded-xl bg-white border border-[#E5E7EB]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={`Front view showing ${safeFloors} floor levels and ${totalHeightFt.toFixed(1)} ft total height`}
      >
        <path d="M0 44 H460 M0 88 H460 M0 132 H460 M0 176 H460 M76 0 V212 M152 0 V212 M228 0 V212 M304 0 V212 M380 0 V212" stroke="#1B3D34" strokeOpacity="0.045" />

        <line x1="28" y1={groundY} x2="432" y2={groundY} stroke="#18211E" strokeWidth="2" />
        <rect x="28" y={groundY} width="404" height="16" fill="#E8EFE9" fillOpacity="0.55" />
        <text x="42" y={groundY + 11} fill="#1B3D34" fontSize="7.5" fontFamily="monospace" fontWeight="700">
          STREET LEVEL (0 FT)
        </text>

        <rect x="115" y={groundY - plinthPx} width="210" height={plinthPx} fill="#1B3D34" />

        {Array.from({ length: safeFloors }).map((_, idx) => {
          const yBottom = groundY - plinthPx - idx * pxPerFloor;
          const yTop = yBottom - pxPerFloor;
          const isStiltLevel = idx === 0 && isStilt;

          return (
            <g key={idx}>
              {isStiltLevel ? (
                <>
                  <rect x="115" y={yTop} width="210" height={pxPerFloor} fill="#F8F8F6" stroke="#1B3D34" strokeWidth="1.5" />
                  {[126, 182, 248, 304].map((cx) => (
                    <rect key={cx} x={cx} y={yTop + 3} width="8" height={pxPerFloor - 3} fill="#1B3D34" />
                  ))}
                  <text x="220" y={yTop + pxPerFloor / 2 + 3} textAnchor="middle" fill="#5C6964" fontSize="7.5" fontFamily="monospace" fontWeight="700">
                    PARKING SPACE
                  </text>
                </>
              ) : (
                <>
                  <rect x="115" y={yTop} width="210" height={pxPerFloor} fill="#FFFDF8" stroke="#1B3D34" strokeWidth="1.5" />
                  <rect x="115" y={yTop} width="26" height={pxPerFloor} fill="#F28C28" fillOpacity="0.22" stroke="#1B3D34" strokeWidth="1" />
                  <rect x="155" y={yTop + 7} width="50" height={pxPerFloor - 14} rx="1.5" fill="#E8EFE9" stroke="#1B3D34" strokeWidth="1.2" />
                  <line x1="180" y1={yTop + 7} x2="180" y2={yBottom - 7} stroke="#1B3D34" strokeWidth="0.9" />
                  {idx === 0 ? (
                    <rect x="244" y={yBottom - (pxPerFloor - 7)} width="22" height={pxPerFloor - 7} fill="#8B4E24" stroke="#1B3D34" strokeWidth="1.2" />
                  ) : (
                    <>
                      <rect x="228" y={yTop + 7} width="80" height={pxPerFloor - 14} rx="1.5" fill="#E8EFE9" stroke="#1B3D34" strokeWidth="1.2" />
                      <rect x="225" y={yBottom - 10} width="86" height="10" fill="#B7CDBB" fillOpacity="0.55" stroke="#1B3D34" strokeWidth="1" />
                    </>
                  )}
                </>
              )}
              <rect x="111" y={yTop} width="218" height="3.5" fill="#1B3D34" />
              <text x="104" y={yTop + pxPerFloor / 2 + 3} textAnchor="end" fill="#1B3D34" fontSize="8" fontFamily="monospace" fontWeight="700">
                {idx === 0 ? 'GROUND' : `FLOOR ${idx + 1}`}
              </text>
            </g>
          );
        })}

        {(() => {
          const terraceY = groundY - plinthPx - safeFloors * pxPerFloor;
          return (
            <g>
              <rect x="115" y={terraceY - 10} width="210" height="10" fill="#E8EFE9" stroke="#1B3D34" strokeWidth="1.2" />
              <rect x="111" y={terraceY - 12} width="218" height="3" fill="#F28C28" />
              <rect x="132" y={terraceY - 10 - roofH} width="56" height={roofH} fill="#1B3D34" />
              <text x="160" y={terraceY - 10 - 6} textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontFamily="monospace">
                WATER TANK
              </text>

              <line x1="354" y1={terraceY - 10 - roofH} x2="354" y2={groundY} stroke="#F28C28" strokeWidth="1.4" />
              <line x1="348" y1={terraceY - 10 - roofH} x2="360" y2={terraceY - 10 - roofH} stroke="#F28C28" strokeWidth="1.4" />
              <line x1="348" y1={groundY} x2="360" y2={groundY} stroke="#F28C28" strokeWidth="1.4" />
              <text x="366" y={(groundY + terraceY) / 2 - 2} fill="#18211E" fontSize="9.5" fontWeight="800" fontFamily="monospace">
                ~{totalHeightFt.toFixed(1)} FT
              </text>
              <text x="366" y={(groundY + terraceY) / 2 + 10} fill="#5C6964" fontSize="7.5" fontFamily="monospace">
                TOTAL HEIGHT
              </text>
            </g>
          );
        })()}
      </svg>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────────────── *
 * 4. STEP 3 & STEP 4 MATERIAL & FINISH MINI-GRAPHICS
 * ─────────────────────────────────────────────────────────────────────────── */
export const StructuralMaterialGraphic: React.FC<{
  kind: 'steel' | 'cement' | 'masonry_concrete' | 'masonry_aac' | 'masonry_clay';
}> = ({ kind }) => {
  if (kind === 'steel') {
    return (
      <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0 rounded-lg border border-[#DCE3DE] bg-[#F8F8F6]" fill="none" aria-hidden="true">
        <line x1="8" y1="36" x2="36" y2="8" stroke="#18211E" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="12" y1="32" x2="32" y2="12" stroke="#F28C28" strokeWidth="1.8" strokeDasharray="2 3" />
        <line x1="16" y1="36" x2="36" y2="16" stroke="#1B3D34" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'cement') {
    return (
      <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0 rounded-lg border border-[#DCE3DE] bg-[#F8F8F6]" fill="none" aria-hidden="true">
        <rect x="9" y="8" width="26" height="28" rx="4" fill="#E8EFE9" stroke="#1B3D34" strokeWidth="1.6" />
        <rect x="13" y="15" width="18" height="7" rx="1.5" fill="#F28C28" />
        <line x1="14" y1="27" x2="30" y2="27" stroke="#1B3D34" strokeWidth="1.5" />
        <line x1="14" y1="31" x2="25" y2="31" stroke="#1B3D34" strokeOpacity="0.5" strokeWidth="1.5" />
      </svg>
    );
  }
  const fill = kind === 'masonry_clay' ? '#C66B4E' : kind === 'masonry_aac' ? '#E5ECE9' : '#9CA3AF';
  const stroke = kind === 'masonry_clay' ? '#7C2D12' : '#1B3D34';
  return (
    <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0 rounded-lg border border-[#DCE3DE] bg-[#F8F8F6]" fill="none" aria-hidden="true">
      <rect x="6" y="11" width="15" height="9" fill={fill} stroke={stroke} strokeWidth="1.2" />
      <rect x="23" y="11" width="15" height="9" fill={fill} stroke={stroke} strokeWidth="1.2" />
      <rect x="13" y="23" width="18" height="9" fill={fill} stroke={stroke} strokeWidth="1.2" />
    </svg>
  );
};

export const FinishPreviewGraphic: React.FC<{
  kind:
    | 'floor_vitrified'
    | 'floor_granite'
    | 'floor_marble'
    | 'door_standard'
    | 'door_luxury'
    | 'door_economy'
    | 'paint_premium'
    | 'paint_royale'
    | 'mep_premium'
    | 'mep_luxury';
}> = ({ kind }) => {
  switch (kind) {
    case 'floor_vitrified':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0 rounded-xl border border-[#DCE3DE] bg-[#FAF9F6]" fill="none" aria-hidden="true">
          <rect x="6" y="6" width="17" height="17" fill="#FFFFFF" stroke="#CBD5CB" strokeWidth="1.2" />
          <rect x="25" y="6" width="17" height="17" fill="#F3F2EE" stroke="#CBD5CB" strokeWidth="1.2" />
          <rect x="6" y="25" width="17" height="17" fill="#F3F2EE" stroke="#CBD5CB" strokeWidth="1.2" />
          <rect x="25" y="25" width="17" height="17" fill="#FFFFFF" stroke="#CBD5CB" strokeWidth="1.2" />
          <line x1="9" y1="9" x2="17" y2="17" stroke="#1B3D34" strokeOpacity="0.18" strokeWidth="1.4" />
        </svg>
      );
    case 'floor_granite':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0 rounded-xl border border-[#DCE3DE] bg-[#2D3532]" fill="none" aria-hidden="true">
          <circle cx="14" cy="14" r="1.8" fill="#E5E7EB" fillOpacity="0.65" />
          <circle cx="30" cy="16" r="1.2" fill="#F28C28" fillOpacity="0.55" />
          <circle cx="22" cy="28" r="2" fill="#CBD5E1" fillOpacity="0.5" />
          <circle cx="35" cy="34" r="1.6" fill="#FFFFFF" fillOpacity="0.45" />
          <circle cx="12" cy="35" r="1.4" fill="#9CA3AF" fillOpacity="0.7" />
        </svg>
      );
    case 'floor_marble':
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0 rounded-xl border border-[#DCE3DE] bg-[#FFFDF8]" fill="none" aria-hidden="true">
          <path d="M4 18 C16 14, 24 26, 44 20" stroke="#C5A46D" strokeWidth="1.6" strokeOpacity="0.7" />
          <path d="M8 34 C18 28, 30 38, 42 30" stroke="#8B4E24" strokeWidth="1.2" strokeOpacity="0.45" />
          <rect x="6" y="34" width="36" height="8" rx="1" fill="#8B4E24" fillOpacity="0.82" />
        </svg>
      );
    case 'door_standard':
    case 'door_luxury':
    case 'door_economy': {
      const woodColor = kind === 'door_luxury' ? '#6E3B1E' : kind === 'door_standard' ? '#8B4E24' : '#5C4332';
      const frameColor = kind === 'door_economy' ? '#374151' : '#1B3D34';
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0 rounded-xl border border-[#DCE3DE] bg-[#F8F8F6]" fill="none" aria-hidden="true">
          <rect x="7" y="8" width="15" height="32" fill={woodColor} stroke="#18211E" strokeWidth="1.2" />
          <circle cx="19" cy="25" r="1.4" fill="#F28C28" />
          <rect x="25" y="10" width="17" height="22" fill="#E8EFE9" stroke={frameColor} strokeWidth="1.6" />
          <line x1="33.5" y1="10" x2="33.5" y2="32" stroke={frameColor} strokeWidth="1.2" />
        </svg>
      );
    }
    case 'paint_premium':
    case 'paint_royale': {
      const topCoat = kind === 'paint_royale' ? '#F7F3EA' : '#FAF8F5';
      const accentCoat = kind === 'paint_royale' ? '#1B3D34' : '#F28C28';
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0 rounded-xl border border-[#DCE3DE] bg-[#F8F8F6]" fill="none" aria-hidden="true">
          <rect x="7" y="9" width="34" height="9" rx="2" fill={topCoat} stroke="#CBD5CB" strokeWidth="1" />
          <rect x="7" y="20" width="34" height="9" rx="2" fill="#E9DDC9" />
          <rect x="7" y="31" width="34" height="8" rx="2" fill={accentCoat} />
        </svg>
      );
    }
    case 'mep_premium':
    case 'mep_luxury':
    default:
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0 rounded-xl border border-[#DCE3DE] bg-[#F8F8F6]" fill="none" aria-hidden="true">
          <path d="M12 10 V24 H34" stroke="#1B3D34" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="34" cy="24" r="5" fill={kind === 'mep_luxury' ? '#C5A46D' : '#F28C28'} stroke="#18211E" strokeWidth="1.2" />
          <path d="M10 35 H38" stroke="#1B3D34" strokeDasharray="3 2" strokeWidth="1.5" />
        </svg>
      );
  }
};
