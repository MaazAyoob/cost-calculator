import React from 'react';
import { Search, MapPin, X } from 'lucide-react';
import {
  CANONICAL_CONSULTATION_CATEGORIES,
  POPULAR_LOCATIONS,
  mapCategoryToConsultantCategories,
} from '../../../config/consultation';

interface ConsultationFiltersProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCity: string;
  onSelectCity: (city: string) => void;
  totalResults: number;
}

export const ConsultationFilters: React.FC<ConsultationFiltersProps> = ({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  selectedCity,
  onSelectCity,
  totalResults,
}) => {
  const categories = ['ALL', ...CANONICAL_CONSULTATION_CATEGORIES];
  const hasActiveFilters =
    selectedCategory !== 'ALL' || searchQuery.trim().length > 0 || selectedCity !== 'ALL';

  const handleResetFilters = () => {
    onSelectCategory('ALL');
    onSearchChange('');
    onSelectCity('ALL');
  };

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
      {/* Top Bar: Search Input + Location Dropdown */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#66716B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by expert name, designation, or specialty..."
            aria-label="Search consultants"
            className="w-full min-h-[44px] pl-10 pr-10 py-2.5 bg-[#F8F8F6] border border-[#E5E7EB] rounded-xl text-sm text-[#18211E] placeholder-[#8D9791] focus:outline-none focus:ring-2 focus:ring-[#183B32]/20 focus:border-[#183B32] focus:bg-white transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-[#66716B] hover:text-[#183B32] rounded-lg cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="relative w-full sm:w-56 shrink-0">
          <MapPin className="w-4 h-4 text-[#66716B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={selectedCity}
            onChange={(e) => onSelectCity(e.target.value)}
            aria-label="Filter by city or area"
            className="w-full min-h-[44px] pl-10 pr-8 py-2.5 bg-[#F8F8F6] border border-[#E5E7EB] rounded-xl text-sm text-[#18211E] focus:outline-none focus:ring-2 focus:ring-[#183B32]/20 focus:border-[#183B32] focus:bg-white transition-all cursor-pointer appearance-none font-medium"
          >
            <option value="ALL">All Bangalore &amp; Zones</option>
            {POPULAR_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Pills: Horizontally Scrollable on Mobile (min 44px touch targets) */}
      <div className="pt-3 border-t border-[#E5E7EB] flex items-center gap-2">
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 flex-1 min-w-0"
          role="tablist"
          aria-label="Consultation categories"
        >
          {categories.map((cat) => {
            const mapped = cat !== 'ALL' ? mapCategoryToConsultantCategories(cat) : [];
            const isSelected = selectedCategory === cat || mapped.includes(selectedCategory);
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectCategory(cat)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors shrink-0 whitespace-nowrap cursor-pointer border ${
                  isSelected
                    ? 'bg-[#183B32] text-white border-[#183B32] shadow-2xs'
                    : 'bg-[#F8F8F6] text-[#5C6660] border-[#E5E7EB] hover:text-[#183B32] hover:border-[#CBD5CB]'
                }`}
              >
                {cat === 'ALL' ? 'All Experts' : cat}
              </button>
            );
          })}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="min-h-[44px] px-3 shrink-0 text-xs font-semibold text-[#C66B4E] hover:text-[#183B32] transition-colors inline-flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Concise Count Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#66716B] pt-0.5">
        <span>
          Showing <strong className="text-[#18211E]">{totalResults}</strong> specialist
          {totalResults === 1 ? '' : 's'}
        </span>
        <span className="text-[11px] text-[#66716B]">
          45-minute advisory session · Direct confirmation after booking review
        </span>
      </div>
    </div>
  );
};
