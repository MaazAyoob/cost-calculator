import React from 'react';
import { ArrowRight, Check, X, Sparkles, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useWizardStore } from '../../../store/useWizardStore';
import { SectionDraftingBackdrop } from '../../../components/graphics/ArchitecturalGraphics';
import { useArchitecturalReveal } from '../../../animations/useArchitecturalReveal';

export const SignaturePricingSection: React.FC = () => {
  const navigate = useNavigate();
  const { startNewProject } = useWizardStore();
  const sectionRevealRef = useArchitecturalReveal<HTMLDivElement>({ y: 8, duration: 0.48, stagger: 0.06 });

  const handleStartPlanning = () => {
    startNewProject();
    navigate('/calculator');
  };

  const handleCreateReport = () => {
    startNewProject();
    navigate('/calculator');
  };

  return (
    <section id="pricing" className="relative py-7 sm:py-9 lg:py-10 bg-[#F3F5F2] border-b border-[#E2E6E2] scroll-mt-16 text-[#18211E] overflow-hidden">
      <SectionDraftingBackdrop variant="pricing" />
      <div ref={sectionRevealRef} className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        
        {/* Compact Centered Header */}
        <div className="max-w-2xl mx-auto space-y-1 text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2B5E50] block">
            Pricing
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#18211E] tracking-tight font-heading leading-[1.15]">
            Start free. Pay only for the full PDF report.
          </h2>
          <p className="text-sm text-[#5C6964] leading-relaxed font-normal">
            Your online cost preview is free. Unlock the 13-page planning PDF for ₹199 once.
          </p>
        </div>

        {/* 2-Option Pricing Matrix: Free vs Complete Report */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 max-w-4xl mx-auto items-stretch">
          
          {/* OPTION 1: FREE (₹0) */}
          <div className="p-5 bg-white rounded-2xl border border-[#E2E6E2] hover:border-[#CDD4CF] transition-all text-left flex flex-col justify-between space-y-4 shadow-2xs">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between border-b border-[#E2E6E2] pb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#5C6964]">
                  Free Preview
                </span>
                <span className="text-xs font-semibold text-[#183B32] bg-[#F1F3F0] px-2.5 py-0.5 rounded-full">
                  Free forever
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#18211E] font-heading">
                    Free Online Estimate
                  </h3>
                  <p className="text-xs text-[#5C6964] mt-0.5 leading-snug">
                    See your estimated cost and house space right away.
                  </p>
                </div>
                <span className="text-3xl font-extrabold text-[#18211E] font-heading tabular-nums shrink-0">
                  ₹0
                </span>
              </div>

              <div className="space-y-2 text-xs text-[#18211E] pt-3 border-t border-[#E2E6E2]">
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#1D7349] shrink-0" />
                  <span>Instant home cost &amp; area check</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#1D7349] shrink-0" />
                  <span>Test floors, rooms &amp; finishes freely</span>
                </div>
                <div className="flex items-center gap-2 text-[#5C6964]">
                  <X className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span className="line-through text-stone-400">13-page downloadable PDF report</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartPlanning}
              className="w-full bg-white hover:bg-[#F8F8F6] text-[#183B32] border border-[#CDD4CF] text-sm font-semibold py-2.5 rounded-xl cursor-pointer min-h-[44px] transition-colors"
            >
              <span>Start Free Estimate</span>
            </button>
          </div>

          {/* OPTION 2: COMPLETE REPORT (₹199 ONE-TIME) — FEATURED */}
          <div className="p-5 bg-white rounded-2xl border-2 border-[#183B32] shadow-md flex flex-col justify-between space-y-4 text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-[#C66B4E] text-white text-[11px] font-semibold px-3 py-1 rounded-bl-xl flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-white" />
              <span>Complete Plan</span>
            </div>

            <div className="space-y-3.5">
              <div className="flex items-center justify-between border-b border-[#E2E6E2] pb-2 pr-24">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#183B32]">
                  Complete Report
                </span>
                <span className="text-xs font-semibold text-[#183B32] bg-[#EEF4F1] px-2.5 py-0.5 rounded-full">
                  One-time
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#18211E] font-heading">
                    Complete Construction Report PDF
                  </h3>
                  <p className="text-xs text-[#5C6964] mt-0.5 leading-snug">
                    Full 13-page home guide with materials and step-by-step costs.
                  </p>
                </div>
                <span className="text-3xl font-extrabold text-[#183B32] font-heading tabular-nums shrink-0">
                  ₹199
                </span>
              </div>

              <div className="space-y-2 text-xs text-[#18211E] pt-3 border-t border-[#E2E6E2]">
                <div className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[#C66B4E] shrink-0 mt-0.5" />
                  <span><strong>Materials Needed:</strong> Exact cement bags, steel &amp; wall blocks.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[#C66B4E] shrink-0 mt-0.5" />
                  <span><strong>Room Plan &amp; Open Spaces:</strong> Floor layout &amp; margin rules.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[#C66B4E] shrink-0 mt-0.5" />
                  <span><strong>Safe Payment Guide:</strong> Pay your builder in 7 easy stages.</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <button
                type="button"
                onClick={handleCreateReport}
                className="w-full bg-[#183B32] hover:bg-[#1F4A3F] text-white text-sm font-semibold py-2.5 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
              >
                <span>Get Complete Report — ₹199</span>
                <ArrowRight className="w-4 h-4 text-[#C66B4E]" />
              </button>
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#5C6964]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1D7349]" />
                <span>Instant PDF download &bull; Lifetime account access</span>
              </div>
            </div>
          </div>

        </div>

        {/* Separate Consultation Notice */}
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-xs text-[#66716B]">
            Need personal guidance from an architect or structural engineer?{' '}
            <button
              type="button"
              onClick={() => navigate('/consult')}
              className="text-[#183B32] font-bold underline hover:text-[#C66B4E] cursor-pointer"
            >
              Consult an Expert
            </button>{' '}
            is available as a separate, independent service.
          </p>
        </div>

      </div>
    </section>
  );
};