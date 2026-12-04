import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { WebsiteHeader } from './WebsiteHeader';
import { WebsiteFooter } from './WebsiteFooter';
import { ToastContainer } from '../ui/Toast';
import { trackGaPageView } from '../../utils/ga4';

import { motion } from 'framer-motion';

export const AppLayout: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      trackGaPageView(location.pathname, location.search, document.title);
    }, 40);
    return () => window.clearTimeout(timer);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const syncRates = () => {
      import('../../calculation-engine/data/rateService')
        .then(({ rateService }) => rateService.syncWithServer())
        .catch(() => {});
    };

    // Sync active rate overrides and configuration from backend after initial mount
    syncRates();

    // Re-sync whenever the window regains focus (e.g. after changing price in an Admin tab)
    window.addEventListener('focus', syncRates);
    return () => window.removeEventListener('focus', syncRates);
  }, []);

  const isCalculatorRoute = location.pathname === '/calculator' || location.pathname === '/planner' || location.pathname === '/plan';

  // Calculator wizard manages its own minimalist top bar & sticky bottom bar
  if (isCalculatorRoute) {
    return (
      <div className="h-[100dvh] max-h-[100dvh] overflow-hidden bg-[#F8F8F6] flex flex-col font-sans antialiased text-[#18211E]">
        <main className="flex-1 min-h-0 w-full min-w-0 flex flex-col overflow-hidden">
          <Outlet />
        </main>
        <ToastContainer />
      </div>
    );
  }

  // All other pages (Landing, Dashboard, Report, etc.) share the clean architectural header & footer
  return (
    <div className="min-h-screen bg-[#F8F8F6] flex flex-col font-sans antialiased text-[#18211E]">
      <WebsiteHeader />
      <main className="flex-1 w-full min-w-0">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="w-full"
        >
          <Outlet />
        </motion.div>
      </main>
      <WebsiteFooter />
      <ToastContainer />
    </div>
  );
};
