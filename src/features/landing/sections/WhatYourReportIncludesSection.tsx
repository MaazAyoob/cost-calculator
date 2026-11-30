import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Compass,
  Layers,
  Scale,
  CalendarCheck,
  IndianRupee,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Download,
} from 'lucide-react';
import { useWizardStore } from '../../../store/useWizardStore';

type PreviewTab = 'boq' | 'materials' | 'setbacks' | 'cashflow' | 'summary';

interface FeaturePillar {
  id: PreviewTab;
  title: string;
  tagline: string;
  desc: string;
  icon: React.ElementType;
}

const REPORT_PILLARS: FeaturePillar[] = [
  {
    id: 'summary',
    title: 'Construction Cost Summary',
    tagline: 'Clear totals & rate',
    desc: 'Total home cost, price per sq.ft, and floor-wise estimate based on local market prices.',
    icon: IndianRupee,
  },
  {
    id: 'materials',
    title: 'Materials Needed',
    tagline: 'Steel, cement & blocks',
    desc: 'How much steel, cement bags, sand, and wall blocks your plot size will need.',
    icon: Scale,
  },
  {
    id: 'boq',
    title: 'List of Work & Costs (BOQ)',
    tagline: 'All 22 building steps',
    desc: 'Step-by-step list of every building and finishing job, from foundation to painting.',
    icon: Layers,
  },
  {
    id: 'setbacks',
    title: 'Plot & Setback Rules',
    tagline: 'Local open space rules',
    desc: 'Open space required around your house (front, back, and sides) and how much you can build.',
    icon: Compass,
  },
  {
    id: 'cashflow',
    title: 'Work Stages & Payment Plan',
    tagline: '7 safe stages',
    desc: 'Stage-by-stage payment guide so you only pay your contractor as work finishes on site.',
    icon: CalendarCheck,
  },
];

