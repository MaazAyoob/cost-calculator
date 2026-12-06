import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { runCalculator } from '../calculator';
import { calculateBudget } from '../modules/budget';
import { configResolver } from '../config/configurationResolver';
import { rateService } from '../data/rateService';
import { useWizardStore, getFreshZeroState } from '../../store/useWizardStore';
import { useCalculationStore } from '../../store/useCalculationStore';
import { useSavedEstimationsStore } from '../../store/useSavedEstimationsStore';
import { formatCurrency } from '../../utils/cn';
import { Step5Estimate } from '../../features/planner/steps/Step5Estimate';
import { LivePreviewPanel } from '../../features/planner/LivePreviewPanel';
import { EngineInput } from '../types';

const SAMPLE_30X40_INPUT: EngineInput = {
  city: 'Bangalore',
  authority: 'BBMP/BDA',
  plotLength: 40,
  plotWidth: 30,
  roadWidthFt: 30,
  floors: 2,
  houseType: 'Duplex',
  parkingType: 'Normal Ground',
  carCount: 1,
  bikeCount: 2,
  qualityTier: 'Premium',
  rooms: {
    living: 1,
    dining: 1,
    kitchen: 1,
    bedrooms: 3,
    bathrooms: 3,
    commonToilets: 0,
    balcony: 1,
    utility: 1,
    pooja: 1,
    office: 0,
    storeRoom: 0,
  },
  materialBrands: {
    steel: 'Tata Tiscon',
    cement: 'UltraTech',
    doors: 'Teak Wood',
    windows: 'UPVC',
    flooring: 'Vitrified Tiles',
    bathroom: 'Kohler',
    electrical: 'Finolex FRLS',
    paint: 'Asian Paints Royale',
  },
  contractorMode: 'independent',
  contractorMarginRate: 0.10,
  applyContractorGST: false,
};

