import React, { useState } from 'react';
import {
  useWizardStore,
  HouseType,
  RoomCounts,
  ParkingTypeOption,
} from '../../../store/useWizardStore';
import { useArea } from '../../../store/useCalculationStore';
import { ArchitecturalFloorPlanVisual } from '../components/ArchitecturalFloorPlanVisual';
import {
  Home,
  Layers,
  Bed,
  Bath,
  ChefHat,
  Tv,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
  Car,
  Zap,
  Sparkles,
  Users,
  Building,
  Check,
} from 'lucide-react';

interface FloorOption {
  count: number;
  label: string;
  desc: string;
  popular?: boolean;
}

const FLOOR_OPTIONS: FloorOption[] = [
  { count: 1, label: 'Ground', desc: '1 Floor only' },
  { count: 2, label: 'G + 1', desc: '2 Floors (Ground + 1)', popular: true },
  { count: 3, label: 'G + 2', desc: '3 Floors (Duplex + Terrace)' },
  { count: 4, label: 'G + 3', desc: '4 Floors (Residence / Units)' },
];

const HOUSE_TYPES: { id: HouseType; label: string; desc: string; icon: React.ElementType }[] = [
  {
    id: 'Duplex',
    label: 'Single Family / Duplex',
    desc: 'One connected family home with living rooms & bedrooms.',
    icon: Home,
  },
  {
    id: 'Triplex',
    label: 'Independent Villa / Triplex',
    desc: 'Multi-floor luxury home with family lounge & open terrace.',
    icon: Sparkles,
  },
  {
    id: 'Rental Units',
    label: 'Self-Use + Rental Floors',
    desc: 'Live on one floor and rent out the extra floors.',
    icon: Users,
  },
];

