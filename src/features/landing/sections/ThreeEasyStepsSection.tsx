import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass, Sliders, FileText, ArrowRight } from 'lucide-react';
import { useWizardStore } from '../../../store/useWizardStore';
import { containerStaggerVariant, itemFadeUpVariant } from '../../../animations/variants';

export const ThreeEasyStepsSection: React.FC = () => {
  const navigate = useNavigate();
  const { startNewProject } = useWizardStore();

  const handleStartReport = () => {
    startNewProject();
    navigate('/calculator');
  };

  const steps = [
    {
      num: '01',
      title: 'Enter Your Plot & Home Details',
      desc: 'Tell us your plot size, floors, rooms, and finishes in our simple 5-step planner.',
      icon: Compass,
      tag: 'Takes 2 minutes',
    },
    {
      num: '02',
      title: 'See Your Free Estimate',
      desc: 'Instantly view your estimated costs, built-up area, and open spaces on screen.',
      icon: Sliders,
      tag: 'Free on screen',
    },
    {
      num: '03',
      title: 'Download Your Full Report',
      desc: 'Pay ₹199 once to download your complete planning PDF with materials, work list, and payment schedule.',
      icon: FileText,
      tag: 'One-time ₹199',
    },
  ];

  return (
    <section id="how-it-works" className="py-9 sm:py-11 lg:py-14 bg-white border-b border-[#E2E6E2] scroll-mt-16 text-[#18211E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Compact Horizontal Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 text-left">
          <div className="max-w-2xl space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2B5E50] block">
              How it works
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#18211E] font-heading tracking-tight leading-[1.15]">
              From plot to price in three easy steps.
            </h2>
            <p className="text-sm text-[#5C6964] leading-relaxed">
              No construction knowledge needed. Every step starts with sensible defaults so you only change what matters to you.
            </p>
          </div>

          <button
            type="button"
            onClick={handleStartReport}
            className="inline-flex items-center gap-2 bg-[#183B32] hover:bg-[#1F4A3F] text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-xs cursor-pointer min-h-[44px] shrink-0 self-start md:self-auto"
          >
            <span>Start planning my home</span>
            <ArrowRight className="w-4 h-4 text-[#C66B4E]" />
          </button>
        </div>

        {/* 3 Compact Step Cards Grid */}
        <motion.div
          variants={containerStaggerVariant}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.num}
                variants={itemFadeUpVariant}
                className="bg-[#FAF9F6] rounded-xl border border-[#E2E6E2] hover:border-[#CDD4CF] hover:bg-white hover:-translate-y-0.5 p-4 sm:p-5 flex flex-col justify-between space-y-3 transition-all duration-150 text-left"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full bg-[#183B32] text-white font-bold text-xs flex items-center justify-center">
                        {s.num}
                      </span>
                      <span className="text-[11px] font-semibold text-[#A5543A]">Step {s.num}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#5C6964] bg-white px-2.5 py-0.5 rounded-full border border-[#E2E6E2]">
                      <Icon className="w-3 h-3 text-[#183B32]" />
                      <span>{s.tag}</span>
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#18211E] font-heading tracking-tight">
                      {s.title}
                    </h3>
                    <p className="text-[#5C6964] text-xs leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

      </div>
    </section>
  );
};