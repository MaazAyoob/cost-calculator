import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Compass,
  Home,
  Layers,
  Calculator,
  FileText,
  UserCheck,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { SEO } from '../../components/common/SEO';
import { useWizardStore } from '../../store/useWizardStore';
import familyHomeImg from '../../assets/how-it-works-family.jpg';
import { PageArchitecturalBackdrop } from '../../components/graphics/PageArchitecturalBackdrop';

const STEPS = [
  {
    step: '01',
    title: 'Plot Size & Rooms',
    subtitle: 'Start with the basics',
    desc: 'Pick your city, plot size, floors, and how many bedrooms, bathrooms, and kitchens you want.',
    icon: Compass,
    highlights: ['Simple dimensions in feet', 'Preset & custom plot sizes', 'Choose your rooms'],
  },
  {
    step: '02',
    title: 'Open Space & Building Size',
    subtitle: 'Know how much space you get',
    desc: 'See the open space required around your house and how much area you can legally build on.',
    icon: Home,
    highlights: ['Local setback rules applied', 'Clear built-up area check', 'No confusing terms'],
  },
  {
    step: '03',
    title: 'Quality & Finishes',
    subtitle: 'Pick materials & styles',
    desc: 'Choose Standard, Premium, or Luxury build quality plus wall blocks, floor tiles, doors, and paint.',
    icon: Layers,
    highlights: ['Standard, Premium & Luxury', 'Compare popular brands', 'Accurate quantities always'],
  },
  {
    step: '04',
    title: 'Free Online Estimate',
    subtitle: 'Instant cost on screen',
    desc: 'View your total estimated cost, built-up area, and materials needed right away without signing up.',
    icon: Calculator,
    highlights: ['Instant on-screen cost', 'Materials & labour split', 'No login needed'],
  },
  {
    step: '05',
    title: 'Full 13-Page Report PDF',
    subtitle: 'Everything in one guide',
    desc: 'Download the complete PDF with step-by-step costs, exact cement/steel counts, and safe payment stages.',
    icon: FileText,
    highlights: ['One-time ₹199 fee', 'Complete work & cost list', 'Instant PDF download'],
  },
  {
    step: '06',
    title: 'Optional Expert Review',
    subtitle: 'Unbiased advice anytime',
    desc: 'Want a human check? Book a private 1-on-1 online session with an architect or engineer for ₹1,499.',
    icon: UserCheck,
    highlights: ['Flat ₹1,499 fee', 'Verified independent experts', 'Private video call'],
  },
];

