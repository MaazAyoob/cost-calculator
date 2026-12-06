import { describe, it, expect } from 'vitest';
import {
  CANONICAL_CONSULTATION_CATEGORIES,
  CURATED_INITIAL_CONSULTANTS,
  LAUNCH_CONSULTATION_TOPICS,
  mapCategoryToConsultantCategories,
} from '../../config/consultation';
import { getConsultantVerificationInfo } from '../../features/consultation/utils/consultantVerification';
import { QUICK_START_TOPICS } from '../../features/consultation/components/QuickStartTopicsSection';
import { useConsultationStore } from '../../store/useConsultationStore';

describe('Hutty Consultation Experience Redesign Verification', () => {
  it('never marks built-in sample records as Verified', () => {
    expect(CURATED_INITIAL_CONSULTANTS.length).toBeGreaterThan(0);
    for (const sample of CURATED_INITIAL_CONSULTANTS) {
      const info = getConsultantVerificationInfo(sample);
      expect(info.isSample).toBe(true);
      expect(info.isVerified).toBe(false);
      expect(info.label).toBe('Sample Profile');
    }
  });

  it('marks genuine database/admin-approved experts as Verified unless flagged sample or unverified', () => {
    const genuineUuidExpert = getConsultantVerificationInfo({
      id: '7d9a6a10-2d4f-4a77-8f11-c849f834e999',
      slug: 'ar-meera-iyer-ab12',
    });
    expect(genuineUuidExpert.isSample).toBe(false);
    expect(genuineUuidExpert.isVerified).toBe(true);
    expect(genuineUuidExpert.label).toBe('Verified');

    const dynamicExpert = getConsultantVerificationInfo({
      id: 'cons-m1x9ab-f4e1',
      slug: 'er-karthik-rao-9a21',
    });
    expect(dynamicExpert.isSample).toBe(false);
    expect(dynamicExpert.isVerified).toBe(true);
    expect(dynamicExpert.label).toBe('Verified');

    const explicitlyUnverified = getConsultantVerificationInfo({
      id: '7d9a6a10-2d4f-4a77-8f11-c849f834e999',
      slug: 'ar-meera-iyer-ab12',
      verified: false,
    });
    expect(explicitlyUnverified.isSample).toBe(true);
    expect(explicitlyUnverified.isVerified).toBe(false);
  });

  it('defines three quick-start topics mapped to canonical categories and booking topics', () => {
    expect(QUICK_START_TOPICS).toHaveLength(3);
    const ids = new Set(QUICK_START_TOPICS.map((t) => t.id));
    expect(ids.size).toBe(3);

    for (const topic of QUICK_START_TOPICS) {
      expect(CANONICAL_CONSULTATION_CATEGORIES).toContain(topic.category);
      expect(LAUNCH_CONSULTATION_TOPICS).toContain(topic.bookingTopic);
    }
  });

  it('maps canonical quick-start categories to matching experts when client fallback filtering runs', async () => {
    for (const topic of QUICK_START_TOPICS) {
      useConsultationStore.setState({
        activeCategory: topic.category,
        searchQuery: '',
        selectedCity: 'ALL',
      });
      await useConsultationStore.getState().fetchConsultants();
      const results = useConsultationStore.getState().consultants;
      const mapped = mapCategoryToConsultantCategories(topic.category).map((m) => m.toLowerCase());
      expect(results.length).toBeGreaterThan(0);
      expect(results.every((c) => mapped.includes(c.category.toLowerCase()))).toBe(true);
    }
  });
});
