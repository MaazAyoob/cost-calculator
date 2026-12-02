import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  Layers,
  Scale,
  CalendarCheck,
  IndianRupee,
  ArrowRight,
  ShieldCheck,
  Download,
} from 'lucide-react';
import { useWizardStore } from '../../../store/useWizardStore';
import { evaluatePlotSetbackDetails } from '../../../calculation-engine/data/setbackRules';
import { PlotSetbackDiagram } from '../../../components/common/PlotSetbackDiagram';
import {
  BuildingElevationGraphic,
  SectionDraftingBackdrop,
} from '../../../components/graphics/ArchitecturalGraphics';
import { ArchitecturalFloorPlanVisual } from '../../planner/components/ArchitecturalFloorPlanVisual';
import { useArchitecturalReveal } from '../../../animations/useArchitecturalReveal';

type PreviewTab = 'summary' | 'setbacks' | 'materials' | 'boq' | 'cashflow';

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
    tagline: 'Elevation & totals',
    desc: 'Total home cost, price per sq.ft, and building height verified against city rules.',
    icon: IndianRupee,
  },
  {
    id: 'setbacks',
    title: 'Plot & Setback Rules',
    tagline: 'Architectural site plan',
    desc: 'Open space required around your house (front, back, sides) and buildable footprint.',
    icon: Compass,
  },
  {
    id: 'materials',
    title: 'Materials Needed',
    tagline: 'Steel, cement & blocks',
    desc: 'Exact steel tonnage, cement bags, sand volume, and masonry blocks for your plot.',
    icon: Scale,
  },
  {
    id: 'boq',
    title: 'List of Work & Costs (BOQ)',
    tagline: 'All 22 building steps',
    desc: 'Itemized schedule of every structural, masonry, flooring, and finishing work package.',
    icon: Layers,
  },
  {
    id: 'cashflow',
    title: 'Work Stages & Payment Plan',
    tagline: 'Floor plan & stages',
    desc: 'Room layout plan paired with a 7-stage payment guide so you pay only as work completes.',
    icon: CalendarCheck,
  },
];

