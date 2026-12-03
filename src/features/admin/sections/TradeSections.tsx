// ============================================================
// ADMIN CONTROL CENTER — TRADE SECTIONS (CONSTRUCTION & SERVICES)
// Clean card-based editors for all construction disciplines with
// Basic / Advanced filtering and plain construction language
// ============================================================

import React, { useState } from 'react';
import { Card, CardContent } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { useAdminStore, AdminTab } from '../../../store/useAdminStore';
import {
  Hammer,
  Layers,
  Paintbrush,
  Droplets,
  Zap,
  Shield,
  Percent,
  CheckCircle2,
  AlertTriangle,
  Info,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Coins,
  Wrench,
  Sliders,
  Eye,
  SlidersHorizontal,
  FileText
} from 'lucide-react';
import { formatCurrency } from '../../../utils/cn';

interface TradeSectionProps {
  sectionId: AdminTab;
}

export const TradeSections: React.FC<TradeSectionProps> = ({ sectionId }) => {
  const {
    adminViewMode,
    draftParameters,
    updateDraftParameter,
    rates,
    overrides,
    saveOverride
  } = useAdminStore();

  // ────────────────────────────────────────────────────────────
  // 1. WALLS & MASONRY (Section 9)
  // ────────────────────────────────────────────────────────────
  if (sectionId === 'walls-masonry' || sectionId === 'masonry') {
    const wallHeight = draftParameters['config.structure.wall_height_ft'] ?? 10.0;
    const extWallThickness = draftParameters['config.masonry.external_wall_thickness_m'] ?? 0.15;
    const intWallThickness = draftParameters['config.masonry.internal_wall_thickness_m'] ?? 0.10;
    const masonryWastage = draftParameters['config.wastage.masonry'] ?? 5.0;
    const masonryType = draftParameters['config.masonry.type'] ?? 'AAC_BLOCK';

    return (
      <div className="space-y-6">
        <div className="bg-white p-5 rounded-2xl border border-[#E5E7EB] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[11px] font-bold mb-1">
              <Layers className="w-3.5 h-3.5 text-amber-700" />
              <span>Construction: Walls & Masonry</span>
            </div>
            <h2 className="text-xl font-bold text-[#18211E] font-heading">
              Walls & Masonry Parameters
            </h2>
            <p className="text-xs text-[#707873] mt-0.5">
              Wall heights, thickness standards, block specifications, and opening deductions.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl">
            Standard Height: {wallHeight} ft
          </span>
        </div>

        {/* What Does This Affect? */}
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 text-xs">
          <div className="flex items-center gap-2 font-bold text-amber-900 mb-1.5">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>What do these wall settings affect?</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-slate-700">
            <p>
              <strong className="text-amber-800 font-semibold">✓ Affects:</strong> Wall masonry block counts, joint mortar, 2-coat internal/external plaster, and wall paint area.
            </p>
            <p>
              <strong className="text-[#707873] font-semibold">✗ Does not affect:</strong> Floor built-up area (BUA) or structural steel thumb rules.
            </p>
          </div>
        </div>

        {/* Basic Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Wall Height */}
          <Card className="border border-[#E5E7EB] bg-white">
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#18211E] flex items-center gap-1.5">
                  <span>Standard Wall Height</span>
                  <span className="text-slate-400 cursor-help" title="Clear floor-to-ceiling vertical height used when calculating wall surface area, blockwork, plaster, and paint.">
                    <HelpCircle className="w-3.5 h-3.5" />
                  </span>
                </label>
                <span className="text-xs font-mono font-bold text-[#1B3D34]">{wallHeight} ft</span>
              </div>
              <p className="text-[11px] text-[#707873]">
                Default residential clear height (NBC 2016 recommendation is 10 ft).
              </p>
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="range"
                  min="9.0"
                  max="14.0"
                  step="0.5"
                  value={wallHeight}
                  onChange={(e) => updateDraftParameter('config.structure.wall_height_ft', Number(e.target.value))}
                  className="w-full accent-[#1B3D34] cursor-pointer"
                />
                <div className="flex items-center gap-1 shrink-0">
                  <input
                    type="number"
                    step="0.5"
                    min="9.0"
                    max="14.0"
                    value={wallHeight}
                    onChange={(e) => updateDraftParameter('config.structure.wall_height_ft', Number(e.target.value))}
                    className="w-16 px-2 py-1 text-xs font-bold border border-[#E5E7EB] rounded-lg text-right"
                  />
                  <span className="text-xs text-[#707873]">ft</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Masonry Material Type */}
          <Card className="border border-[#E5E7EB] bg-white">
            <CardContent className="p-5 space-y-2">
              <label className="text-xs font-bold text-[#18211E] block">Primary Masonry Type</label>
              <p className="text-[11px] text-[#707873]">
                Select block material used for external envelope and internal partition walls.
              </p>
              <select
                value={masonryType}
                onChange={(e) => updateDraftParameter('config.masonry.type', e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold border border-[#E5E7EB] rounded-xl bg-slate-50/50 mt-2"
              >
                <option value="AAC_BLOCK">Autoclaved Aerated Concrete (AAC Block 150mm)</option>
                <option value="CONCRETE_BLOCK">Solid Concrete Block (6" / 150mm)</option>
                <option value="RED_BRICK">Wire-cut Table Mould Red Clay Bricks</option>
              </select>
            </CardContent>
          </Card>
        </div>

        {/* Advanced Controls */}
        {adminViewMode === 'ADVANCED' && (
          <Card className="border border-[#E5E7EB] bg-white">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-xs font-bold text-[#18211E] uppercase tracking-wider">
                  Advanced Wall Thicknesses & Wastage Allowances
                </h3>
                <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                  Advanced
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">External Wall Thickness</label>
                  <select
                    value={extWallThickness.toString()}
                    onChange={(e) => updateDraftParameter('config.masonry.external_wall_thickness_m', Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg bg-white"
                  >
                    <option value="0.15">6 inches (150 mm) — Standard External</option>
                    <option value="0.20">8 inches (200 mm) — Heavy Envelope</option>
                    <option value="0.23">9 inches (230 mm) — Red Brick 1-Brick Wall</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Internal Wall Thickness</label>
                  <select
                    value={intWallThickness.toString()}
                    onChange={(e) => updateDraftParameter('config.masonry.internal_wall_thickness_m', Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg bg-white"
                  >
                    <option value="0.10">4 inches (100 mm) — Standard Partition</option>
                    <option value="0.115">4.5 inches (115 mm) — Half-Brick Wall</option>
                    <option value="0.15">6 inches (150 mm) — Robust Partition</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Cutting & Breakage Wastage</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="2"
                      max="15"
                      value={masonryWastage}
                      onChange={(e) => updateDraftParameter('config.wastage.masonry', Number(e.target.value))}
                      className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg"
                    />
                    <span className="text-xs text-[#707873]">%</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // ────────────────────────────────────────────────────────────
  // ────────────────────────────────────────────────────────────
  // 2. RCC & STRUCTURE (Section 10)
  // ────────────────────────────────────────────────────────────
  if (sectionId === 'rcc-structure' || sectionId === 'structure-rcc') {
    const concreteMethod = draftParameters['config.rcc.concrete_calculation_method'] ?? 'BUA_FACTOR';
    const concreteFactor = draftParameters['config.rcc.concrete_factor_cum_sqft'] ?? 0.052;
    const footingMethod = draftParameters['config.rcc.footing_method'] ?? 'PERCENTAGE';
    const footingAlloc = draftParameters['config.rcc.footing_allocation_pct'] ?? 22.0;
    const columnAlloc = draftParameters['config.rcc.column_allocation_pct'] ?? 18.0;
    const slabAlloc = draftParameters['config.rcc.slab_allocation_pct'] ?? 52.0;
    const minFooting = draftParameters['config.rcc.min_footing_concrete_cum'] ?? 5.0;
    const minColumn = draftParameters['config.rcc.min_column_concrete_cum'] ?? 3.0;
    const minSlab = draftParameters['config.rcc.min_slab_concrete_cum'] ?? 8.0;

    const steelBase = draftParameters['config.rcc.steel_base_factor_kg_sqft'] ?? 2.80;
    const steelFloorIncr = draftParameters['config.rcc.steel_additional_floor_factor'] ?? 0.20;
    const cementFactor = draftParameters['config.material.cement_bags_per_sqft'] ?? 0.40;
    const mSandFactor = draftParameters['config.material.m_sand_cft_per_sqft'] ?? 0.60;
    const pSandFactor = draftParameters['config.material.p_sand_cft_per_sqft'] ?? 0.60;
    const aggFactor = draftParameters['config.material.coarse_aggregate_cft_per_sqft'] ?? 1.35;
    const steelWastage = draftParameters['config.wastage.steel'] ?? 4.0;

    return (
      <div className="space-y-6">
        <div className="bg-white p-5 rounded-2xl border border-[#E5E7EB] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-[11px] font-bold mb-1">
              <Hammer className="w-3.5 h-3.5 text-blue-700" />
              <span>Construction: RCC & Structural Frame</span>
            </div>
            <h2 className="text-xl font-bold text-[#18211E] font-heading">
              RCC & Structural Frame Parameters
            </h2>
            <p className="text-xs text-[#707873] mt-0.5">
              Concrete volume calculation methodology, component allocations (footing, column, slab), and rebar parameters.
            </p>
          </div>
          <span className="text-xs font-bold text-blue-800 bg-blue-100 px-3 py-1.5 rounded-xl">
            Concrete Factor: {concreteFactor} m³/sq.ft
          </span>
        </div>

        {/* Rate vs Calculation Method Visual Distinction (Section 16) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-purple-50/70 border border-purple-200 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-purple-200 text-purple-900 font-mono font-bold text-[10px]">
                CALCULATION METHOD
              </span>
              <span className="text-purple-950 font-semibold">Drives Physical Quantities (m³, kg, bags)</span>
            </div>
            <span className="text-[11px] text-purple-700 font-medium">Configurable below</span>
          </div>

          <div className="p-3 bg-slate-50 border border-[#E5E7EB] rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-slate-200 text-[#18211E] font-mono font-bold text-[10px]">
                PRICE / RATE
              </span>
              <span className="text-[#18211E] font-semibold">Drives ₹ Costs (Unit Rates Only)</span>
            </div>
            <span className="text-[11px] text-[#707873] font-medium">Managed in Material Prices</span>
          </div>
        </div>

        {/* What Does This Affect? (Section 9) */}
        <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 text-xs">
          <div className="flex items-center gap-2 font-bold text-blue-900 mb-1.5">
            <Info className="w-4 h-4 text-blue-700 shrink-0" />
            <span>WHAT DOES THIS AFFECT?</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-slate-700">
            <div>
              <p className="font-semibold text-blue-900 mb-1">✓ AFFECTED:</p>
              <ul className="space-y-0.5 text-blue-950 pl-2">
                <li>• Footing concrete, column concrete, and slab/beam concrete (m³)</li>
                <li>• RCC Concrete Total and structural envelope volume</li>
                <li>• Reinforcement steel rebar tonnes and shuttering formwork</li>
                <li>• Foundation, Plinth, and RCC Structure BOQ items</li>
                <li>• Concrete material costs, labour costs, and total project budget</li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-[#707873] mb-1">○ NOT AFFECTED:</p>
              <ul className="space-y-0.5 text-[#707873] pl-2">
                <li>• Built-up area (BUA) and setback geometry</li>
                <li>• Wall area and AAC block counts</li>
                <li>• Flooring tiles, interior paint, or plumbing fixtures</li>
              </ul>
            </div>
          </div>
        </div>

        {/* ── CONCRETE CALCULATION METHODOLOGY (Section 3: BASIC MODE) ── */}
        <div className="bg-white p-5 rounded-2xl border border-[#E5E7EB] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#18211E] font-heading">
                Structural Concrete Methodology & Component Allocations
              </h3>
              <p className="text-xs text-[#707873]">
                Configure how total RCC concrete is sized and apportioned between footings, columns, and slabs.
              </p>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
              BASIC CONTROLS
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {/* Concrete Calculation Method */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Concrete Calculation Method
              </label>
              <select
                value={concreteMethod}
                onChange={(e) => updateDraftParameter('config.rcc.concrete_calculation_method', e.target.value)}
                className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg bg-slate-50 hover:bg-slate-100"
              >
                <option value="BUA_FACTOR">BUA × Factor (Standard Production)</option>
                <option value="GEOMETRY_GRID">Structural Grid & Geometry Based</option>
                <option value="MANUAL">Manual Quantity Specified</option>
              </select>
            </div>

            {/* Concrete Factor */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Concrete Factor
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="0.002"
                  min="0.03"
                  max="0.10"
                  value={concreteFactor}
                  onChange={(e) => updateDraftParameter('config.rcc.concrete_factor_cum_sqft', Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg"
                />
                <span className="text-xs text-[#707873] whitespace-nowrap">m³/sq.ft</span>
              </div>
            </div>

            {/* Footing Method */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Footing Method
              </label>
              <select
                value={footingMethod}
                onChange={(e) => updateDraftParameter('config.rcc.footing_method', e.target.value)}
                className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg bg-slate-50 hover:bg-slate-100"
              >
                <option value="PERCENTAGE">Percentage of structural concrete</option>
                <option value="GEOMETRY">Grid geometry (Footing pits L×W×D)</option>
              </select>
            </div>

            {/* Footing Allocation % */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Footing Allocation
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="1"
                  min="5"
                  max="45"
                  value={footingAlloc}
                  onChange={(e) => updateDraftParameter('config.rcc.footing_allocation_pct', Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg"
                />
                <span className="text-xs text-[#707873]">%</span>
              </div>
            </div>

            {/* Column Allocation % */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Column Allocation
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="1"
                  min="5"
                  max="40"
                  value={columnAlloc}
                  onChange={(e) => updateDraftParameter('config.rcc.column_allocation_pct', Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg"
                />
                <span className="text-xs text-[#707873]">%</span>
              </div>
            </div>

            {/* Slab & Beam Allocation % */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Slab & Beam Allocation
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="1"
                  min="25"
                  max="75"
                  value={slabAlloc}
                  onChange={(e) => updateDraftParameter('config.rcc.slab_allocation_pct', Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg"
                />
                <span className="text-xs text-[#707873]">%</span>
              </div>
            </div>

            {/* Minimum Footing Concrete */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Minimum Footing Concrete
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="50"
                  value={minFooting}
                  onChange={(e) => updateDraftParameter('config.rcc.min_footing_concrete_cum', Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg"
                />
                <span className="text-xs text-[#707873]">m³</span>
              </div>
            </div>

            {/* Minimum Column Concrete */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Minimum Column Concrete
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="50"
                  value={minColumn}
                  onChange={(e) => updateDraftParameter('config.rcc.min_column_concrete_cum', Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg"
                />
                <span className="text-xs text-[#707873]">m³</span>
              </div>
            </div>

            {/* Minimum Slab Concrete */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Minimum Slab Concrete
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="100"
                  value={minSlab}
                  onChange={(e) => updateDraftParameter('config.rcc.min_slab_concrete_cum', Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg"
                />
                <span className="text-xs text-[#707873]">m³</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── ADVANCED MODE VISUAL FORMULAS (Section 4: ADVANCED MODE) ── */}
        {adminViewMode === 'ADVANCED' && (
          <div className="bg-slate-900 p-5 rounded-2xl text-white space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400">
                  ADVANCED MODE
                </span>
                <h3 className="text-sm font-bold text-white mt-0.5">
                  Calculation Formula Flow (Visual AST)
                </h3>
              </div>
              <span className="text-xs text-slate-400">
                Controlled AST Engine • Zero arbitrary code execution
              </span>
            </div>

            <div className="space-y-3 text-xs">
              {/* Formula 1: Structural Concrete */}
              <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 space-y-2">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">
                  STRUCTURAL CONCRETE
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-blue-900 text-blue-200 font-mono font-bold">
                    [ BUA ]
                  </span>
                  <span className="text-slate-400 font-bold">×</span>
                  <span className="px-2.5 py-1 rounded bg-amber-900 text-amber-200 font-mono font-bold">
                    [ Concrete Factor ({concreteFactor}) ]
                  </span>
                  <span className="text-slate-400 font-bold">=</span>
                  <span className="px-2.5 py-1 rounded bg-emerald-900 text-emerald-200 font-mono font-bold">
                    [ Structural Concrete (m³) ]
                  </span>
                </div>
              </div>

              {/* Formula 2: Footing */}
              <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 space-y-2">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">
                  FOOTING CONCRETE
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-emerald-900 text-emerald-200 font-mono font-bold">
                    [ Structural Concrete ]
                  </span>
                  <span className="text-slate-400 font-bold">×</span>
                  <span className="px-2.5 py-1 rounded bg-amber-900 text-amber-200 font-mono font-bold">
                    [ Footing Allocation ({footingAlloc}%) ]
                  </span>
                  <span className="text-slate-400 font-medium text-[11px] px-1">
                    with minimum: [ {minFooting} m³ ]
                  </span>
                  <span className="text-slate-400 font-bold">=</span>
                  <span className="px-2.5 py-1 rounded bg-emerald-900 text-emerald-200 font-mono font-bold">
                    [ Footing Concrete (m³) ]
                  </span>
                </div>
              </div>

              {/* Formula 3: Column */}
              <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 space-y-2">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">
                  COLUMN CONCRETE
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-emerald-900 text-emerald-200 font-mono font-bold">
                    [ Structural Concrete ]
                  </span>
                  <span className="text-slate-400 font-bold">×</span>
                  <span className="px-2.5 py-1 rounded bg-amber-900 text-amber-200 font-mono font-bold">
                    [ Column Allocation ({columnAlloc}%) ]
                  </span>
                  <span className="text-slate-400 font-medium text-[11px] px-1">
                    with minimum: [ {minColumn} m³ ]
                  </span>
                  <span className="text-slate-400 font-bold">=</span>
                  <span className="px-2.5 py-1 rounded bg-emerald-900 text-emerald-200 font-mono font-bold">
                    [ Column Concrete (m³) ]
                  </span>
                </div>
              </div>

              {/* Formula 4: Slab */}
              <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 space-y-2">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">
                  SLAB & BEAM CONCRETE
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-emerald-900 text-emerald-200 font-mono font-bold">
                    [ Structural Concrete ]
                  </span>
                  <span className="text-slate-400 font-bold">×</span>
                  <span className="px-2.5 py-1 rounded bg-amber-900 text-amber-200 font-mono font-bold">
                    [ Slab Allocation ({slabAlloc}%) ]
                  </span>
                  <span className="text-slate-400 font-medium text-[11px] px-1">
                    with minimum: [ {minSlab} m³ ]
                  </span>
                  <span className="text-slate-400 font-bold">=</span>
                  <span className="px-2.5 py-1 rounded bg-emerald-900 text-emerald-200 font-mono font-bold">
                    [ Slab Concrete (m³) ]
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Basic Primary Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Steel Base Factor */}
          <Card className="border border-[#E5E7EB] bg-white">
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#18211E] flex items-center gap-1.5">
                  <span>Steel Quantity Factor (Ground Floor)</span>
                  <span className="text-slate-400 cursor-help" title="Estimated steel reinforcement quantity per square foot of built-up area for the ground level structure.">
                    <HelpCircle className="w-3.5 h-3.5" />
                  </span>
                </label>
                <span className="text-xs font-mono font-bold text-[#1B3D34]">{steelBase} kg/sq.ft</span>
              </div>
              <p className="text-[11px] text-[#707873]">
                Baseline structural steel for ground floor frame (IS 456 standard: 2.80 kg/sq.ft).
              </p>
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="range"
                  min="2.2"
                  max="4.5"
                  step="0.1"
                  value={steelBase}
                  onChange={(e) => updateDraftParameter('config.rcc.steel_base_factor_kg_sqft', Number(e.target.value))}
                  className="w-full accent-[#1B3D34] cursor-pointer"
                />
                <input
                  type="number"
                  step="0.05"
                  min="2.0"
                  max="5.0"
                  value={steelBase}
                  onChange={(e) => updateDraftParameter('config.rcc.steel_base_factor_kg_sqft', Number(e.target.value))}
                  className="w-16 px-2 py-1 text-xs font-bold border border-[#E5E7EB] rounded-lg text-right"
                />
              </div>
            </CardContent>
          </Card>

          {/* Cement Consumption */}
          <Card className="border border-[#E5E7EB] bg-white">
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#18211E] flex items-center gap-1.5">
                  <span>Overall Cement Factor</span>
                  <span className="text-slate-400 cursor-help" title="Total structural cement bags estimated per square foot of built-up area across all concrete works.">
                    <HelpCircle className="w-3.5 h-3.5" />
                  </span>
                </label>
                <span className="text-xs font-mono font-bold text-[#1B3D34]">{cementFactor} bags/sq.ft</span>
              </div>
              <p className="text-[11px] text-[#707873]">
                Total cement bags per sq.ft of BUA (CPWD works manual thumb rule: 0.40 bags/sq.ft).
              </p>
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="range"
                  min="0.30"
                  max="0.55"
                  step="0.01"
                  value={cementFactor}
                  onChange={(e) => updateDraftParameter('config.material.cement_bags_per_sqft', Number(e.target.value))}
                  className="w-full accent-[#1B3D34] cursor-pointer"
                />
                <input
                  type="number"
                  step="0.01"
                  min="0.25"
                  max="0.60"
                  value={cementFactor}
                  onChange={(e) => updateDraftParameter('config.material.cement_bags_per_sqft', Number(e.target.value))}
                  className="w-16 px-2 py-1 text-xs font-bold border border-[#E5E7EB] rounded-lg text-right"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Advanced Concrete Aggregates */}
        {adminViewMode === 'ADVANCED' && (
          <Card className="border border-[#E5E7EB] bg-white">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-xs font-bold text-[#18211E] uppercase tracking-wider">
                  Upper Floor Steel Increments & Concrete Aggregates
                </h3>
                <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                  Advanced
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-1">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Upper Floor Increment</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.05"
                      min="0.1"
                      max="0.5"
                      value={steelFloorIncr}
                      onChange={(e) => updateDraftParameter('config.rcc.steel_additional_floor_factor', Number(e.target.value))}
                      className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg"
                    />
                    <span className="text-[10px] text-slate-400">kg/flr</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">M-Sand (Concrete)</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.05"
                      min="0.45"
                      max="0.85"
                      value={mSandFactor}
                      onChange={(e) => updateDraftParameter('config.material.m_sand_cft_per_sqft', Number(e.target.value))}
                      className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg"
                    />
                    <span className="text-[10px] text-slate-400">CFT/sqft</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">P-Sand (Plaster)</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.05"
                      min="0.45"
                      max="0.85"
                      value={pSandFactor}
                      onChange={(e) => updateDraftParameter('config.material.p_sand_cft_per_sqft', Number(e.target.value))}
                      className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg"
                    />
                    <span className="text-[10px] text-slate-400">CFT/sqft</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Coarse Aggregate (20mm)</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.05"
                      min="1.0"
                      max="1.8"
                      value={aggFactor}
                      onChange={(e) => updateDraftParameter('config.material.coarse_aggregate_cft_per_sqft', Number(e.target.value))}
                      className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg"
                    />
                    <span className="text-[10px] text-slate-400">CFT/sqft</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // ────────────────────────────────────────────────────────────
  // 3. PAINT & FINISHES (Section 13) WITH 45 vs 60 WARNING
  // ────────────────────────────────────────────────────────────
  if (sectionId === 'paint-finishes' || sectionId === 'paint') {
    const interiorCoverage = draftParameters['config.paint.interior_coverage_sqft_per_litre'] ?? 45.0;
    const exteriorCoverage = draftParameters['config.paint.exterior_coverage_sqft_per_litre'] ?? 60.0;
    const paintCoats = draftParameters['config.paint.interior_coats'] ?? 2;
    const paintWastage = draftParameters['config.wastage.paint'] ?? 10.0;
    const puttyConsumption = draftParameters['config.paint.putty_kg_per_sqft'] ?? 0.55;

    return (
      <div className="space-y-6">
        <div className="bg-white p-5 rounded-2xl border border-[#E5E7EB] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-800 text-[11px] font-bold mb-1">
              <Paintbrush className="w-3.5 h-3.5 text-purple-700" />
              <span>Finishes: Paint & Plaster</span>
            </div>
            <h2 className="text-xl font-bold text-[#18211E] font-heading">
              Paint & Finishes Parameters
            </h2>
            <p className="text-xs text-[#707873] mt-0.5">
              Interior and exterior paint spread rates, putty coats, and cutting allowances.
            </p>
          </div>
        </div>

        {/* ── CRITICAL CONFLICT WARNING (Section 13) ── */}
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 flex items-start gap-3 shadow-xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-amber-900">
              Please confirm the approved interior paint coverage.
            </h4>
            <p className="text-xs text-amber-800">
              The standard residential benchmark specifies <strong>45 sq.ft / Litre</strong> (2 coats over putty), whereas some high-spread luxury emulsions advertise <strong>60 sq.ft / Litre</strong>. Please review and confirm your company standard below.
            </p>
          </div>
        </div>

        {/* Core Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Interior Paint Coverage */}
          <Card className="border border-[#E5E7EB] bg-white">
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#18211E] flex items-center gap-1.5">
                  <span>Interior Paint Coverage</span>
                  <span className="text-slate-400 cursor-help" title="Square feet of wall covered per litre of interior paint for 2 coats.">
                    <HelpCircle className="w-3.5 h-3.5" />
                  </span>
                </label>
                <span className="text-xs font-mono font-bold text-[#1B3D34]">
                  {interiorCoverage} sq.ft/L
                </span>
              </div>
              <p className="text-[11px] text-[#707873]">
                Approved interior emulsion spread rate.
              </p>
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="range"
                  min="35"
                  max="70"
                  step="5"
                  value={interiorCoverage}
                  onChange={(e) => updateDraftParameter('config.paint.interior_coverage_sqft_per_litre', Number(e.target.value))}
                  className="w-full accent-[#1B3D34] cursor-pointer"
                />
                <input
                  type="number"
                  min="30"
                  max="80"
                  value={interiorCoverage}
                  onChange={(e) => updateDraftParameter('config.paint.interior_coverage_sqft_per_litre', Number(e.target.value))}
                  className="w-16 px-2 py-1 text-xs font-bold border border-[#E5E7EB] rounded-lg text-right"
                />
              </div>
            </CardContent>
          </Card>

          {/* Exterior Paint Coverage */}
          <Card className="border border-[#E5E7EB] bg-white">
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#18211E] flex items-center gap-1.5">
                  <span>Exterior Weatherproof Coverage</span>
                  <span className="text-slate-400 cursor-help" title="Square feet covered per litre of exterior weatherproof emulsion.">
                    <HelpCircle className="w-3.5 h-3.5" />
                  </span>
                </label>
                <span className="text-xs font-mono font-bold text-[#1B3D34]">
                  {exteriorCoverage} sq.ft/L
                </span>
              </div>
              <p className="text-[11px] text-[#707873]">
                Exterior acrylic weatherproof paint (Standard: 60 sq.ft/L).
              </p>
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="range"
                  min="45"
                  max="80"
                  step="5"
                  value={exteriorCoverage}
                  onChange={(e) => updateDraftParameter('config.paint.exterior_coverage_sqft_per_litre', Number(e.target.value))}
                  className="w-full accent-[#1B3D34] cursor-pointer"
                />
                <input
                  type="number"
                  min="40"
                  max="90"
                  value={exteriorCoverage}
                  onChange={(e) => updateDraftParameter('config.paint.exterior_coverage_sqft_per_litre', Number(e.target.value))}
                  className="w-16 px-2 py-1 text-xs font-bold border border-[#E5E7EB] rounded-lg text-right"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Advanced Coats and Wastage */}
        {adminViewMode === 'ADVANCED' && (
          <Card className="border border-[#E5E7EB] bg-white">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-xs font-bold text-[#18211E] uppercase tracking-wider">
                  Putty Consumption & Number of Coats
                </h3>
                <span className="text-[11px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                  Advanced
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Wall Putty Consumption</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.05"
                      min="0.3"
                      max="1.0"
                      value={puttyConsumption}
                      onChange={(e) => updateDraftParameter('config.paint.putty_kg_per_sqft', Number(e.target.value))}
                      className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg"
                    />
                    <span className="text-xs text-[#707873]">kg/sqft</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Paint Coats</label>
                  <select
                    value={paintCoats}
                    onChange={(e) => updateDraftParameter('config.paint.interior_coats', Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg bg-white"
                  >
                    <option value="1">1 Coat (Primer/Touch-up)</option>
                    <option value="2">2 Coats (Standard Finish)</option>
                    <option value="3">3 Coats (High Sheen Luxury)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Paint Wastage & Spillage</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="5"
                      max="20"
                      value={paintWastage}
                      onChange={(e) => updateDraftParameter('config.wastage.paint', Number(e.target.value))}
                      className="w-full px-3 py-1.5 text-xs font-bold border border-[#E5E7EB] rounded-lg"
                    />
                    <span className="text-xs text-[#707873]">%</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // ────────────────────────────────────────────────────────────
  // 4. COMMERCIAL & TAX (Section 23)
  // ────────────────────────────────────────────────────────────
  if (sectionId === 'commercial-tax' || sectionId === 'commercial') {
    const marginPct = (draftParameters['config.commercial.contractor_margin'] ?? 0.15) * 100;
    const gstPct = (draftParameters['config.commercial.gst_rate'] ?? 0.18) * 100;
    const contingencyPct = (draftParameters['config.commercial.contingency'] ?? 0.0) * 100;
    const profFeesPct = (draftParameters['config.commercial.professional_fees'] ?? 0.0) * 100;

    const gstEnabled = draftParameters['config.commercial.gst_enabled'] ?? true;
    const marginEnabled = draftParameters['config.commercial.margin_enabled'] ?? true;

    return (
      <div className="space-y-6">
        <div className="bg-white p-5 rounded-2xl border border-[#E5E7EB] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold mb-1">
              <Percent className="w-3.5 h-3.5 text-emerald-700" />
              <span>Pricing: Commercial & Tax</span>
            </div>
            <h2 className="text-xl font-bold text-[#18211E] font-heading">
              Commercial Margins & Tax Configuration
            </h2>
            <p className="text-xs text-[#707873] mt-0.5">
              Contractor execution margins, professional design fees, contingency reserves, and GST tax rules.
            </p>
          </div>
        </div>

        {/* What Does This Affect? */}
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 text-xs">
          <div className="flex items-center gap-2 font-bold text-emerald-900 mb-1.5">
            <Info className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Commercial Invariance Rule</span>
          </div>
          <p className="text-slate-700">
            Changing contractor margin, contingency, or GST rates <strong>strictly modifies final commercial costs</strong> and will <strong>NEVER alter physical material quantities</strong> (steel tonnes, cement bags, sand CFT remain exactly unchanged).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Contractor Margin */}
          <Card className="border border-[#E5E7EB] bg-white">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={marginEnabled}
                    onChange={(e) => updateDraftParameter('config.commercial.margin_enabled', e.target.checked)}
                    className="rounded text-[#1B3D34] accent-[#1B3D34]"
                  />
                  <label className="text-xs font-bold text-[#18211E]">Contractor Execution Margin</label>
                </div>
                <span className="text-xs font-mono font-bold text-[#1B3D34]">{marginPct}%</span>
              </div>
              <p className="text-[11px] text-[#707873]">
                General contractor overhead and execution margin applied on net cost.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <input
                  type="range"
                  min="0"
                  max="30"
                  step="1"
                  disabled={!marginEnabled}
                  value={marginPct}
                  onChange={(e) => updateDraftParameter('config.commercial.contractor_margin', Number(e.target.value) / 100)}
                  className="w-full accent-[#1B3D34] cursor-pointer"
                />
                <div className="flex items-center gap-1 shrink-0">
                  <input
                    type="number"
                    min="0"
                    max="30"
                    disabled={!marginEnabled}
                    value={marginPct}
                    onChange={(e) => updateDraftParameter('config.commercial.contractor_margin', Number(e.target.value) / 100)}
                    className="w-16 px-2 py-1 text-xs font-bold border border-[#E5E7EB] rounded-lg text-right"
                  />
                  <span className="text-xs text-[#707873]">%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Works Contract GST */}
          <Card className="border border-[#E5E7EB] bg-white">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={gstEnabled}
                    onChange={(e) => updateDraftParameter('config.commercial.gst_enabled', e.target.checked)}
                    className="rounded text-[#1B3D34] accent-[#1B3D34]"
                  />
                  <label className="text-xs font-bold text-[#18211E]">Works Contract GST</label>
                </div>
                <span className="text-xs font-mono font-bold text-[#1B3D34]">{gstPct}%</span>
              </div>
              <p className="text-[11px] text-[#707873]">
                Government Works Contract GST (statutory rate: 18%).
              </p>
              <div className="flex items-center gap-3 pt-1">
                <input
                  type="range"
                  min="0"
                  max="28"
                  step="1"
                  disabled={!gstEnabled}
                  value={gstPct}
                  onChange={(e) => updateDraftParameter('config.commercial.gst_rate', Number(e.target.value) / 100)}
                  className="w-full accent-[#1B3D34] cursor-pointer"
                />
                <div className="flex items-center gap-1 shrink-0">
                  <input
                    type="number"
                    min="0"
                    max="28"
                    disabled={!gstEnabled}
                    value={gstPct}
                    onChange={(e) => updateDraftParameter('config.commercial.gst_rate', (Number(e.target.value) || 0) / 100)}
                    className="w-16 px-2 py-1 text-xs font-bold border border-[#E5E7EB] rounded-lg text-right"
                  />
                  <span className="text-xs text-[#707873]">%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // ────────────────────────────────────────────────────────────
  // 5. DEFAULT FALLBACK: TRADE PARAMETER CARD
  // ────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-[#E5E7EB] shadow-xs flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#18211E] font-heading capitalize">
            {sectionId.replace(/-/g, ' ')}
          </h2>
          <p className="text-xs text-[#707873] mt-0.5">
            Client-friendly construction settings and rates.
          </p>
        </div>
        <span className="text-xs font-bold text-[#707873] bg-slate-100 px-3 py-1.5 rounded-xl">
          Active Configuration
        </span>
      </div>

      <Card className="border border-[#E5E7EB] bg-white">
        <CardContent className="p-5 space-y-3 text-xs text-[#707873]">
          <p>
            All assumptions and benchmarks in this trade are resolved dynamically through the single source of truth configuration resolver.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
