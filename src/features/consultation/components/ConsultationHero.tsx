import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, HelpCircle, Clock, Video } from 'lucide-react';
import { LAUNCH_CONSULTATION_PRICE_DISPLAY } from '../../../config/consultation';
import consultationArchitectImg from '../../../assets/consultation-architect.jpg';
import { PageArchitecturalBackdrop } from '../../../components/graphics/PageArchitecturalBackdrop';

interface ConsultationHeroProps {
  onBrowseExpertsClick: () => void;
  onHelpFindExpertClick: () => void;
}

export const ConsultationHero: React.FC<ConsultationHeroProps> = ({
  onBrowseExpertsClick,
  onHelpFindExpertClick,
}) => {
  return (
    <section className="relative overflow-hidden bg-[#F7F3EA] border-b border-[#E5E7EB]">
      <PageArchitecturalBackdrop variant="consult-hero" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Editorial Headline & Primary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-6 text-left"
          >
            <div className="inline-flex items-center gap-2.5 text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#183B32]">
              <span className="w-2 h-2 rounded-full bg-[#C66B4E]" aria-hidden="true" />
              <span>Architectural &amp; Construction Advisory</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[3.125rem] font-extrabold text-[#18211E] tracking-tight leading-[1.1] font-heading">
              Build with clarity before you commit on site.
            </h1>

            <p className="text-base sm:text-lg text-[#5C6660] leading-relaxed max-w-xl">
              Speak 1-on-1 with independent residential architects, structural engineers, and approvals specialists—for a single transparent{' '}
              <span className="font-semibold text-[#183B32]">{LAUNCH_CONSULTATION_PRICE_DISPLAY}</span> fee.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={onBrowseExpertsClick}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#183B32] hover:bg-[#245747] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2.5 shadow-xs cursor-pointer active:scale-[0.99]"
              >
                <span>Browse Experts</span>
                <ArrowRight className="w-4 h-4 text-[#C66B4E]" />
              </button>

              <button
                type="button"
                onClick={onHelpFindExpertClick}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-white hover:bg-[#F8F8F6] text-[#183B32] text-sm font-semibold border border-[#CBD5CB] hover:border-[#183B32] transition-colors flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
              >
                <HelpCircle className="w-4 h-4 text-[#C66B4E]" />
                <span>Help Me Find an Expert</span>
              </button>
            </div>

            {/* Clean Factual Session Metadata */}
            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#66716B] border-t border-[#E5E7EB]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#183B32]">
                <Clock className="w-3.5 h-3.5 text-[#C66B4E]" />
                45-minute session
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#183B32]">
                <Video className="w-3.5 h-3.5 text-[#183B32]" />
                Video or phone consultation
              </span>
              <span className="font-medium text-[#183B32]">
                Flat fee: <strong className="font-mono">{LAUNCH_CONSULTATION_PRICE_DISPLAY}</strong>
              </span>
            </div>
          </motion.div>

          {/* Right Column: Clean Editorial Photograph */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-2.5 shadow-sm">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F2F2EE]">
                <img
                  src={consultationArchitectImg}
                  alt="Residential architect reviewing house floor plans with homeowners"
                  className="w-full h-full object-cover object-center"
                  loading="eager"
                />
              </div>
              <div className="px-2.5 pt-3 pb-1.5 flex items-center justify-between gap-3 text-left">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#18211E] truncate font-heading">
                    Independent 1-on-1 Advisory
                  </p>
                  <p className="text-[11px] text-[#66716B] truncate">
                    Floor plans, structural checks, BOQ &amp; setback guidance
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <span className="block font-mono text-sm font-bold text-[#183B32]">
                    {LAUNCH_CONSULTATION_PRICE_DISPLAY}
                  </span>
                  <span className="block text-[10px] text-[#66716B]">
                    45 min
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
