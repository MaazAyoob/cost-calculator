import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatedNumber } from '../../components/common/AnimatedNumber';
import { useWizardStore } from '../../store/useWizardStore';
import { useBudgetResult, useArea, useCalculationStore } from '../../store/useCalculationStore';
import { formatCurrency } from '../../utils/cn';
import { LivePreviewPanel } from './LivePreviewPanel';
import { HuttyLogo } from '../../components/brand/HuttyLogo';
import { SEO } from '../../components/common/SEO';
import { useCustomerAuthStore } from '../../store/useCustomerAuthStore';
import { SectionDraftingBackdrop } from '../../components/graphics/ArchitecturalGraphics';
import { validatePlotDimensions } from './plotValidation';

// Five-Step Guided Home Planner Components
import { Step1Plot } from './steps/Step1Plot';
import { Step2Home } from './steps/Step2Home';
import { Step3Structure } from './steps/Step3Structure';
import { Step4Finishes } from './steps/Step4Finishes';
import { Step5Estimate } from './steps/Step5Estimate';

import { DetailsAndAssumptions } from '../../components/common/DetailsAndAssumptions';
import { UnlockReportModal } from '../../components/modals/UnlockReportModal';

import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Sparkles,
  User,
  Check,
  Compass,
  Home,
  Building2,
  Layers,
  Calculator,
  Eye,
} from 'lucide-react';
import { analytics } from '../../utils/analytics';

export const STAGE_CONFIG = [
  { stage: 1, label: 'Plot Size', shortLabel: 'Plot', icon: Compass, color: 'text-[#183B32]', bg: 'bg-[#EEF4F1]' },
  { stage: 2, label: 'Home & Rooms', shortLabel: 'Home', icon: Home, color: 'text-[#C66B4E]', bg: 'bg-[#FAEEE8]' },
  { stage: 3, label: 'Quality & Materials', shortLabel: 'Materials', icon: Building2, color: 'text-[#183B32]', bg: 'bg-[#EEF4F1]' },
  { stage: 4, label: 'Finishes & Fittings', shortLabel: 'Finishes', icon: Layers, color: 'text-[#183B32]', bg: 'bg-[#EEF4F1]' },
  { stage: 5, label: 'Your Estimate', shortLabel: 'Estimate', icon: Calculator, color: 'text-[#1D7349]', bg: 'bg-[#E7F4EC]' },
];

