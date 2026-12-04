import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  evaluateGa4Eligibility,
  initGA4,
  isExcludedAnalyticsRoute,
  isLocalOrNonProdHost,
  resetGa4StateForTesting,
  sanitizeGa4PagePath,
  sanitizeGa4Params,
  setGaRuntimeOverridesForTesting,
  trackGaCalculatorStarted,
  trackGaCalculatorStepCompleted,
  trackGaConsultationRequested,
  trackGaEstimateGenerated,
  trackGaLeadSubmitted,
  trackGaPageView,
  trackGaReportPurchaseCompleted,
  trackGaReportPurchaseInitiated,
} from '../../utils/ga4';

function createMockDom(hostname = 'hutty.in', pathname = '/', search = '') {
  const appendedScripts: any[] = [];
  const dataLayer: any[] = [];

  const mockDocument: any = {
    title: 'Hutty — Home Construction Planning',
    head: {
      appendChild: (el: any) => {
        appendedScripts.push(el);
      },
    },
    getElementById: (id: string) => appendedScripts.find((s) => s.id === id) || null,
    querySelector: (selector: string) => {
      if (selector.includes('googletagmanager.com/gtag/js')) {
        return appendedScripts.find((s) => String(s.src || '').includes('googletagmanager.com/gtag/js')) || null;
      }
      return null;
    },
    createElement: (tag: string) => ({ tagName: tag.toUpperCase(), id: '', src: '', async: false }),
  };

  const mockWindow: any = {
    dataLayer,
    location: { origin: `https://${hostname}`, hostname, pathname, search },
  };

  return { mockWindow, mockDocument, appendedScripts, dataLayer };
}