export const Step2Home: React.FC = () => {
  const store = useWizardStore();
  const {
    floors,
    houseType,
    rooms,
    parkingType,
    carCount,
    bikeCount,
    evCharging,
    liftRequired,
    setHouseConfig,
    setRoomCount,
    setParkingConfig,
    setLiftRequired,
  } = store;

  const area = useArea();
  const [showOptionalSpaces, setShowOptionalSpaces] = useState(false);

  // Defaults: standard Bangalore residential home is G+1 (2 floors) Duplex
  const currentFloors = floors && floors > 0 ? floors : 2;
  const currentHouseType = houseType || 'Duplex';

  // Ensure state consistency on mount so store is never left with 0 or null
  React.useEffect(() => {
    if (!floors || floors <= 0 || !houseType) {
      setHouseConfig(currentHouseType, currentFloors);
    }
  }, []);

  const handleSelectFloors = (count: number) => {
    setHouseConfig(currentHouseType, count);
  };

  const handleSelectHouseType = (type: HouseType) => {
    setHouseConfig(type, currentFloors);
  };

  const handleRoomDelta = (key: keyof RoomCounts, delta: number, min = 0, max = 10) => {
    const current = rooms[key] || 0;
    const next = Math.max(min, Math.min(max, current + delta));
    setRoomCount(key, next);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Step Header */}
      <div className="space-y-1.5 border-b border-[#E2E6E2] pb-4">
        <span className="text-xs font-semibold text-[#2B5E50] block">
          Step 2 of 5 &bull; Floors &amp; rooms
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#18211E] tracking-tight">
          Choose your home layout.
        </h2>
        <p className="text-xs sm:text-sm text-[#5C6964] leading-relaxed">
          Pick how many floors, home style, and rooms you want. You can also include parking or extra spaces.
        </p>
      </div>

      {/* 1. Number of Floors */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-bold text-[#18211E] uppercase font-mono tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#C66B4E]" />
            <span>1. Number of Floors</span>
          </label>
          <span className="text-xs font-mono font-bold text-[#183B32] bg-[#E8EFE9] px-2.5 py-0.5 rounded-md border border-[#B7CDBB]">
            Built-Up Area: {(area.totalBUASqFt || currentFloors * 720).toLocaleString()} sq.ft
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {FLOOR_OPTIONS.map((f) => {
            const isSelected = currentFloors === f.count;
            return (
              <button
                key={f.count}
                type="button"
                onClick={() => handleSelectFloors(f.count)}
                className={`p-3 rounded-xl border-2 text-center transition-all cursor-pointer select-none active:scale-[0.985] ${
                  isSelected
                    ? 'border-[#183B32] bg-[#183B32] text-white shadow-xs'
                    : 'border-[#E5E7EB] bg-white hover:bg-[#F8F8F6] text-[#18211E]'
                }`}
              >
                <div className="flex flex-col items-center">
                  {/* Minimal Architectural Elevation Stack Silhouette */}
                  <div className="h-8 flex flex-col justify-end items-center gap-0.5 mb-2" aria-hidden="true">
                    <span
                      className={`w-7 h-0.5 rounded-full ${
                        isSelected ? 'bg-[#C66B4E]' : 'bg-[#C66B4E]/75'
                      }`}
                    />
                    {Array.from({ length: f.count }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`w-8 h-1 rounded-xs border ${
                          isSelected
                            ? 'bg-white/25 border-white/50'
                            : 'bg-[#E8EFE9] border-[#B7CDBB]'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-center gap-1.5">
                    <span className={`text-xs sm:text-sm font-bold font-mono ${isSelected ? 'text-white' : 'text-[#18211E]'}`}>
                      {f.label}
                    </span>
                    {f.popular && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C66B4E]" />
                    )}
                  </div>
                </div>
                <span className={`block text-[10px] mt-0.5 ${isSelected ? 'text-white/80' : 'text-[#66716B]'}`}>
                  {f.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. House Type */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-[#18211E] uppercase font-mono tracking-wider flex items-center gap-1.5">
          <Building className="w-3.5 h-3.5 text-[#C66B4E]" />
          <span>2. Type of Home</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {HOUSE_TYPES.map((ht) => {
            const Icon = ht.icon;
            const isSelected = currentHouseType === ht.id;
            return (
              <button
                key={ht.id}
                type="button"
                onClick={() => handleSelectHouseType(ht.id)}
                className={`p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer select-none active:scale-[0.985] ${
                  isSelected
                    ? 'border-[#183B32] bg-[#E8EFE9] shadow-2xs'
                    : 'border-[#E5E7EB] bg-white hover:bg-[#F8F8F6]'
                }`}
              >
                {/* Compact Architectural Silhouette Header */}
                <div className="mb-2.5 h-11 rounded-lg bg-[#FAF7F0] border border-[#E6EAE7] flex items-center justify-center overflow-hidden px-3">
                  {ht.id === 'Duplex' && (
                    <svg viewBox="0 0 120 40" className="h-9 w-auto" fill="none" aria-hidden="true">
                      <rect x="26" y="18" width="68" height="18" rx="1.5" fill="#183B32" fillOpacity="0.12" stroke="#183B32" strokeWidth="1.5" />
                      <rect x="36" y="7" width="48" height="11" rx="1" fill="#245747" fillOpacity="0.2" stroke="#183B32" strokeWidth="1.5" />
                      <line x1="22" y1="36" x2="98" y2="36" stroke="#C66B4E" strokeWidth="2" />
                      <rect x="55" y="24" width="10" height="12" fill="#C66B4E" />
                      <rect x="42" y="10" width="10" height="5" fill="#FFFFFF" stroke="#183B32" strokeWidth="1" />
                    </svg>
                  )}
                  {ht.id === 'Triplex' && (
                    <svg viewBox="0 0 120 40" className="h-9 w-auto" fill="none" aria-hidden="true">
                      <rect x="18" y="23" width="84" height="13" rx="1.5" fill="#183B32" fillOpacity="0.12" stroke="#183B32" strokeWidth="1.5" />
                      <rect x="28" y="13" width="64" height="10" rx="1" fill="#245747" fillOpacity="0.18" stroke="#183B32" strokeWidth="1.5" />
                      <rect x="40" y="4" width="38" height="9" rx="1" fill="#183B32" fillOpacity="0.24" stroke="#183B32" strokeWidth="1.5" />
                      <line x1="14" y1="36" x2="106" y2="36" stroke="#C66B4E" strokeWidth="2" />
                      <line x1="78" y1="8" x2="90" y2="8" stroke="#C66B4E" strokeWidth="1.8" />
                    </svg>
                  )}
                  {ht.id === 'Rental Units' && (
                    <svg viewBox="0 0 120 40" className="h-9 w-auto" fill="none" aria-hidden="true">
                      <rect x="30" y="4" width="60" height="32" rx="1.5" fill="#183B32" fillOpacity="0.12" stroke="#183B32" strokeWidth="1.5" />
                      <line x1="30" y1="15" x2="90" y2="15" stroke="#183B32" strokeWidth="1" strokeDasharray="3 2" />
                      <line x1="30" y1="25" x2="90" y2="25" stroke="#183B32" strokeWidth="1" strokeDasharray="3 2" />
                      <rect x="38" y="7" width="8" height="5" fill="#FFFFFF" stroke="#183B32" strokeWidth="1" />
                      <rect x="56" y="7" width="8" height="5" fill="#C66B4E" fillOpacity="0.85" />
                      <rect x="38" y="17" width="8" height="5" fill="#FFFFFF" stroke="#183B32" strokeWidth="1" />
                      <rect x="56" y="17" width="8" height="5" fill="#FFFFFF" stroke="#183B32" strokeWidth="1" />
                      <rect x="74" y="27" width="7" height="9" fill="#C66B4E" />
                      <line x1="22" y1="36" x2="98" y2="36" stroke="#C66B4E" strokeWidth="2" />
                    </svg>
                  )}
                </div>

                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${isSelected ? 'text-[#183B32]' : 'text-[#66716B]'}`} />
                    <span className="text-xs font-bold text-[#18211E]">{ht.label}</span>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#C66B4E]" />}
                </div>
                <p className="text-[11px] text-[#66716B] leading-relaxed">{ht.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Core Home Rooms */}
      <div className="space-y-3">
        <label className="text-xs font-bold text-[#18211E] uppercase font-mono tracking-wider flex items-center gap-1.5">
          <Bed className="w-3.5 h-3.5 text-[#C66B4E]" />
          <span>3. Main Rooms</span>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          
          {/* Bedrooms */}
          <div className="p-3.5 bg-white rounded-xl border border-[#E5E7EB] flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#E8EFE9] flex items-center justify-center text-[#183B32]">
                <Bed className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-xs font-bold text-[#18211E] block">Bedrooms</strong>
                <span className="text-[11px] text-[#66716B] block">Master &amp; guest rooms</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleRoomDelta('bedrooms', -1, 1, 8)}
                disabled={(rooms.bedrooms || 3) <= 1}
                className="w-7 h-7 rounded-lg border border-[#CBD5CB] bg-white text-[#18211E] hover:bg-[#F8F8F6] flex items-center justify-center font-bold text-sm disabled:opacity-30 cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-6 text-center text-sm font-bold font-mono text-[#183B32]">
                {rooms.bedrooms || 3}
              </span>
              <button
                type="button"
                onClick={() => handleRoomDelta('bedrooms', 1, 1, 8)}
                disabled={(rooms.bedrooms || 3) >= 8}
                className="w-7 h-7 rounded-lg border border-[#CBD5CB] bg-white text-[#18211E] hover:bg-[#F8F8F6] flex items-center justify-center font-bold text-sm disabled:opacity-30 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Bathrooms */}
          <div className="p-3.5 bg-white rounded-xl border border-[#E5E7EB] flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#E8EFE9] flex items-center justify-center text-[#183B32]">
                <Bath className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-xs font-bold text-[#18211E] block">Bathrooms</strong>
                <span className="text-[11px] text-[#66716B] block">Attached &amp; common</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleRoomDelta('bathrooms', -1, 1, 8)}
                disabled={(rooms.bathrooms || 3) <= 1}
                className="w-7 h-7 rounded-lg border border-[#CBD5CB] bg-white text-[#18211E] hover:bg-[#F8F8F6] flex items-center justify-center font-bold text-sm disabled:opacity-30 cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-6 text-center text-sm font-bold font-mono text-[#183B32]">
                {rooms.bathrooms || 3}
              </span>
              <button
                type="button"
                onClick={() => handleRoomDelta('bathrooms', 1, 1, 8)}
                disabled={(rooms.bathrooms || 3) >= 8}
                className="w-7 h-7 rounded-lg border border-[#CBD5CB] bg-white text-[#18211E] hover:bg-[#F8F8F6] flex items-center justify-center font-bold text-sm disabled:opacity-30 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Kitchens */}
          <div className="p-3.5 bg-white rounded-xl border border-[#E5E7EB] flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#E8EFE9] flex items-center justify-center text-[#183B32]">
                <ChefHat className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-xs font-bold text-[#18211E] block">Kitchen</strong>
                <span className="text-[11px] text-[#66716B] block">Cooking &amp; breakfast zone</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleRoomDelta('kitchen', -1, 1, 4)}
                disabled={(rooms.kitchen || 1) <= 1}
                className="w-7 h-7 rounded-lg border border-[#CBD5CB] bg-white text-[#18211E] hover:bg-[#F8F8F6] flex items-center justify-center font-bold text-sm disabled:opacity-30 cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-6 text-center text-sm font-bold font-mono text-[#183B32]">
                {rooms.kitchen || 1}
              </span>
              <button
                type="button"
                onClick={() => handleRoomDelta('kitchen', 1, 1, 4)}
                disabled={(rooms.kitchen || 1) >= 4}
                className="w-7 h-7 rounded-lg border border-[#CBD5CB] bg-white text-[#18211E] hover:bg-[#F8F8F6] flex items-center justify-center font-bold text-sm disabled:opacity-30 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Living Areas */}
          <div className="p-3.5 bg-white rounded-xl border border-[#E5E7EB] flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#E8EFE9] flex items-center justify-center text-[#183B32]">
                <Tv className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-xs font-bold text-[#18211E] block">Living &amp; Dining</strong>
                <span className="text-[11px] text-[#66716B] block">Family lounge spaces</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleRoomDelta('living', -1, 1, 4)}
                disabled={(rooms.living || 1) <= 1}
                className="w-7 h-7 rounded-lg border border-[#CBD5CB] bg-white text-[#18211E] hover:bg-[#F8F8F6] flex items-center justify-center font-bold text-sm disabled:opacity-30 cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-6 text-center text-sm font-bold font-mono text-[#183B32]">
                {rooms.living || 1}
              </span>
              <button
                type="button"
                onClick={() => handleRoomDelta('living', 1, 1, 4)}
                disabled={(rooms.living || 1) >= 4}
                className="w-7 h-7 rounded-lg border border-[#CBD5CB] bg-white text-[#18211E] hover:bg-[#F8F8F6] flex items-center justify-center font-bold text-sm disabled:opacity-30 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* 4. Optional Spaces (Progressive Disclosure) */}
      <div className="pt-2 border-t border-[#E5E7EB]">
        <button
          type="button"
          onClick={() => setShowOptionalSpaces(!showOptionalSpaces)}
          className="w-full p-3.5 bg-[#F8F8F6] hover:bg-white rounded-2xl border border-[#E5E7EB] flex items-center justify-between cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C66B4E]" />
            <strong className="text-xs sm:text-sm font-bold text-[#183B32] font-heading">
              {showOptionalSpaces ? 'Hide Optional Spaces & Amenities' : 'Add Optional Spaces & Amenities (Pooja, Balconies, Parking, Lift)'}
            </strong>
          </div>
          {showOptionalSpaces ? <ChevronUp className="w-4 h-4 text-[#66716B]" /> : <ChevronDown className="w-4 h-4 text-[#66716B]" />}
        </button>

        {showOptionalSpaces && (
          <div className="mt-3 p-4 bg-white rounded-2xl border border-[#E5E7EB] space-y-4 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Pooja Room */}
              <div className="p-3 bg-[#F8F8F6] rounded-xl border border-[#E5E7EB] flex items-center justify-between">
                <div>
                  <strong className="text-xs font-bold text-[#18211E] block">Pooja Room</strong>
                  <span className="text-[10px] text-[#66716B]">Sacred space</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleRoomDelta('pooja', -1, 0, 2)}
                    className="w-6 h-6 rounded border bg-white flex items-center justify-center text-xs font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-5 text-center text-xs font-bold font-mono">{rooms.pooja || 0}</span>
                  <button
                    type="button"
                    onClick={() => handleRoomDelta('pooja', 1, 0, 2)}
                    className="w-6 h-6 rounded border bg-white flex items-center justify-center text-xs font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Balconies */}
              <div className="p-3 bg-[#F8F8F6] rounded-xl border border-[#E5E7EB] flex items-center justify-between">
                <div>
                  <strong className="text-xs font-bold text-[#18211E] block">Balconies</strong>
                  <span className="text-[10px] text-[#66716B]">Outdoor terraces</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleRoomDelta('balcony', -1, 0, 6)}
                    className="w-6 h-6 rounded border bg-white flex items-center justify-center text-xs font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-5 text-center text-xs font-bold font-mono">{rooms.balcony || 0}</span>
                  <button
                    type="button"
                    onClick={() => handleRoomDelta('balcony', 1, 0, 6)}
                    className="w-6 h-6 rounded border bg-white flex items-center justify-center text-xs font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Utility Space */}
              <div className="p-3 bg-[#F8F8F6] rounded-xl border border-[#E5E7EB] flex items-center justify-between">
                <div>
                  <strong className="text-xs font-bold text-[#18211E] block">Utility &amp; Wash</strong>
                  <span className="text-[10px] text-[#66716B]">Laundry zone</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleRoomDelta('utility', -1, 0, 3)}
                    className="w-6 h-6 rounded border bg-white flex items-center justify-center text-xs font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-5 text-center text-xs font-bold font-mono">{rooms.utility || 0}</span>
                  <button
                    type="button"
                    onClick={() => handleRoomDelta('utility', 1, 0, 3)}
                    className="w-6 h-6 rounded border bg-white flex items-center justify-center text-xs font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Parking & Lift Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E5E7EB]">
              {/* Parking */}
              <div className="p-3 bg-[#F8F8F6] rounded-xl border border-[#E5E7EB] space-y-2">
                <span className="text-[11px] font-bold text-[#18211E] flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5 text-[#C66B4E]" />
                  <span>Parking Provision</span>
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setParkingConfig('Normal Ground', 1, 2, evCharging)}
                    className={`flex-1 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                      parkingType === 'Normal Ground' || !parkingType ? 'bg-[#183B32] text-white border-[#183B32]' : 'bg-white border-[#CBD5CB]'
                    }`}
                  >
                    1 Car + 2 Bikes
                  </button>
                  <button
                    type="button"
                    onClick={() => setParkingConfig('Stilt', 2, 4, evCharging)}
                    className={`flex-1 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                      parkingType === 'Stilt' ? 'bg-[#183B32] text-white border-[#183B32]' : 'bg-white border-[#CBD5CB]'
                    }`}
                  >
                    Stilt Parking
                  </button>
                </div>
              </div>

              {/* Lift Toggle */}
              <div className="p-3 bg-[#F8F8F6] rounded-xl border border-[#E5E7EB] flex items-center justify-between">
                <div>
                  <strong className="text-xs font-bold text-[#18211E] block">Passenger Lift</strong>
                  <span className="text-[10px] text-[#66716B]">Structural lift shaft &amp; pit</span>
                </div>
                <button
                  type="button"
                  onClick={() => setLiftRequired(!liftRequired)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                    liftRequired
                      ? 'bg-[#183B32] text-white border-[#183B32]'
                      : 'bg-white text-[#66716B] border-[#CBD5CB]'
                  }`}
                >
                  {liftRequired ? 'Enabled' : 'No Lift'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Live Dynamic Architectural Floor Plan Preview */}
      <ArchitecturalFloorPlanVisual
        buaSqFt={area.totalBUASqFt || currentFloors * 720}
        floors={currentFloors}
        bedrooms={rooms.bedrooms || 3}
        bathrooms={rooms.bathrooms || 3}
        hasKitchen={(rooms.kitchen ?? 1) > 0}
        hasBalcony={(rooms.balcony ?? 1) > 0}
        houseType={currentHouseType}
      />

    </div>
  );
};