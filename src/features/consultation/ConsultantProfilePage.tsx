import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Calendar,
  Clock,
  ArrowRight,
  FileText,
  UserX,
  Video,
} from 'lucide-react';
import { SEO } from '../../components/common/SEO';
import { consultationApi } from '../../services/consultationApi';
import { Consultant } from '../../types/consultation';
import {
  LAUNCH_CONSULTATION_PRICE_DISPLAY,
  CURATED_INITIAL_CONSULTANTS,
} from '../../config/consultation';
import { ConsultationBookingModal } from './components/ConsultationBookingModal';
import { consultationAnalytics } from '../../utils/consultationAnalytics';
import { getConsultantVerificationInfo } from './utils/consultantVerification';
import { PageArchitecturalBackdrop } from '../../components/graphics/PageArchitecturalBackdrop';

export const ConsultantProfilePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [consultant, setConsultant] = useState<Consultant | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  useEffect(() => {
    if (!slug) {
      setNotFound(true);
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setNotFound(false);

    consultationApi
      .getConsultantBySlug(slug)
      .then((data) => {
        if (!isMounted) return;
        if (!data || !data.active) {
          setNotFound(true);
          setConsultant(null);
        } else {
          setConsultant(data);
          consultationAnalytics.track({
            eventName: 'consultation_profile_viewed',
            consultantId: data.id,
            consultantCategory: data.category,
          });
        }
      })
      .catch((err: any) => {
        if (isMounted) {
          if (
            err?.message?.includes('404') ||
            err?.message?.includes('not found') ||
            err?.message?.includes('inactive')
          ) {
            setNotFound(true);
            setConsultant(null);
          } else {
            const fallback = CURATED_INITIAL_CONSULTANTS.find((c) => c.slug === slug);
            if (fallback && fallback.active) {
              setConsultant(fallback as unknown as Consultant);
            } else {
              setNotFound(true);
            }
          }
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const handleOpenBooking = () => {
    if (!consultant) return;
    consultationAnalytics.track({
      eventName: 'consultation_booking_started',
      consultantId: consultant.id,
      consultantCategory: consultant.category,
    });
    setIsBookingModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3 bg-[#F8F8F6]">
        <div className="w-10 h-10 border-3 border-[#183B32] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-[#66716B] font-medium">Loading Expert Profile...</p>
      </div>
    );
  }

  if (notFound || !consultant) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-4 bg-[#F8F8F6]">
        <div className="max-w-md w-full p-8 bg-white border border-[#E5E7EB] rounded-2xl shadow-xs text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#F8F8F6] border border-[#E5E7EB] flex items-center justify-center mx-auto text-[#66716B]">
            <UserX className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#18211E] font-heading">
              Expert Not Available
            </h2>
            <p className="text-xs text-[#66716B] mt-1.5 leading-relaxed">
              This professional profile is either inactive or does not exist. Return to the directory to browse active specialists.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/consult')}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#183B32] hover:bg-[#245747] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Browse All Experts</span>
          </button>
        </div>
      </div>
    );
  }

  const verification = getConsultantVerificationInfo(consultant);

  return (
    <div className="relative min-h-screen bg-[#F8F8F6] text-[#18211E] pb-28 lg:pb-16 overflow-x-clip">
      <PageArchitecturalBackdrop variant="consult-profile" />
      <SEO
        title={`${consultant.name} — ${consultant.title} | Hutty Consultation`}
        description={consultant.about.slice(0, 160)}
      />

      {/* Top Editorial Breadcrumb */}
      <div className="relative z-10 bg-[#F7F3EA]/90 border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/consult')}
            className="min-h-[44px] inline-flex items-center gap-2 text-xs font-semibold text-[#183B32] hover:text-[#C66B4E] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Expert Directory</span>
          </button>

          <span className="hidden sm:inline-flex items-center gap-2 text-xs text-[#66716B]">
            <span>45-minute session</span>
            <span aria-hidden="true">·</span>
            <strong className="font-mono text-[#183B32]">{LAUNCH_CONSULTATION_PRICE_DISPLAY}</strong>
          </span>
        </div>
      </div>

      {/* Profile Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 Cols: Professional Identity & Credentials */}
          <div className="lg:col-span-8 space-y-6 text-left">
            {/* Identity Header Card */}
            <section className="bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row items-start gap-6">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-[#F8F8F6] border border-[#E5E7EB] shrink-0">
                  {consultant.profileImage ? (
                    <img
                      src={consultant.profileImage}
                      alt={consultant.name}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bold text-2xl text-[#183B32] bg-[#F7F3EA]">
                      {consultant.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-2.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-3 py-1 rounded-md text-[11px] font-semibold uppercase tracking-wider bg-[#F8F8F6] text-[#183B32] border border-[#E5E7EB]">
                      {consultant.category}
                    </span>

                    {verification.isVerified ? (
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#E7F3E8] text-[#183B32] border border-[#C5E3C8] inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#245747]" />
                        <span>{verification.label}</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#F7F3EA] text-[#66716B] border border-[#E9DDC9]">
                        {verification.label}
                      </span>
                    )}
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#18211E] font-heading tracking-tight">
                    {consultant.name}
                  </h1>

                  <p className="text-sm font-medium text-[#5C6660]">{consultant.title}</p>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#5C6660] pt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="w-4 h-4 text-[#183B32]/75" />
                      <span>{consultant.experienceYears} Years Experience</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#C66B4E]" />
                      <span>{consultant.city}</span>
                    </span>
                  </div>
                </div>
              </div>

              {consultant.serviceAreas && consultant.serviceAreas.length > 0 && (
                <div className="pt-5 border-t border-[#E5E7EB]">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#66716B] block mb-2">
                    Coverage &amp; Zones
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {consultant.serviceAreas.map((area, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] text-xs font-medium text-[#183B32]"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* About */}
            <section className="bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-2xs space-y-3">
              <span className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#C66B4E] block">
                Overview
              </span>
              <h2 className="text-lg font-bold text-[#18211E] font-heading">
                About &amp; Background
              </h2>
              <p className="text-sm text-[#5C6660] leading-relaxed whitespace-pre-line">
                {consultant.about}
              </p>
            </section>

            {/* Specialities & Advisory Scope */}
            {consultant.specializations && consultant.specializations.length > 0 && (
              <section className="bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-2xs space-y-4">
                <div>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#C66B4E] block">
                    Capabilities
                  </span>
                  <h2 className="text-lg font-bold text-[#18211E] font-heading mt-1">
                    Specialities &amp; Areas of Focus
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {consultant.specializations.map((spec, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 bg-[#F8F8F6] rounded-xl border border-[#E5E7EB] text-xs font-semibold text-[#183B32] flex items-center gap-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#245747] shrink-0" />
                      <span>{spec}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Consultation Details / Topics */}
            {consultant.services && consultant.services.length > 0 && (
              <section className="bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-2xs space-y-4">
                <div>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#C66B4E] block">
                    Session Scope
                  </span>
                  <h2 className="text-lg font-bold text-[#18211E] font-heading mt-1">
                    What You Can Cover in This Session
                  </h2>
                </div>
                <ul className="space-y-2.5 text-sm text-[#5C6660]">
                  {consultant.services.map((svc, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C66B4E] mt-2 shrink-0" />
                      <span>{svc}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Right 4 Cols: Sticky Booking Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 text-left">
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-7 shadow-sm space-y-6">
              <div className="space-y-1.5 pb-5 border-b border-[#E5E7EB]">
                <span className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#C66B4E]">
                  Consultation Fee
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-mono font-extrabold text-[#183B32]">
                    {LAUNCH_CONSULTATION_PRICE_DISPLAY}
                  </span>
                  <span className="text-xs text-[#66716B]">flat per session</span>
                </div>
                <p className="text-xs text-[#66716B]">
                  Single transparent rate. Separate from estimation PDF reports.
                </p>
              </div>

              {/* Session Inclusions */}
              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-3 text-[#18211E] font-medium">
                  <div className="w-8 h-8 rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-[#C66B4E]" />
                  </div>
                  <span>45-minute 1-on-1 consultation</span>
                </div>
                <div className="flex items-center gap-3 text-[#18211E] font-medium">
                  <div className="w-8 h-8 rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                    <Video className="w-4 h-4 text-[#183B32]" />
                  </div>
                  <span>Online video or phone session</span>
                </div>
                <div className="flex items-center gap-3 text-[#18211E] font-medium">
                  <div className="w-8 h-8 rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-[#183B32]" />
                  </div>
                  <span>Plan, drawing, or estimate discussion</span>
                </div>
                <div className="flex items-center gap-3 text-[#18211E] font-medium">
                  <div className="w-8 h-8 rounded-lg bg-[#F8F8F6] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4 text-[#183B32]" />
                  </div>
                  <span>Choose preferred date &amp; time window</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleOpenBooking}
                className="w-full min-h-[48px] px-5 py-3.5 rounded-xl bg-[#183B32] hover:bg-[#245747] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer active:scale-[0.99]"
              >
                <span>Book Session</span>
                <ArrowRight className="w-4 h-4 text-[#C66B4E]" />
              </button>

              {/* Calm Editorial Scheduling Reassurance */}
              <div className="p-3.5 bg-[#F7F3EA] rounded-xl border border-[#E9DDC9] text-xs text-[#5C6660] space-y-1 leading-relaxed">
                <strong className="block text-[#183B32] font-semibold">
                  How scheduling is confirmed
                </strong>
                <span>
                  Payment secures your request. Our team confirms availability with {consultant.name} and sends your calendar &amp; meeting link by email.
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Sticky Mobile Booking Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg flex items-center justify-between gap-4">
        <div className="text-left">
          <span className="text-[10px] font-semibold text-[#66716B] uppercase tracking-wider block">
            45-min Session
          </span>
          <span className="text-lg font-extrabold text-[#183B32] font-mono leading-tight">
            {LAUNCH_CONSULTATION_PRICE_DISPLAY}
          </span>
        </div>

        <button
          type="button"
          onClick={handleOpenBooking}
          className="min-h-[44px] flex-1 max-w-[240px] px-5 py-3 rounded-xl bg-[#183B32] hover:bg-[#245747] text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <span>Book Session</span>
          <ArrowRight className="w-4 h-4 text-[#C66B4E]" />
        </button>
      </div>

      {/* Unified Booking Modal */}
      <ConsultationBookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        consultant={consultant}
      />
    </div>
  );
};
