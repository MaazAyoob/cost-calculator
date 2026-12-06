import React from 'react';

export type PageBackdropVariant =
  | 'consult-hero'
  | 'consult-directory'
  | 'consult-banner'
  | 'consult-profile'
  | 'professionals'
  | 'blogs-hero'
  | 'blogs-body'
  | 'article'
  | 'pricing-page'
  | 'guide'
  | 'workspace'
  | 'auth';

interface PageArchitecturalBackdropProps {
  variant: PageBackdropVariant;
}

/**
 * Page-specific architectural background motion system.
 * Uses distinct CAD/drafting motifs per route so pages share Hutty's cohesive
 * architectural aesthetic without repeating the Home screen skyline graphics.
 * All motion is GPU-composited CSS and automatically disabled under prefers-reduced-motion.
 */
export const PageArchitecturalBackdrop: React.FC<PageArchitecturalBackdropProps> = ({
  variant,
}) => {
  const isDark = variant === 'blogs-hero' || variant === 'consult-banner';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none z-0"
    >
      {/* Subtle Surface Drafting Pattern */}
      <div
        className="arch-anim-grid absolute inset-0"
        style={{
          opacity: isDark ? 0.16 : 0.42,
          backgroundImage:
            variant === 'blogs-body' || variant === 'article' || variant === 'consult-profile'
              ? isDark
                ? 'radial-gradient(rgba(255, 255, 255, 0.25) 1px, transparent 1px)'
                : 'radial-gradient(rgba(24, 59, 50, 0.13) 1px, transparent 1px)'
              : isDark
              ? 'linear-gradient(to right, rgba(255, 255, 255, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.12) 1px, transparent 1px)'
              : 'linear-gradient(to right, rgba(24, 59, 50, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(24, 59, 50, 0.05) 1px, transparent 1px)',
          backgroundSize:
            variant === 'blogs-body' || variant === 'article' || variant === 'consult-profile'
              ? '26px 26px'
              : '52px 52px',
          maskImage:
            'radial-gradient(ellipse 94% 90% at 50% 45%, black 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 94% 90% at 50% 45%, black 35%, transparent 100%)',
        }}
      />

      {/* Restrained Ambient Lighting Washes (Variant-Aware) */}
      {!isDark && (
        <>
          <div className="arch-anim-sunpath absolute -top-28 right-[-8%] w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(24,59,50,0.065)_0%,transparent_68%)]" />
          <div className="arch-anim-breathe absolute -bottom-24 left-[-6%] w-[460px] h-[460px] rounded-full bg-[radial-gradient(circle,rgba(198,107,78,0.07)_0%,transparent_68%)]" />
        </>
      )}

      {/* 1. CONSULTING HERO: Floor-Plan Partition & Setback Boundary Blueprint */}
      {variant === 'consult-hero' && (
        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full opacity-[0.17]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Left Perimeter Setback Dotted Margin & Flowing Tracer */}
          <rect
            x="28"
            y="26"
            width="1384"
            height="468"
            stroke="#183B32"
            strokeWidth="1"
            strokeDasharray="6 8"
            className="arch-anim-line-flow"
          />
          <line
            x1="28"
            y1="494"
            x2="1412"
            y2="494"
            pathLength={1}
            stroke="#C66B4E"
            strokeWidth="2.2"
            className="arch-anim-tracer"
          />

          {/* Top-Left Architectural Floor Plan Wall Segment + Door Swing Arc */}
          <g className="arch-anim-float">
            <path
              d="M52 140 V48 H260 V132 M52 48 H156 V112"
              pathLength={1}
              stroke="#183B32"
              strokeWidth="1.8"
              className="arch-anim-sketch"
            />
            <path
              d="M156 112 A42 42 0 0 1 198 70"
              stroke="#C66B4E"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
            <line x1="156" y1="112" x2="156" y2="70" stroke="#C66B4E" strokeWidth="1.6" />
          </g>

          {/* Bottom-Right Studio Floor Plan & North Bearing Ring */}
          <g className="arch-anim-float-alt">
            <path
              d="M1110 468 V330 H1368 V468 M1210 330 V415 H1368"
              pathLength={1}
              stroke="#183B32"
              strokeWidth="1.7"
              className="arch-anim-sketch"
            />
            <path
              d="M1210 415 A46 46 0 0 0 1164 461"
              stroke="#C66B4E"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />
            <circle
              cx="1360"
              cy="96"
              r="54"
              stroke="#183B32"
              strokeWidth="1.1"
              strokeDasharray="4 4"
              className="arch-anim-compass-slow"
            />
            <g className="arch-anim-needle">
              <path d="M1360 54 L1366 96 L1360 88 L1354 96 Z" fill="#C66B4E" fillOpacity="0.75" />
            </g>
          </g>
        </svg>
      )}

      {/* 2. CONSULTING DIRECTORY: Gentle Structural Grid Crosshairs & Datum Horizon */}
      {variant === 'consult-directory' && (
        <svg
          viewBox="0 0 1440 700"
          preserveAspectRatio="xMidYMin slice"
          className="absolute inset-0 w-full h-full opacity-[0.12]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M42 0 V700 M1398 0 V700"
            stroke="#183B32"
            strokeWidth="1"
            strokeDasharray="5 8"
            className="arch-anim-line-flow"
          />
          <circle cx="42" cy="110" r="14" stroke="#C66B4E" strokeWidth="1.1" className="arch-anim-compass" />
          <circle cx="1398" cy="540" r="18" stroke="#183B32" strokeWidth="1.1" strokeDasharray="3 4" className="arch-anim-compass-slow" />
        </svg>
      )}

      {/* 3. CONSULTING DARK BANNER: Diagonal Truss & Survey Nodes on Forest Green */}
      {variant === 'consult-banner' && (
        <svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full opacity-[0.22]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Architectural Structural Truss Linework */}
          <path
            d="M840 320 L1020 120 L1180 260 L1360 60 L1460 170"
            pathLength={1}
            stroke="#FFFFFF"
            strokeWidth="1.5"
            className="arch-anim-sketch"
          />
          <path
            d="M840 320 L1020 120 L1180 260 L1360 60 L1460 170"
            pathLength={1}
            stroke="#C66B4E"
            strokeWidth="2.4"
            className="arch-anim-tracer"
          />
          <line x1="920" y1="24" x2="1440" y2="24" stroke="#FFFFFF" strokeWidth="0.7" strokeDasharray="4 7" strokeOpacity="0.4" className="arch-anim-line-flow" />

          {/* Pulsing Engineering Nodes */}
          <g className="arch-anim-node-pulse">
            <circle cx="1020" cy="120" r="3.5" fill="#C66B4E" />
            <circle cx="1020" cy="120" r="12" stroke="#FFFFFF" strokeWidth="0.9" strokeOpacity="0.45" />
          </g>
          <g className="arch-anim-node-pulse" style={{ animationDelay: '2.4s' }}>
            <circle cx="1360" cy="60" r="3" fill="#FFFFFF" />
            <circle cx="1360" cy="60" r="14" stroke="#C66B4E" strokeWidth="1" strokeOpacity="0.6" />
          </g>
        </svg>
      )}

      {/* 4. CONSULTANT PROFILE: Structural Column Axis & Cantilever Elevation */}
      {variant === 'consult-profile' && (
        <svg
          viewBox="0 0 1440 680"
          preserveAspectRatio="xMidYMin slice"
          className="hidden sm:block absolute inset-0 w-full h-full opacity-[0.14]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer Axis Rules */}
          <line x1="64" y1="24" x2="64" y2="656" stroke="#183B32" strokeWidth="0.9" strokeDasharray="4 6" className="arch-anim-line-flow" />
          <circle cx="64" cy="48" r="14" stroke="#183B32" strokeWidth="1.2" />
          <line x1="1376" y1="24" x2="1376" y2="656" stroke="#183B32" strokeWidth="0.9" strokeDasharray="4 6" className="arch-anim-line-flow" />
          <circle cx="1376" cy="48" r="14" stroke="#C66B4E" strokeWidth="1.2" className="arch-anim-compass" />

          {/* Cantilever Drafting Triangle Bottom-Left */}
          <g className="arch-anim-float">
            <path d="M24 640 L150 560 L150 640 Z" pathLength={1} stroke="#183B32" strokeWidth="1.5" className="arch-anim-sketch" />
            <line x1="24" y1="640" x2="210" y2="640" pathLength={1} stroke="#C66B4E" strokeWidth="2.2" className="arch-anim-tracer" />
          </g>
        </svg>
      )}

      {/* 5. PROFESSIONALS JOIN PAGE: Drafting Protractor & Courtyard Geometry */}
      {variant === 'professionals' && (
        <svg
          viewBox="0 0 1440 680"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full opacity-[0.15]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g className="arch-anim-float-alt">
            <path
              d="M1160 120 A160 160 0 0 1 1380 340"
              stroke="#183B32"
              strokeWidth="1.4"
              strokeDasharray="5 5"
              className="arch-anim-ring"
            />
            <path
              d="M1210 120 A110 110 0 0 1 1380 290"
              pathLength={1}
              stroke="#C66B4E"
              strokeWidth="2"
              className="arch-anim-tracer"
            />
          </g>
          <g className="arch-anim-float">
            <rect x="28" y="470" width="126" height="126" stroke="#183B32" strokeWidth="1.4" strokeDasharray="4 4" />
            <rect x="46" y="488" width="90" height="90" stroke="#C66B4E" strokeWidth="1.2" />
          </g>
        </svg>
      )}

      {/* 6. BLOGS HERO (Dark Forest): Golden-Section Arch & Monograph Study */}
      {variant === 'blogs-hero' && (
        <svg
          viewBox="0 0 1440 400"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full opacity-[0.22]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Golden-Ratio Regulating Rectangle & Spiral Arcs on Right */}
          <g className="arch-anim-float">
            <rect x="920" y="54" width="440" height="272" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.55" />
            <line x1="1192" y1="54" x2="1192" y2="326" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="4 5" strokeOpacity="0.5" />
            <line x1="1192" y1="222" x2="1360" y2="222" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="4 5" strokeOpacity="0.5" />
            <path
              d="M920 326 A272 272 0 0 1 1192 54 A168 168 0 0 1 1360 222 A104 104 0 0 1 1256 326 A64 64 0 0 1 1192 262"
              pathLength={1}
              stroke="#FFFFFF"
              strokeWidth="1.8"
              className="arch-anim-sketch"
            />
            <path
              d="M920 326 A272 272 0 0 1 1192 54 A168 168 0 0 1 1360 222"
              pathLength={1}
              stroke="#F28C28"
              strokeWidth="2.6"
              className="arch-anim-tracer"
            />
          </g>
          {/* Gliding Horizontal Section Datum Cursor */}
          <line x1="0" y1="364" x2="1440" y2="364" stroke="#FFFFFF" strokeWidth="0.9" strokeOpacity="0.35" />
          <g className="arch-anim-ruler-scan">
            <line x1="0" y1="354" x2="0" y2="374" stroke="#F28C28" strokeWidth="2.2" />
          </g>
        </svg>
      )}

      {/* 7. BLOGS BODY & ARTICLE DETAIL: Editorial Monograph Margin Axis */}
      {(variant === 'blogs-body' || variant === 'article') && (
        <svg
          viewBox="0 0 1440 800"
          preserveAspectRatio="xMidYMin slice"
          className="hidden md:block absolute inset-0 w-full h-full opacity-[0.13]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer Editorial Margin Rules */}
          <line x1="56" y1="0" x2="56" y2="800" stroke="#183B32" strokeWidth="0.9" strokeDasharray="4 7" className="arch-anim-line-flow" />
          <line x1="1384" y1="0" x2="1384" y2="800" stroke="#183B32" strokeWidth="0.9" strokeDasharray="4 7" className="arch-anim-line-flow" />

          {/* Corner Architectural Set-Square & Monograph Crest */}
          <g className="arch-anim-float">
            <path d="M56 120 L156 120 L56 220 Z" stroke="#183B32" strokeWidth="1.2" />
            <circle cx="88" cy="152" r="9" stroke="#C66B4E" strokeWidth="1.2" className="arch-anim-node-pulse" />
          </g>

          <g className="arch-anim-float-alt">
            <path
              d="M1284 480 H1384 V640"
              pathLength={1}
              stroke="#C66B4E"
              strokeWidth="2"
              className="arch-anim-tracer"
            />
            <circle cx="1384" cy="480" r="16" stroke="#183B32" strokeWidth="1" strokeDasharray="3 3" className="arch-anim-compass" />
          </g>
        </svg>
      )}

      {/* 8. PRICING PAGE: Stepped Architectural Contour & Concentric Frame */}
      {variant === 'pricing-page' && (
        <svg
          viewBox="0 0 1440 720"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full opacity-[0.14]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 540 H180 V490 H320 M1120 490 H1260 V540 H1440"
            pathLength={1}
            stroke="#183B32"
            strokeWidth="1.5"
            className="arch-anim-sketch"
          />
          <path
            d="M0 564 H1440"
            pathLength={1}
            stroke="#C66B4E"
            strokeWidth="2"
            className="arch-anim-tracer"
          />
          <circle cx="1360" cy="110" r="88" stroke="#183B32" strokeWidth="1.1" strokeDasharray="4 6" className="arch-anim-compass-slow" />
          <circle cx="80" cy="140" r="64" stroke="#C66B4E" strokeWidth="1" strokeDasharray="3 5" className="arch-anim-ring" />
        </svg>
      )}

      {/* 9. HOW IT WORKS PAGE: Plinth-to-Superstructure Sequence Horizon */}
      {variant === 'guide' && (
        <svg
          viewBox="0 0 1440 680"
          preserveAspectRatio="xMidYMin slice"
          className="absolute inset-0 w-full h-full opacity-[0.15]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Layered Structural Datum Levels */}
          <line x1="0" y1="210" x2="1440" y2="210" stroke="#183B32" strokeWidth="0.9" strokeDasharray="6 8" className="arch-anim-line-flow" />
          <line x1="0" y1="430" x2="1440" y2="430" pathLength={1} stroke="#C66B4E" strokeWidth="2.1" className="arch-anim-tracer" />
          <g className="arch-anim-float-alt">
            <path d="M1220 90 H1380 V250" pathLength={1} stroke="#183B32" strokeWidth="1.5" className="arch-anim-sketch" />
            <circle cx="1380" cy="90" r="18" stroke="#C66B4E" strokeWidth="1.2" className="arch-anim-compass" />
          </g>
        </svg>
      )}

      {/* 10. WORKSPACE PAGES (Account, Dashboard, Report, Settings): Crisp Titleblock Crosshairs */}
      {variant === 'workspace' && (
        <svg
          viewBox="0 0 1440 680"
          preserveAspectRatio="xMidYMin slice"
          className="hidden lg:block absolute inset-0 w-full h-full opacity-[0.10]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M36 44 H76 M56 24 V64" stroke="#183B32" strokeWidth="1.2" />
          <circle cx="56" cy="44" r="16" stroke="#C66B4E" strokeWidth="1" strokeDasharray="3 4" className="arch-anim-compass-slow" />
          <line x1="0" y1="18" x2="1440" y2="18" stroke="#183B32" strokeWidth="0.8" strokeOpacity="0.5" />
          <g className="arch-anim-ruler-scan">
            <line x1="0" y1="10" x2="0" y2="26" stroke="#C66B4E" strokeWidth="2" />
          </g>
        </svg>
      )}

      {/* 11. AUTH / STATUS / NOT-FOUND PAGES: Architectural Portal Archway & Compass */}
      {variant === 'auth' && (
        <svg
          viewBox="0 0 1440 800"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full opacity-[0.14]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Portal Arch Silhouette Framing Center Content */}
          <path
            d="M470 800 V360 A250 250 0 0 1 970 360 V800"
            pathLength={1}
            stroke="#183B32"
            strokeWidth="1.5"
            className="arch-anim-sketch"
          />
          <path
            d="M495 800 V360 A225 225 0 0 1 945 360 V800"
            pathLength={1}
            stroke="#C66B4E"
            strokeWidth="1.8"
            className="arch-anim-tracer"
          />
          <circle cx="140" cy="140" r="70" stroke="#183B32" strokeWidth="1" strokeDasharray="4 5" className="arch-anim-compass-slow" />
          <circle cx="1300" cy="660" r="84" stroke="#C66B4E" strokeWidth="1" strokeDasharray="3 5" className="arch-anim-compass" />
        </svg>
      )}
    </div>
  );
};
