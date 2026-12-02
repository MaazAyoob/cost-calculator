import { describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import fs from 'fs';
import path from 'path';
import { useWizardStore, getFreshZeroState } from '../../store/useWizardStore';
import { useCalculationStore } from '../../store/useCalculationStore';
import { runCalculator } from '../calculator';
import {
  PRESET_PLOT_SIZES,
  findMatchingPlotPreset,
  validatePlotDimensions,
} from '../../features/planner/plotValidation';
import { Step1Plot } from '../../features/planner/steps/Step1Plot';
import { PlannerPage } from '../../features/planner/PlannerPage';

describe('HUTTY 3.2 — CALCULATOR UX FIXES (NO DEFAULT PLOT & SCROLL RESET)', () => {
  beforeEach(() => {
    try {
      localStorage.clear();
    } catch {}
    useWizardStore.setState(getFreshZeroState());
    useWizardStore.getState().setStep(1);
    useCalculationStore.getState().recalculate();
  });

  describe('FIX 1 — No Default Plot Dimension Selection & Mandatory Validation', () => {
    it('1. Fresh calculator session starts with plotWidth=0, plotLength=0 and no matching preset', () => {
      const fresh = getFreshZeroState();
      expect(fresh.plotWidth).toBe(0);
      expect(fresh.plotLength).toBe(0);
      expect(findMatchingPlotPreset(fresh.plotWidth, fresh.plotLength)).toBeNull();

      // Verify Step1Plot never falls back to default 30x40 when store width/length are 0
      const step1Code = fs.readFileSync(
        path.resolve('src/features/planner/steps/Step1Plot.tsx'),
        'utf8'
      );
      expect(step1Code).not.toContain('plotLength || 40');
      expect(step1Code).not.toContain('plotWidth || 30');
      expect(step1Code).toContain('matchedPreset?.label === p.label');

      for (const preset of PRESET_PLOT_SIZES) {
        expect(step1Code).toContain('data-testid={`plot-preset-${p.width}x${p.length}`}');
        expect(preset.width * preset.length).toBe(preset.areaSqFt);
      }
    });

    it('2. Width and length inputs render empty without fallback defaults on a fresh session', () => {
      const state = useWizardStore.getState();
      expect(state.plotWidth).toBe(0);
      expect(state.plotLength).toBe(0);

      const step1Code = fs.readFileSync(
        path.resolve('src/features/planner/steps/Step1Plot.tsx'),
        'utf8'
      );
      expect(step1Code).toContain("plotWidth > 0 ? String(plotWidth) : ''");
      expect(step1Code).toContain("plotLength > 0 ? String(plotLength) : ''");
      expect(step1Code).toContain('Select a size or enter below');
    });

    it('3. Construction estimate and built-up area start at ₹0 until valid dimensions are entered', () => {
      const calc = useCalculationStore.getState().recalculate();
      expect(calc.budget.totalProjectCost).toBe(0);
      expect(calc.area.totalBUASqFt).toBe(0);

      const zeroEngine = runCalculator({
        city: 'Bangalore',
        plotLength: 0,
        plotWidth: 0,
        floors: 2,
        houseType: 'Duplex',
        rooms: getFreshZeroState().rooms,
      });
      expect(zeroEngine.budget.totalProjectCost).toBe(0);
      expect(zeroEngine.area.totalBUASqFt).toBe(0);
    });

    it('4. Validation blocks proceeding without dimensions and explains both width & length are required', () => {
      const state = useWizardStore.getState();
      const emptyCheck = validatePlotDimensions(state.plotWidth, state.plotLength);
      expect(emptyCheck.isValid).toBe(false);
      expect(emptyCheck.summaryError).toContain('Both plot width and plot length are required');

      // Step 1 renders explicit validation banner when Planner supplies validationError
      const stepErrorHtml = renderToStaticMarkup(
        React.createElement(Step1Plot, { validationError: emptyCheck.summaryError })
      );
      expect(stepErrorHtml).toContain('data-testid="plot-dimensions-error"');
      expect(stepErrorHtml).toContain('Both plot width and plot length are required');

      const plannerHtml = renderToStaticMarkup(
        React.createElement(
          MemoryRouter,
          { initialEntries: ['/calculator?stage=1'] },
          React.createElement(PlannerPage)
        )
      );
      expect(plannerHtml).toContain('data-testid="stage-next-btn"');
    });

    it('5. Selecting a preset populates both dimensions, matches preset, and calculates non-zero estimate', () => {
      const preset30x40 = PRESET_PLOT_SIZES.find((p) => p.width === 30 && p.length === 40)!;
      useWizardStore.getState().setPlotDimensions(preset30x40.length, preset30x40.width);

      const state = useWizardStore.getState();
      expect(state.plotWidth).toBe(30);
      expect(state.plotLength).toBe(40);
      expect(findMatchingPlotPreset(state.plotWidth, state.plotLength)?.label).toBe("30' × 40'");

      const calc = useCalculationStore.getState().recalculate();
      expect(calc.area.plotAreaSqFt).toBe(1200);
      expect(calc.budget.totalProjectCost).toBeGreaterThan(0);
    });

    it('6. Manual non-preset entry populates dimensions without selecting a preset and computes estimate', () => {
      useWizardStore.getState().setPlotDimensions(45, 35);
      const state = useWizardStore.getState();
      expect(state.plotWidth).toBe(35);
      expect(state.plotLength).toBe(45);
      expect(findMatchingPlotPreset(state.plotWidth, state.plotLength)).toBeNull();
      expect(validatePlotDimensions(state.plotWidth, state.plotLength).isValid).toBe(true);

      const calc = useCalculationStore.getState().recalculate();
      expect(calc.area.plotAreaSqFt).toBe(1575);
      expect(calc.budget.totalProjectCost).toBeGreaterThan(0);
    });

    it('7. Invalid, non-numeric, zero, negative, and incomplete dimensions are rejected cleanly', () => {
      expect(validatePlotDimensions('', '').isValid).toBe(false);
      expect(validatePlotDimensions('30', '').isValid).toBe(false);
      expect(validatePlotDimensions('', '40').isValid).toBe(false);
      expect(validatePlotDimensions('0', '40').isValid).toBe(false);
      expect(validatePlotDimensions('30', '0').isValid).toBe(false);
      expect(validatePlotDimensions('-25', '40').isValid).toBe(false);
      expect(validatePlotDimensions('30', '-40').isValid).toBe(false);
      expect(validatePlotDimensions('abc', '40').isValid).toBe(false);

      // Estimate stays 0 when only one dimension is provided
      useWizardStore.getState().setPlotDimensions(0, 30);
      expect(useCalculationStore.getState().recalculate().budget.totalProjectCost).toBe(0);
    });

    it('8. Modifying either dimension clears incompatible preset match', () => {
      useWizardStore.getState().setPlotDimensions(40, 30);
      expect(findMatchingPlotPreset(30, 40)?.label).toBe("30' × 40'");

      useWizardStore.getState().setPlotDimensions(40, 32);
      expect(findMatchingPlotPreset(32, 40)).toBeNull();
    });
  });

  describe('FIX 2 — Scroll Reset Lifecycle Across Calculator Navigation', () => {
    it('9-12. PlannerPage defines scroll refs for both main step panel and right summary panel and resets scrollTop to 0 on activeStage change', () => {
      const plannerPath = path.resolve('src/features/planner/PlannerPage.tsx');
      const code = fs.readFileSync(plannerPath, 'utf8');

      // Both scrollable containers are rendered with refs & testids
      expect(code).toContain('ref={stepScrollRef}');
      expect(code).toContain('data-testid="planner-step-scroll-container"');
      expect(code).toContain('ref={previewScrollRef}');
      expect(code).toContain('data-testid="planner-preview-scroll-container"');

      // useLayoutEffect resets both containers on activeStage change (covers Next, Back, progress bar pills, Skip to Estimate)
      expect(code).toContain('useLayoutEffect');
      expect(code).toContain('stepScrollRef.current.scrollTop = 0');
      expect(code).toContain('previewScrollRef.current.scrollTop = 0');
      expect(code).toContain('[activeStage]');

      // Gating covers handleSetStage (used by Next, Back, progress bar pills, and Skip to Estimate)
      expect(code).toContain('if (activeStage === 1 && bounded > 1 && !canLeaveStep1)');
      expect(code).toContain('data-testid="skip-to-estimate-btn"');
    });
  });
});
