// ==============================================================================
// HUTTY GOOGLE ANALYTICS 4 (GA4) CLIENT INTEGRATION
// Production-only, singleton-initialized, PII-free gtag.js wrapper.
// - Measurement ID loaded exclusively via VITE_GA_MEASUREMENT_ID.
// - Never loads on localhost, development/test builds, preview hosts, demos, or /admin routes.
// - Respects explicit consent opt-outs and blocks PII from all payloads.
// ==============================================================================

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __HUTTY_CONSENT__?: { analytics?: boolean };
  }
}

export interface Ga4EligibilityContext {
  measurementId?: string;
  isProd: boolean;
  mode?: string;
  hostname?: string;
  pathname?: string;
  search?: string;
  consentDenied?: boolean;
}

const GA4_SCRIPT_ELEMENT_ID = 'hutty-ga4-script';
const EXCLUDED_ROUTE_PREFIXES = ['/admin', '/demo', '/investor', '/investor-demo'];
const SENSITIVE_QUERY_KEYS = new Set([
  'token',
  'auth',
  'code',
  'email',
  'phone',
  'mobile',
  'name',
  'secret',
  'password',
  'signature',
  'key',
]);

const FORBIDDEN_PII_KEY_PATTERN =
  /^(?:name|full_?name|first_?name|last_?name|user_?name|lead_?name|customer_?name|homeowner_?name|client_?name|prepared_?for)$|email|phone|mobile|address|street|pincode|password|token|secret|signature|card|upi|account|user_id|lead_id/i;

const EMAIL_VALUE_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const INDIAN_PHONE_PATTERN = /\b(?:\+?91[\s-]?)?[6-9]\d{9}\b/;

let isInitialized = false;
let activeMeasurementId: string | null = null;
let lastTrackedPagePath: string | null = null;
const recordedPurchaseTxIds = new Set<string>();
const recentEventCooldowns = new Map<string, number>();

export function isValidGaMeasurementId(id?: string | null): boolean {
  if (!id || typeof id !== 'string') return false;
  return /^G-[A-Z0-9]{4,}$/i.test(id.trim());
}

export function isExcludedAnalyticsRoute(pathname: string = '/'): boolean {
  const normalized = pathname.trim().toLowerCase() || '/';
  return EXCLUDED_ROUTE_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

export function isLocalOrNonProdHost(hostname: string = ''): boolean {
  const host = hostname.trim().toLowerCase();
  if (!host) return true;

  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host === '[::1]' ||
    host.endsWith('.local')
  ) {
    return true;
  }

  // Private LAN IPv4 ranges
  if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) {
    return true;
  }

  // Exclude preview, staging, investor, and demo subdomains/hosts
  if (
    host.includes('demo') ||
    host.includes('investor') ||
    host.includes('staging') ||
    host.includes('preview') ||
    host.endsWith('.vercel.app') ||
    host.endsWith('.onrender.com') ||
    host.endsWith('.netlify.app')
  ) {
    return true;
  }

  return false;
}

export function isDemoOrInvestorSession(pathname: string = '', search: string = ''): boolean {
  const lowerPath = pathname.toLowerCase();
  if (
    lowerPath.startsWith('/demo') ||
    lowerPath.startsWith('/investor') ||
    lowerPath.includes('investor-demo')
  ) {
    return true;
  }

  if (search) {
    const params = new URLSearchParams(search);
    if (
      params.has('demo') ||
      params.has('investor') ||
      params.get('mode') === 'demo' ||
      params.get('mode') === 'investor'
    ) {
      return true;
    }
  }

  return false;
}

export function isAnalyticsConsentDenied(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.__HUTTY_CONSENT__?.analytics === false) return true;
  try {
    const stored = localStorage.getItem('hutty_analytics_consent');
    if (stored === 'denied' || stored === 'false') return true;
  } catch {
    // Storage access may be restricted; do not crash
  }
  return false;
}

