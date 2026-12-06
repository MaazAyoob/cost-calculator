import React, { useEffect, useRef, useState } from 'react';
import { SEO } from '../../components/common/SEO';
import { useConsultationStore } from '../../store/useConsultationStore';
import { ConsultationHero } from './components/ConsultationHero';
import { HowConsultationWorksSection } from './components/HowConsultationWorksSection';
import {
  QuickStartTopicsSection,
  QuickStartTopic,
} from './components/QuickStartTopicsSection';
import { ProfessionalSignUpBanner } from './components/ProfessionalSignUpBanner';
import { ConsultationFilters } from './components/ConsultationFilters';
import { ConsultantCard } from './components/ConsultantCard';
import { ConsultationBookingModal } from './components/ConsultationBookingModal';
import { MyConsultationsModal } from './components/MyConsultationsModal';
import { ExpertFallbackModal } from './components/ExpertFallbackModal';
import { Consultant } from '../../types/consultation';
import { LAUNCH_CONSULTATION_PRICE_DISPLAY } from '../../config/consultation';
import { HelpCircle, Clock, RefreshCw, SearchX, X } from 'lucide-react';
import { consultationAnalytics } from '../../utils/consultationAnalytics';
import { PageArchitecturalBackdrop } from '../../components/graphics/PageArchitecturalBackdrop';