export const PlannerPage: React.FC = () => {
  const navigate = useNavigate();
  const store = useWizardStore();
  const { isAuthenticated, user } = useCustomerAuthStore();
  const budget = useBudgetResult();
  const area = useArea();

  const {
    currentStep,
    setStep,
    startNewProject,
    selectedPackage,
  } = store;

  const [searchParams, setSearchParams] = useSearchParams();
  const stageParam = searchParams.get('stage');
  const parsedStageParam = stageParam ? parseInt(stageParam, 10) : NaN;
  const resolvedStageParam =
    !Number.isNaN(parsedStageParam) && parsedStageParam >= 1
      ? Math.min(5, parsedStageParam)
      : null;

  useEffect(() => {
    if (resolvedStageParam !== null && resolvedStageParam !== currentStep) {
      setStep(resolvedStageParam);
    }
  }, [resolvedStageParam, currentStep, setStep]);

  // Active stage (1 to 5). Resolves immediately from query param or persisted store.
  const effectiveStep = resolvedStageParam ?? currentStep;
  const activeStage = effectiveStep >= 1 && effectiveStep <= 5 ? effectiveStep : (effectiveStep > 5 ? 5 : 1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form');
  const [showUnlockModal, setShowUnlockModal] = useState<boolean>(false);
  const [step1ValidationError, setStep1ValidationError] = useState<string | null>(null);

  const stepScrollRef = useRef<HTMLDivElement | null>(null);
  const previewScrollRef = useRef<HTMLDivElement | null>(null);

  const plotValidation = validatePlotDimensions(store.plotWidth, store.plotLength);
  const canLeaveStep1 = plotValidation.isValid;

  const totalCost = budget.totalProjectCost || 0;
  const buaSqFt = area.totalBUASqFt || 0;
  const ratePerSqFt = totalCost > 0 && buaSqFt > 0 ? Math.round(totalCost / buaSqFt) : 0;

  // Reset scroll positions for both calculator step panel & right summary panel on step change
  useLayoutEffect(() => {
    const resetScrollContainers = () => {
      if (stepScrollRef.current) {
        stepScrollRef.current.scrollTop = 0;
      }
      if (previewScrollRef.current) {
        previewScrollRef.current.scrollTop = 0;
      }
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo(0, 0);
      }
    };

    resetScrollContainers();
    const frameId =
      typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame(resetScrollContainers)
        : 0;
    return () => {
      if (frameId && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(frameId);
      }
    };
  }, [activeStage]);

  // Clear Step 1 error automatically as soon as valid dimensions exist
  useEffect(() => {
    if (canLeaveStep1 && step1ValidationError) {
      setStep1ValidationError(null);
    }
  }, [canLeaveStep1, step1ValidationError]);

  // Track initial stage entry on mount
  useEffect(() => {
    analytics.trackCalculatorStart(activeStage);
    analytics.trackChapterStarted(
      activeStage,
      STAGE_CONFIG[activeStage - 1]?.label || 'Plot'
    );
    analytics.recordStepEnter(
      STAGE_CONFIG[activeStage - 1]?.label || 'Plot',
      selectedPackage,
      undefined,
      activeStage
    );
  }, []);

  // Track chapter transition & estimate generation across stage updates
  const prevStageRef = React.useRef(activeStage);
  useEffect(() => {
    if (prevStageRef.current !== activeStage) {
      const prev = prevStageRef.current;
      analytics.trackChapterCompleted(prev, STAGE_CONFIG[prev - 1]?.label || `Step ${prev}`);
      analytics.trackChapterStarted(activeStage, STAGE_CONFIG[activeStage - 1]?.label || `Step ${activeStage}`);
      if (activeStage === 5) {
        analytics.trackEstimateGenerated(totalCost, buaSqFt, ratePerSqFt, selectedPackage);
      }
      prevStageRef.current = activeStage;
    }
  }, [activeStage, totalCost, buaSqFt, ratePerSqFt, selectedPackage]);

  // Sync stage to store on change (enforces mandatory plot validation on Step 1)
  const handleSetStage = (stage: number) => {
    const bounded = Math.max(1, Math.min(5, stage));
    if (activeStage === 1 && bounded > 1 && !canLeaveStep1) {
      setStep1ValidationError(
        plotValidation.summaryError ||
          'Both plot width and plot length are required before continuing.'
      );
      return;
    }

    setStep1ValidationError(null);
    setDirection(bounded >= activeStage ? 1 : -1);
    setStep(bounded);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('stage', bounded.toString());
      return next;
    }, { replace: true });

    analytics.recordStepEnter(
      STAGE_CONFIG[bounded - 1]?.label || 'Plot',
      selectedPackage,
      undefined,
      bounded
    );
  };

  const handleNext = () => {
    if (activeStage < 5) {
      handleSetStage(activeStage + 1);
    }
  };

  const handlePrev = () => {
    if (activeStage > 1) {
      handleSetStage(activeStage - 1);
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-[#F8F8F6] text-[#18211E] overflow-hidden">
      <SectionDraftingBackdrop variant="calculator" />
      <SEO
        title={`Hutty Home Planner — ${STAGE_CONFIG[activeStage - 1]?.label || 'Estimate Home Construction Cost'}`}
        description="Plan your home, estimate construction cost, check municipal setbacks, and explore materials with Hutty."
      />

      {/* ── TOP SLIM BRAND & PROGRESS HEADER ── */}
      <header className="relative shrink-0 bg-white border-b border-[#E2E6E2] px-4 sm:px-6 py-2.5 z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo & Home Link */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="cursor-pointer active:scale-95 transition-transform"
              title="Return to Hutty Home"
            >
              <HuttyLogo variant="full" width={96} />
            </button>
            <div className="hidden md:flex items-center gap-1.5 pl-3 border-l border-[#E2E6E2] text-xs font-medium text-[#5C6964]">
              <span>Home Cost Planner</span>
              <span>&bull;</span>
              <span className="text-[#183B32] font-semibold">Bangalore &amp; Mysore</span>
            </div>
          </div>

          {/* Active Stage Indicator & Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset calculator to standard starting plot?')) {
                  startNewProject();
                  handleSetStage(1);
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C6964] hover:text-[#183B32] px-2.5 py-1.5 rounded-lg hover:bg-[#F1F3F0] transition-colors cursor-pointer min-h-[36px]"
              title="Reset all inputs"
              aria-label="Start over"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Start over</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/consult')}
              className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold text-[#183B32] bg-[#EEF4F1] border border-[#C9DDD5] hover:bg-[#DCE8E3] px-3 py-1.5 rounded-xl transition-colors cursor-pointer min-h-[36px]"
            >
              <User className="w-3.5 h-3.5 text-[#C66B4E]" />
              <span>Expert review (₹1,499)</span>
            </button>

            {/* Mobile View Toggle */}
            <button
              type="button"
              onClick={() => setMobileTab(mobileTab === 'form' ? 'preview' : 'form')}
              className="lg:hidden min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#EEF4F1] border border-[#C9DDD5] text-[#183B32] flex items-center gap-1.5 cursor-pointer touch-manipulation"
              aria-label={mobileTab === 'form' ? 'Switch to 3D & Summary' : 'Switch to Steps'}
            >
              <Eye className="w-4 h-4 text-[#C66B4E]" />
              <span>{mobileTab === 'form' ? 'Summary & 3D' : 'Back to steps'}</span>
            </button>
          </div>
        </div>

        {/* Navigation & Progress Header */}
        <div className="max-w-7xl mx-auto pt-2 pb-0.5">
          {/* Mobile Step Header (Compact & Clear for touch screens) */}
          <div className="sm:hidden flex items-center justify-between py-1 px-1">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#183B32] text-white flex items-center justify-center font-bold text-xs">
                {activeStage}
              </span>
              <span className="text-xs font-bold text-[#18211E]">
                Step {activeStage} of 5 &bull; {STAGE_CONFIG[activeStage - 1]?.label}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-[#183B32] bg-[#EEF4F1] px-2 py-0.5 rounded-md tabular-nums">
              {Math.round((activeStage / 5) * 100)}%
            </span>
          </div>

          {/* Desktop/Tablet Stage Pills Track (5 Steps) */}
          <div className="hidden sm:flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
            {STAGE_CONFIG.map((cfg) => {
              const isCurrent = activeStage === cfg.stage;
              const isPast = activeStage > cfg.stage;

              return (
                <button
                  key={cfg.stage}
                  type="button"
                  onClick={() => handleSetStage(cfg.stage)}
                  className={`relative py-1.5 px-3.5 rounded-full text-xs font-semibold transition-colors cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap min-h-[36px] ${
                    isCurrent
                      ? 'text-white'
                      : isPast
                      ? 'bg-[#EEF4F1] text-[#183B32] hover:bg-[#DCE8E3]'
                      : 'text-[#5C6964] hover:text-[#18211E] hover:bg-[#F1F3F0]'
                  }`}
                  aria-label={`Jump to step ${cfg.stage}: ${cfg.label}`}
                >
                  {isCurrent && (
                    <motion.span
                      layoutId="plannerActiveStage"
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 bg-[#183B32] rounded-full shadow-2xs"
                    />
                  )}
                  <span
                    className={`relative z-10 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${
                      isCurrent
                        ? 'bg-[#C66B4E] text-white'
                        : isPast
                        ? 'bg-[#1D7349] text-white'
                        : 'bg-[#E2E6E2] text-[#5C6964]'
                    }`}
                  >
                    {isPast ? <Check className="w-2.5 h-2.5" /> : cfg.stage}
                  </span>
                  <span className="relative z-10">{cfg.label}</span>
                </button>
              );
            })}
          </div>

          {/* Smooth Animated Progress Bar */}
          <div className="w-full h-1 bg-[#E2E6E2] rounded-full mt-2 overflow-hidden relative">
            <motion.div
              className="h-full bg-[#183B32] rounded-full"
              initial={false}
              animate={{ width: `${(activeStage / 5) * 100}%` }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </div>
      </header>

      {/* ── MAIN WORKSPACE CONTAINER (Balanced Split Desktop / Full-Width Mobile) ── */}
      <div className="relative z-10 flex-1 w-full min-h-0 overflow-hidden max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-2 sm:py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 h-full min-h-0 items-start">
          
          {/* ═════════════════════════════════════════════════════════════════ */}
          {/* LEFT 7/12 (or 8/12 on Step 5): GUIDED STEP FORM CONTAINER          */}
          {/* ═════════════════════════════════════════════════════════════════ */}
          <div
            className={`w-full h-full min-h-0 ${
              activeStage === 5 ? 'lg:col-span-8' : 'lg:col-span-7 xl:col-span-8'
            } flex flex-col bg-white rounded-2xl border border-[#CDD4CF] shadow-2xs overflow-hidden ${
              mobileTab === 'preview' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {/* Scrollable Step Content Area */}
            <div
              ref={stepScrollRef}
              data-testid="planner-step-scroll-container"
              className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-6 md:p-8 space-y-5 sm:space-y-6 scrollbar-thin"
            >
              
              {/* ── MOBILE LIVE COST BAR (Desktop already sees LivePreviewPanel beside it) ── */}
              {totalCost > 0 && activeStage < 5 && (
                <div className="lg:hidden bg-[#EEF4F1] border border-[#C9DDD5] rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <span className="text-[11px] font-medium text-[#5C6964] block">
                      Estimated cost so far
                    </span>
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <span className="text-base sm:text-lg font-extrabold text-[#183B32] font-heading tabular-nums">
                        <AnimatedNumber
                          value={totalCost}
                          format={(v) => `₹ ${Math.round(v).toLocaleString('en-IN')}`}
                          duration={350}
                        />
                      </span>
                      <span className="text-[11px] sm:text-xs text-[#5C6964]">
                        &bull; {buaSqFt.toLocaleString()} sq.ft
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSetStage(5)}
                    className="shrink-0 bg-white hover:bg-[#F8F8F6] text-[#183B32] border border-[#C9DDD5] text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 min-h-[36px] whitespace-nowrap"
                    title="Jump directly to your estimate"
                  >
                    <span>Estimate</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#C66B4E]" />
                  </button>
                </div>
              )}

              <motion.div
                key={activeStage}
                initial={{ opacity: 0, x: direction * 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="w-full"
              >
                {activeStage === 1 && (
                  <Step1Plot
                    validationError={step1ValidationError}
                    onClearValidationError={() => setStep1ValidationError(null)}
                  />
                )}
                {activeStage === 2 && <Step2Home />}
                {activeStage === 3 && <Step3Structure />}
                {activeStage === 4 && <Step4Finishes />}
                {activeStage === 5 && (
                  <Step5Estimate
                    onAdjustSelections={(step) => handleSetStage(step)}
                    onOpenUnlockModal={() => setShowUnlockModal(true)}
                  />
                )}
              </motion.div>

              {/* Consistent Progressive Disclosure: Details & assumptions */}
              <div className="pt-2 border-t border-[#E5E7EB]">
                <DetailsAndAssumptions
                  activeStage={activeStage}
                  initialOpen={searchParams.get('details') === 'open'}
                />
              </div>
            </div>

            {/* Docked Sticky Bottom Navigation Bar (Steps 1-4 — crisp 1-row on all phones) */}
            {activeStage <= 4 && (
              <div className="shrink-0 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] z-20">
                {activeStage === 1 && step1ValidationError && (
                  <div
                    role="alert"
                    data-testid="step1-nav-validation-error"
                    className="px-3 sm:px-4 py-2 bg-amber-50 border-b border-amber-200 text-xs font-semibold text-amber-900 flex items-center justify-between gap-2"
                  >
                    <span>{step1ValidationError}</span>
                    <button
                      type="button"
                      onClick={() => setStep1ValidationError(null)}
                      className="text-[11px] font-bold text-amber-800 hover:underline shrink-0 cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
                <div className="p-2.5 sm:p-4 flex items-center justify-between gap-2 sm:gap-3">
                  <button
                    type="button"
                    data-testid="stage-prev-btn"
                    disabled={activeStage === 1}
                    onClick={handlePrev}
                    className="min-h-[44px] px-3 sm:px-4 py-2 rounded-xl border border-[#E5E7EB] text-[#18211E] bg-white hover:bg-[#F8F8F6] text-xs font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer touch-manipulation whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                    <span>Back</span>
                  </button>

                  <div className="flex items-center gap-2 min-w-0">
                    <span className="hidden md:inline text-[11px] text-[#66716B] whitespace-nowrap">
                      Selections save automatically as you plan.
                    </span>
                    <button
                      type="button"
                      data-testid="skip-to-estimate-btn"
                      onClick={() => handleSetStage(5)}
                      className="min-h-[44px] inline-flex items-center text-[11px] sm:text-xs font-semibold text-[#66716B] hover:text-[#183B32] underline underline-offset-4 cursor-pointer touch-manipulation whitespace-nowrap px-1"
                    >
                      <span className="sm:hidden">Skip to Estimate →</span>
                      <span className="hidden sm:inline">Skip to Estimate (Step 5) →</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    data-testid="stage-next-btn"
                    aria-disabled={activeStage === 1 && !canLeaveStep1}
                    onClick={handleNext}
                    className={`min-h-[44px] px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-xs flex items-center gap-1.5 sm:gap-2 active:scale-95 touch-manipulation whitespace-nowrap shrink-0 ${
                      activeStage === 1 && !canLeaveStep1
                        ? 'bg-[#183B32]/55 text-white/95 hover:bg-[#183B32]/75'
                        : 'bg-[#183B32] hover:bg-[#245747] text-white'
                    }`}
                  >
                    <span>
                      {activeStage === 4
                        ? 'Estimate'
                        : `Next: ${STAGE_CONFIG[activeStage]?.shortLabel || 'Continue'}`}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#C66B4E] shrink-0" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ═════════════════════════════════════════════════════════════════ */}
          {/* RIGHT 5/12 (or 4/12 on Step 5): HOME SNAPSHOT & 3D MASSING PREVIEW */}
          {/* ═════════════════════════════════════════════════════════════════ */}
          <div
            ref={previewScrollRef}
            data-testid="planner-preview-scroll-container"
            className={`w-full h-full min-h-0 ${
              activeStage === 5 ? 'lg:col-span-4' : 'lg:col-span-5 xl:col-span-4'
            } overflow-y-auto pb-16 lg:pb-0 scrollbar-thin ${
              mobileTab === 'preview' ? 'block' : 'hidden lg:block'
            }`}
          >
            <LivePreviewPanel
              onReviewAllSelections={() => handleSetStage(5)}
            />
          </div>

        </div>
      </div>

      {/* Unlock Report Modal */}
      {showUnlockModal && (
        <UnlockReportModal
          isOpen={showUnlockModal}
          onClose={() => setShowUnlockModal(false)}
          initialTierCode="DETAILED_ESTIMATE_499"
        />
      )}
    </div>
  );
};