export function evaluateGa4Eligibility(ctx: Ga4EligibilityContext): boolean {
  if (!isValidGaMeasurementId(ctx.measurementId)) return false;
  if (!ctx.isProd) return false;
  if (ctx.mode === 'development' || ctx.mode === 'test') return false;
  if (ctx.consentDenied) return false;
  if (isLocalOrNonProdHost(ctx.hostname)) return false;
  if (isExcludedAnalyticsRoute(ctx.pathname)) return false;
  if (isDemoOrInvestorSession(ctx.pathname, ctx.search)) return false;
  return true;
}

let testContextOverride: Partial<Ga4EligibilityContext> | null = null;

export function setGaRuntimeOverridesForTesting(override: Partial<Ga4EligibilityContext> | null): void {
  if (typeof import.meta !== 'undefined' && (import.meta as any).env?.MODE === 'test') {
    testContextOverride = override;
  }
}

function getRuntimeContext(): Ga4EligibilityContext {
  const metaEnv =
    typeof import.meta !== 'undefined' && (import.meta as any).env
      ? (import.meta as any).env
      : {};

  const runtime: Ga4EligibilityContext = {
    measurementId: typeof metaEnv.VITE_GA_MEASUREMENT_ID === 'string'
      ? metaEnv.VITE_GA_MEASUREMENT_ID.trim()
      : undefined,
    isProd: Boolean(metaEnv.PROD),
    mode: typeof metaEnv.MODE === 'string' ? metaEnv.MODE : undefined,
    hostname: typeof window !== 'undefined' ? window.location.hostname : '',
    pathname: typeof window !== 'undefined' ? window.location.pathname : '/',
    search: typeof window !== 'undefined' ? window.location.search : '',
    consentDenied: isAnalyticsConsentDenied(),
  };

  if (metaEnv.MODE === 'test' && testContextOverride) {
    return { ...runtime, ...testContextOverride };
  }

  return runtime;
}

export function sanitizeGa4PagePath(pathname: string = '/', search: string = ''): string {
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (!search) return cleanPath;

  const incoming = new URLSearchParams(search);
  const safe = new URLSearchParams();
  incoming.forEach((value, key) => {
    if (!SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) {
      safe.append(key, value);
    }
  });

  const qs = safe.toString();
  return qs ? `${cleanPath}?${qs}` : cleanPath;
}

export function sanitizeGa4Params(
  params: Record<string, unknown> = {}
): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    if (FORBIDDEN_PII_KEY_PATTERN.test(key)) continue;

    if (typeof value === 'number') {
      if (Number.isFinite(value)) clean[key] = value;
    } else if (typeof value === 'boolean') {
      clean[key] = value;
    } else if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) continue;
      if (EMAIL_VALUE_PATTERN.test(trimmed) || INDIAN_PHONE_PATTERN.test(trimmed)) {
        continue;
      }
      clean[key] = trimmed.slice(0, 120);
    }
  }

  return clean;
}

function getMeasurementIdIfEligible(pathnameOverride?: string): string | null {
  const ctx = getRuntimeContext();
  if (pathnameOverride) {
    ctx.pathname = pathnameOverride;
  }
  if (!evaluateGa4Eligibility(ctx)) return null;
  return ctx.measurementId!.trim();
}

/**
 * Initializes Google Analytics 4 gtag.js exactly once in eligible production environments.
 */