export const WhatYourReportIncludesSection: React.FC = () => {
  const navigate = useNavigate();
  const { startNewProject } = useWizardStore();
  const [activeTab, setActiveTab] = useState<PreviewTab>('summary');
  const sectionRevealRef = useArchitecturalReveal<HTMLDivElement>({ y: 8, duration: 0.48, stagger: 0.06 });

  // Authentic setback evaluation matching the downloadable 30x40 Bangalore G+1 Sample Report (₹51,80,492)
  const sampleSetbacks = useMemo(
    () =>
      evaluatePlotSetbackDetails({
        city: 'Bangalore',
        plotLength: 40,
        plotWidth: 30,
        selectedSideSetback: 'left',
      }),
    []
  );

  const handleStartReport = () => {
    startNewProject();
    navigate('/calculator');
  };

  return (
    <section id="sample-report" className="relative py-7 sm:py-9 lg:py-10 bg-white border-b border-[#E2E6E2] scroll-mt-16 text-[#18211E] overflow-hidden">
      <SectionDraftingBackdrop variant="report" />
      <div ref={sectionRevealRef} className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        
        {/* Compact Horizontal Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 text-left">
          <div className="max-w-2xl space-y-1">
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
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3D34] hover:text-[#F28C28] bg-[#F8F8F6] hover:bg-white border border-[#DCE3DE] px-3.5 py-2 rounded-xl transition-colors shrink-0 self-start md:self-auto"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Sample Report</span>
          </a>
        </div>

        {/* Sleek Single-Row Pill Switcher */}
        <div className="flex flex-wrap gap-2 text-left" role="tablist" aria-label="Sample report sections">
          {REPORT_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            const isSelected = activeTab === pillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(pillar.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'border-[#1B3D34] bg-[#1B3D34] text-white shadow-xs'
                    : 'border-[#DCE3DE] bg-[#FAF9F6] text-[#18211E] hover:bg-white hover:border-[#1B3D34]/40'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-[#F28C28]' : 'text-[#1B3D34]'}`} />
                <span>{pillar.title}</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Architectural Report Sheet Preview (Synced to Verified 30x40 Sample Report) */}
        <div className="bg-[#FAF9F6] rounded-2xl border border-[#D4DCD6] p-4 sm:p-6 text-left space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E2E6E2] pb-3">
            <strong className="text-xs sm:text-sm font-bold text-[#1B3D34] font-heading">
              Sample Report Sheet &bull; 30&times;40 ft G+1 Duplex (Bangalore)
            </strong>
            <span className="text-xs font-mono font-semibold text-[#1B3D34] bg-[#E8EFE9] px-3 py-1 rounded-full tabular-nums">
              1,440 sq.ft built area &bull; ₹ 51,80,492 total
            </span>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'summary' && (
              <motion.div
                key="summary"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
              >
                <div className="lg:col-span-7">
                  <BuildingElevationGraphic
                    floors={2}
                    houseType="Duplex"
                    totalCost={5180492}
                    buaSqFt={1440}
                    plotWidth={30}
                    plotLength={40}
                  />
                </div>
                <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-left">
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Total Estimated Cost</span>
                    <strong className="text-lg font-extrabold text-[#1B3D34] tabular-nums block mt-0.5">
                      ₹ 51,80,492
                    </strong>
                    <span className="text-[11px] text-[#5C6964] block">All 22 work stages</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Effective Rate</span>
                    <strong className="text-lg font-extrabold text-[#1D7349] tabular-nums block mt-0.5">
                      ₹ 3,598 / sq.ft
                    </strong>
                    <span className="text-[11px] text-[#5C6964] block">Premium specification</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Built-Up Area</span>
                    <strong className="text-lg font-extrabold text-[#18211E] tabular-nums block mt-0.5">
                      1,440 sq.ft
                    </strong>
                    <span className="text-[11px] text-[#5C6964] block">Ground + 1 upper floor</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Site Area</span>
                    <strong className="text-lg font-extrabold text-[#18211E] tabular-nums block mt-0.5">
                      1,200 sq.ft
                    </strong>
                    <span className="text-[11px] text-[#5C6964] block">30&apos; &times; 40&apos; plot</span>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'setbacks' && (
              <motion.div
                key="setbacks"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
              >
                <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E6E2] p-3">
                  <PlotSetbackDiagram evaluation={sampleSetbacks} compact selectedSide="left" roadWidthFt={30} />
                </div>
                <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-left">
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Front Setback</span>
                    <strong className="text-base font-bold text-[#18211E] tabular-nums block mt-0.5">2.95 ft (0.90m)</strong>
                    <span className="text-[11px] text-[#5C6964] block">Facing 30 ft road</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Rear Setback</span>
                    <strong className="text-base font-bold text-[#18211E] tabular-nums block mt-0.5">2.30 ft (0.70m)</strong>
                    <span className="text-[11px] text-[#5C6964] block">Back clearance</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Side Clearance</span>
                    <strong className="text-base font-bold text-[#18211E] tabular-nums block mt-0.5">2.30 ft (1 Side)</strong>
                    <span className="text-[11px] text-[#5C6964] block">0 ft other boundary</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-xl border border-[#E2E6E2]">
                    <span className="text-xs text-[#5C6964] block">Buildable Footprint</span>
                    <strong className="text-base font-bold text-[#1D7349] tabular-nums block mt-0.5">963 sq.ft</strong>
                    <span className="text-[11px] text-[#5C6964] block">80% ground coverage</span>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'materials' && (
              <motion.div
                key="materials"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { name: 'Structural TMT Steel', qty: '4.32 Tonnes', sub: 'Tata Tiscon Fe550D • IS 1786', share: '58%' },
                    { name: 'Portland Cement', qty: '576 Bags', sub: 'UltraTech 53G / PPC Mixes', share: '24%' },
                    { name: 'Solid Masonry Blocks', qty: '4,886 Blocks', sub: '6" Exterior & 4" Partition Walls', share: '18%' },
                  ].map((mat) => (
                    <div key={mat.name} className="p-4 bg-white rounded-xl border border-[#E2E6E2] space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#5C6964]">{mat.name}</span>
                        <span className="font-mono font-bold text-[#F28C28]">{mat.share}</span>
                      </div>
                      <strong className="text-xl font-extrabold text-[#1B3D34] font-mono block tabular-nums">
                        {mat.qty}
                      </strong>
                      <div className="h-1.5 w-full rounded-full bg-[#E8EFE9] overflow-hidden">
                        <div className="h-full bg-[#1B3D34] rounded-full" style={{ width: mat.share }} />
                      </div>
                      <span className="text-[11px] text-[#5C6964] block">{mat.sub}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'boq' && (
              <motion.div
                key="boq"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="bg-white rounded-2xl border border-[#E2E6E2] overflow-hidden"
              >
                <div className="px-4 py-2.5 bg-[#1B3D34] text-white text-xs font-mono flex items-center justify-between">
                  <span>STEP-BY-STEP WORK LIST</span>
                  <span>22 CLEAR STAGES</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E6E2] text-xs">
                  <div className="p-4 space-y-1.5">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#F28C28] block">Step 1 &bull; Base</span>
                    <strong className="text-sm font-bold text-[#18211E] block">Digging &amp; Strong Base</strong>
                    <p className="text-[#5C6964] leading-relaxed">
                      Digging soil for pillars, pouring strong concrete footings, and adding an insect shield.
                    </p>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#F28C28] block">Step 2 &bull; Frame</span>
                    <strong className="text-sm font-bold text-[#18211E] block">Pillars, Roof &amp; Walls</strong>
                    <p className="text-[#5C6964] leading-relaxed">
                      Building steel-strong pillars, flat roof slabs, solid block walls, and smooth wall plaster.
                    </p>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#F28C28] block">Step 3 &bull; Look &amp; Feel</span>
                    <strong className="text-sm font-bold text-[#18211E] block">Tiles, Paint &amp; Lights</strong>
                    <p className="text-[#5C6964] leading-relaxed">
                      Laying glossy floor tiles, fitting doors &amp; windows, hiding water pipes &amp; wires, and painting.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'cashflow' && (
              <motion.div
                key="cashflow"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
              >
                <div className="lg:col-span-6">
                  <ArchitecturalFloorPlanVisual
                    buaSqFt={1440}
                    floors={2}
                    bedrooms={3}
                    bathrooms={3}
                    hasKitchen
                    hasBalcony
                    houseType="Duplex"
                  />
                </div>
                <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                  {[
                    { stage: 'Pay 1 • Site Prep & Digging', pct: '10%', note: 'When plot marking & base digging finish' },
                    { stage: 'Pay 2 • Base & Plinth Beam', pct: '15%', note: 'When ground base level is filled & ready' },
                    { stage: 'Pay 3 • Roof Slabs Done', pct: '30%', note: 'Paid only after each floor roof is poured' },
                    { stage: 'Pay 4 • Walls, Pipes & Plaster', pct: '20%', note: 'Once walls go up and pipes pass leak tests' },
                    { stage: 'Pay 5 • Tiles, Doors & Windows', pct: '15%', note: 'When floor tiles and wood work are fitted' },
                    { stage: 'Pay 6–7 • Paint & Keys Handover', pct: '10%', note: 'Final check before moving into your home' },
                  ].map((item) => (
                    <div key={item.stage} className="p-3 bg-white rounded-xl border border-[#E2E6E2] space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <strong className="text-[#1B3D34] font-bold leading-snug">{item.stage}</strong>
                        <span className="font-mono font-bold text-[#F28C28] shrink-0">{item.pct}</span>
                      </div>
                      <span className="text-[11px] text-[#5C6964] block">{item.note}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom Strip with CTA */}
          <div className="pt-3 border-t border-[#E2E6E2] flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-[#5C6964] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#1D7349]" />
              <span>Full downloadable 13-page PDF report is ₹199 one-time</span>
            </span>

            <button
              type="button"
              onClick={handleStartReport}
              className="w-full sm:w-auto bg-[#1B3D34] hover:bg-[#245747] text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Start planning my home</span>
              <ArrowRight className="w-4 h-4 text-[#F28C28]" />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
