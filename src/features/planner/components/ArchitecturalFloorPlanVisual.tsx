import React from 'react';

export interface ArchitecturalFloorPlanVisualProps {
  buaSqFt?: number;
  bedrooms?: number;
  bathrooms?: number;
  hasKitchen?: boolean;
  hasBalcony?: boolean;
  floors?: number;
  houseType?: string;
  className?: string;
}

export const ArchitecturalFloorPlanVisual: React.FC<ArchitecturalFloorPlanVisualProps> = ({
  buaSqFt = 1440,
  bedrooms = 3,
  bathrooms = 3,
  hasKitchen = true,
  hasBalcony = true,
  floors = 2,
  houseType = 'Duplex',
  className = '',
}) => {
  const safeFloors = Math.max(1, floors || 1);
  const floorSqFt = Math.max(250, Math.round((buaSqFt || 1440) / safeFloors));
  const safeBeds = Math.max(1, bedrooms || 1);
  const safeBaths = Math.max(1, bathrooms || 1);

  // Proportional room areas computed directly from per-floor built-up area
  const livingSqFt = Math.round(floorSqFt * (hasKitchen ? 0.34 : 0.44));
  const masterSqFt = Math.round(floorSqFt * (safeBeds === 1 ? 0.32 : 0.24));
  const secondZoneSqFt = Math.round(floorSqFt * 0.19);
  const kitchenSqFt = Math.round(floorSqFt * 0.14);

  const masterDims = safeBeds === 1 ? "15' × 14'" : "13' × 13'";
  const isRental = houseType.toLowerCase().includes('rental');
  const secondRoomLabel =
    safeBeds >= 3 ? `BEDROOM 02 (+${safeBeds - 2} MORE)` : 'BEDROOM 02';

  return (
    <div
      className={`w-full bg-[#1B3D34] text-white rounded-2xl p-4 sm:p-5 border border-[#183B32] shadow-sm select-none relative overflow-hidden ${className}`}
    >
      {/* Top Header & Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-2.5 mb-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#F28C28]" />
          <span className="font-mono text-[11px] font-bold text-[#E8EFE9] tracking-wider uppercase">
            {isRental ? 'FLOOR PLAN • OWNER + RENTAL' : `YOUR FLOOR PLAN • ${houseType.toUpperCase()}`}
          </span>
        </div>
        <span className="font-mono text-[10px] text-[#E8EFE9] bg-white/10 px-2.5 py-0.5 rounded border border-white/15 tabular-nums">
          {safeFloors === 1 ? 'Ground' : `G+${safeFloors - 1}`} &bull; ~{floorSqFt.toLocaleString()} sq.ft/floor
        </span>
      </div>

      {/* SVG Architectural Floor Plan */}
      <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] bg-[#0F2620] rounded-xl overflow-hidden border border-white/10 flex items-center justify-center p-2">
        <svg
          viewBox="0 0 800 520"
          className="w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={`Dynamic CAD floor plan for ${safeBeds} bedroom, ${safeBaths} bathroom, ${floorSqFt} sq.ft per floor`}
        >
          <defs>
            <pattern id="wallHatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#347A62" strokeWidth="1.5" />
            </pattern>
            <pattern id="floorTiles" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth="0.8" />
            </pattern>
            <pattern id="woodFlooring" width="40" height="10" patternUnits="userSpaceOnUse">
              <path d="M 0 10 L 40 10 M 20 0 L 20 10" fill="none" stroke="rgba(242,140,40,0.09)" strokeWidth="0.8" />
            </pattern>
          </defs>

          <rect width="800" height="520" fill="#0F2620" />
          <g opacity="0.14">
            <line x1="40" y1="0" x2="40" y2="520" stroke="#FFFFFF" strokeDasharray="2 4" strokeWidth="0.5" />
            <line x1="760" y1="0" x2="760" y2="520" stroke="#FFFFFF" strokeDasharray="2 4" strokeWidth="0.5" />
            <line x1="0" y1="40" x2="800" y2="40" stroke="#FFFFFF" strokeDasharray="2 4" strokeWidth="0.5" />
            <line x1="0" y1="480" x2="800" y2="480" stroke="#FFFFFF" strokeDasharray="2 4" strokeWidth="0.5" />
          </g>

          {/* Optional Balcony Terrace Deck when hasBalcony is selected */}
          {hasBalcony && (
            <g>
              <rect x="60" y="24" width="220" height="36" fill="#17382F" stroke="#F28C28" strokeWidth="1.4" strokeDasharray="4 2" />
              <text x="170" y="45" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
                SIT-OUT / BALCONY DECK
              </text>
            </g>
          )}

          {/* Room Floor Zones */}
          <rect x="70" y="70" width="380" height="230" fill="url(#floorTiles)" />
          <rect x="470" y="70" width="260" height={safeBeds === 1 ? 400 : 230} fill="url(#woodFlooring)" />
          {safeBeds >= 2 && <rect x="470" y="320" width="260" height="150" fill="url(#floorTiles)" />}
          {hasKitchen && <rect x="70" y="320" width="220" height="150" fill="url(#floorTiles)" />}
          <rect x="310" y="320" width="140" height={safeBaths > 1 ? 90 : 150} fill="#14362C" />
          {safeBaths > 1 && <rect x="310" y="420" width="140" height="50" fill="#14362C" />}

          {/* Outer Perimeter Walls */}
          <rect x="60" y="60" width="680" height="420" fill="none" stroke="#3A7565" strokeWidth="16" />
          <rect x="60" y="60" width="680" height="420" fill="none" stroke="#B7CDBB" strokeWidth="1.2" opacity="0.65" />

          {/* Internal Partition Walls */}
          <rect x="460" y="60" width="10" height="420" fill="url(#wallHatch)" stroke="#3A7565" strokeWidth="1" />
          <rect x="60" y="310" width="410" height="10" fill="url(#wallHatch)" stroke="#3A7565" strokeWidth="1" />
          {safeBeds >= 2 && (
            <rect x="460" y="310" width="280" height="10" fill="url(#wallHatch)" stroke="#3A7565" strokeWidth="1" />
          )}
          <rect x="300" y="310" width="10" height="170" fill="url(#wallHatch)" stroke="#3A7565" strokeWidth="1" />
          {safeBaths > 1 && (
            <rect x="300" y="415" width="170" height="6" fill="url(#wallHatch)" stroke="#3A7565" strokeWidth="0.8" />
          )}

          {/* Structural RCC Columns */}
          {[
            { cx: 60, cy: 60 },
            { cx: 280, cy: 60 },
            { cx: 460, cy: 60 },
            { cx: 740, cy: 60 },
            { cx: 60, cy: 310 },
            { cx: 300, cy: 310 },
            { cx: 460, cy: 310 },
            { cx: 740, cy: 310 },
            { cx: 60, cy: 480 },
            { cx: 300, cy: 480 },
            { cx: 460, cy: 480 },
            { cx: 740, cy: 480 },
          ].map((col, cIdx) => (
            <rect
              key={cIdx}
              x={col.cx - 7}
              y={col.cy - 7}
              width="14"
              height="14"
              fill="#F28C28"
              stroke="#FFFFFF"
              strokeWidth="1.2"
            />
          ))}

          {/* Door Openings & Swing Arcs */}
          <line x1="180" y1="480" x2="230" y2="480" stroke="#0F2620" strokeWidth="18" />
          <path d="M 180 472 A 45 45 0 0 0 225 427" stroke="#F28C28" strokeWidth="1.4" strokeDasharray="3 3" fill="none" />
          <line x1="180" y1="472" x2="180" y2="427" stroke="#F28C28" strokeWidth="1.8" />

          <line x1="460" y1="120" x2="460" y2="160" stroke="#0F2620" strokeWidth="12" />
          <path d="M 465 120 A 40 40 0 0 1 505 160" stroke="#B7CDBB" strokeWidth="1.2" strokeDasharray="2 3" fill="none" />
          <line x1="465" y1="120" x2="505" y2="120" stroke="#B7CDBB" strokeWidth="1.5" />

          {safeBeds >= 2 && (
            <>
              <line x1="460" y1="340" x2="460" y2="380" stroke="#0F2620" strokeWidth="12" />
              <path d="M 465 380 A 40 40 0 0 0 505 340" stroke="#B7CDBB" strokeWidth="1.2" strokeDasharray="2 3" fill="none" />
              <line x1="465" y1="380" x2="505" y2="380" stroke="#B7CDBB" strokeWidth="1.5" />
            </>
          )}

          {/* Glazed Windows */}
          <line x1="300" y1="60" x2="420" y2="60" stroke="#0F2620" strokeWidth="18" />
          <rect x="300" y="56" width="120" height="8" fill="#B7CDBB" stroke="#1B3D34" strokeWidth="1" />
          <line x1="740" y1="120" x2="740" y2="200" stroke="#0F2620" strokeWidth="18" />
          <rect x="736" y="120" width="8" height="80" fill="#B7CDBB" stroke="#1B3D34" strokeWidth="1" />
          <line x1="740" y1="350" x2="740" y2="430" stroke="#0F2620" strokeWidth="18" />
          <rect x="736" y="350" width="8" height="80" fill="#B7CDBB" stroke="#1B3D34" strokeWidth="1" />

          {/* Room Labels (100% Synced to Entered Inputs) */}
          <g transform="translate(260, 175)">
            <text textAnchor="middle" fill="#FFFFFF" fontSize="13" fontFamily="sans-serif" fontWeight="bold" letterSpacing="0.8">
              LIVING &amp; DINING
            </text>
            <text textAnchor="middle" y="18" fill="#B7CDBB" fontSize="10.5" fontFamily="monospace">
              ~{livingSqFt} sq.ft &bull; {isRental ? 'UNIT HALL' : 'FAMILY ZONE'}
            </text>
          </g>

          <g transform={`translate(600, ${safeBeds === 1 ? 260 : 175})`}>
            <text textAnchor="middle" fill="#FFFFFF" fontSize="13" fontFamily="sans-serif" fontWeight="bold" letterSpacing="0.8">
              MASTER BEDROOM
            </text>
            <text textAnchor="middle" y="18" fill="#FDE68A" fontSize="10.5" fontFamily="monospace">
              {masterDims} &bull; ~{masterSqFt} sq.ft
            </text>
          </g>

          {safeBeds >= 2 && (
            <g transform="translate(600, 395)">
              <text textAnchor="middle" fill="#FFFFFF" fontSize="12" fontFamily="sans-serif" fontWeight="bold" letterSpacing="0.6">
                {secondRoomLabel}
              </text>
              <text textAnchor="middle" y="17" fill="#B7CDBB" fontSize="10" fontFamily="monospace">
                ~{secondZoneSqFt} sq.ft &bull; {safeBeds} TOTAL BEDS
              </text>
            </g>
          )}

          <g transform="translate(180, 395)">
            <text textAnchor="middle" fill="#FFFFFF" fontSize="12" fontFamily="sans-serif" fontWeight="bold" letterSpacing="0.8">
              {hasKitchen ? 'KITCHEN & UTILITY' : 'STUDY / UTILITY'}
            </text>
            <text textAnchor="middle" y="17" fill="#B7CDBB" fontSize="10" fontFamily="monospace">
              ~{kitchenSqFt} sq.ft
            </text>
          </g>

          <g transform={`translate(380, ${safeBaths > 1 ? 365 : 395})`}>
            <text textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontFamily="sans-serif" fontWeight="bold">
              BATHROOM 01
            </text>
            <text textAnchor="middle" y="14" fill="#B7CDBB" fontSize="8" fontFamily="monospace">
              {safeBaths} BATH{safeBaths > 1 ? 'S TOTAL' : ''}
            </text>
          </g>

          {safeBaths > 1 && (
            <g transform="translate(380, 446)">
              <text textAnchor="middle" fill="#FFFFFF" fontSize="9" fontFamily="sans-serif" fontWeight="bold">
                COMMON BATH (+{safeBaths - 1})
              </text>
            </g>
          )}

          {/* North Arrow & Scale Bar */}
          <g transform="translate(730, 36)">
            <circle cx="0" cy="0" r="15" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.25)" strokeWidth="0.9" />
            <polygon points="0,-11 4,0 0,-2.5 -4,0" fill="#F28C28" />
            <text x="0" y="11" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="bold" fontFamily="sans-serif">
              N
            </text>
          </g>

          <g transform="translate(70, 502)">
            <rect x="0" y="0" width="80" height="4" fill="#FFFFFF" opacity="0.6" />
            <rect x="0" y="0" width="40" height="4" fill="#F28C28" />
            <text x="0" y="-4" fill="#B7CDBB" fontSize="7" fontFamily="monospace">0</text>
            <text x="40" y="-4" fill="#B7CDBB" fontSize="7" fontFamily="monospace">5ft</text>
            <text x="80" y="-4" fill="#B7CDBB" fontSize="7" fontFamily="monospace">10ft</text>
          </g>
        </svg>
      </div>

      {/* Blueprint Legend Footer */}
      <div className="mt-2.5 pt-2 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 text-[10.5px] text-white/80">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-[#F28C28] rounded-2xs inline-block" />
            Strong Pillars
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-[#3A7565] border border-[#B7CDBB] rounded-2xs inline-block" />
            Outer &amp; Inner Walls
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-1 bg-[#B7CDBB] rounded-2xs inline-block" />
            Windows
          </span>
        </div>
        <span className="text-[10px] text-[#B7CDBB] italic">
          {safeBeds} Bed &bull; {safeBaths} Bath &bull; {safeFloors === 1 ? '1 Floor' : `${safeFloors} Floors`} Schematic
        </span>
      </div>
    </div>
  );
};