export function initGA4(
  pathnameOverride?: string,
  searchOverride?: string,
  titleOverride?: string
): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;

  const measurementId = getMeasurementIdIfEligible(pathnameOverride);
  if (!measurementId) return false;

  if (isInitialized && activeMeasurementId === measurementId) {
    return true;
  }

  // Ensure gtag queue function exists and strictly pushes native `arguments` objects
  // (`[object Arguments]`), NOT ES6 rest Arrays (`[...args]`), which gtag.js ignores.
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
  }

  // Prevent duplicate script injection
  const existingScript =
    document.getElementById(GA4_SCRIPT_ELEMENT_ID) ||
    document.querySelector(`script[src*="googletagmanager.com/gtag/js"]`);

  if (!existingScript) {
    const script = document.createElement('script');
    script.id = GA4_SCRIPT_ELEMENT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);
  }

  isInitialized = true;
  activeMeasurementId = measurementId;

  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    send_page_view: false,
    anonymize_ip: true,
    allow_google_signals: false,
  });

  // Immediately dispatch initial page_view for the current route when initialized
  const initialPathname = pathnameOverride || window.location.pathname || '/';
  if (!isExcludedAnalyticsRoute(initialPathname)) {
    const initialSearch = searchOverride !== undefined ? searchOverride : window.location.search || '';
    const cleanInitialPath = sanitizeGa4PagePath(initialPathname, initialSearch);
    const initialPageLocation =
      typeof window.location.origin === 'string' && window.location.origin !== 'null'
        ? `${window.location.origin}${cleanInitialPath}`
        : cleanInitialPath;

    if (lastTrackedPagePath !== cleanInitialPath) {
      window.gtag('event', 'page_view', {
        send_to: measurementId,
        page_path: cleanInitialPath,
        page_location: initialPageLocation,
        page_title: titleOverride || document.title || 'Hutty',
      });
      lastTrackedPagePath = cleanInitialPath;
    }
  }

  return true;
}

function dispatchGtagEvent(
  eventName: string,
  params: Record<string, unknown> = {},
  pathnameOverride?: string
): boolean {
  if (typeof window === 'undefined') return false;
  if (!initGA4(pathnameOverride)) return false;
  if (typeof window.gtag !== 'function' || !activeMeasurementId) return false;

  const safeParams = sanitizeGa4Params(params);
  window.gtag('event', eventName, {
    ...safeParams,
    send_to: activeMeasurementId,
  });
  return true;
}

export function trackGaPageView(
  pathname: string,
  search: string = '',
  pageTitle?: string
): boolean {
  if (isExcludedAnalyticsRoute(pathname)) return false;

  const cleanPagePath = sanitizeGa4PagePath(pathname, search);
  const wasInitializedBeforeCall = isInitialized;

  // Ensure GA4 initializes cleanly (and dispatches initial page_view on first eligible load)
  if (!initGA4(pathname, search, pageTitle)) return false;

  // Skip duplicate page_view if already tracked (including initial page_view emitted by initGA4)
  if (lastTrackedPagePath === cleanPagePath) {
    return wasInitializedBeforeCall ? false : true;
  }

  const resolvedLocation =
    typeof window !== 'undefined' &&
    typeof window.location?.origin === 'string' &&
    window.location.origin !== 'null'
      ? `${window.location.origin}${cleanPagePath}`
      : cleanPagePath;

  const dispatched = dispatchGtagEvent(
    'page_view',
    {
      page_path: cleanPagePath,
      page_location: resolvedLocation,
      page_title: pageTitle || (typeof document !== 'undefined' ? document.title : 'Hutty'),
    },
    pathname
  );

  if (dispatched) {
    lastTrackedPagePath = cleanPagePath;
  }
  return dispatched;
}

function shouldSkipCooldown(cooldownKey: string, cooldownMs: number = 1500): boolean {
  const now = Date.now();
  const prev = recentEventCooldowns.get(cooldownKey);
  if (prev && now - prev < cooldownMs) return true;
  recentEventCooldowns.set(cooldownKey, now);
  return false;
}

export function trackGaCalculatorStarted(startingStep: number = 1, deviceCategory?: string): boolean {
  if (shouldSkipCooldown('calculator_started', 1500)) return false;
  return dispatchGtagEvent('calculator_started', {
    starting_step: startingStep,
    device_category: deviceCategory || 'desktop',
  });
}

