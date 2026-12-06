import { CURATED_INITIAL_CONSULTANTS } from '../../../config/consultation';
import { Consultant } from '../../../types/consultation';

const SAMPLE_CONSULTANT_IDS = new Set(CURATED_INITIAL_CONSULTANTS.map((c) => c.id));
const SAMPLE_CONSULTANT_SLUGS = new Set(CURATED_INITIAL_CONSULTANTS.map((c) => c.slug));

export interface ConsultantVerificationInfo {
  isSample: boolean;
  isVerified: boolean;
  label: string;
}

/**
 * Determines genuine verification status without falsely marking built-in
 * illustrative sample profiles as Hutty Verified.
 */
export function getConsultantVerificationInfo(
  consultant: Pick<Consultant, 'id' | 'slug'> & { isSample?: boolean; verified?: boolean }
): ConsultantVerificationInfo {
  const isSample =
    consultant.isSample === true ||
    consultant.verified === false ||
    SAMPLE_CONSULTANT_IDS.has(consultant.id) ||
    SAMPLE_CONSULTANT_SLUGS.has(consultant.slug);

  if (isSample) {
    return {
      isSample: true,
      isVerified: false,
      label: 'Sample Profile',
    };
  }

  return {
    isSample: false,
    isVerified: true,
    label: 'Verified',
  };
}
