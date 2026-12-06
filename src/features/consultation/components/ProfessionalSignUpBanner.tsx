import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase } from 'lucide-react';
import { PageArchitecturalBackdrop } from '../../../components/graphics/PageArchitecturalBackdrop';

export const ProfessionalSignUpBanner: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section
      aria-label="Professional registration"
      className="relative overflow-hidden bg-[#183B32] rounded-2xl border border-[#245747] p-7 sm:p-10 lg:p-12 text-white text-left"
    >
      <PageArchitecturalBackdrop variant="consult-banner" />
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#E5D5B4]">
            <Briefcase className="w-3.5 h-3.5 text-[#C66B4E]" />
            <span>For Architects, Engineers &amp; Construction Specialists</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold font-heading tracking-tight text-white">
            Join Hutty as an advisory professional
          </h2>

          <p className="text-sm text-[#D4E2D8] leading-relaxed">
            Work directly with homeowners seeking independent plan reviews, structural sanity checks, and transparent project guidance.
          </p>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => navigate('/professionals/join')}
            className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-[#C66B4E] hover:bg-[#A95640] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
          >
            <span>Apply to Join Directory</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
