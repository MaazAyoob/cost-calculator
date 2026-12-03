import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, X, ChevronDown, User as UserIcon, LogOut, FolderKanban, FileText } from 'lucide-react';
import { useWizardStore } from '../../store/useWizardStore';
import { useCustomerAuthStore } from '../../store/useCustomerAuthStore';
import { HuttyLogo } from '../brand/HuttyLogo';

export const WebsiteHeader: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, logout } = useCustomerAuthStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountDropdown, setAccountDropdown] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  // Track scroll for architectural sticky transition
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  // Auto-close menus when route or hash changes (e.g. browser Back/Forward)
  useEffect(() => {
    setMobileMenuOpen(false);
    setAccountDropdown(false);
  }, [location.pathname, location.hash]);

  // Handle escape key and click/tap-outside for menus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setAccountDropdown(false);
      }
    };
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountDropdown(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside, { passive: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    if (path.startsWith('#')) {
      if (location.pathname === '/') {
        const el = document.getElementById(path.slice(1));
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      } else {
        navigate('/' + path);
        return;
      }
    }
    navigate(path);
  };

  const isCurrent = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-all duration-200 border-b ${
          scrolled
            ? 'bg-[#F8F8F6]/95 backdrop-blur-md border-[#E2E6E2] py-2.5 shadow-2xs'
            : 'bg-[#F8F8F6] border-[#E2E6E2] py-3'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-6">

          {/* Hutty Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('/')}
              className="cursor-pointer shrink-0 transition-transform active:scale-[0.98] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#183B32]"
              aria-label="Hutty — Home"
            >
              <HuttyLogo variant="full" width={105} className="hidden sm:block" />
              <HuttyLogo variant="full" width={88} className="sm:hidden" />
            </button>
          </div>

          {/* Desktop & Tablet Navigation */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8" aria-label="Main Navigation">
            <button
              type="button"
              onClick={() => handleNav('#how-it-works')}
              className={`text-sm transition-colors cursor-pointer py-1.5 font-medium relative ${
                isCurrent('/how-it-works')
                  ? "text-[#183B32] font-semibold after:content-[''] after:absolute after:bottom-[-2px] after:left-0 after:right-0 after:h-[2px] after:bg-[#C66B4E] after:rounded-full"
                  : 'text-[#5C6964] hover:text-[#18211E]'
              }`}
            >
              How it works
            </button>

            <button
              type="button"
              onClick={() => handleNav('#pricing')}
              className={`text-sm transition-colors cursor-pointer py-1.5 font-medium relative ${
                isCurrent('/pricing')
                  ? "text-[#183B32] font-semibold after:content-[''] after:absolute after:bottom-[-2px] after:left-0 after:right-0 after:h-[2px] after:bg-[#C66B4E] after:rounded-full"
                  : 'text-[#5C6964] hover:text-[#18211E]'
              }`}
            >
              Pricing
            </button>

            <button
              type="button"
              onClick={() => handleNav('/consult')}
              className={`text-sm transition-colors cursor-pointer py-1.5 font-medium relative ${
                isCurrent('/consult')
                  ? "text-[#183B32] font-semibold after:content-[''] after:absolute after:bottom-[-2px] after:left-0 after:right-0 after:h-[2px] after:bg-[#C66B4E] after:rounded-full"
                  : 'text-[#5C6964] hover:text-[#18211E]'
              }`}
            >
              Expert review
            </button>

            <button
              type="button"
              onClick={() => handleNav('/blogs')}
              className={`text-sm transition-colors cursor-pointer py-1.5 font-medium relative ${
                isCurrent('/blogs')
                  ? "text-[#183B32] font-semibold after:content-[''] after:absolute after:bottom-[-2px] after:left-0 after:right-0 after:h-[2px] after:bg-[#C66B4E] after:rounded-full"
                  : 'text-[#5C6964] hover:text-[#18211E]'
              }`}
            >
              Blog
            </button>
          </nav>

          {/* Right Action Block: Account & Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            {isAuthenticated ? (
                /* Authenticated Customer Pill */
                <div ref={accountMenuRef} className="relative" onMouseLeave={() => setAccountDropdown(false)}>
                  <button
                    type="button"
                    onClick={() => setAccountDropdown(!accountDropdown)}
                    aria-expanded={accountDropdown}
                    aria-haspopup="menu"
                    className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-[#183B32] bg-[#E8EFE9] border border-[#B7CDBB]/80 hover:bg-[#D5E5DC] transition-colors cursor-pointer select-none"
                    title="My Customer Account"
                  >
                    <UserIcon className="w-3.5 h-3.5 text-[#183B32]" />
                    <span className="truncate max-w-[120px]">{user?.name?.split(' ')[0] || 'My Account'}</span>
                    <ChevronDown className={`w-3 h-3 transition-transform ${accountDropdown ? 'rotate-180' : ''}`} />
                  </button>

                  {accountDropdown && (
                    <div className="absolute top-full right-0 mt-2 w-52 bg-white rounded-2xl shadow-lg border border-[#E5E7EB] p-2 space-y-1 z-50 animate-in fade-in slide-in-from-top-1 duration-150 text-left">
                      <div className="px-3 py-2 border-b border-[#E5E7EB]/70">
                        <span className="block text-xs font-bold text-[#183B32] truncate">{user?.name}</span>
                        <span className="block text-[11px] text-[#66716B] truncate">{user?.email}</span>
                      </div>

                      <button
                        onClick={() => {
                          setAccountDropdown(false);
                          navigate('/account?tab=projects');
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-[#183B32] hover:bg-[#F8F8F6] flex items-center justify-between cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <FolderKanban className="w-3.5 h-3.5 text-[#183B32]" />
                          My Projects
                        </span>
                        <ArrowRight className="w-3 h-3 text-[#66716B]" />
                      </button>

                      <button
                        onClick={() => {
                          setAccountDropdown(false);
                          navigate('/account?tab=reports');
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-[#183B32] hover:bg-[#F8F8F6] flex items-center justify-between cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5 text-[#183B32]" />
                          My Reports
                        </span>
                        <ArrowRight className="w-3 h-3 text-[#66716B]" />
                      </button>

                      <button
                        onClick={() => {
                          setAccountDropdown(false);
                          navigate('/account?tab=profile');
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-[#183B32] hover:bg-[#F8F8F6] flex items-center justify-between cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <UserIcon className="w-3.5 h-3.5 text-[#183B32]" />
                          Profile &amp; Settings
                        </span>
                        <ArrowRight className="w-3 h-3 text-[#66716B]" />
                      </button>

                      <div className="pt-1 border-t border-[#E5E7EB]/70">
                        <button
                          onClick={() => {
                            setAccountDropdown(false);
                            logout();
                            navigate('/');
                          }}
                          className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5 text-red-600" />
                          <span>Log Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Public Visitor Log In Link */
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="hidden sm:inline-flex text-xs sm:text-sm font-bold text-[#183B32] hover:text-[#C66B4E] px-3 py-2 transition-colors cursor-pointer min-h-[44px] items-center"
                >
                  Log In
                </button>
              )
            }

            <button
              type="button"
              onClick={() => {
                useWizardStore.getState().startNewProject();
                navigate('/calculator');
              }}
              className="bg-[#183B32] hover:bg-[#245747] text-white text-xs sm:text-sm font-bold px-3.5 sm:px-6 py-2.5 sm:py-3 rounded-xl transition-all cursor-pointer shadow-xs active:scale-[0.98] flex items-center gap-1.5 shrink-0 min-h-[44px] touch-manipulation"
            >
              <span className="hidden xs:inline">Plan My Home</span>
              <span className="xs:hidden">Plan Home</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C66B4E]" />
            </button>

            {/* Mobile Menu Toggle Button (44px min touch target) */}
            <button
              type="button"
              data-testid="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="relative z-10 p-2.5 rounded-xl md:hidden text-[#18211E] hover:bg-[rgba(24,59,50,0.06)] transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center border border-[#E5E7EB] touch-manipulation"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-[#18211E]" /> : <Menu className="w-5 h-5 text-[#18211E]" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer (rendered as full-viewport sibling outside sticky/backdrop header) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            data-testid="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden fixed inset-0 z-[100] bg-[#F8F8F6] flex flex-col"
          >
            {/* Top Drawer Header Bar aligned cleanly with main header */}
            <div className="px-3.5 sm:px-6 py-3 bg-[#F8F8F6] border-b border-[#E2E6E2] flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => handleNav('/')}
                className="cursor-pointer rounded-lg"
                aria-label="Hutty — Home"
              >
                <HuttyLogo variant="full" width={88} />
              </button>
              <button
                type="button"
                data-testid="mobile-menu-close"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 rounded-xl text-[#18211E] hover:bg-[rgba(24,59,50,0.06)] transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center border border-[#E5E7EB] bg-white touch-manipulation"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5 text-[#18211E]" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5">
              {/* Authenticated Customer Card in Mobile Menu */}
              {isAuthenticated ? (
                  <div className="p-4 bg-white rounded-2xl border border-[#E5E7EB] shadow-xs space-y-3 mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#183B32] text-white flex items-center justify-center font-bold text-sm">
                        {user?.name?.charAt(0)?.toUpperCase() || 'H'}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-sm font-bold text-[#183B32] block truncate">{user?.name}</span>
                        <span className="text-xs text-[#66716B] block truncate">{user?.email}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5E7EB]/70">
                      <button
                        onClick={() => {
                          setMobileMenuOpen(false);
                          navigate('/account?tab=projects');
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-[#183B32] bg-[#F8F8F6] hover:bg-[#E8EFE9] flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <FolderKanban className="w-3.5 h-3.5 text-[#183B32]" />
                        <span>My Projects</span>
                      </button>
                      <button
                        onClick={() => {
                          setMobileMenuOpen(false);
                          navigate('/account?tab=reports');
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-[#183B32] bg-[#F8F8F6] hover:bg-[#E8EFE9] flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#183B32]" />
                        <span>My Reports</span>
                      </button>
                      <button
                        onClick={() => {
                          setMobileMenuOpen(false);
                          navigate('/account?tab=profile');
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-[#183B32] bg-[#F8F8F6] hover:bg-[#E8EFE9] flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <UserIcon className="w-3.5 h-3.5 text-[#183B32]" />
                        <span>Profile</span>
                      </button>
                      <button
                        onClick={() => {
                          setMobileMenuOpen(false);
                          logout();
                          navigate('/');
                        }}
                        className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5 text-red-600" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 bg-white rounded-2xl border border-[#E5E7EB] flex items-center justify-between mb-2 shadow-2xs">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-[#183B32] block">Already have an account?</span>
                      <span className="text-[11px] text-[#66716B] block">Access saved plans and unlocked reports</span>
                    </div>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        navigate('/login');
                      }}
                      className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold text-[#183B32] bg-[#E8EFE9] hover:bg-[#D5E5DC] transition-colors cursor-pointer"
                    >
                      Log In
                    </button>
                  </div>
                )
              }

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  useWizardStore.getState().startNewProject();
                  navigate('/calculator');
                }}
                className={`w-full min-h-[52px] text-left p-4 rounded-xl transition-all border flex items-center justify-between cursor-pointer ${
                  isCurrent('/calculator') || isCurrent('/planner')
                    ? 'bg-[#183B32] text-white border-[#183B32] shadow-xs'
                    : 'bg-white text-[#18211E] border-[#E5E7EB] hover:bg-[#F8F8F6]'
                }`}
              >
                <div className="space-y-0.5">
                  <span className="text-base font-bold font-heading block">Plan My Home</span>
                  <p className={`text-xs ${isCurrent('/calculator') ? 'text-white/80' : 'text-[#66716B]'}`}>
                    Plot sizing, room selection &amp; free construction estimate
                  </p>
                </div>
                <ArrowRight className={`w-4 h-4 ${isCurrent('/calculator') ? 'text-[#C66B4E]' : 'text-[#66716B]'}`} />
              </button>

              <a
                href="/Hutty-Sample-Construction-Report.pdf"
                download="Hutty-Sample-Construction-Report.pdf"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full min-h-[52px] text-left p-4 rounded-xl transition-all border flex items-center justify-between cursor-pointer bg-white text-[#18211E] border-[#E5E7EB] hover:bg-[#F8F8F6]"
              >
                <div className="space-y-0.5">
                  <span className="text-base font-bold font-heading block">Sample Report (PDF)</span>
                  <p className="text-xs text-[#66716B]">
                    Download an actual 13-page sample report for a Bangalore duplex home
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#66716B]" />
              </a>

              <button
                onClick={() => handleNav('/how-it-works')}
                className={`w-full min-h-[52px] text-left p-4 rounded-xl transition-all border flex items-center justify-between cursor-pointer ${
                  isCurrent('/how-it-works')
                    ? 'bg-[#183B32] text-white border-[#183B32] shadow-xs'
                    : 'bg-white text-[#18211E] border-[#E5E7EB] hover:bg-[#F8F8F6]'
                }`}
              >
                <div className="space-y-0.5">
                  <span className="text-base font-bold font-heading block">How It Works</span>
                  <p className={`text-xs ${isCurrent('/how-it-works') ? 'text-white/80' : 'text-[#66716B]'}`}>
                    3-step guide: plot details, specifications &amp; report generation
                  </p>
                </div>
                <ArrowRight className={`w-4 h-4 ${isCurrent('/how-it-works') ? 'text-[#C66B4E]' : 'text-[#66716B]'}`} />
              </button>

              <button
                onClick={() => handleNav('#pricing')}
                className={`w-full min-h-[52px] text-left p-4 rounded-xl transition-all border flex items-center justify-between cursor-pointer ${
                  isCurrent('/pricing')
                    ? 'bg-[#183B32] text-white border-[#183B32] shadow-xs'
                    : 'bg-white text-[#18211E] border-[#E5E7EB] hover:bg-[#F8F8F6]'
                }`}
              >
                <div className="space-y-0.5">
                  <span className="text-base font-bold font-heading block">Pricing</span>
                  <p className={`text-xs ${isCurrent('/pricing') ? 'text-white/80' : 'text-[#66716B]'}`}>
                    Free estimate &bull; Complete PDF report for ₹199
                  </p>
                </div>
                <ArrowRight className={`w-4 h-4 ${isCurrent('/pricing') ? 'text-[#C66B4E]' : 'text-[#66716B]'}`} />
              </button>

              <button
                onClick={() => handleNav('/consult')}
                className={`w-full min-h-[52px] text-left p-4 rounded-xl transition-all border flex items-center justify-between cursor-pointer ${
                  isCurrent('/consult')
                    ? 'bg-[#183B32] text-white border-[#183B32] shadow-xs'
                    : 'bg-white text-[#18211E] border-[#E5E7EB] hover:bg-[#F8F8F6]'
                }`}
              >
                <div className="space-y-0.5">
                  <span className="text-base font-bold font-heading block">Consult an Expert</span>
                  <p className={`text-xs ${isCurrent('/consult') ? 'text-white/80' : 'text-[#66716B]'}`}>
                    Independent architectural reviews &bull; Separate service
                  </p>
                </div>
                <ArrowRight className={`w-4 h-4 ${isCurrent('/consult') ? 'text-[#C66B4E]' : 'text-[#66716B]'}`} />
              </button>

              <button
                onClick={() => handleNav('/blogs')}
                className={`w-full min-h-[52px] text-left p-4 rounded-xl transition-all border flex items-center justify-between cursor-pointer ${
                  isCurrent('/blogs')
                    ? 'bg-[#183B32] text-white border-[#183B32] shadow-xs'
                    : 'bg-white text-[#18211E] border-[#E5E7EB] hover:bg-[#F8F8F6]'
                }`}
              >
                <div className="space-y-0.5">
                  <span className="text-base font-bold font-heading block">Blog</span>
                  <p className={`text-xs ${isCurrent('/blogs') ? 'text-white/80' : 'text-[#66716B]'}`}>
                    Home construction guides, setback bye-laws &amp; material tips
                  </p>
                </div>
                <ArrowRight className={`w-4 h-4 ${isCurrent('/blogs') ? 'text-[#C66B4E]' : 'text-[#66716B]'}`} />
              </button>

              <button
                onClick={() => handleNav('/professionals/join')}
                className={`w-full min-h-[52px] text-left p-4 rounded-xl transition-all border flex items-center justify-between cursor-pointer ${
                  isCurrent('/professionals')
                    ? 'bg-[#183B32] text-white border-[#183B32] shadow-xs'
                    : 'bg-white text-[#18211E] border-[#E5E7EB] hover:bg-[#F8F8F6]'
                }`}
              >
                <div className="space-y-0.5">
                  <span className="text-base font-bold font-heading block">For Professionals</span>
                  <p className={`text-xs ${isCurrent('/professionals') ? 'text-white/80' : 'text-[#66716B]'}`}>
                    Join Hutty network &bull; Offer independent consultations
                  </p>
                </div>
                <ArrowRight className={`w-4 h-4 ${isCurrent('/professionals') ? 'text-[#C66B4E]' : 'text-[#66716B]'}`} />
              </button>

              <button
                onClick={() => handleNav('/dashboard')}
                className={`w-full min-h-[52px] text-left p-4 rounded-xl transition-all border flex items-center justify-between cursor-pointer ${
                  isCurrent('/dashboard')
                    ? 'bg-[#183B32] text-white border-[#183B32] shadow-xs'
                    : 'bg-white text-[#18211E] border-[#E5E7EB] hover:bg-[#F8F8F6]'
                }`}
              >
                <div className="space-y-0.5">
                  <span className="text-base font-bold font-heading block">Estimate Summary</span>
                  <p className={`text-xs ${isCurrent('/dashboard') ? 'text-white/80' : 'text-[#66716B]'}`}>
                    Active residence status, quantities &amp; budget
                  </p>
                </div>
                <ArrowRight className={`w-4 h-4 ${isCurrent('/dashboard') ? 'text-[#C66B4E]' : 'text-[#66716B]'}`} />
              </button>
            </div>

            {/* Bottom Sticky Action inside Mobile Drawer */}
            <div className="p-4 sm:p-5 border-t border-[#E5E7EB] bg-white shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  useWizardStore.getState().startNewProject();
                  navigate('/calculator');
                }}
                className="w-full bg-[#183B32] hover:bg-[#245747] text-white py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-sm min-h-[50px] cursor-pointer touch-manipulation"
              >
                <span>Get My Report</span>
                <ArrowRight className="w-4 h-4 text-[#C66B4E]" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