export const HowItWorksPage: React.FC = () => {
  const navigate = useNavigate();
  const { startNewProject } = useWizardStore();

  const handleStartEstimate = () => {
    startNewProject();
    navigate('/calculator');
  };

  return (
    <div className="relative min-h-screen bg-[#F8F8F6] text-[#183B32] py-10 sm:py-16 overflow-x-clip">
      <PageArchitecturalBackdrop variant="guide" />
      <SEO
        title="How Hutty Works — Step-by-Step Home Construction Planning"
        description="Learn how Hutty calculates your home construction cost, checks municipal setbacks, plans material quantities, and connects you with verified independent experts."
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Editorial Hero with Authentic Indian Family Photography */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center text-left">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-5"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8EFE9] border border-[#CBD5CB] text-xs font-semibold text-[#183B32]">
              <Sparkles className="w-3.5 h-3.5 text-[#C66B4E]" />
              <span className="font-bold">HOW HUTTY WORKS &bull; FROM PLOT TO HOME</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-heading text-[#183B32] tracking-tight leading-tight">
              Build your home with clarity, <br className="hidden sm:inline" />
              one step at a time.
            </h1>

            <p className="text-sm sm:text-base text-[#66716B] leading-relaxed max-w-xl">
              Hutty makes house planning easy — combining open-space rules, material counts, and local prices so anyone can plan with confidence.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={handleStartEstimate}
                className="bg-[#183B32] hover:bg-[#245747] text-white text-sm font-bold px-6 py-3.5 rounded-xl transition-all cursor-pointer shadow-soft-sm hover:shadow-soft-md flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <span>Start Free Estimate</span>
                <ArrowRight className="w-4 h-4 text-[#C66B4E]" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/consult')}
                className="bg-white hover:bg-[#E8EFE9] text-[#183B32] border border-[#CBD5CB] text-sm font-semibold px-6 py-3.5 rounded-xl transition-all cursor-pointer shadow-soft-xs flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <span>Consult an Expert — ₹1,499</span>
              </button>
            </div>
          </motion.div>

          {/* Right Column: Warm Family Photography Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative"
          >
            <div className="relative rounded-3xl overflow-hidden border-2 border-[#CBD5CB] shadow-soft-md bg-white group">
              <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-slate-100">
                <img
                  src={familyHomeImg}
                  alt="Authentic Indian family smiling together in their newly planned contemporary home in Bengaluru"
                  className="w-full h-full object-cover object-center group-hover:scale-102 transition-transform duration-500 ease-out"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#112821]/80 via-transparent to-black/20 pointer-events-none" />

                {/* Floating Bottom Card */}
                <div className="absolute bottom-3.5 left-3.5 right-3.5 text-left text-white space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider text-white">
                    <Sparkles className="w-3 h-3 text-[#C66B4E]" />
                    <span>Real Homeowners</span>
                  </div>
                  <h3 className="text-sm font-bold leading-tight">
                    Every detail planned before pouring concrete.
                  </h3>
                  <p className="text-[11px] text-white/80 line-clamp-1">
                    Clear quantities, zero hidden contractor markups, and independent guidance.
                  </p>
                </div>
              </div>

              {/* Bottom Quick Metric */}
              <div className="p-3.5 bg-[#F8F8F6] border-t border-[#E5E7EB] flex items-center justify-between text-xs text-[#183B32]">
                <span className="font-semibold">Average Homeowner Clarity</span>
                <span className="font-bold text-[#C66B4E]">₹21.4L+ In Decisions Planned</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 6 Steps Grid with Staggered Framer Motion Reveal */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                whileHover={{ y: -4 }}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E5E7EB] hover:border-[#183B32]/40 transition-all shadow-soft-xs hover:shadow-soft-md flex flex-col justify-between space-y-4 text-left"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-black text-[#C66B4E] bg-[#C66B4E]/10 px-2.5 py-1 rounded-md">
                      STAGE {step.step}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#E8EFE9] border border-[#CBD5CB] flex items-center justify-center text-[#183B32]">
                      <Icon className="w-4 h-4 text-[#245747]" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] font-mono text-[#66716B] uppercase tracking-wider block">
                      {step.subtitle}
                    </span>
                    <h3 className="text-xl font-bold font-heading text-[#183B32] leading-snug">
                      {step.title}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm text-[#66716B] leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E5E7EB] space-y-1.5">
                  {step.highlights.map((h, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-[#183B32]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#347A62] shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Estimation Disclaimer Callout */}
        <div className="bg-[#E8EFE9]/60 rounded-3xl p-6 sm:p-8 border border-[#CBD5CB] max-w-4xl mx-auto space-y-3 text-left">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#183B32]" />
            <h4 className="text-sm sm:text-base font-bold text-[#183B32]">
              Fair, Independent &amp; Honest Estimates
            </h4>
          </div>
          <p className="text-xs sm:text-sm text-[#66716B] leading-relaxed">
            Hutty takes no builder commissions. Costs and quantities follow Indian homebuilding safety rules and current local material prices.
          </p>
          <p className="text-[11px] text-[#66716B] italic pt-1 border-t border-[#CBD5CB]/60">
            <strong>Planning Note:</strong> This early estimate helps you budget. Final costs depend on drawings, site checks, and material prices.
          </p>
        </div>

        {/* Bottom CTA Block */}
        <div className="bg-[#183B32] text-white rounded-3xl p-8 sm:p-12 text-center max-w-4xl mx-auto space-y-6 shadow-soft-lg">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black font-heading tracking-tight">
              Ready to understand your home?
            </h2>
            <p className="text-xs sm:text-sm text-white/80 max-w-lg mx-auto">
              Start your free residential estimate in under 3 minutes without registration.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleStartEstimate}
              className="w-full sm:w-auto bg-[#C66B4E] hover:bg-[#A95640] text-white font-bold text-sm px-6 py-3.5 rounded-xl transition-all cursor-pointer shadow-soft-sm flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <span>Start Free Estimate</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/consult')}
              className="w-full sm:w-auto bg-white/10 hover:bg-white/15 text-white border border-white/20 font-semibold text-sm px-6 py-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <span>Talk to an Expert (₹1,499)</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
