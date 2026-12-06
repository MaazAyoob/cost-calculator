import React from 'react';
import { LAUNCH_CONSULTATION_PRICE_DISPLAY } from '../../../config/consultation';

export const HowConsultationWorksSection: React.FC = () => {
  const steps = [
    {
      number: '01',
      title: 'Choose a topic or expert',
      description:
        'Filter practitioners by discipline and review their practical experience before picking a fit.',
    },
    {
      number: '02',
      title: 'Share context & preferred slot',
      description:
        'Add your question, optionally link a saved Hutty cost estimate, and pay one flat fee online.',
    },
    {
      number: '03',
      title: 'Get clear, unbiased answers',
      description:
        'Join your 45-minute 1-on-1 consultation and move forward with practical architectural guidance.',
    },
  ];

  return (
    <section
      aria-label="How consultation works"
      className="bg-white border-b border-[#E5E7EB]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E5E7EB] text-left">
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#C66B4E]">
              Transparent Process
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#18211E] font-heading">
              How a consultation works
            </h2>
          </div>

          <div className="inline-flex items-center gap-2.5 self-start md:self-auto px-4 py-2 rounded-xl bg-[#F8F8F6] border border-[#E5E7EB] text-xs">
            <span className="text-[#66716B]">Standard Fee:</span>
            <span className="font-mono font-bold text-[#183B32]">
              {LAUNCH_CONSULTATION_PRICE_DISPLAY}
            </span>
            <span className="text-[#CBD5CB]" aria-hidden="true">|</span>
            <span className="font-medium text-[#183B32]">45 min · No hidden charges</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 pt-8 text-left">
          {steps.map((step) => (
            <div key={step.number} className="flex items-start gap-4">
              <span className="font-mono text-xs font-bold text-[#C66B4E] bg-[#F7F3EA] border border-[#E9DDC9] rounded-lg px-2.5 py-1.5 shrink-0 mt-0.5">
                {step.number}
              </span>
              <div className="space-y-1">
                <h3 className="text-sm sm:text-base font-bold text-[#18211E] font-heading">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#66716B] leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