describe('HUTTY 3.3 — Google Analytics 4 Integration Verification', () => {
  const origWindow = (globalThis as any).window;
  const origDocument = (globalThis as any).document;

  beforeEach(() => {
    resetGa4StateForTesting();
  });

  afterEach(() => {
    resetGa4StateForTesting();
    (globalThis as any).window = origWindow;
    (globalThis as any).document = origDocument;
  });

  it('1. Loads Measurement ID via VITE_GA_MEASUREMENT_ID in .env.production and never hardcodes it in src/ or index.html', () => {
    const prodEnv = fs.readFileSync(path.resolve(process.cwd(), '.env.production'), 'utf8');
    const exampleEnv = fs.readFileSync(path.resolve(process.cwd(), '.env.example'), 'utf8');
    const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const ga4Src = fs.readFileSync(path.resolve(process.cwd(), 'src/utils/ga4.ts'), 'utf8');

    expect(prodEnv).toContain('VITE_GA_MEASUREMENT_ID=G-BWN7WPRFDM');
    expect(exampleEnv).toContain('VITE_GA_MEASUREMENT_ID=');
    expect(indexHtml).not.toContain('G-BWN7WPRFDM');
    expect(ga4Src).not.toContain('G-BWN7WPRFDM');
    expect(ga4Src).toContain('VITE_GA_MEASUREMENT_ID');
  });

  it('2. Blocks GA4 on localhost, development/test builds, preview hosts, investor demo, consent denied, and /admin routes', () => {
    expect(
      evaluateGa4Eligibility({
        measurementId: 'G-BWN7WPRFDM',
        isProd: true,
        mode: 'production',
        hostname: 'hutty.in',
        pathname: '/',
      })
    ).toBe(true);

    // Localhost & dev/test blocked
    expect(evaluateGa4Eligibility({ measurementId: 'G-BWN7WPRFDM', isProd: false, mode: 'development', hostname: 'hutty.in', pathname: '/' })).toBe(false);
    expect(evaluateGa4Eligibility({ measurementId: 'G-BWN7WPRFDM', isProd: true, mode: 'production', hostname: 'localhost', pathname: '/' })).toBe(false);
    expect(evaluateGa4Eligibility({ measurementId: 'G-BWN7WPRFDM', isProd: true, mode: 'production', hostname: '127.0.0.1', pathname: '/' })).toBe(false);

    // Preview & investor demo blocked
    expect(isLocalOrNonProdHost('hutty-preview.vercel.app')).toBe(true);
    expect(isLocalOrNonProdHost('investor.hutty.in')).toBe(true);
    expect(isLocalOrNonProdHost('demo.hutty.in')).toBe(true);
    expect(evaluateGa4Eligibility({ measurementId: 'G-BWN7WPRFDM', isProd: true, mode: 'production', hostname: 'hutty.in', pathname: '/investor-demo' })).toBe(false);
    expect(evaluateGa4Eligibility({ measurementId: 'G-BWN7WPRFDM', isProd: true, mode: 'production', hostname: 'hutty.in', pathname: '/', search: '?demo=1' })).toBe(false);

    // Admin routes excluded
    expect(isExcludedAnalyticsRoute('/admin')).toBe(true);
    expect(isExcludedAnalyticsRoute('/admin/blogs')).toBe(true);
    expect(evaluateGa4Eligibility({ measurementId: 'G-BWN7WPRFDM', isProd: true, mode: 'production', hostname: 'hutty.in', pathname: '/admin' })).toBe(false);

    // Opt-out consent respected
    expect(evaluateGa4Eligibility({ measurementId: 'G-BWN7WPRFDM', isProd: true, mode: 'production', hostname: 'hutty.in', pathname: '/', consentDenied: true })).toBe(false);
  });

  it('3. Initializes gtag.js once using native Arguments objects, configures Measurement ID, and emits initial page_view', () => {
    const { mockWindow, mockDocument, appendedScripts, dataLayer } = createMockDom('hutty.in', '/');
    (globalThis as any).window = mockWindow;
    (globalThis as any).document = mockDocument;

    setGaRuntimeOverridesForTesting({
      measurementId: 'G-BWN7WPRFDM',
      isProd: true,
      mode: 'production',
      hostname: 'hutty.in',
      pathname: '/',
      search: '',
      consentDenied: false,
    });

    expect(initGA4()).toBe(true);
    expect(initGA4()).toBe(true); // Second call is a no-op
    expect(appendedScripts).toHaveLength(1);
    expect(appendedScripts[0].src).toBe('https://www.googletagmanager.com/gtag/js?id=G-BWN7WPRFDM');

    // CRITICAL REGRESSION GUARD: Google gtag.js strictly requires native `Arguments` entries in dataLayer
    expect(dataLayer.length).toBeGreaterThanOrEqual(3);
    for (const entry of dataLayer) {
      expect(Object.prototype.toString.call(entry)).toBe('[object Arguments]');
    }

    const calls = dataLayer.map((args) => Array.from(args));
    expect(calls.filter((c) => c[0] === 'config')).toHaveLength(1);
    expect(calls.find((c) => c[0] === 'config')?.[1]).toBe('G-BWN7WPRFDM');
    expect(calls.find((c) => c[0] === 'config')?.[2]).toMatchObject({
      send_page_view: false,
      anonymize_ip: true,
    });

    // Initial page_view must be dispatched right after initialization using the exact same Measurement ID
    const initialPageViews = calls.filter((c) => c[0] === 'event' && c[1] === 'page_view');
    expect(initialPageViews).toHaveLength(1);
    expect(initialPageViews[0][2]).toMatchObject({
      send_to: 'G-BWN7WPRFDM',
      page_path: '/',
      page_location: 'https://hutty.in/',
    });

    // React initial mount on '/' immediately afterward must NOT double-fire page_view
    expect(trackGaPageView('/', '', 'Hutty Home')).toBe(false);
    expect(dataLayer.map((args) => Array.from(args)).filter((c) => c[0] === 'event' && c[1] === 'page_view')).toHaveLength(1);
  });

  it('4. Tracks SPA page_view transitions once per route change with send_to matching config, excludes /admin, and scrubs query PII', () => {
    const { mockWindow, mockDocument, dataLayer } = createMockDom('hutty.in', '/');
    (globalThis as any).window = mockWindow;
    (globalThis as any).document = mockDocument;

    setGaRuntimeOverridesForTesting({
      measurementId: 'G-BWN7WPRFDM',
      isProd: true,
      mode: 'production',
      hostname: 'hutty.in',
      consentDenied: false,
    });

    expect(trackGaPageView('/', '', 'Hutty Home')).toBe(true);
    expect(trackGaPageView('/', '', 'Hutty Home')).toBe(false); // Dedupe identical consecutive page_view
    expect(trackGaPageView('/calculator', '?token=secret&email=a@b.com&utm_source=ads', 'Calculator')).toBe(true);
    expect(trackGaPageView('/blogs/setback-rules', '', 'Setback Rules')).toBe(true);
    expect(trackGaPageView('/admin', '', 'Admin')).toBe(false); // Admin route excluded

    const pageViewCalls = dataLayer
      .map((args) => Array.from(args))
      .filter((c) => c[0] === 'event' && c[1] === 'page_view');

    expect(pageViewCalls).toHaveLength(3);
    expect(pageViewCalls[0][2]).toMatchObject({
      send_to: 'G-BWN7WPRFDM',
      page_path: '/',
      page_title: 'Hutty Home',
    });
    expect(pageViewCalls[1][2]).toEqual({
      send_to: 'G-BWN7WPRFDM',
      page_path: '/calculator?utm_source=ads',
      page_location: 'https://hutty.in/calculator?utm_source=ads',
      page_title: 'Calculator',
    });
    expect(sanitizeGa4PagePath('/payment/status', '?order_id=ord_1&token=abc&phone=9999999999')).toBe('/payment/status?order_id=ord_1');
  });

  it('5. Fires all required conversion events without PII and blocks simulated/duplicate purchases', () => {
    const { mockWindow, mockDocument, dataLayer } = createMockDom('hutty.in', '/calculator');
    (globalThis as any).window = mockWindow;
    (globalThis as any).document = mockDocument;

    setGaRuntimeOverridesForTesting({
      measurementId: 'G-UNITTEST99',
      isProd: true,
      mode: 'production',
      hostname: 'hutty.in',
      pathname: '/calculator',
      consentDenied: false,
    });

    expect(trackGaCalculatorStarted(1, 'mobile')).toBe(true);
    expect(trackGaCalculatorStepCompleted(1, 'Plot Size', 'mobile')).toBe(true);
    expect(trackGaEstimateGenerated({ estimatedCost: 4850000, builtUpAreaSqFt: 2200, packageTier: 'Premium' })).toBe(true);
    expect(trackGaReportPurchaseInitiated({ tierCode: 'BASIC_PDF', amountINR: 199, gateway: 'CASHFREE' })).toBe(true);

    // Simulated purchase must NEVER dispatch GA4 conversion
    expect(
      trackGaReportPurchaseCompleted({
        transactionId: 'cf_sim_001',
        tierCode: 'BASIC_PDF',
        amountINR: 199,
        gateway: 'CASHFREE',
        isSimulated: true,
      })
    ).toBe(false);

    // Real verified purchase fires ONCE, duplicate txId is dropped
    expect(
      trackGaReportPurchaseCompleted({
        transactionId: 'cf_live_9901',
        tierCode: 'BASIC_PDF',
        amountINR: 199,
        gateway: 'CASHFREE',
      })
    ).toBe(true);
    expect(
      trackGaReportPurchaseCompleted({
        transactionId: 'cf_live_9901',
        tierCode: 'BASIC_PDF',
        amountINR: 199,
        gateway: 'CASHFREE',
      })
    ).toBe(false);

    expect(trackGaConsultationRequested({ topic: 'Structural Review', consultantCategory: 'Structural Engineer' })).toBe(true);
    expect(trackGaLeadSubmitted({ source: 'free_report_gate', houseType: 'Duplex' })).toBe(true);

    const events = dataLayer.map((args) => Array.from(args)).filter((c) => c[0] === 'event');
    const eventNames = events.map((e) => e[1]);
    expect(eventNames).toEqual([
      'page_view',
      'calculator_started',
      'calculator_step_completed',
      'estimate_generated',
      'report_purchase_initiated',
      'report_purchase_completed',
      'consultation_requested',
      'lead_submitted',
    ]);
    for (const ev of events) {
      expect(ev[2].send_to).toBe('G-UNITTEST99');
    }

    // Verify PII scrubbing helper directly
    const scrubbed = sanitizeGa4Params({
      step_name: 'Plot Size',
      leadName: 'Aarav Patel',
      email: 'aarav@example.com',
      phone: '9876543210',
      address: '12th Main Indiranagar',
      safe_category: 'aarav@example.com',
      safe_phone_text: 'Call 9876543210 now',
      package_tier: 'Premium',
    });
    expect(scrubbed).toEqual({
      step_name: 'Plot Size',
      package_tier: 'Premium',
    });
  });
});
