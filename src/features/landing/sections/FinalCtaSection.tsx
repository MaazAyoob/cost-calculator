import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useWizardStore } from '../../../store/useWizardStore';
import { SkylineWatermarkBackdrop } from '../../../components/graphics/ArchitecturalGraphics';
import { useArchitecturalReveal } from '../../../animations/useArchitecturalReveal';

export const FinalCtaSection: React.FC = () => {
  const navigate = useNavigate();
  const revealRef = useArchitecturalReveal<HTMLDivElement>({ y: 8, duration: 0.48, stagger: 0.06 });

  return (
    <section className="py-9 lg:py-11 bg-[#183B32] text-white relative overflow-hidden border-t border-[#245747]">
      {/* Subtle Skyline & Architectural Watermark */}
      <div className="arch-anim-grid absolute inset-0 pointer-events-none arch-grid-dark opacity-15" />
      <SkylineWatermarkBackdrop />

      <div ref={revealRef} className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4 relative z-10">
        
        {/* Calm Roof Icon & Label */}
        <div className="inline-flex flex-col items-center gap-1.5">
          <svg className="w-6 h-6" viewBox="0 0 32 32" fill="none">
            <path
              d="M6 24V14L16 6L26 14V24"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M12 9.2L16 6L20 9.2"
              stroke="#C66B4E"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-xs font-medium text-[#C9D8D1]">
            Free &bull; Ready in under 2 minutes
          </span>
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white font-heading leading-[1.12]">
            Start planning your home today.
          </h2>
          <p className="text-xs sm:text-sm text-[#B7CDBB] max-w-md mx-auto leading-relaxed font-normal">
            Enter your plot details and get a clear idea of your home construction cost.
          </p>
        </div>

        <div className="pt-1 flex justify-center">
          <button
            type="button"
            onClick={() => {
              useWizardStore.getState().startNewProject();
              navigate('/calculator');
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F8F8F6] text-[#183B32] text-xs sm:text-sm font-bold px-7 py-3.5 rounded-xl transition-all cursor-pointer shadow-md hover:shadow-lg hover:-translate-y-0.5 min-h-[48px]"
          >
            <span>Start planning my home</span>
            <ArrowRight className="w-4 h-4 text-[#C66B4E]" />
          </button>
        </div>

      </div>
    </section>
  );
};