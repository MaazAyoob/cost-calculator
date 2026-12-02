import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  FileText,
  Download,
  CheckCircle2,
  MapPin,
  IndianRupee,
} from 'lucide-react';
import { useWizardStore } from '../../../store/useWizardStore';
import heroHouseRenderImg from '../../../assets/hero-house-render.jpg';
import { HeroArchitecturalBackdrop } from '../../../components/graphics/ArchitecturalGraphics';

export const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const { startNewProject } = useWizardStore();

  const handleStartPlanning = () => {
    startNewProject();
    navigate('/calculator');
  };

  return (
    <section className="relative bg-[#F8F8F6] pt-6 pb-8 sm:pt-9 sm:pb-11 lg:pt-11 lg:pb-12 overflow-hidden text-[#18211E] border-b border-[#E2E6E2]">
      <HeroArchitecturalBackdrop />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-9 lg:gap-10 items-center">
          
          {/* LEFT COLUMN: Clear Home Planning Pitch & Single Hero Actions */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-4 sm:space-y-5 text-left min-w-0"
          >
            {/* Location Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#DCE3DE] shadow-2xs text-xs font-medium text-[#183B32]">
              <MapPin className="w-3.5 h-3.5 text-[#C66B4E] shrink-0" />
              <span>Bangalore &amp; Mysore &middot; Free online estimate</span>
            </div>

            {/* Clean Editorial Headline & Copy */}
            <div className="space-y-3 sm:space-y-3.5">
              <h1 className="text-[2rem] sm:text-5xl lg:text-[3.35rem] font-extrabold text-[#18211E] font-heading tracking-tight leading-[1.1] sm:leading-[1.08]">
                Build your home with{' '}
                <span className="relative inline-block text-[#183B32]">
                  <span>a clear plan.</span>
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.48, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: 'left' }}
                    className="absolute left-0 right-0 -bottom-1 h-[3px] rounded-full bg-[#C66B4E]"
                  />
                </span>
              </h1>

              <p className="text-[#4F5B56] text-[15px] sm:text-[1.08rem] font-normal leading-relaxed max-w-xl">
                Plan your home, understand the costs, and know what materials you&apos;ll need — before construction begins.
              </p>

              <p className="text-xs sm:text-sm text-[#183B32] font-medium">
                Get a clear estimate for your home, from the structure to the finishing.
              </p>
            </div>

            {/* Primary & Single Sample Report CTA Buttons (Full width on phone, single-line on tablet/desktop) */}
            <div className="pt-1 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={handleStartPlanning}
                className="w-full sm:w-auto bg-[#183B32] hover:bg-[#1F4A3F] text-white font-semibold text-sm sm:text-[15px] py-3.5 px-6 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.98] min-h-[48px] whitespace-nowrap shrink-0"
              >
                <span>Start planning my home</span>
                <ArrowRight className="w-4 h-4 text-[#C66B4E] shrink-0" />
              </button>

              <a
                href="/Hutty-Sample-Construction-Report.pdf"
                download="Hutty-Sample-Construction-Report.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto bg-white hover:bg-[#F3F5F2] text-[#183B32] border border-[#C9D3CC] shadow-2xs font-semibold text-sm sm:text-[15px] py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] min-h-[48px] whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4 text-[#183B32] shrink-0" />
                <span>Download sample report</span>
              </a>
            </div>

            {/* Minimal Trust Strip */}
            <div className="pt-3 sm:pt-3.5 border-t border-[#E2E6E2] flex flex-wrap items-center gap-y-2 gap-x-4 sm:gap-x-6 text-xs text-[#5C6964]">
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1D7349] shrink-0" />
                <span>Free estimate</span>
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1D7349] shrink-0" />
                <span>Open-space rules checked</span>
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1D7349] shrink-0" />
                <span>Full PDF for ₹199</span>
              </span>
            </div>
          </motion.div>

          {/* RIGHT COLUMN: Prominent Architectural Residence Visual + Sample Report Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative w-full min-w-0"
          >
            <div className="relative mx-auto w-full lg:max-w-none">
              <div className="bg-white rounded-2xl border border-[#D4DCD6] shadow-[0_24px_56px_-22px_rgba(27,61,52,0.22)] overflow-hidden text-left">
                
                {/* Prominent Photorealistic Architectural House Showcase */}
                <div className="relative h-48 sm:h-56 lg:h-60 w-full overflow-hidden bg-[#1B3D34]">
                  <img
                    src={heroHouseRenderImg}
                    alt="Contemporary Indian duplex home architecture in Bangalore with teak louvers and tropical landscaping"
                    className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#1B3D34] via-[#1B3D34]/20 to-black/15"
                  />
                  <div className="absolute top-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white bg-[#1B3D34]/85 backdrop-blur-xs px-2.5 sm:px-3 py-1 rounded-full border border-white/20 shadow-xs min-w-0">
                      <FileText className="w-3 h-3 text-[#F28C28] shrink-0" />
                      <span className="truncate">Sample Home Report &bull; 30&apos; &times; 40&apos; Duplex</span>
                    </span>
                    <span className="text-[11px] font-semibold text-white bg-[#1B3D34]/85 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/20 shrink-0">
                      Bangalore
                    </span>
                  </div>
                </div>

                {/* Deep Forest Executive Summary */}
                <div className="bg-[#1B3D34] text-white px-4 pb-4 pt-2 sm:px-6 sm:pb-5 sm:pt-2 space-y-3">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-[#A9C3B8] block">
                        Estimated construction cost
                      </span>
                      <span className="text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold text-white font-heading tabular-nums block mt-1 leading-none">
                        ₹ 51,80,492
                      </span>
                      <span className="text-xs text-[#C9D8D1] block mt-1.5 tabular-nums">
                        About ₹3,598 / sq.ft &bull; 1,440 sq.ft built area
                      </span>
                    </div>
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                      <IndianRupee className="w-4 h-4 sm:w-5 sm:h-5 text-[#E5D5B4]" />
                    </div>
                  </div>
                </div>

                {/* Clean White Materials & Summary Body */}
                <div className="p-4 sm:p-6 space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2.5 gap-2">
                      <span className="font-medium text-[#5C6964]">Main materials calculated</span>
                      <span className="text-[#1D7349] font-medium bg-[#EEF4F1] px-2.5 py-0.5 rounded-full text-[11px] shrink-0">
                        Setbacks checked ✓
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                      <div className="p-2.5 sm:p-3 bg-[#FAF9F6] rounded-xl border border-[#E6EAE7]">
                        <span className="text-[11px] text-[#5C6964] block">Steel</span>
                        <strong className="text-xs sm:text-base font-bold text-[#18211E] tabular-nums block mt-0.5 whitespace-nowrap">
                          4.32 T
                        </strong>
                        <span className="text-[10px] text-[#66716B] block mt-0.5 truncate">Tata Tiscon</span>
                      </div>

                      <div className="p-2.5 sm:p-3 bg-[#FAF9F6] rounded-xl border border-[#E6EAE7]">
                        <span className="text-[11px] text-[#5C6964] block">Cement</span>
                        <strong className="text-xs sm:text-base font-bold text-[#18211E] tabular-nums block mt-0.5 whitespace-nowrap">
                          576 Bags
                        </strong>
                        <span className="text-[10px] text-[#66716B] block mt-0.5 truncate">UltraTech 53G</span>
                      </div>

                      <div className="p-2.5 sm:p-3 bg-[#FAF9F6] rounded-xl border border-[#E6EAE7]">
                        <span className="text-[11px] text-[#5C6964] block">Blocks</span>
                        <strong className="text-xs sm:text-base font-bold text-[#18211E] tabular-nums block mt-0.5 whitespace-nowrap">
                          4,886
                        </strong>
                        <span className="text-[10px] text-[#66716B] block mt-0.5 truncate">Solid blocks</span>
                      </div>
                    </div>
                  </div>

                  {/* Clean Scope Row */}
                  <div className="pt-3 border-t border-[#E8ECE9] flex items-center justify-between gap-2 text-xs text-[#5C6964]">
                    <span>Includes 22 building steps &amp; payment plan</span>
                    <span className="font-medium text-[#183B32] shrink-0">13-page PDF</span>
                  </div>
                </div>

              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
