export interface PlotDimensionValidation {
  isValid: boolean;
  width: number;
  length: number;
  widthError: string | null;
  lengthError: string | null;
  summaryError: string | null;
}

export const PLOT_WIDTH_MAX_FT = 200;
export const PLOT_LENGTH_MAX_FT = 300;

/**
 * Parse and validate user-entered or stored plot dimensions (width & length in feet).
 * Dimensions must be finite numbers strictly greater than 0.
 */
export function validatePlotDimensions(
  widthInput: unknown,
  lengthInput: unknown
): PlotDimensionValidation {
  const widthNum = parsePositiveDimension(widthInput);
  const lengthNum = parsePositiveDimension(lengthInput);

  const widthError =
    widthNum === null ? 'Plot width must be greater than 0 ft.' : null;
  const lengthError =
    lengthNum === null ? 'Plot length must be greater than 0 ft.' : null;

  const isValid = widthNum !== null && lengthNum !== null;

  let summaryError: string | null = null;
  if (!isValid) {
    if (widthNum === null && lengthNum === null) {
      summaryError =
        'Both plot width and plot length are required. Choose a plot preset or enter valid dimensions greater than 0.';
    } else if (widthNum === null) {
      summaryError = 'Please enter a valid plot width greater than 0 ft.';
    } else {
      summaryError = 'Please enter a valid plot length greater than 0 ft.';
    }
  }

  return {
    isValid,
    width: widthNum ?? 0,
    length: lengthNum ?? 0,
    widthError,
    lengthError,
    summaryError,
  };
}

function parsePositiveDimension(value: unknown): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  if (typeof value === 'boolean') {
    return null;
  }
  const str = typeof value === 'string' ? value.trim() : String(value);
  if (str.length === 0) {
    return null;
  }
  const num = Number(str);
  if (!Number.isFinite(num) || num <= 0) {
    return null;
  }
  return num;
}

export const PRESET_PLOT_SIZES = [
  { label: "20' × 30'", width: 20, length: 30, areaSqFt: 600 },
  { label: "30' × 40'", width: 30, length: 40, areaSqFt: 1200, popular: true },
  { label: "30' × 50'", width: 30, length: 50, areaSqFt: 1500 },
  { label: "40' × 60'", width: 40, length: 60, areaSqFt: 2400 },
] as const;

export function findMatchingPlotPreset(
  width: number,
  length: number
): (typeof PRESET_PLOT_SIZES)[number] | null {
  if (!(width > 0 && length > 0)) {
    return null;
  }
  return (
    PRESET_PLOT_SIZES.find((p) => p.width === width && p.length === length) ??
    null
  );
}
