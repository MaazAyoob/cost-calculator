import React from 'react';
import { IndianRupee, Layers, CalendarCheck, FileText } from 'lucide-react';
import { ConceptDiagramGraphic } from '../../../components/graphics/ArchitecturalGraphics';

interface KeyBenefit {
  num: string;
  title: string;
  desc: string;
  icon: React.ElementType;
  badge: string;
  visualKind: 'cost' | 'materials' | 'stages' | 'report';
}

const KEY_BENEFITS: KeyBenefit[] = [
  {
    num: '01',
    title: 'Your building cost',
    desc: 'Understand how much your home may cost to build, with realistic rates per square foot.',
    icon: IndianRupee,
    badge: 'Cost Estimate',
    visualKind: 'cost',
  },
  {
    num: '02',
    title: 'Materials needed',
    desc: 'See estimated quantities of materials such as cement, steel, blocks and other items.',
    icon: Layers,
    badge: 'Exact Quantities',
    visualKind: 'materials',
  },
  {
    num: '03',
    title: 'Construction stages',
    desc: 'Understand the major stages of building your home and how milestone payments work.',
    icon: CalendarCheck,
    badge: 'Work Stages',
    visualKind: 'stages',
  },
  {
    num: '04',
    title: 'Your final report',
    desc: 'See your home plan, costs and construction details in one place with a downloadable PDF.',
    icon: FileText,
    badge: 'Planning Dossier',
    visualKind: 'report',
  },
];

export const WhatHuttyHelpsYouUnderstandSection: React.FC = () => {
  return (
    <section className="py-10 lg:py-12 bg-[#F3F5F2] border-b border-[#E2E6E2] text-[#18211E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Compact Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 text-left">
          <div className="max-w-2xl space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2B5E50] block">
              Why plan with Hutty
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#18211E] tracking-tight font-heading leading-[1.15]">
              What Hutty helps you understand.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#5C6964] max-w-md leading-relaxed">
            Clear answers before construction begins, written in plain language without confusing contractor terms.
          </p>
        </div>

        {/* 4 Compact Outcome Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-left">
          {KEY_BENEFITS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.num}
                className="bg-white rounded-xl border border-[#E2E6E2] hover:border-[#CDD4CF] p-4 space-y-3 shadow-2xs transition-colors duration-150"
              >
                <ConceptDiagramGraphic kind={item.visualKind} />

                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-[#EEF4F1] text-[#183B32] flex items-center justify-center">
                    <Icon className="w-4 h-4 text-[#183B32]" />
                  </div>
                  <span className="text-[11px] font-medium text-[#A5543A] bg-[#FAEEE8] px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#18211E] font-heading tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#5C6964] leading-relaxed mt-1">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