export function trackGaCalculatorStepCompleted(
  stepNumber: number,
  stepName: string,
  deviceCategory?: string
): boolean {
  if (shouldSkipCooldown(`step_${stepNumber}`, 500)) return false;
  return dispatchGtagEvent('calculator_step_completed', {
    step_number: stepNumber,
    step_name: stepName,
    device_category: deviceCategory || 'desktop',
  });
}

export function trackGaEstimateGenerated(params: {
  estimatedCost?: number;
  builtUpAreaSqFt?: number;
  packageTier?: string;
  deviceCategory?: string;
}): boolean {
  return dispatchGtagEvent('estimate_generated', {
    currency: 'INR',
    estimated_value:
      typeof params.estimatedCost === 'number' && params.estimatedCost > 0
        ? Math.round(params.estimatedCost)
        : 0,
    built_up_area_sqft:
      typeof params.builtUpAreaSqFt === 'number' && params.builtUpAreaSqFt > 0
        ? Math.round(params.builtUpAreaSqFt)
        : 0,
    package_tier: params.packageTier || 'Premium',
    device_category: params.deviceCategory || 'desktop',
  });
}

export function trackGaReportPurchaseInitiated(params: {
  tierCode: string;
  amountINR: number;
  gateway?: string;
}): boolean {
  if (shouldSkipCooldown(`checkout_${params.tierCode}`, 1500)) return false;
  return dispatchGtagEvent('report_purchase_initiated', {
    currency: 'INR',
    value: Math.round(params.amountINR || 0),
    tier_code: params.tierCode,
    payment_gateway: params.gateway || 'CASHFREE',
  });
}

export function trackGaReportPurchaseCompleted(params: {
  transactionId: string;
  tierCode: string;
  amountINR: number;
  gateway?: string;
  isSimulated?: boolean;
}): boolean {
  // Never report simulated, zero-value/missing tx, or duplicate transactions as conversions
  if (params.isSimulated) return false;
  if (!params.transactionId || !params.transactionId.trim()) return false;
  const txKey = params.transactionId.trim();

  if (recordedPurchaseTxIds.has(txKey)) return false;
  try {
    if (sessionStorage.getItem(`hutty_ga4_tx_${txKey}`) === '1') {
      return false;
    }
  } catch {
    // Ignore storage read restriction
  }

  const dispatched = dispatchGtagEvent('report_purchase_completed', {
    transaction_id: txKey,
    currency: 'INR',
    value: Math.round(params.amountINR || 0),
    tier_code: params.tierCode,
    payment_gateway: params.gateway || 'CASHFREE',
  });

  if (dispatched) {
    recordedPurchaseTxIds.add(txKey);
    try {
      sessionStorage.setItem(`hutty_ga4_tx_${txKey}`, '1');
    } catch {
      // Ignore storage write restriction
    }
  }

  return dispatched;
}

export function trackGaConsultationRequested(params?: {
  topic?: string;
  consultantCategory?: string;
}): boolean {
  if (shouldSkipCooldown('consultation_requested', 2000)) return false;
  return dispatchGtagEvent('consultation_requested', {
    topic_category: params?.topic || 'Architectural Review',
    consultant_category: params?.consultantCategory || 'Architect',
    currency: 'INR',
    value: 1499,
  });
}

export function trackGaLeadSubmitted(params: {
  source: 'free_report_gate' | 'expert_enquiry';
  topic?: string;
  houseType?: string;
}): boolean {
  if (shouldSkipCooldown(`lead_${params.source}`, 1500)) return false;
  return dispatchGtagEvent('lead_submitted', {
    lead_source: params.source,
    ...(params.topic ? { topic_category: params.topic } : {}),
    ...(params.houseType ? { house_type: params.houseType } : {}),
  });
}

export function resetGa4StateForTesting(): void {
  isInitialized = false;
  activeMeasurementId = null;
  lastTrackedPagePath = null;
  testContextOverride = null;
  recordedPurchaseTxIds.clear();
  recentEventCooldowns.clear();
}
