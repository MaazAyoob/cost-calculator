import React from 'react';
import { useWizardStore } from '../../../store/useWizardStore';
import {
  Layers,
  Sparkles,
  Check,
  DoorClosed,
  Paintbrush,
  Zap,
} from 'lucide-react';

export const Step4Finishes: React.FC = () => {
  const store = useWizardStore();
  const {
    flooringZones,
    doors,
    windows,
    painting,
    bathroomFittings,
    electrical,
    setFlooringZone,
    setDoorSelection,
    setWindowSelection,
    setPaintingSelection,
    setBathroomFittingSelection,
    setElectricalSelection,
  } = store;

  const currentFlooring = flooringZones?.living || 'Vitrified Tiles 800x800mm';
  const currentPaint = painting?.internalPaint || 'Premium Emulsion';
  const currentWindows = windows?.subGrade || 'Standard uPVC';
  const currentSanitary = bathroomFittings?.sanitaryTier || 'Premium (Jaquar / Kohler / Grohe)';

  // 1. Flooring presets
  const handleSelectFlooring = (choice: 'vitrified' | 'granite' | 'marble') => {
    if (choice === 'vitrified') {
      setFlooringZone('living', 'Vitrified Tiles 800x800mm');
      setFlooringZone('kitchenDining', 'Vitrified Tiles');
      setFlooringZone('bedrooms', 'Vitrified Tiles');
    } else if (choice === 'granite') {
      setFlooringZone('living', 'Granite Slabs');
      setFlooringZone('kitchenDining', 'Granite Slabs');
      setFlooringZone('bedrooms', 'Vitrified Tiles 800x800mm');
    } else {
      setFlooringZone('living', 'Italian Marble');
      setFlooringZone('kitchenDining', 'Italian Marble');
      setFlooringZone('bedrooms', 'Wooden Laminated Flooring');
    }
  };

  // 2. Door & Window presets
  const handleSelectOpenings = (choice: 'standard' | 'luxury' | 'economy') => {
    if (choice === 'standard') {
      setDoorSelection('mainDoor', 'Premium Teak');
      setDoorSelection('internalDoor', 'Flush Door');
      setWindowSelection('uPVC', 'Standard uPVC');
    } else if (choice === 'luxury') {
      setDoorSelection('mainDoor', 'Premium Teak');
      setDoorSelection('internalDoor', 'Teak Veneer');
      setWindowSelection('uPVC', 'Luxury / Fenesta uPVC');
    } else {
      setDoorSelection('mainDoor', 'Normal Teak');
      setDoorSelection('internalDoor', 'Flush Door');
      setWindowSelection('Aluminium', 'Standard Aluminium');
    }
  };

  // 3. Paint presets
  const handleSelectPaint = (choice: 'premium' | 'royale' | 'economy') => {
    if (choice === 'premium') {
      setPaintingSelection('Premium Emulsion', 'Ultima Weather Proof', 'Asian Paints');
    } else if (choice === 'royale') {
      setPaintingSelection('Royale Luxury Emulsion', 'Ultima Weather Proof', 'Asian Paints');
    } else {
      setPaintingSelection('Tractor Emulsion', 'Apex Weather Proof', 'Asian Paints');
    }
  };

  // 4. MEP presets
  const handleSelectMep = (choice: 'premium' | 'luxury' | 'economy') => {
    if (choice === 'premium') {
      setBathroomFittingSelection('Premium (Jaquar / Kohler / Grohe)', 'Astral');
      setElectricalSelection('Mid-range (V-Guard)');
    } else if (choice === 'luxury') {
      setBathroomFittingSelection('Luxury (Toto / Duravit)', 'Astral');
      setElectricalSelection('Premium (Finolex / Polycab)');
    } else {
      setBathroomFittingSelection('Mass Market (Cera / Hindware / Parryware)', 'Supreme');
      setElectricalSelection('Economy (Anchor)');
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Step Header */}
      <div className="space-y-1.5 border-b border-[#E2E6E2] pb-4">
        <span className="text-[11px] font-semibold tracking-wider text-[#2B5E50] block">
          Step 4 of 5 &bull; FINISHES &amp; FITTINGS
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#18211E] tracking-tight">
          Select your home finishes.
        </h2>
        <p className="text-xs sm:text-sm text-[#5C6964] leading-relaxed">
          Choose your style for floor tiles, doors, windows, paint, and bathroom fittings.
        </p>
      </div>

      {/* 1. Main Flooring Options */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-[#18211E] uppercase font-mono tracking-wider flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-[#C66B4E]" />
          <span>1. Flooring &amp; Tiles</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            {
              id: 'vitrified',
              label: 'Vitrified Tiles (800×800mm)',
              sub: 'Hutty Standard / Premium',
              desc: 'High-gloss vitrified tiles in all living spaces, anti-skid in bathrooms & heavy parking tiles.',
              active: currentFlooring.includes('Vitrified'),
              swatchStyle: {
                background: 'linear-gradient(135deg, #FAF8F3 0%, #ECE8DF 55%, #FFFFFF 100%)',
              },
            },
            {
              id: 'granite',
              label: 'Granite Slabs & Vitrified',
              sub: 'Natural Stone Accent',
              desc: 'Polished Sadarahalli or Black granite for stairs and lobby, premium vitrified tiles in rooms.',
              active: currentFlooring.includes('Granite'),
              swatchStyle: {
                background: 'radial-gradient(circle at 25% 25%, #6B7280 0%, #374151 45%, #1F2937 100%)',
              },
            },
            {
              id: 'marble',
              label: 'Italian Marble & Wood Finish',
              sub: 'Luxury Residence',
              desc: 'Imported natural Italian marble in formal living areas, laminated wooden tiles in bedrooms.',
              active: currentFlooring.includes('Marble'),
              swatchStyle: {
                background: 'linear-gradient(125deg, #FFFFFF 0%, #E5E7EB 30%, #F7F3EA 52%, #9C7A54 54%, #F7F3EA 100%)',
              },
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectFlooring(item.id as any)}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between space-y-2.5 select-none active:scale-[0.985] ${
                item.active ? 'border-[#183B32] bg-[#E8EFE9] shadow-2xs' : 'border-[#E5E7EB] bg-white hover:bg-[#F8F8F6]'
              }`}
            >
              <div>
                <div className="flex items-start gap-2.5 mb-1.5">
                  <span
                    aria-hidden="true"
                    style={item.swatchStyle}
                    className="w-8 h-8 rounded-lg border border-black/15 shrink-0 shadow-2xs"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs sm:text-sm font-bold text-[#18211E] font-heading leading-tight">{item.label}</span>
                      {item.active && <Check className="w-4 h-4 text-[#C66B4E] shrink-0" />}
                    </div>
                    <span className="text-[10px] font-mono font-bold text-[#C66B4E] block mt-0.5">{item.sub}</span>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-[#66716B] leading-relaxed">{item.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Doors & Windows Options */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-[#18211E] uppercase font-mono tracking-wider flex items-center gap-1.5">
          <DoorClosed className="w-3.5 h-3.5 text-[#C66B4E]" />
          <span>2. Doors &amp; Windows (Joinery)</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            {
              id: 'standard',
              label: 'Teak Main + uPVC 3-Track',
              sub: 'Recommended Standard',
              desc: 'Polished teak main entrance door, quality flush internal doors, and 3-track sliding uPVC windows with insect mesh.',
              active: !currentWindows.includes('Luxury') && !currentWindows.includes('Aluminium'),
              swatchStyle: {
                background: 'linear-gradient(90deg, #8B4E24 0%, #8B4E24 50%, #F1EFEA 50%, #F1EFEA 100%)',
              },
            },
            {
              id: 'luxury',
              label: 'Burma Teak + Fenesta uPVC',
              sub: 'Architectural Luxury',
              desc: 'Carved solid Burma teak entrance, veneered internal doors, and acoustic insulated Fenesta uPVC windows.',
              active: currentWindows.includes('Luxury'),
              swatchStyle: {
                background: 'linear-gradient(90deg, #6E3B1E 0%, #6E3B1E 50%, #E7E0D3 50%, #E7E0D3 100%)',
              },
            },
            {
              id: 'economy',
              label: 'Hardwood + Aluminium',
              sub: 'Value Choice',
              desc: 'Hardwood main frame with commercial flush doors and powder-coated aluminium sliding windows.',
              active: currentWindows.includes('Aluminium'),
              swatchStyle: {
                background: 'linear-gradient(90deg, #5C4332 0%, #5C4332 50%, #374151 50%, #374151 100%)',
              },
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectOpenings(item.id as any)}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between space-y-2.5 select-none active:scale-[0.985] ${
                item.active ? 'border-[#183B32] bg-[#E8EFE9] shadow-2xs' : 'border-[#E5E7EB] bg-white hover:bg-[#F8F8F6]'
              }`}
            >
              <div>
                <div className="flex items-start gap-2.5 mb-1.5">
                  <span
                    aria-hidden="true"
                    style={item.swatchStyle}
                    className="w-8 h-8 rounded-lg border border-black/15 shrink-0 shadow-2xs"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs sm:text-sm font-bold text-[#18211E] font-heading leading-tight">{item.label}</span>
                      {item.active && <Check className="w-4 h-4 text-[#C66B4E] shrink-0" />}
                    </div>
                    <span className="text-[10px] font-mono font-bold text-[#C66B4E] block mt-0.5">{item.sub}</span>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-[#66716B] leading-relaxed">{item.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Wall Painting & Weatherproofing */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-[#18211E] uppercase font-mono tracking-wider flex items-center gap-1.5">
          <Paintbrush className="w-3.5 h-3.5 text-[#C66B4E]" />
          <span>3. Painting &amp; Surface Finishes</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {[
            {
              id: 'premium',
              label: 'Asian Paints Premium Emulsion',
              sub: 'Putty + Primer + 2 Coats',
              desc: 'Washable interior wall emulsion with smooth matte finish, paired with weather-proof Apex exterior protection.',
              active: currentPaint === 'Premium Emulsion',
              palette: ['#F7F3EA', '#E9DDC9', '#C66B4E'],
            },
            {
              id: 'royale',
              label: 'Asian Paints Royale Luxury',
              sub: 'Teflon Coating + High Sheen',
              desc: 'Luxury stain-resistant Teflon surface emulsion for silky smooth interiors and Ultima weatherproof exterior coating.',
              active: currentPaint.includes('Royale'),
              palette: ['#FAF8F4', '#E5D5B4', '#183B32'],
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectPaint(item.id as any)}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 select-none active:scale-[0.985] ${
                item.active ? 'border-[#183B32] bg-[#E8EFE9] shadow-2xs' : 'border-[#E5E7EB] bg-white hover:bg-[#F8F8F6]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex -space-x-1.5 shrink-0" aria-hidden="true">
                    {item.palette.map((hex) => (
                      <span
                        key={hex}
                        style={{ backgroundColor: hex }}
                        className="w-5 h-5 rounded-full border border-white shadow-2xs"
                      />
                    ))}
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-bold text-[#18211E] font-heading block">{item.label}</span>
                    <span className="text-[10px] font-mono text-[#C66B4E] font-bold block">{item.sub}</span>
                  </div>
                </div>
                {item.active && <Check className="w-4 h-4 text-[#C66B4E] shrink-0" />}
              </div>
              <p className="text-[11px] text-[#66716B] leading-relaxed">{item.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* 4. Electrical & Bathroom Fixtures */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-[#18211E] uppercase font-mono tracking-wider flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-[#C66B4E]" />
          <span>4. Bathroom &amp; Electrical Fittings</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {[
            {
              id: 'premium',
              label: 'Jaquar / Kohler + Finolex Wiring',
              sub: 'Mid-range / Premium Fixtures',
              desc: 'Jaquar wall-hung sanitaryware, Astral CPVC plumbing pipes, Finolex fire-retardant wiring, and Anchor modular switches.',
              active: currentSanitary.includes('Jaquar') || currentSanitary.includes('Kohler'),
              swatchStyle: {
                background: 'linear-gradient(135deg, #F3F4F6 0%, #9CA3AF 50%, #E5E7EB 100%)',
              },
            },
            {
              id: 'luxury',
              label: 'Toto / Grohe + Schneider Modular',
              sub: 'Luxury Imported Fixtures',
              desc: 'Toto or Grohe concealed thermostatic diverters, wall-hung WC, Polycab FRLS wiring, and Schneider designer modular faceplates.',
              active: currentSanitary.includes('Toto') || currentSanitary.includes('Duravit'),
              swatchStyle: {
                background: 'linear-gradient(135deg, #E5D5B4 0%, #C5A46D 55%, #183B32 100%)',
              },
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectMep(item.id as any)}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 select-none active:scale-[0.985] ${
                item.active ? 'border-[#183B32] bg-[#E8EFE9] shadow-2xs' : 'border-[#E5E7EB] bg-white hover:bg-[#F8F8F6]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    style={item.swatchStyle}
                    className="w-7 h-7 rounded-lg border border-black/15 shrink-0 shadow-2xs"
                  />
                  <div>
                    <span className="text-xs sm:text-sm font-bold text-[#18211E] font-heading block">{item.label}</span>
                    <span className="text-[10px] font-mono text-[#C66B4E] font-bold block">{item.sub}</span>
                  </div>
                </div>
                {item.active && <Check className="w-4 h-4 text-[#C66B4E] shrink-0" />}
              </div>
              <p className="text-[11px] text-[#66716B] leading-relaxed">{item.desc}</p>
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};