describe('Hutty 3.3 — Contractor Margin & GST Pricing Regression Suite', () => {
  beforeEach(() => {
    try {
      localStorage.clear();
    } catch {}
    configResolver.resetToBaseline();
    rateService.resetAllToDefault();
    useWizardStore.setState({
      ...getFreshZeroState(),
      city: 'Bangalore',
      authority: 'BBMP/BDA',
      plotWidth: 30,
      plotLength: 40,
      floors: 2,
      houseType: 'Duplex',
      qualityTier: 'Premium',
      contractorMode: 'independent',
      contractorMarginRate: 0.10,
      applyContractorGST: false,
    });
    useCalculationStore.getState().recalculate();
  });

  afterEach(() => {
    configResolver.resetToBaseline();
    rateService.resetAllToDefault();
  });

  it('1. Reproduces and prevents server percentage sync inflation (15/5/6/18 from /api/v1/config/active)', () => {
    // Exact server /api/v1/config/active percentage payload that previously caused 12.1x / 121.9x inflation
    configResolver.syncActiveConfiguration({
      versionNumber: 'v1.0.0-prod',
      source: 'POSTGRESQL',
      parameters: {
        'config.commercial.contractor_margin': 15,
        'config.commercial.professional_fees': 5,
        'config.commercial.contingency': 6,
        'config.commercial.gst_rate': 18,
      },
    });

    const selfBuild = runCalculator({
      ...SAMPLE_30X40_INPUT,
      contractorMode: 'independent',
      applyContractorGST: false,
    });
    const base = selfBuild.budget.directConstructionBudget;
    expect(selfBuild.budget.totalProjectCost).toBe(base);

    const turnkeyNoGst = runCalculator({
      ...SAMPLE_30X40_INPUT,
      contractorMode: 'contractor',
      contractorMarginRate: 0.10,
      applyContractorGST: false,
    });
    const expectedMargin = Math.round(base * 0.10);
    const expectedSubtotal = base + expectedMargin;
    expect(turnkeyNoGst.budget.contingency).toBe(0);
    expect(turnkeyNoGst.budget.professionalFees).toBe(0);
    expect(turnkeyNoGst.budget.contractorMargin).toBe(expectedMargin);
    expect(turnkeyNoGst.budget.gstAmount).toBe(0);
    expect(turnkeyNoGst.budget.totalProjectCost).toBe(expectedSubtotal);

    const turnkeyWithGst = runCalculator({
      ...SAMPLE_30X40_INPUT,
      contractorMode: 'contractor',
      contractorMarginRate: 0.10,
      applyContractorGST: true,
    });
    const expectedGst = Math.round(expectedSubtotal * 0.18);
    expect(turnkeyWithGst.budget.contractorMargin).toBe(expectedMargin);
    expect(turnkeyWithGst.budget.gstAmount).toBe(expectedGst);
    expect(turnkeyWithGst.budget.totalProjectCost).toBe(expectedSubtotal + expectedGst);
  });

  it('2. Verifies exact illustrative base ₹39,83,714 -> ₹43,82,085 subtotal -> ₹51,70,860 incl. 18% GST', () => {
    configResolver.syncActiveConfiguration({
      versionNumber: 'v1.0.0-prod',
      source: 'POSTGRESQL',
      parameters: {
        'config.commercial.contractor_margin': 15,
        'config.commercial.professional_fees': 5,
        'config.commercial.contingency': 6,
        'config.commercial.gst_rate': 18,
      },
    });

    const baselineRun = runCalculator(SAMPLE_30X40_INPUT);
    // Scale one synthetic single-line BOQ to exact ₹39,83,714 reported base
    const syntheticBoq = [{ ...baselineRun.boq[0], amount: 3983714 }];

    const selfBudget = calculateBudget(
      { ...SAMPLE_30X40_INPUT, contractorMode: 'independent', applyContractorGST: false },
      baselineRun.area,
      syntheticBoq
    );
    expect(selfBudget.totalProjectCost).toBe(3983714);
    expect(selfBudget.contractorMargin).toBe(0);
    expect(selfBudget.gstAmount).toBe(0);

    const turnkeySubtotalBudget = calculateBudget(
      { ...SAMPLE_30X40_INPUT, contractorMode: 'contractor', contractorMarginRate: 0.10, applyContractorGST: false },
      baselineRun.area,
      syntheticBoq
    );
    expect(turnkeySubtotalBudget.contractorMargin).toBe(398371);
    expect(turnkeySubtotalBudget.totalProjectCost).toBe(4382085);

    const turnkeyGstBudget = calculateBudget(
      { ...SAMPLE_30X40_INPUT, contractorMode: 'contractor', contractorMarginRate: 0.10, applyContractorGST: true },
      baselineRun.area,
      syntheticBoq
    );
    expect(turnkeyGstBudget.contractorMargin).toBe(398371);
    expect(turnkeyGstBudget.gstAmount).toBe(788775);
    expect(turnkeyGstBudget.totalProjectCost).toBe(5170860);
  });

  it('3. Supports Self-Build and configurable Turnkey margin at 8%, 10%, and 20% with clamping', () => {
    const self = runCalculator({ ...SAMPLE_30X40_INPUT, contractorMode: 'independent' });
    const base = self.budget.directConstructionBudget;
    expect(self.budget.contractorMargin).toBe(0);
    expect(self.budget.totalProjectCost).toBe(base);

    const at8 = runCalculator({ ...SAMPLE_30X40_INPUT, contractorMode: 'contractor', contractorMarginRate: 0.08 });
    expect(at8.budget.contractorMargin).toBe(Math.round(base * 0.08));
    expect(at8.budget.totalProjectCost).toBe(base + Math.round(base * 0.08));

    const at10 = runCalculator({ ...SAMPLE_30X40_INPUT, contractorMode: 'contractor', contractorMarginRate: 0.10 });
    expect(at10.budget.contractorMargin).toBe(Math.round(base * 0.10));
    expect(at10.budget.totalProjectCost).toBe(base + Math.round(base * 0.10));

    const at20 = runCalculator({ ...SAMPLE_30X40_INPUT, contractorMode: 'contractor', contractorMarginRate: 0.20 });
    expect(at20.budget.contractorMargin).toBe(Math.round(base * 0.20));
    expect(at20.budget.totalProjectCost).toBe(base + Math.round(base * 0.20));

    // Clamping outside 8%-20% and normalizing integer percentage inputs
    const belowMin = runCalculator({ ...SAMPLE_30X40_INPUT, contractorMode: 'contractor', contractorMarginRate: 0.02 });
    expect(belowMin.budget.contractorMargin).toBe(Math.round(base * 0.08));

    const aboveMax = runCalculator({ ...SAMPLE_30X40_INPUT, contractorMode: 'contractor', contractorMarginRate: 35 });
    expect(aboveMax.budget.contractorMargin).toBe(Math.round(base * 0.20));
  });

  it('4. Switching contractor mode and GST on/off repeatedly recalculates deterministically without compounding', () => {
    const wizard = useWizardStore.getState();
    const initialTotal = useCalculationStore.getState().result.budget.totalProjectCost;
    const baseDirect = useCalculationStore.getState().result.budget.directConstructionBudget;
    expect(initialTotal).toBe(baseDirect);

    const expectedMargin = Math.round(baseDirect * 0.10);
    const expectedTurnkeySubtotal = baseDirect + expectedMargin;
    const expectedGst = Math.round(expectedTurnkeySubtotal * 0.18);
    const expectedTurnkeyWithGst = expectedTurnkeySubtotal + expectedGst;

    for (let i = 0; i < 6; i++) {
      wizard.setContractorMode('contractor', 0.10, false);
      expect(useCalculationStore.getState().result.budget.totalProjectCost).toBe(expectedTurnkeySubtotal);
      expect(useCalculationStore.getState().result.budget.gstAmount).toBe(0);

      wizard.setContractorMode('contractor', 0.10, true);
      expect(useCalculationStore.getState().result.budget.totalProjectCost).toBe(expectedTurnkeyWithGst);
      expect(useCalculationStore.getState().result.budget.gstAmount).toBe(expectedGst);

      wizard.setContractorMode('contractor', 0.10, false);
      expect(useCalculationStore.getState().result.budget.totalProjectCost).toBe(expectedTurnkeySubtotal);
      expect(useCalculationStore.getState().result.budget.gstAmount).toBe(0);

      wizard.setContractorMode('independent', 0.10, false);
      expect(useCalculationStore.getState().result.budget.totalProjectCost).toBe(baseDirect);
      expect(useCalculationStore.getState().result.budget.contractorMargin).toBe(0);
      expect(useCalculationStore.getState().result.budget.gstAmount).toBe(0);
    }

    // Preserves custom margin percentage (15%) across GST toggles and Self-Build round-trip
    wizard.setContractorMode('contractor', 0.15, true);
    const margin15 = Math.round(baseDirect * 0.15);
    const gst15 = Math.round((baseDirect + margin15) * 0.18);
    expect(useCalculationStore.getState().result.budget.totalProjectCost).toBe(baseDirect + margin15 + gst15);

    wizard.setContractorMode('independent');
    expect(useCalculationStore.getState().result.budget.totalProjectCost).toBe(baseDirect);

    wizard.setContractorMode('contractor');
    expect(useCalculationStore.getState().result.budget.contractorMargin).toBe(margin15);
  });

  it('5. Ensures Main Estimate (Step5Estimate), Right Sidebar Summary (LivePreviewPanel), BOQ, and Saved Estimates match', () => {
    // React 19 renderToStaticMarkup invokes getServerSnapshot (Zustand's initial closure state);
    // simulate client-side snapshot reads via React.useSyncExternalStore during test rendering.
    const syncStoreSpy = vi
      .spyOn(React, 'useSyncExternalStore')
      .mockImplementation((_subscribe, getSnapshot) => getSnapshot());

    try {
      useWizardStore.getState().setContractorMode('contractor', 0.10, true);
      const calcResult = useCalculationStore.getState().result;
      const { budget, boq } = calcResult;

      // 1. BOQ total strictly matches directConstructionBudget (base estimate before Turnkey margin/GST)
      const boqSum = boq.reduce((sum, item) => sum + (item.amount || 0), 0);
      expect(boqSum).toBe(budget.directConstructionBudget);

      // 2. Main estimate & right sidebar both render identical total cost and rate/sq.ft
      const formattedTotal = formatCurrency(budget.totalProjectCost);
      const numericRate = budget.costPerSqFt.toLocaleString();

      const step5Html = renderToStaticMarkup(
        React.createElement(
          MemoryRouter,
          null,
          React.createElement(Step5Estimate, { onAdjustSelections: () => {} })
        )
      );
      const sidebarHtml = renderToStaticMarkup(React.createElement(LivePreviewPanel));

      expect(step5Html).toContain(budget.totalProjectCost.toLocaleString());
      expect(sidebarHtml).toContain(formattedTotal);
      expect(step5Html).toContain(numericRate);
      expect(sidebarHtml).toContain(`About ₹${numericRate} / sq.ft`);
      expect(step5Html).toContain(formatCurrency(budget.contractorMargin));
      expect(step5Html).toContain(formatCurrency(budget.gstAmount));
      expect(sidebarHtml).toContain(formatCurrency(budget.contractorMargin + budget.gstAmount));

      // 3. Saved estimation persists delivery mode, margin rate, and GST choice
      useSavedEstimationsStore
        .getState()
        .saveCurrentEstimation('Test Turnkey 30x40', budget.totalProjectCost, calcResult.area.totalBUASqFt, budget.costPerSqFt);
      const saved = useSavedEstimationsStore.getState().savedEstimations[0];
      expect(saved.wizardState.contractorMode).toBe('contractor');
      expect(saved.wizardState.contractorMarginRate).toBe(0.10);
      expect(saved.wizardState.applyContractorGST).toBe(true);
      expect(saved.totalCost).toBe(budget.totalProjectCost);
    } finally {
      syncStoreSpy.mockRestore();
    }
  });
});