export const WhatYourReportIncludesSection: React.FC = () => {
  const navigate = useNavigate();
  const { startNewProject } = useWizardStore();
  const [activeTab, setActiveTab] = useState<PreviewTab>('summary');

  const handleStartReport = () => {
    startNewProject();
    navigate('/calculator');
  };

  return (
    <section id="sample-report" className="py-10 lg:py-12 bg-white border-b border-[#E2E6E2] scroll-mt-16 text-[#18211E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Compact Horizontal Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 text-left">
          <div className="max-w-2xl space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2B5E50] block">
              What&apos;s in your report
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#18211E] tracking-tight font-heading leading-[1.15]">
              Everything you need to plan your home.
            </h2>
            <p className="text-sm text-[#5C6964] leading-relaxed">
              Get your home plan, cost estimate, materials and construction details together in one report.
            </p>
          </div>

          <a
            href="/Hutty-Sample-Construction-Report.pdf"
            download="Hutty-Sample-Construction-Report.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#183B32] hover:text-[#C66B4E] bg-[#F8F8F6] hover:bg-white border border-[#DCE3DE] px-3.5 py-2 rounded-xl transition-colors shrink-0 self-start md:self-auto"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Sample Report</span>
          </a>
        </div>

        {/* 5 Compact Selector Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-left">
          {REPORT_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            const isSelected = activeTab === pillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() => setActiveTab(pillar.id)}
                className={`p-3.5 rounded-xl border text-left transition-all duration-150 cursor-pointer space-y-2 ${
                  isSelected
                    ? 'border-[#183B32] bg-[#EEF4F1] shadow-2xs'
                    : 'border-[#E2E6E2] bg-[#FAF9F6] hover:bg-white hover:border-[#CDD4CF]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-[#183B32] text-white' : 'bg-white text-[#183B32] border border-[#E2E6E2]'
                  }`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs sm:text-[13px] font-bold text-[#18211E] font-heading leading-tight">
                      {pillar.title}
                    </h3>
                    <span className="text-[11px] font-medium text-[#A5543A] block">
                      {pillar.tagline}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-[#5C6964] leading-snug">
                  {pillar.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Interactive Report Preview Box */}
        <div className="bg-[#FAF9F6] rounded-2xl border border-[#D4DCD6] p-4 sm:p-5 text-left space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E2E6E2] pb-2.5">
            <strong className="text-xs sm:text-sm font-bold text-[#183B32] font-heading">
              Sample preview &bull; 30&times;40 ft, 2-floor family home (Bangalore)
            </strong>
            <span className="text-xs text-[#5C6964] tabular-nums">
              2,160 sq.ft built area &bull; ₹63,88,400 total
            </span>
          </div>

          {/* Preview Body based on selected tab */}
          <div className="min-h-[100px] flex items-center">
            <AnimatePresence mode="wait">
              {activeTab === 'summary' && (
                <motion.div
                  key="summary"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 text-left"
                >
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Total Estimated Cost</span>
                    <strong className="text-lg font-bold text-[#183B32] tabular-nums block mt-0.5">₹ 63.88 Lakhs</strong>
                    <span className="text-[11px] text-[#5C6964] block">All 22 building steps</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Rate Per Sq.Ft</span>
                    <strong className="text-lg font-bold text-[#1D7349] tabular-nums block mt-0.5">₹ 2,958 / sq.ft</strong>
                    <span className="text-[11px] text-[#5C6964] block">Ready-to-live finish</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Total Building Area</span>
                    <strong className="text-lg font-bold text-[#18211E] tabular-nums block mt-0.5">2,160 sq.ft</strong>
                    <span className="text-[11px] text-[#5C6964] block">Ground + 2 floors</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Plot Size</span>
                    <strong className="text-lg font-bold text-[#18211E] tabular-nums block mt-0.5">1,200 sq.ft</strong>
                    <span className="text-[11px] text-[#5C6964] block">30&apos; &times; 40&apos; plot</span>
                  </div>
                </motion.div>
              )}

              {activeTab === 'materials' && (
                <motion.div
                  key="materials"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 text-left"
                >
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Steel Bars</span>
                    <strong className="text-lg font-bold text-[#18211E] tabular-nums block mt-0.5">6.91 Tonnes</strong>
                    <span className="text-[11px] text-[#5C6964] block">Tata Tiscon Fe550D</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Cement</span>
                    <strong className="text-lg font-bold text-[#18211E] tabular-nums block mt-0.5">864 Bags</strong>
                    <span className="text-[11px] text-[#5C6964] block">UltraTech 53 Grade</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Sand &amp; Jelly</span>
                    <strong className="text-lg font-bold text-[#18211E] tabular-nums block mt-0.5">1,458 cu.ft</strong>
                    <span className="text-[11px] text-[#5C6964] block">M-sand &amp; 20mm stone</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Wall Blocks</span>
                    <strong className="text-lg font-bold text-[#18211E] tabular-nums block mt-0.5">9,677 Blocks</strong>
                    <span className="text-[11px] text-[#5C6964] block">6&quot; outer, 4&quot; inner walls</span>
                  </div>
                </motion.div>
              )}

              {activeTab === 'boq' && (
                <motion.div
                  key="boq"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3 text-left text-xs"
                >
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2] space-y-1">
                    <span className="text-[11px] font-medium text-[#5C6964] block">Steps 1–3 &bull; Structure</span>
                    <strong className="text-sm font-bold text-[#18211E] block">Digging, Foundation &amp; Roof Slabs</strong>
                    <span className="text-xs text-[#5C6964] block">Earthwork (₹1.6L) &bull; Base (₹8.9L) &bull; Slabs (₹17.9L)</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2] space-y-1">
                    <span className="text-[11px] font-medium text-[#5C6964] block">Steps 4–6 &bull; Walls &amp; Floors</span>
                    <strong className="text-sm font-bold text-[#18211E] block">Walls, Plaster &amp; Floor Tiles</strong>
                    <span className="text-xs text-[#5C6964] block">Blocks (₹6.4L) &bull; Plaster (₹5.1L) &bull; Tiles (₹6.7L)</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2] space-y-1">
                    <span className="text-[11px] font-medium text-[#5C6964] block">Steps 7–10 &bull; Fittings</span>
                    <strong className="text-sm font-bold text-[#18211E] block">Doors, Windows, Wiring &amp; Pipes</strong>
                    <span className="text-xs text-[#5C6964] block">Doors/Windows (₹5.7L) &bull; Wiring (₹4.5L) &bull; Plumbing (₹3.8L)</span>
                  </div>
                </motion.div>
              )}

              {activeTab === 'setbacks' && (
                <motion.div
                  key="setbacks"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 text-left"
                >
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Front Open Space</span>
                    <strong className="text-base font-bold text-[#18211E] tabular-nums block mt-0.5">4&apos; 0&quot; (1.20 m)</strong>
                    <span className="text-[11px] text-[#5C6964] block">Facing 30 ft road</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Back Open Space</span>
                    <strong className="text-base font-bold text-[#18211E] tabular-nums block mt-0.5">3&apos; 6&quot; (1.05 m)</strong>
                    <span className="text-[11px] text-[#5C6964] block">Rear boundary</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Side Open Space</span>
                    <strong className="text-base font-bold text-[#18211E] tabular-nums block mt-0.5">3&apos; 3&quot; (1.00 m)</strong>
                    <span className="text-[11px] text-[#5C6964] block">Left &amp; right sides</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Ground Used</span>
                    <strong className="text-base font-bold text-[#1D7349] tabular-nums block mt-0.5">63.6% (764 sq.ft)</strong>
                    <span className="text-[11px] text-[#5C6964] block">Within 68% city limit</span>
                  </div>
                </motion.div>
              )}

              {activeTab === 'cashflow' && (
                <motion.div
                  key="cashflow"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 text-left"
                >
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Stage 1: Base &amp; Plinth</span>
                    <strong className="text-sm font-bold text-[#18211E] tabular-nums block mt-0.5">15% &bull; ₹ 9.58 Lakhs</strong>
                    <span className="text-[11px] text-[#5C6964] block">After footings checked</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Stage 2: Roof Slabs</span>
                    <strong className="text-sm font-bold text-[#18211E] tabular-nums block mt-0.5">20% &bull; ₹ 12.78 Lakhs</strong>
                    <span className="text-[11px] text-[#5C6964] block">After 1st floor slab</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Stage 4: Walls &amp; Plaster</span>
                    <strong className="text-sm font-bold text-[#18211E] tabular-nums block mt-0.5">15% &bull; ₹ 9.58 Lakhs</strong>
                    <span className="text-[11px] text-[#5C6964] block">Wall work finished</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Stage 7: Final Handover</span>
                    <strong className="text-sm font-bold text-[#1D7349] tabular-nums block mt-0.5">5% &bull; ₹ 3.19 Lakhs</strong>
                    <span className="text-[11px] text-[#5C6964] block">After 30-day check</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Strip with CTA & Sample Download */}
          <div className="pt-3 border-t border-[#E2E6E2] flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-[#5C6964] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#1D7349]" />
              <span>Full downloadable PDF report is ₹199 one-time</span>
            </span>

            <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto">
              <a
                href="/Hutty-Sample-Construction-Report.pdf"
                download="Hutty-Sample-Construction-Report.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto bg-white hover:bg-[#F8F8F6] text-[#183B32] border border-[#183B32]/30 text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-2xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#183B32]" />
                <span>Download Sample Report</span>
              </a>

              <button
                type="button"
                onClick={handleStartReport}
                className="w-full sm:w-auto bg-[#183B32] hover:bg-[#245747] text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Start planning my home</span>
                <ArrowRight className="w-4 h-4 text-[#C66B4E]" />
              </button>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};