export const ConsultationPage: React.FC = () => {
  const {
    consultants,
    isLoading,
    error,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    selectedCity,
    setSelectedCity,
    fetchConsultants,
  } = useConsultationStore();

  const [bookingConsultant, setBookingConsultant] = useState<Consultant | null>(null);
  const [bookingTopic, setBookingTopic] = useState<string | undefined>(undefined);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showFallbackModal, setShowFallbackModal] = useState(false);
  const [fallbackTopic, setFallbackTopic] = useState("I'm not sure — help me choose");
  const [activeTopicBanner, setActiveTopicBanner] = useState<string | null>(null);

  const directoryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    consultationAnalytics.track({ eventName: 'consultation_page_viewed' });
  }, []);

  useEffect(() => {
    fetchConsultants();
  }, [fetchConsultants, activeCategory, searchQuery, selectedCity]);

  const scrollToDirectory = () => {
    directoryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBookClick = (consultant: Consultant, topic?: string) => {
    consultationAnalytics.track({
      eventName: 'consultation_booking_started',
      consultantId: consultant.id,
      consultantCategory: consultant.category,
      serviceId: topic,
    });
    setBookingConsultant(consultant);
    setBookingTopic(topic);
  };

  const handleQuickStartTopic = (topic: QuickStartTopic) => {
    consultationAnalytics.track({
      eventName: 'consultation_service_clicked',
      serviceId: topic.id,
      category: topic.category,
    });

    if (activeCategory === topic.category) {
      setActiveCategory('ALL');
      setBookingTopic(undefined);
      setActiveTopicBanner(null);
      return;
    }

    setActiveCategory(topic.category);
    setSearchQuery('');
    setBookingTopic(topic.bookingTopic);
    setActiveTopicBanner(`${topic.title} — showing specialists in ${topic.category}.`);
    scrollToDirectory();
  };

  const handleClearFilters = () => {
    setActiveCategory('ALL');
    setSearchQuery('');
    setSelectedCity('ALL');
    setBookingTopic(undefined);
    setActiveTopicBanner(null);
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#18211E]">
      <SEO
        title="Construction Advisory & Consultations | Hutty"
        description="Speak 1-on-1 with independent residential architects, structural engineers, and approvals specialists in Bangalore for a flat ₹1,499 fee."
      />

      {/* ── SECTION 1: FOCUSED HERO ── */}
      <ConsultationHero
        onBrowseExpertsClick={scrollToDirectory}
        onHelpFindExpertClick={() => {
          setFallbackTopic("I'm not sure — help me choose");
          setShowFallbackModal(true);
        }}
      />

      {/* ── SECTION 2: COMPACT THREE-STEP PROCESS ── */}
      <HowConsultationWorksSection />

      {/* ── SECTION 3 & 4 WRAPPER WITH SUBTLE ARCHITECTURAL DRAFTING BACKDROP ── */}
      <div className="relative overflow-x-clip">
        <PageArchitecturalBackdrop variant="consult-directory" />

        <div className="relative z-10">
          {/* ── SECTION 3: THREE QUICK-START TOPICS ── */}
          <QuickStartTopicsSection
            activeCategory={activeCategory}
            onSelectTopic={handleQuickStartTopic}
          />

          {/* ── SECTION 4: EXPERT DIRECTORY ── */}
          <section
            ref={directoryRef}
            id="expert-directory"
            aria-label="Expert directory"
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6 text-left scroll-mt-20"
          >
        {/* Active Quick-Start Feedback */}
        {activeTopicBanner && (
          <div className="px-4 py-3 bg-[#F7F3EA] border border-[#E9DDC9] rounded-xl flex items-center justify-between gap-3 text-xs sm:text-sm text-[#183B32]">
            <span className="font-medium">{activeTopicBanner}</span>
            <button
              type="button"
              onClick={handleClearFilters}
              className="min-h-[36px] px-2.5 text-xs font-semibold text-[#C66B4E] hover:text-[#183B32] inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        )}

        {/* Directory Header + Track Bookings Action */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#C66B4E]">
              Expert Directory
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#18211E] font-heading tracking-tight">
              Browse construction specialists
            </h2>
            <p className="text-xs sm:text-sm text-[#66716B]">
              45-minute 1-on-1 consultations at a flat{' '}
              <strong className="font-mono text-[#183B32]">
                {LAUNCH_CONSULTATION_PRICE_DISPLAY}
              </strong>{' '}
              fee.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowHistoryModal(true)}
            className="min-h-[44px] px-4 py-2 bg-white hover:bg-[#F7F3EA] text-xs font-semibold text-[#183B32] border border-[#CBD5CB] hover:border-[#183B32] rounded-xl transition-colors inline-flex items-center justify-center gap-2 self-start sm:self-auto cursor-pointer shrink-0"
          >
            <Clock className="w-3.5 h-3.5 text-[#C66B4E]" />
            <span>Track My Consultation</span>
          </button>
        </div>

        {/* Filters */}
        <ConsultationFilters
          selectedCategory={activeCategory}
          onSelectCategory={(cat) => {
            setActiveCategory(cat);
            if (cat === 'ALL') {
              setActiveTopicBanner(null);
            }
          }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCity={selectedCity}
          onSelectCity={setSelectedCity}
          totalResults={consultants.length}
        />

        {/* Directory Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4 animate-pulse h-80"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-[#E5E7EB]" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-[#E5E7EB] rounded w-3/4" />
                    <div className="h-3 bg-[#E5E7EB] rounded w-1/2" />
                  </div>
                </div>
                <div className="space-y-2 pt-3">
                  <div className="h-3 bg-[#E5E7EB] rounded w-full" />
                  <div className="h-3 bg-[#E5E7EB] rounded w-5/6" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-white p-8 rounded-2xl border border-red-200 text-center space-y-3">
            <SearchX className="w-8 h-8 text-red-600 mx-auto" />
            <h3 className="text-base font-bold text-[#18211E]">Unable to load consultants</h3>
            <p className="text-xs text-[#66716B] max-w-md mx-auto">{error}</p>
            <button
              type="button"
              onClick={() => fetchConsultants()}
              className="min-h-[44px] px-5 py-2.5 bg-[#183B32] text-white text-xs font-semibold rounded-xl cursor-pointer inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : consultants.length === 0 ? (
          <div className="bg-white p-8 sm:p-12 rounded-2xl border border-[#E5E7EB] text-center space-y-4">
            <SearchX className="w-9 h-9 text-[#66716B] mx-auto" />
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-[#18211E] font-heading">
                No matching specialists found
              </h3>
              <p className="text-xs sm:text-sm text-[#66716B] max-w-md mx-auto leading-relaxed">
                No active experts match your current search or filters. Clear your filters or request matching assistance from our team.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleClearFilters}
                className="min-h-[44px] px-5 py-2.5 bg-[#F8F8F6] hover:bg-[#E5E7EB]/60 text-[#183B32] border border-[#CBD5CB] text-xs font-semibold rounded-xl cursor-pointer transition-colors"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={() => {
                  setFallbackTopic(
                    activeCategory !== 'ALL'
                      ? `Matching request for ${activeCategory}`
                      : searchQuery
                      ? `Search assistance: ${searchQuery}`
                      : "I'm not sure — help me choose"
                  );
                  setShowFallbackModal(true);
                }}
                className="min-h-[44px] px-5 py-2.5 bg-[#183B32] hover:bg-[#245747] text-white text-xs font-semibold rounded-xl cursor-pointer inline-flex items-center justify-center gap-2 transition-colors"
              >
                <HelpCircle className="w-4 h-4 text-[#C66B4E]" />
                <span>Help Me Find an Expert</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {consultants.map((consultant) => (
              <ConsultantCard
                key={consultant.id}
                consultant={consultant}
                onBookClick={(c) => handleBookClick(c, bookingTopic)}
              />
            ))}
          </div>
        )}
      </section>
        </div>
      </div>

      {/* ── SECTION 5: PROFESSIONAL REGISTRATION BANNER ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 sm:pb-16">
        <ProfessionalSignUpBanner />
      </div>

      {/* ── UNIFIED BOOKING MODAL (WITH INLINE SIGN-IN WHEN LOGGED OUT) ── */}
      <ConsultationBookingModal
        isOpen={Boolean(bookingConsultant)}
        onClose={() => {
          setBookingConsultant(null);
          setBookingTopic(undefined);
        }}
        consultant={bookingConsultant}
        initialTopic={bookingTopic}
      />

      {/* ── HOMEOWNER CONSULTATIONS TRACKER ── */}
      <MyConsultationsModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
      />

      {/* ── EXPERT MATCHING MODAL ── */}
      <ExpertFallbackModal
        isOpen={showFallbackModal}
        onClose={() => setShowFallbackModal(false)}
        initialTopic={fallbackTopic}
      />
    </div>
  );
};
