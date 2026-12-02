import React from 'react';

export interface IsometricStructureVisualProps {
  floors?: number;
  className?: string;
  totalBUASqFt?: number;
  isStilt?: boolean;
  steelTonnes?: number;
  cementBags?: number;
  masonryBrand?: string;
}

export const IsometricStructureVisual: React.FC<IsometricStructureVisualProps> = ({
  floors = 2,
  className = '',
  totalBUASqFt = 1440,
  isStilt = false,
  steelTonnes = 4.32,
  cementBags = 576,
  masonryBrand = 'Concrete Blocks',
}) => {
  const floorCount = Math.max(1, Math.min(4, floors || 2));
  const masonryColor = masonryBrand.includes('Clay')
    ? '#A95640'
    : masonryBrand.includes('AAC')
      ? '#64748B'
      : '#2E5A4D';

  // Compute floor stack spacing cleanly across 1..4 levels inside viewBox 760x500
  const floorHeightPx = floorCount >= 4 ? 64 : floorCount === 3 ? 78 : 96;
  const plinthY = 338;

  return (
    <div
      className={`w-full bg-[#1B3D34] text-white rounded-2xl p-4 sm:p-5 border border-[#183B32] shadow-sm select-none relative overflow-hidden ${className}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-2.5 mb-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#F28C28]" />
          <span className="font-mono text-[11px] font-bold text-[#E8EFE9] tracking-wider uppercase">
            HOW YOUR HOUSE FRAME IS BUILT
          </span>
        </div>
        <span className="font-mono text-[10px] text-[#E8EFE9] bg-white/10 px-2.5 py-0.5 rounded border border-white/15">
          {floorCount === 1 ? 'Ground Level' : `G+${floorCount - 1} Levels`} &bull; {totalBUASqFt.toLocaleString()} sq.ft
        </span>
      </div>

      {/* Isometric SVG Diagram */}
      <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] bg-[#0F2620] rounded-xl overflow-hidden border border-white/10 flex items-center justify-center p-2">
        <svg
          viewBox="0 0 760 500"
          className="w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={`Structural RCC frame showing ${floorCount} floor levels, ${steelTonnes.toFixed(2)} tonnes steel and ${cementBags} bags cement`}
        >
          <defs>
            <pattern id="soilHatch" width="16" height="8" patternUnits="userSpaceOnUse">
              <line x1="0" y1="4" x2="8" y2="4" stroke="#685346" strokeWidth="1" />
              <line x1="8" y1="8" x2="16" y2="8" stroke="#685346" strokeWidth="1" />
            </pattern>
          </defs>

          {/* Ground Strata / Excavation Zone */}
          <rect x="20" y="384" width="720" height="96" fill="url(#soilHatch)" opacity="0.32" />
          <line x1="20" y1="384" x2="740" y2="384" stroke="#8D7B68" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x="35" y="402" fill="#D5C7B7" fontSize="9" fontFamily="monospace">
            NATURAL GROUND LEVEL (NGL ±0.00)
          </text>

          {/* Trapezoidal Footings at -5'0" */}
          {[145, 380, 615].map((fx) => (
            <g key={fx} transform={`translate(${fx}, 414)`}>
              <rect x="-36" y="0" width="72" height="18" fill="#2E4F44" stroke="#B7CDBB" strokeWidth="1" />
              <polygon points="-36,0 -20,-20 20,-20 36,0" fill="#1E3830" stroke="#B7CDBB" strokeWidth="1" />
              <rect x="-8" y="-58" width="16" height="38" fill="#F28C28" opacity="0.9" />
            </g>
          ))}

          {/* Plinth Tie Beam Level */}
          <rect x="115" y={plinthY} width="530" height="18" fill="#1E3D34" stroke="#B7CDBB" strokeWidth="1.2" />
          <text x="128" y={plinthY + 12} fill="#E8EFE9" fontSize="8.5" fontFamily="monospace">
            STRONG BASE BEAM &bull; KEEPS DAMPNESS OUT
          </text>

          {/* Dynamic Multi-Floor Structural Stack */}
          {Array.from({ length: floorCount }).map((_, idx) => {
            const levelBottomY = plinthY - idx * floorHeightPx;
            const slabTopY = levelBottomY - floorHeightPx;
            const colH = floorHeightPx - 14;
            const isStiltBay = idx === 0 && isStilt;

            return (
              <g key={idx}>
                {/* Subtle Masonry Infill Indication unless Stilt Open Bay */}
                {!isStiltBay && (
                  <rect
                    x="148"
                    y={slabTopY + 14}
                    width="464"
                    height={colH}
                    fill={masonryColor}
                    fillOpacity="0.18"
                  />
                )}

                {/* 3 Vertical RCC Columns with Rebar Dotted Axes */}
                {[132, 372, 612].map((colX) => (
                  <g key={colX}>
                    <rect x={colX} y={slabTopY + 14} width="16" height={colH} fill="#2E5A4D" stroke="#B7CDBB" strokeWidth="1" />
                    <line x1={colX + 4} y1={slabTopY + 14} x2={colX + 4} y2={levelBottomY} stroke="#F28C28" strokeWidth="1.2" strokeDasharray="2 2" />
                    <line x1={colX + 12} y1={slabTopY + 14} x2={colX + 12} y2={levelBottomY} stroke="#F28C28" strokeWidth="1.2" strokeDasharray="2 2" />
                  </g>
                ))}

                {/* Monolithic RCC Floor / Roof Slab */}
                <polygon
                  points={`105,${slabTopY + 14} 655,${slabTopY + 14} 675,${slabTopY - 4} 125,${slabTopY - 4}`}
                  fill="#18362D"
                  stroke="#B7CDBB"
                  strokeWidth="1.5"
                />
                <text x="134" y={slabTopY + 8} fill="#FDE68A" fontSize="8.2" fontFamily="monospace">
                  {idx === floorCount - 1
                    ? 'TOP ROOF SLAB • WATERPROOF LAYER'
                    : isStiltBay
                      ? 'PARKING LEVEL SLAB • STRONG CONCRETE'
                      : `FLOOR ${idx + 1} ROOF SLAB • 10 FT HIGH`}
                </text>
              </g>
            );
          })}

          {/* Terrace Parapet + OHT on Topmost Slab */}
          {(() => {
            const topSlabY = plinthY - floorCount * floorHeightPx - 4;
            return (
              <g>
                <rect x="115" y={topSlabY - 14} width="530" height="14" fill="#2A5C4E" stroke="#B7CDBB" strokeWidth="1" opacity="0.85" />
                <g transform={`translate(558, ${topSlabY - 50})`}>
                  <rect x="0" y="0" width="66" height="36" rx="3" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="1.2" />
                  <text x="33" y="21" textAnchor="middle" fill="#BAE6FD" fontSize="8" fontFamily="monospace" fontWeight="bold">
                    OHT 1000L
                  </text>
                </g>
              </g>
            );
          })()}

          {/* Technical Dimension Callouts */}
          <g transform="translate(682, 412)">
            <line x1="0" y1="-28" x2="0" y2="18" stroke="#F28C28" strokeWidth="1.2" />
            <line x1="-5" y1="-28" x2="5" y2="-28" stroke="#F28C28" strokeWidth="1.2" />
            <line x1="-5" y1="18" x2="5" y2="18" stroke="#F28C28" strokeWidth="1.2" />
            <text x="8" y="-2" fill="#F28C28" fontSize="8" fontFamily="monospace">
              -5&prime;0&Prime; DEPTH
            </text>
          </g>

          <g transform={`translate(682, ${plinthY - floorHeightPx / 2})`}>
            <line x1="0" y1={-floorHeightPx / 2 + 8} x2="0" y2={floorHeightPx / 2 - 4} stroke="#B7CDBB" strokeWidth="1.2" />
            <text x="8" y="3" fill="#B7CDBB" fontSize="8" fontFamily="monospace">
              10&prime;0&Prime; FLR
            </text>
          </g>
        </svg>
      </div>

      {/* Live Engineering Quantities Footer */}
      <div className="mt-2.5 pt-2 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 text-[10.5px] text-white/85">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-[#2E5A4D] border border-[#B7CDBB] rounded-2xs inline-block" />
            ~{cementBags.toLocaleString()} Cement Bags
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-1 bg-[#F28C28] rounded-2xs inline-block" />
            ~{steelTonnes.toFixed(2)} T Fe550D Steel
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-2xs inline-block" style={{ backgroundColor: masonryColor }} />
            {masonryBrand}
          </span>
        </div>
        <span className="text-[10px] text-[#B7CDBB] italic">
          IS 456 &amp; IS 1786 quantities update live with floor count
        </span>
      </div>
    </div>
  );
};
