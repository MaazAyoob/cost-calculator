import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Sliders, FileText, ArrowRight } from 'lucide-react';
import { useWizardStore } from '../../../store/useWizardStore';
import {
  HowItWorksStepVisual,
  SectionDraftingBackdrop,
} from '../../../components/graphics/ArchitecturalGraphics';
import { useArchitecturalReveal } from '../../../animations/useArchitecturalReveal';

export const ThreeEasyStepsSection: React.FC = () => {
  const navigate = useNavigate();
  const { startNewProject } = useWizardStore();
  const sectionRevealRef = useArchitecturalReveal<HTMLDivElement>({ y: 8, duration: 0.48, stagger: 0.06 });

  const handleStartReport = () => {
    startNewProject();
    navigate('/calculator');
  };

  const steps: {
    num: string;
    title: string;
    desc: string;
    icon: React.ElementType;
    tag: string;
    visualKey: 'plot' | 'home' | 'report';
  }[] = [
    {
      num: '01',
      title: 'Enter Your Plot & Home Details',
      desc: 'Pick your plot size, floors, and rooms in under 2 minutes.',
      icon: Compass,
      tag: 'Takes 2 minutes',
      visualKey: 'plot',
    },
    {
      num: '02',
      title: 'See Your Free Estimate',
      desc: 'Check your total cost and house area right away on screen.',
      icon: Sliders,
      tag: 'Free on screen',
      visualKey: 'home',
    },
    {
      num: '03',
      title: 'Download Your Full Report',
      desc: 'Get your 13-page plan PDF with materials and step-by-step costs.',
      icon: FileText,
      tag: 'One-time ₹199',
      visualKey: 'report',
    },
  ];

  return (
    <section id="how-it-works" className="relative py-7 sm:py-9 lg:py-10 bg-white border-b border-[#E2E6E2] scroll-mt-16 text-[#18211E] overflow-hidden">
      <SectionDraftingBackdrop variant="steps" />
      <div ref={sectionRevealRef} className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        
        {/* Compact Horizontal Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 text-left">
          <div className="max-w-2xl space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2B5E50] block">
              How it works
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#18211E] font-heading tracking-tight leading-[1.15]">
              From plot to price in three easy steps.
            </h2>
            <p className="text-sm text-[#5C6964] leading-relaxed">
              No building experience needed — just pick what you like.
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.num}
                className="bg-[#FAF9F6] rounded-xl border border-[#E2E6E2] hover:border-[#CDD4CF] hover:bg-white hover:-translate-y-0.5 p-4 sm:p-5 flex flex-col justify-between space-y-3 transition-all duration-150 text-left"
              >
                <div className="space-y-3">
                  {/* Coordinated Architectural Illustration */}
                  <div className="rounded-xl overflow-hidden border border-[#DCE3DE] bg-white shadow-2xs">
                    <HowItWorksStepVisual step={s.visualKey} className="w-full h-auto block" />
                  </div>

                  <div className="flex items-center justify-between pt-1">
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
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};