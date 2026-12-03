import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useWizardStore } from '../../store/useWizardStore';
import { HuttyLogo } from '../brand/HuttyLogo';

export const WebsiteFooter: React.FC = () => {
  const navigate = useNavigate();

  const handleStartEstimate = () => {
    useWizardStore.getState().startNewProject();
    navigate('/calculator');
  };

  return (
    <>
      <footer className="bg-[#183B32] text-white border-t border-[#245747]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 sm:gap-8 lg:gap-12">
            
            {/* Brand Col */}
            <div className="col-span-2 md:col-span-2 space-y-3 sm:space-y-4">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="cursor-pointer inline-block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-xl"
                aria-label="Hutty — Home"
              >
                <div className="inline-block bg-white rounded-xl px-3 py-2 border border-[#E5E7EB]">
                  <HuttyLogo variant="full" width={140} />
                </div>
              </button>
              <p className="text-sm text-[#B7CDBB] max-w-sm font-normal leading-relaxed">
                Plan your home, know your materials, and see your building cost clearly before starting.
              </p>
              <div className="text-xs text-[#E5D5B4] font-medium pt-1 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C66B4E]" />
                <span>Bangalore &bull; Mysore &bull; Karnataka</span>
              </div>
            </div>

            {/* Plan & Price */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-[#E5D5B4] font-heading">
                Planning
              </h4>
              <ul className="space-y-2 text-xs text-[#B7CDBB]">
                <li>
                  <button
                    onClick={handleStartEstimate}
                    className="hover:text-white transition-colors cursor-pointer text-left flex items-center gap-1"
                  >
                    Free Home Calculator <ArrowUpRight className="w-3 h-3 text-[#C66B4E]" />
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigate('/calculator?stage=5')}
                    className="hover:text-white transition-colors cursor-pointer text-left flex items-center gap-1"
                  >
                    Full PDF Report (₹199)
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigate('/consult')}
                    className="hover:text-white transition-colors cursor-pointer text-left flex items-center gap-1"
                  >
                    Expert Advice (₹1,499)
                  </button>
                </li>
              </ul>
            </div>

            {/* Product Links */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-[#E5D5B4] font-heading">
                Links
              </h4>
              <ul className="space-y-2 text-xs text-[#B7CDBB]">
                <li>
                  <a
                    href="/Hutty-Sample-Construction-Report.pdf"
                    download="Hutty-Sample-Construction-Report.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors cursor-pointer text-left block"
                  >
                    Sample Report (Free PDF)
                  </a>
                </li>
                <li>
                  <button
                    onClick={() => navigate('/how-it-works')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    How It Works
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigate('/pricing')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Pricing &amp; Plans
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigate('/blogs')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Blog
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigate('/professionals/join')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    For Professionals
                  </button>
                </li>
              </ul>
            </div>

            {/* Trust */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-[#E5D5B4] font-heading">
                Standards
              </h4>
              <ul className="space-y-2 text-xs text-[#B7CDBB]">
                <li>
                  <span className="text-[#B7CDBB]/80">Indian Building Rules</span>
                </li>
                <li>
                  <span className="text-[#B7CDBB]/80">Earthquake-Safe Steel</span>
                </li>
                <li>
                  <span className="text-[#B7CDBB]/80">Local City Setbacks</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Mandatory Disclaimer */}
          <div className="mt-8 p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-[#B7CDBB] leading-relaxed">
            <strong className="text-white">Note: </strong>
            This is an early planning estimate. Final costs depend on site inspection, drawings, and material prices. Hutty does not issue municipal or loan approvals.
          </div>

          {/* Bottom Bar */}
          <div className="mt-8 pt-6 border-t border-[#245747] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B7CDBB]/70">
            <p>© {new Date().getFullYear()} Hutty. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-6">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <button
                onClick={() => navigate('/how-it-works')}
                className="hover:text-white transition-colors cursor-pointer text-[#B7CDBB]/70"
              >
                How It Works
              </button>
              <button
                onClick={() => navigate('/admin')}
                className="hover:text-white transition-colors cursor-pointer text-[#B7CDBB]/50 hover:underline"
                aria-label="Admin Portal"
              >
                Admin Portal
              </button>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
