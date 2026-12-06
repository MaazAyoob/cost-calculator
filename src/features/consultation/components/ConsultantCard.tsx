import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Briefcase, ArrowRight, ShieldCheck } from 'lucide-react';
import { Consultant } from '../../../types/consultation';
import { getConsultantVerificationInfo } from '../utils/consultantVerification';

interface ConsultantCardProps {
  consultant: Consultant;
  onBookClick: (consultant: Consultant) => void;
}

export const ConsultantCard: React.FC<ConsultantCardProps> = ({ consultant, onBookClick }) => {
  const navigate = useNavigate();
  const verification = getConsultantVerificationInfo(consultant);

  const handleViewProfile = () => {
    navigate(`/consult/${consultant.slug}`);
  };

  return (
    <article className="bg-white rounded-2xl border border-[#E5E7EB] hover:border-[#183B32]/35 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden group text-left">
      {/* Main Content */}
      <div className="p-5 sm:p-6 space-y-4">
        {/* Identity Header */}
        <div className="flex items-start gap-4">
          <button
            type="button"
            onClick={handleViewProfile}
            aria-label={`View profile for ${consultant.name}`}
            className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-xl overflow-hidden shrink-0 bg-[#F8F8F6] border border-[#E5E7EB] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#183B32]"
          >
            {consultant.profileImage ? (
              <img
                src={consultant.profileImage}
                alt={consultant.name}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-bold text-lg text-[#183B32] bg-[#F7F3EA]">
                {consultant.name.slice(0, 2).toUpperCase()}
              </div>
            )}
          </button>

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-[#F8F8F6] text-[#183B32] border border-[#E5E7EB]">
                {consultant.category}
              </span>

              {verification.isVerified ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#E7F3E8] text-[#183B32] border border-[#C5E3C8]">
                  <ShieldCheck className="w-3 h-3 text-[#245747]" />
                  <span>{verification.label}</span>
                </span>
              ) : (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#F7F3EA] text-[#66716B] border border-[#E9DDC9]">
                  {verification.label}
                </span>
              )}
            </div>

            <h3
              onClick={handleViewProfile}
              className="text-base sm:text-lg font-bold text-[#18211E] truncate hover:text-[#C66B4E] transition-colors cursor-pointer font-heading pt-0.5"
            >
              {consultant.name}
            </h3>

            <p className="text-xs font-medium text-[#66716B] truncate">
              {consultant.title}
            </p>
          </div>
        </div>

        {/* Experience & City Metadata */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#5C6660] pt-1 border-t border-[#F2F2EE]">
          <span className="inline-flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-[#183B32]/70 shrink-0" />
            <span>{consultant.experienceYears} yrs experience</span>
          </span>
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[#C66B4E] shrink-0" />
            <span className="truncate">{consultant.city}</span>
          </span>
        </div>

        {/* Short Biography */}
        <p className="text-xs sm:text-[13px] text-[#5C6660] line-clamp-3 leading-relaxed">
          {consultant.about}
        </p>

        {/* Up to 3 Relevant Speciality Tags */}
        {consultant.specializations && consultant.specializations.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {consultant.specializations.slice(0, 3).map((spec, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#F8F8F6] text-[#183B32] border border-[#E5E7EB]"
              >
                {spec}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Card Actions Footer */}
      <div className="px-5 py-4 sm:px-6 bg-[#F8F8F6] border-t border-[#E5E7EB] grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleViewProfile}
          className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-[#183B32] bg-white hover:bg-[#F7F3EA] border border-[#CBD5CB] hover:border-[#183B32] transition-colors cursor-pointer flex items-center justify-center"
        >
          View Profile
        </button>

        <button
          type="button"
          onClick={() => onBookClick(consultant)}
          className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-white bg-[#183B32] hover:bg-[#245747] transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.99]"
        >
          <span>Book Session</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#C66B4E]" />
        </button>
      </div>
    </article>
  );
};
