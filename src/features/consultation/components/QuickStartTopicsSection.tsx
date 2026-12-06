import React from 'react';
import { Compass, Calculator, FileCheck, ArrowRight, Check } from 'lucide-react';
import { CanonicalConsultationCategory } from '../../../config/consultation';

export interface QuickStartTopic {
  id: string;
  title: string;
  description: string;
  category: CanonicalConsultationCategory;
  bookingTopic: string;
  icon: 'Compass' | 'Calculator' | 'FileCheck';
}

export const QUICK_START_TOPICS: QuickStartTopic[] = [
  {
    id: 'floor-plan-review',
    title: 'Floor Plan & Design Review',
    description:
      'Review room layouts, circulation, daylight, and elevation decisions before drawings freeze.',
    category: 'Architectural Design',
    bookingTopic: 'Plan & Layout Review',
    icon: 'Compass',
  },
  {
    id: 'boq-estimate-audit',
    title: 'Estimate, BOQ & Quote Audit',
    description:
      'Verify material quantities, item rates, and contractor quotations against realistic project costs.',
    category: 'Cost Estimation & BOQ',
    bookingTopic: 'Cost & BOQ Verification',
    icon: 'Calculator',
  },
  {
    id: 'approvals-setbacks',
    title: 'Approvals & Setback Guidance',
    description:
      'Clarify municipal setbacks, FAR calculations, sanction requirements, and compliance steps.',
    category: 'Approvals & Regulations',
    bookingTopic: 'Municipal Approvals & Bylaws',
    icon: 'FileCheck',
  },
];

const TOPIC_ICON_MAP = {
  Compass,
  Calculator,
  FileCheck,
};

interface QuickStartTopicsSectionProps {
  activeCategory: string;
  onSelectTopic: (topic: QuickStartTopic) => void;
}

export const QuickStartTopicsSection: React.FC<QuickStartTopicsSectionProps> = ({
  activeCategory,
  onSelectTopic,
}) => {
  return (
    <section aria-label="Quick-start consultation topics" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12">
      <div className="space-y-5 text-left">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <span className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#C66B4E]">
              Quick Start
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#18211E] font-heading">
              Start with what you need reviewed
            </h2>
          </div>
          <p className="text-xs text-[#66716B]">
            Select a topic to filter relevant specialists below.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {QUICK_START_TOPICS.map((topic) => {
            const IconComponent = TOPIC_ICON_MAP[topic.icon];
            const isActive = activeCategory === topic.category;

            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => onSelectTopic(topic)}
                aria-pressed={isActive}
                className={`group text-left rounded-2xl border p-5 sm:p-6 transition-all cursor-pointer flex flex-col justify-between min-h-[148px] ${
                  isActive
                    ? 'bg-[#F7F3EA] border-[#183B32] shadow-xs ring-1 ring-[#183B32]'
                    : 'bg-white border-[#E5E7EB] hover:border-[#183B32]/50 hover:shadow-xs'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                        isActive
                          ? 'bg-[#183B32] text-white'
                          : 'bg-[#F8F8F6] border border-[#E5E7EB] text-[#183B32] group-hover:bg-[#183B32] group-hover:text-white'
                      }`}
                    >
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-medium text-[#66716B]">
                      {topic.category}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#18211E] font-heading">
                      {topic.title}
                    </h3>
                    <p className="text-xs text-[#66716B] leading-relaxed">
                      {topic.description}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#E5E7EB]/80 flex items-center justify-between text-xs font-semibold text-[#183B32]">
                  <span>{isActive ? 'Showing matching experts' : 'Filter experts'}</span>
                  {isActive ? (
                    <span className="inline-flex items-center gap-1 text-[#183B32]">
                      <Check className="w-3.5 h-3.5 text-[#C66B4E]" />
                      Active
                    </span>
                  ) : (
                    <ArrowRight className="w-3.5 h-3.5 text-[#C66B4E] group-hover:translate-x-0.5 transition-transform" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
