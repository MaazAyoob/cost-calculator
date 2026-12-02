import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SEO } from '../../components/common/SEO';
import { HeroSection } from './sections/HeroSection';
import { ThreeEasyStepsSection } from './sections/ThreeEasyStepsSection';
import { WhatYourReportIncludesSection } from './sections/WhatYourReportIncludesSection';
import { SignaturePricingSection } from './sections/SignaturePricingSection';
import { FinalCtaSection } from './sections/FinalCtaSection';
import { analytics } from '../../utils/analytics';

export const LandingPage: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    analytics.trackLandingView();
  }, []);

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const timer = window.setTimeout(() => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [location.hash]);

  return (
    <div className="w-full min-h-screen font-sans bg-[#F8F8F6] text-[#18211E]">
      <SEO
        title="Hutty — Residential Construction Planning & Estimation Report"
        description="Understand your estimated construction costs, physical material quantities, municipal setbacks, and 22-package works BOQ before building in Bangalore."
      />

      <HeroSection />
      <ThreeEasyStepsSection />
      <WhatYourReportIncludesSection />
      <SignaturePricingSection />
      <FinalCtaSection />
    </div>
  );
};