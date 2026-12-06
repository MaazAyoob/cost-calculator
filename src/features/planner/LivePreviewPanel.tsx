import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWizardStore } from '../../store/useWizardStore';
import { modalScaleVariant, backdropFadeVariant } from '../../animations/variants';
import {
  useBudgetResult,
  useArea,
  useQuantities,
} from '../../store/useCalculationStore';
import {
  getCustomizationDiff,
  getPackageConfig,
} from '../../calculation-engine/data/packageConfig';
import { formatCurrency } from '../../utils/cn';
import { AnimatedNumber } from '../../components/common/AnimatedNumber';
const Architectural3DViewer = lazy(() =>
  import('../../components/3d/Architectural3DViewer').then((mod) => ({
    default: mod.Architectural3DViewer,
  }))
);
import {
  getHouseTypeLabel,
  getFloorLabel,
  getConstructionQualityLabel,
} from './plannerLabels';
import {
  TrendingUp,
  TrendingDown,
  Info,
  Calculator,
  X,
  Sparkles,
  ChevronRight,
  Eye,
} from 'lucide-react';

interface LivePreviewPanelProps {
  onReviewAllSelections?: () => void;
}

export const LivePreviewPanel: React.FC<LivePreviewPanelProps> = ({
  onReviewAllSelections,
}) => {
  const store = useWizardStore();
  const {
    currentStep,
    city,
    plotLength,
    plotWidth,
    floors,
    materialBrands,
    flooringZones,
    wallCladding,
    doors,
    windows,
    electrical,
    bathroomFittings,
    painting,
    liftRequired,
    evCharging,
    carCount,
    bikeCount,
    houseType,
    qualityTier,
    specificationTier,
    rooms,
    parkingType,
    selectedPackage,
  } = store;

  const budget = useBudgetResult();
  const area = useArea();
  const quantities = useQuantities();

  const totalCost = budget.totalProjectCost || 0;
  const buaSqFt = area.totalBUASqFt || 0;
  const ratePerSqFt = totalCost > 0 && buaSqFt > 0 ? Math.round(totalCost / buaSqFt) : 0;
  const plotArea = area.plotAreaSqFt || (plotLength || 0) * (plotWidth || 0) || 0;
  const remainingGround = area.remainingGroundAreaSqFt || area.remainingGroundArea || Math.max(0, plotArea - (area.buaPerFloorSqFt || 0));

  // Package & customizations
  const pkgConfig = getPackageConfig(selectedPackage || 'PREMIUM');
  const customizations = getCustomizationDiff(selectedPackage || 'PREMIUM', store);

  // Head breakdown
  const structureCost = budget.structuralCost || 0;
  const finishesCost = budget.finishingCost || 0;
  const mepCost = budget.mepCost || ((budget.heads?.find((h) => h.id === 'electrical')?.allocatedAmount || 0) + (budget.heads?.find((h) => h.id === 'plumbingSanitary')?.allocatedAmount || 0));
  const commercialAdditions =
    (budget.contractorMargin || 0) +
    (budget.contingency || 0) +
    (budget.professionalFees || 0) +
    (budget.gstAmount || 0);

  // ── Delta Tracking & Change Feedback ──
  const [costDelta, setCostDelta] = useState<number | null>(null);
  const prevCostRef = useRef<number>(totalCost);

  useEffect(() => {
    const prev = prevCostRef.current;
    prevCostRef.current = totalCost;
    if (prev > 0 && totalCost > 0 && prev !== totalCost) {
      setCostDelta(totalCost - prev);
      const timer = setTimeout(() => setCostDelta(null), 2800);
      return () => clearTimeout(timer);
    }
  }, [totalCost]);

  // ── Formula Inspector Modal State ──
  const [inspectorItem, setInspectorItem] = useState<{
    title: string;
    formula: string;
    variables: { label: string; value: string }[];
    standardNorm: string;
    result: string;
  } | null>(null);

  const effectiveFloors = floors && floors > 0 ? floors : 2;
  const effectiveHouseType = houseType || 'Duplex';
  const floorDesc = getFloorLabel(effectiveFloors);

  const isZeroState = totalCost === 0;

  return (
    <aside className="w-full bg-white rounded-2xl border border-[#CDD4CF] p-4 sm:p-5 shadow-2xs flex flex-col space-y-4 text-left relative text-[#18211E]">
      
      {/* ── 1. SNAPSHOT HEADER ── */}
      <div className="flex items-center justify-between pb-2.5 border-b border-[#E2E6E2]">
        <div>
          <span className="text-[11px] font-medium text-[#5C6964] block">
            Your home summary
          </span>
          <span className="text-sm font-bold text-[#18211E]">
            {city || 'Bangalore'} Home Plan
          </span>
        </div>

        <span className="text-[11px] font-medium text-[#1D7349] bg-[#E7F4EC] px-2.5 py-0.5 rounded-full">
          Live estimate
        </span>
      </div>

      {/* ── 2. ESTIMATE HERO CARD (Dark Forest Banner) ── */}
      <div className="p-4 bg-[#183B32] text-white rounded-xl space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#A9C3B8]">
            Estimated cost
          </span>

          {costDelta !== null && costDelta !== 0 && (
            <motion.span
              initial={{ opacity: 0, scale: 0.9, y: 1 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 tabular-nums ${
                costDelta > 0
                  ? 'bg-[#FAEEE8] text-[#A5543A]'
                  : 'bg-[#E7F4EC] text-[#1D7349]'
              }`}
            >
              {costDelta > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              <span>
                {costDelta > 0 ? '+' : ''}
                <AnimatedNumber value={costDelta} format={(v) => formatCurrency(Math.round(v))} duration={300} />
              </span>
            </motion.span>
          )}
        </div>

        <div className="text-2xl sm:text-3xl font-extrabold text-white font-heading tracking-tight tabular-nums leading-none">
          {isZeroState ? (
            <span className="text-[#A9C3B8]">₹0</span>
          ) : (
            <AnimatedNumber value={totalCost} format={(v) => formatCurrency(Math.round(v))} duration={400} />
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-[#C9D8D1] pt-1 tabular-nums">
          <span>
            {ratePerSqFt > 0 ? `About ₹${ratePerSqFt.toLocaleString()} / sq.ft` : 'Choose plot size to start'}
          </span>
          {buaSqFt > 0 && (
            <span className="font-semibold text-white">{buaSqFt.toLocaleString()} sq.ft built area</span>
          )}
        </div>
      </div>

      {/* ── 3. 3D HOUSE PREVIEW ── */}
      <div className="w-full h-44 sm:h-48 lg:h-52 rounded-xl overflow-hidden border border-[#E2E6E2] relative bg-[#183B32] shrink-0 group">
        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center bg-[#183B32] text-white/75 text-xs font-medium">
              Loading 3D preview...
            </div>
          }
        >
          <Architectural3DViewer
            city={city === 'Other' ? 'Bangalore' : city}
            plotLength={plotLength || 30}
            plotWidth={plotWidth || 40}
            floors={effectiveFloors}
            parkingType={parkingType}
            carCount={carCount}
            bikeCount={bikeCount}
            evCharging={evCharging}
            liftRequired={liftRequired}
            houseType={effectiveHouseType}
            qualityTier={qualityTier}
            rooms={rooms}
            materialBrands={materialBrands}
            flooringZones={flooringZones}
            wallCladding={wallCladding}
            doors={doors}
            windows={windows}
            electrical={electrical}
            bathroomFittings={bathroomFittings}
            painting={painting}
            className="w-full h-full"
          />
        </Suspense>
      </div>

      {/* ── 4. SNAPSHOT KEY PARAMETERS (Prototype Clean Stats) ── */}
      <div className="space-y-2 pt-1 border-t border-[#E5E7EB] text-xs">
        
        {/* Construction Quality */}
        <div className="flex items-center justify-between py-1.5 border-b border-[#E5E7EB]/70">
          <div>
            <span className="text-[10px] text-[#66716B] block">Construction Quality</span>
            <div className="flex items-center gap-1.5">
              <b className="text-[13px] text-[#183B32]">
                {getConstructionQualityLabel(specificationTier || qualityTier || selectedPackage)}
              </b>
              {customizations.length > 0 && (
                <span className="text-[9px] font-bold text-[#C66B4E] bg-[#C66B4E]/10 px-1 py-0.2 rounded">
                  {customizations.length} custom
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Plot Area */}
        <div className="flex items-center justify-between py-1.5 border-b border-[#E5E7EB]/70">
          <div>
            <span className="text-[10px] text-[#66716B] block">Plot area</span>
            <b className="text-[13px] text-[#18211E] font-mono">
              {plotArea > 0 ? `${plotArea.toLocaleString()} sq.ft` : '—'}
            </b>
          </div>
          <span className="text-[11px] text-[#66716B] font-mono">
            {plotLength > 0 && plotWidth > 0 ? `${plotLength} × ${plotWidth} ft` : ''}
          </span>
        </div>

        {/* Home Configuration */}
        <div className="flex items-center justify-between py-1.5 border-b border-[#E5E7EB]/70">
          <div>
            <span className="text-[10px] text-[#66716B] block">Home configuration</span>
            <b className="text-[13px] text-[#18211E]">
              {getHouseTypeLabel(effectiveHouseType)} &bull; {floorDesc}
            </b>
          </div>
        </div>

        {/* Rooms */}
        <div className="flex items-center justify-between py-1.5 border-b border-[#E5E7EB]/70">
          <div>
            <span className="text-[10px] text-[#66716B] block">Rooms</span>
            <b className="text-[13px] text-[#18211E]">
              {rooms.bedrooms || 3} bedrooms &bull; {rooms.bathrooms || 3} bathrooms
            </b>
          </div>
          <span className="text-[11px] text-[#66716B]">
            {rooms.kitchen || 1} kitchen
          </span>
        </div>

      </div>

      {/* ── 5. STEP-AWARE TAKEOFF STRIP ── */}
      <div className="space-y-2">
        {currentStep === 1 && (
          <div className="p-3 bg-[#F8F8F6] rounded-xl border border-[#E2E6E2] text-xs">
            <span className="text-[11px] font-semibold text-[#5C6964] block">Allowed building area</span>
            <div className="flex justify-between items-center mt-1">
              <span className="text-[#5C6964]">Ground floor space:</span>
              <b className="text-[#183B32] tabular-nums">
                {area.buildableFootprintSqFt ? `${area.buildableFootprintSqFt.toLocaleString()} sq.ft` : '—'}
              </b>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="grid grid-cols-3 gap-1.5 text-center text-xs">
            <div className="p-2 bg-[#F8F8F6] rounded-lg border border-[#E5E7EB]">
              <span className="text-[9px] font-bold text-[#66716B] block">Doors</span>
              <b className="text-[#183B32] font-mono">{quantities.totalDoorsCount || 8}</b>
            </div>
            <div className="p-2 bg-[#F8F8F6] rounded-lg border border-[#E5E7EB]">
              <span className="text-[9px] font-bold text-[#66716B] block">Windows</span>
              <b className="text-[#183B32] font-mono">{quantities.windowsCount || 10}</b>
            </div>
            <div className="p-2 bg-[#F8F8F6] rounded-lg border border-[#E5E7EB]">
              <span className="text-[9px] font-bold text-[#66716B] block">Electrical</span>
              <b className="text-[#183B32] font-mono">{quantities.totalElectricalPoints || 120} pts</b>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="grid grid-cols-3 gap-1.5 text-xs">
            <div className="p-2 bg-[#F8F8F6] rounded-lg border border-[#E5E7EB]">
              <span className="text-[9px] font-bold text-[#66716B] block">Steel</span>
              <b className="text-[#183B32] font-mono block mt-0.5">
                <AnimatedNumber value={quantities.steelTonnes || 0} decimals={2} duration={350} /> T
              </b>
            </div>
            <div className="p-2 bg-[#F8F8F6] rounded-lg border border-[#E5E7EB]">
              <span className="text-[9px] font-bold text-[#66716B] block">Cement</span>
              <b className="text-[#183B32] font-mono block mt-0.5">
                <AnimatedNumber value={quantities.cementBags || 0} duration={350} /> Bags
              </b>
            </div>
            <div className="p-2 bg-[#F8F8F6] rounded-lg border border-[#E5E7EB]">
              <span className="text-[9px] font-bold text-[#66716B] block">Masonry</span>
              <b className="text-[#183B32] font-mono block mt-0.5">
                <AnimatedNumber value={quantities.masonryUnitsCount || 0} duration={350} /> {quantities.masonryUnit || 'Nos'}
              </b>
            </div>
          </div>
        )}

        {currentStep >= 4 && currentStep <= 10 && (
          <div className="p-2.5 bg-[#F8F8F6] rounded-xl border border-[#E5E7EB] flex justify-between items-center text-xs">
            <div>
              <span className="font-bold text-[#183B32] block text-[11px]">
                {currentStep === 4 ? 'Flooring Coverage' : currentStep === 5 ? 'Wall Dado Coverage' : currentStep === 6 ? 'Door Openings' : currentStep === 7 ? 'Window Glazing' : currentStep === 8 ? 'MEP Wiring' : currentStep === 9 ? 'Bathroom Fittings' : 'Paint Surface Area'}
              </span>
              <span className="text-[10px] text-[#66716B]">Materials Needed</span>
            </div>
            <b className="text-[#183B32] font-mono">
              {currentStep === 4 ? (
                `${quantities.floorTilesSqFt || Math.round(buaSqFt * 0.85)} sq.ft`
              ) : currentStep === 5 ? (
                `${quantities.wallTilesSqFt || 580} sq.ft`
              ) : currentStep === 6 ? (
                `${quantities.totalDoorsCount || 8} Sets`
              ) : currentStep === 7 ? (
                `${quantities.windowAreaSqFt || 200} sq.ft`
              ) : currentStep === 8 ? (
                `${quantities.electricalWireMetres || 850}m`
              ) : currentStep === 9 ? (
                `${quantities.bathroomFixtureSets || 3} Sets`
              ) : (
                `${quantities.totalPaintableAreaSqFt || 8000} sq.ft`
              )}
            </b>
          </div>
        )}
      </div>

      {/* ── 6. COST BREAKDOWN (Plain English) ── */}
      {totalCost > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-[#E2E6E2] text-[11px]">
          <div>
            <span className="block font-medium text-[#5C6964]">Structure</span>
            <span className="font-bold text-[#183B32] tabular-nums block">
              <AnimatedNumber value={structureCost} format={(v) => formatCurrency(Math.round(v))} duration={350} />
            </span>
          </div>
          <div>
            <span className="block font-medium text-[#5C6964]">Finishes</span>
            <span className="font-bold text-[#183B32] tabular-nums block">
              <AnimatedNumber value={finishesCost} format={(v) => formatCurrency(Math.round(v))} duration={350} />
            </span>
          </div>
          <div>
            <span className="block font-medium text-[#5C6964]">Wiring &amp; Pipes</span>
            <span className="font-bold text-[#183B32] tabular-nums block">
              <AnimatedNumber value={mepCost} format={(v) => formatCurrency(Math.round(v))} duration={350} />
            </span>
          </div>
          <div>
            <span className="block font-medium text-[#5C6964]">
              {store.contractorMode === 'contractor' ? 'Margin & GST' : 'GST & Buffer'}
            </span>
            <span className="font-bold text-[#183B32] tabular-nums block">
              <AnimatedNumber value={commercialAdditions} format={(v) => formatCurrency(Math.round(v))} duration={350} />
            </span>
          </div>
        </div>
      )}

      {/* ── 7. ACTION / REVIEW BUTTON ── */}
      <div className="pt-2 border-t border-[#E5E7EB]">
        <button
          type="button"
          onClick={() => {
            if (onReviewAllSelections) {
              onReviewAllSelections();
            } else {
              store.setStep(10);
            }
          }}
          className="w-full py-2.5 px-3 rounded-xl border border-[#E5E7EB] bg-[#F8F8F6] hover:bg-white text-xs font-bold text-[#18211E] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs min-h-[44px]"
        >
          <span>Review All Selections</span>
          <ChevronRight className="w-3.5 h-3.5 text-[#C66B4E]" />
        </button>
      </div>

      {/* ── FORMULA INSPECTOR MODAL ── */}
      <AnimatePresence>
        {inspectorItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              variants={backdropFadeVariant}
              initial="initial"
              animate="animate"
              exit="exit"
              onClick={() => setInspectorItem(null)}
              className="fixed inset-0 bg-[#183B32]/40 backdrop-blur-xs"
            />
            <motion.div
              variants={modalScaleVariant}
              initial="initial"
              animate="animate"
              exit="exit"
              className="relative z-10 bg-white rounded-2xl border-2 border-[#E5E7EB] p-6 max-w-md w-full space-y-4 shadow-xl text-left"
            >
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                <div className="flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-[#183B32]" />
                  <h3 className="text-sm font-bold text-[#183B32] font-heading">{inspectorItem.title}</h3>
                </div>
                <button
                  onClick={() => setInspectorItem(null)}
                  className="p-1 rounded-md text-[#66716B] hover:text-[#18211E] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-[#E8EFE9] rounded-xl border border-[#B7CDBB]/70 space-y-1">
                  <span className="text-[10px] font-mono font-bold text-[#C66B4E] uppercase tracking-wider block">
                    ENGINEERING FORMULA
                  </span>
                  <code className="text-xs font-mono font-bold text-[#183B32] block">
                    {inspectorItem.formula}
                  </code>
                </div>

                <div className="p-3 bg-[#F8F8F6] rounded-xl border border-[#E5E7EB] space-y-1.5">
                  {inspectorItem.variables.map((v, i) => (
                    <div key={i} className="flex justify-between items-center py-0.5 border-b border-[#E5E7EB]/60 last:border-0">
                      <span className="text-[#66716B]">{v.label}</span>
                      <span className="font-bold text-[#183B32] font-mono">{v.value}</span>
                    </div>
                  ))}
                </div>

                <div className="p-2.5 bg-[#F8F8F6] rounded-xl border border-[#E5E7EB] text-[11px] text-[#66716B]">
                  <span className="font-bold text-[#183B32] block">Reference Standard:</span>
                  <p>{inspectorItem.standardNorm}</p>
                </div>

                <div className="p-3 bg-[#183B32] text-white rounded-xl flex items-center justify-between font-bold">
                  <span>Calculated Value:</span>
                  <span className="font-mono text-sm text-[#E5D5B4]">{inspectorItem.result}</span>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setInspectorItem(null)}
                  className="bg-[#183B32] hover:bg-[#245747] text-white px-4 py-2 text-xs rounded-xl cursor-pointer min-h-[40px]"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </aside>
  );
};
