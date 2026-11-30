import React from 'react';

interface TechnicalDiagramProps {
  type:
    | 'soil_excavation'
    | 'footing_rebar'
    | 'plinth_beam'
    | 'rcc_slab'
    | 'masonry_wall'
    | 'waterproofing'
    | 'electrical_conduit';
  className?: string;
}

export const TechnicalDiagram: React.FC<TechnicalDiagramProps> = ({ type, className = 'w-full h-auto' }) => {
  switch (type) {
    case 'soil_excavation':
      return (
        <svg viewBox="0 0 400 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="200" fill="#FAF7F0" rx="12" stroke="#E5DDD0" />
          <path d="M20 56 H380" stroke="#183B32" strokeWidth="2" strokeDasharray="4 4" />
          <text x="200" y="42" textAnchor="middle" fill="#183B32" fontSize="10" fontWeight="700">
            DATUM GROUND LEVEL (100.00m)
          </text>

          <rect x="60" y="56" width="240" height="106" fill="#E8EFE9" stroke="#245747" strokeWidth="2" />
          <path d="M60 84 H300" stroke="#52605B" strokeWidth="1" strokeDasharray="2 2" />
          <text x="180" y="74" textAnchor="middle" fill="#183B32" fontSize="9" fontWeight="600">
            Organic Topsoil (150mm Removed)
          </text>

          <rect x="95" y="102" width="170" height="60" fill="#B7CDBB" fillOpacity="0.65" stroke="#183B32" strokeWidth="2" />
          <text x="180" y="136" textAnchor="middle" fill="#18211E" fontSize="9.5" fontWeight="700">
            Hard Strata (SBC 180 kN/m²)
          </text>

          <line x1="318" y1="56" x2="318" y2="162" stroke="#C66B4E" strokeWidth="1.5" />
          <line x1="312" y1="56" x2="324" y2="56" stroke="#C66B4E" strokeWidth="1.5" />
          <line x1="312" y1="162" x2="324" y2="162" stroke="#C66B4E" strokeWidth="1.5" />
          <text x="328" y="112" fill="#A95640" fontSize="9" fontWeight="700">
            Depth: 2.2m
          </text>
        </svg>
      );

    case 'footing_rebar':
      return (
        <svg viewBox="0 0 400 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="200" fill="#FAF7F0" rx="12" stroke="#E5DDD0" />
          {/* PCC Bed */}
          <rect x="80" y="152" width="240" height="24" fill="#D5DEC8" stroke="#245747" strokeWidth="1.5" />
          <text x="200" y="168" textAnchor="middle" fill="#183B32" fontSize="9" fontWeight="700">
            100mm PCC Bed (M10 Grade)
          </text>

          {/* RCC Footing Trapezoid */}
          <polygon points="100,152 300,152 240,92 160,92" fill="#E8EFE9" stroke="#183B32" strokeWidth="2" />

          {/* Rebar Mesh Bottom */}
          <line x1="112" y1="142" x2="288" y2="142" stroke="#C66B4E" strokeWidth="3" />
          <circle cx="130" cy="142" r="3" fill="#183B32" />
          <circle cx="160" cy="142" r="3" fill="#183B32" />
          <circle cx="190" cy="142" r="3" fill="#183B32" />
          <circle cx="220" cy="142" r="3" fill="#183B32" />
          <circle cx="250" cy="142" r="3" fill="#183B32" />
          <circle cx="270" cy="142" r="3" fill="#183B32" />

          {/* Column Stem */}
          <rect x="175" y="28" width="50" height="64" fill="#B7CDBB" fillOpacity="0.55" stroke="#183B32" strokeWidth="2" />
          <line x1="186" y1="18" x2="186" y2="142" stroke="#C66B4E" strokeWidth="2" />
          <line x1="214" y1="18" x2="214" y2="142" stroke="#C66B4E" strokeWidth="2" />

          <line x1="218" y1="48" x2="236" y2="48" stroke="#183B32" strokeWidth="1" />
          <text x="240" y="51" fill="#183B32" fontSize="9" fontWeight="700">
            Column Verticals (Fe 550D)
          </text>

          <line x1="94" y1="126" x2="122" y2="145" stroke="#A95640" strokeWidth="1" />
          <text x="90" y="124" textAnchor="end" fill="#A95640" fontSize="8.5" fontWeight="700">
            50mm Clear Cover
          </text>
        </svg>
      );

    case 'plinth_beam':
      return (
        <svg viewBox="0 0 400 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="200" fill="#FAF7F0" rx="12" stroke="#E5DDD0" />
          <rect x="130" y="64" width="140" height="104" fill="#E8EFE9" stroke="#183B32" strokeWidth="2" />
          {/* Stirrup Ties */}
          <rect x="142" y="74" width="116" height="84" stroke="#245747" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
          {/* Main Bars */}
          <circle cx="148" cy="80" r="4" fill="#C66B4E" />
          <circle cx="252" cy="80" r="4" fill="#C66B4E" />
          <circle cx="148" cy="152" r="4" fill="#C66B4E" />
          <circle cx="252" cy="152" r="4" fill="#C66B4E" />

          {/* DPC Layer */}
          <rect x="115" y="54" width="170" height="10" fill="#183B32" />
          <text x="200" y="42" textAnchor="middle" fill="#183B32" fontSize="10" fontWeight="700">
            50mm Waterproof DPC
          </text>

          <text x="200" y="112" textAnchor="middle" fill="#183B32" fontSize="10" fontWeight="700">
            RCC M25
          </text>
          <text x="200" y="126" textAnchor="middle" fill="#52605B" fontSize="9" fontWeight="600">
            (300 x 375mm)
          </text>
        </svg>
      );

    case 'rcc_slab':
      return (
        <svg viewBox="0 0 400 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="200" fill="#FAF7F0" rx="12" stroke="#E5DDD0" />
          <rect x="40" y="72" width="320" height="62" fill="#E8EFE9" stroke="#183B32" strokeWidth="2" />
          <line x1="50" y1="116" x2="350" y2="116" stroke="#C66B4E" strokeWidth="2.5" />
          <line x1="50" y1="90" x2="168" y2="90" stroke="#245747" strokeWidth="1.5" strokeDasharray="6 3" />
          <line x1="232" y1="90" x2="350" y2="90" stroke="#245747" strokeWidth="1.5" strokeDasharray="6 3" />

          {/* Electrical Conduit */}
          <rect x="172" y="81" width="56" height="18" fill="#C5A46D" rx="3" stroke="#183B32" strokeWidth="1" />
          <text x="200" y="93" textAnchor="middle" fill="#18211E" fontSize="8.5" fontWeight="700">
            PVC Box
          </text>

          <text x="200" y="58" textAnchor="middle" fill="#183B32" fontSize="10" fontWeight="700">
            125mm Monolithic RCC Slab M25
          </text>
          <text x="200" y="152" textAnchor="middle" fill="#A95640" fontSize="9.5" fontWeight="600">
            10mm TMT Bar @ 150mm c/c
          </text>
        </svg>
      );

    case 'masonry_wall':
      return (
        <svg viewBox="0 0 400 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="200" fill="#FAF7F0" rx="12" stroke="#E5DDD0" />
          <text x="200" y="42" textAnchor="middle" fill="#183B32" fontSize="10" fontWeight="700">
            150mm AAC Blockwork (3mm Thin Polymer Joint)
          </text>

          <g stroke="#245747" strokeWidth="1.5" fill="#E8EFE9">
            <rect x="65" y="132" width="110" height="34" />
            <rect x="180" y="132" width="110" height="34" />

            <rect x="115" y="95" width="110" height="34" fill="#D4E2DC" />
            <rect x="230" y="95" width="110" height="34" fill="#D4E2DC" />

            <rect x="65" y="58" width="110" height="34" />
            <rect x="180" y="58" width="110" height="34" />
          </g>
          <line x1="60" y1="130" x2="345" y2="130" stroke="#C66B4E" strokeWidth="2" />
          <text x="200" y="184" textAnchor="middle" fill="#183B32" fontSize="9.5" fontWeight="700">
            Interlocking Staggered Bond
          </text>
        </svg>
      );

    case 'waterproofing':
      return (
        <svg viewBox="0 0 400 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="200" fill="#FAF7F0" rx="12" stroke="#E5DDD0" />
          <text x="200" y="38" textAnchor="middle" fill="#183B32" fontSize="10" fontWeight="700">
            Terrace &amp; Sunken Slab Waterproofing System
          </text>
          {/* Brickbat / Screed Slope */}
          <polygon points="55,100 345,114 345,134 55,134" fill="#E9DDC9" stroke="#A95640" strokeWidth="1.5" />
          <text x="200" y="124" textAnchor="middle" fill="#8C3D2B" fontSize="8.5" fontWeight="700">
            Graded Screed &amp; Brickbat Coba Slope (1:80)
          </text>
          {/* Polymeric Membrane */}
          <path d="M55 98 L345 112" stroke="#183B32" strokeWidth="4" />
          <text x="200" y="76" textAnchor="middle" fill="#183B32" fontSize="9" fontWeight="700">
            2-Coat Elastomeric Membrane + Fibre Mesh
          </text>
          {/* RCC Structural Slab */}
          <rect x="55" y="134" width="290" height="34" fill="#E8EFE9" stroke="#183B32" strokeWidth="1.8" />
          <text x="200" y="155" textAnchor="middle" fill="#245747" fontSize="9" fontWeight="700">
            RCC Structural Slab M25 (Ponding Tested 72h)
          </text>
        </svg>
      );

    case 'electrical_conduit':
      return (
        <svg viewBox="0 0 400 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="200" fill="#FAF7F0" rx="12" stroke="#E5DDD0" />
          <text x="200" y="38" textAnchor="middle" fill="#183B32" fontSize="10" fontWeight="700">
            Concealed FR PVC Conduit &amp; MCB Distribution
          </text>
          {/* Wall section */}
          <rect x="65" y="54" width="270" height="112" rx="6" fill="#E8EFE9" stroke="#245747" strokeWidth="1.8" />
          {/* Main DB Box */}
          <rect x="92" y="84" width="44" height="52" rx="4" fill="#183B32" />
          <text x="114" y="114" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="700">
            MCB DB
          </text>
          {/* Conduit runs */}
          <path d="M136 96 H220 V74 H305" stroke="#C66B4E" strokeWidth="3" strokeLinecap="round" />
          <path d="M136 122 H275" stroke="#C5A46D" strokeWidth="3" strokeLinecap="round" />
          {/* Switch module */}
          <rect x="275" y="106" width="38" height="32" rx="4" fill="#FFFFFF" stroke="#183B32" strokeWidth="1.8" />
          <text x="294" y="125" textAnchor="middle" fill="#183B32" fontSize="8" fontWeight="700">
            Modular
          </text>
          <text x="200" y="184" textAnchor="middle" fill="#52605B" fontSize="9" fontWeight="600">
            2.5mm / 4.0mm FRLS Copper + RCCB Earth Protection
          </text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 400 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="200" fill="#FAF7F0" rx="12" stroke="#E5DDD0" />
          <rect x="100" y="50" width="200" height="100" fill="#E8EFE9" stroke="#183B32" strokeWidth="2" strokeDasharray="4 4" rx="8" />
          <text x="200" y="104" textAnchor="middle" fill="#183B32" fontSize="11" fontWeight="700">
            Technical Schematic
          </text>
        </svg>
      );
  }
};
