import React from 'react';
import { Document, Page, Text, View, StyleSheet, Svg, Rect, Line, G, Path } from '@react-pdf/renderer';
import { CalculationResult } from '../../calculation-engine/types';
import { formatUnitLabel } from '../../calculation-engine/data/units';
import {
  evaluatePlotSetbackDetails,
  evaluateBuildingHeight,
  getCityPlanningLimits,
} from '../../calculation-engine/data/setbackRules';
import { ensurePdfFontsRegistered } from './pdfFonts';

const PDF_FONT = ensurePdfFontsRegistered();

// ─────────────────────────────────────────────────────────────
// HUTTY RESIDENTIAL ARCHITECTURAL EDITORIAL DESIGN SYSTEM
// Brand tokens: Deep Forest (#183B32), Charcoal (#18211E), Terracotta (#C66B4E)
// ─────────────────────────────────────────────────────────────
const C = {
  forest: '#183B32',
  forestLt: '#2B5E50',
  terracotta: '#C66B4E',
  terracottaDark: '#A5543A',
  amber: '#D97706',
  amberBg: '#FEF5E7',
  amberBorder: '#F1D19C',
  charcoal: '#18211E',
  titleDark: '#18211E',
  grey: '#4A5550',
  greyLt: '#5C6964',
  border: '#E2E6E2',
  borderDark: '#CDD4CF',
  bgAlt: '#F8F8F6',
  bgPage: '#FFFFFF',
  bgCover: '#183B32',
  bgSage: '#EEF4F1',
  bgSageDark: '#DCE8E3',
  sageBorder: '#C9DDD5',
  white: '#FFFFFF',
};

const styles = StyleSheet.create({
  // ── Pages ──
  page: {
    paddingTop: 28,
    paddingBottom: 42,
    paddingHorizontal: 30,
    fontFamily: PDF_FONT,
    fontSize: 7.4,
    color: C.charcoal,
    backgroundColor: C.bgPage,
    lineHeight: 1.35,
  },
  paragraph: {
    fontSize: 6.8,
    color: C.grey,
    lineHeight: 1.4,
    marginBottom: 7,
  },

  // ── Executive Cover Page (Full Deep Forest Green — 100% solid hex palette) ──
  coverPage: {
    paddingTop: 30,
    paddingBottom: 26,
    paddingHorizontal: 36,
    fontFamily: PDF_FONT,
    color: '#FFFFFF',
    backgroundColor: C.bgCover,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  coverTop: {
    borderBottomWidth: 1,
    borderBottomColor: '#2E6254',
    paddingBottom: 12,
  },
  coverLogoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coverLogoText: {
    fontSize: 22,
    fontFamily: PDF_FONT,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 2.5,
  },
  coverTagline: {
    fontSize: 6.8,
    color: '#A9C3B8',
    letterSpacing: 1.1,
    marginTop: 2,
    textTransform: 'uppercase',
  },
  coverMid: {
    paddingTop: 18,
    paddingBottom: 14,
    flex: 1,
    justifyContent: 'center',
  },
  coverDocBadge: {
    fontSize: 7.2,
    fontFamily: PDF_FONT,
    fontWeight: 'bold',
    color: '#F5C49F',
    textTransform: 'uppercase',
    letterSpacing: 1.3,
    marginBottom: 6,
  },
  coverMainTitle: {
    fontSize: 22,
    fontFamily: PDF_FONT,
    fontWeight: 'bold',
    color: '#FFFFFF',
    lineHeight: 1.2,
    marginBottom: 8,
  },
  coverSubtitle: {
    fontSize: 8.2,
    color: '#D2E0DA',
    lineHeight: 1.45,
    maxWidth: 475,
    marginBottom: 18,
  },

  // Cover KPI Cards (Solid Forest Tints — zero alpha blending)
  coverKpiRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 9,
  },
  coverKpi: {
    flex: 1,
    backgroundColor: '#1F493E',
    borderRadius: 5,
    padding: 9,
    borderWidth: 0.8,
    borderColor: '#366D5E',
  },
  coverKpiPrimary: {
    flex: 1,
    backgroundColor: '#274E43',
    borderRadius: 5,
    padding: 9,
    borderWidth: 1,
    borderColor: C.terracotta,
  },
  coverKpiLabel: {
    fontSize: 6,
    color: '#A9C3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 2.5,
  },
  coverKpiValue: {
    fontSize: 11,
    fontFamily: PDF_FONT,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  coverKpiSub: {
    fontSize: 5.8,
    color: '#C9D8D1',
    marginTop: 2,
  },

  // Cover Meta Grid
  coverMetaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 0,
    backgroundColor: '#133129',
    borderRadius: 5,
    borderWidth: 0.8,
    borderColor: '#316456',
    marginTop: 8,
  },
  coverMetaCell: {
    width: '50%',
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderBottomWidth: 0.6,
    borderBottomColor: '#244E43',
    borderRightWidth: 0.6,
    borderRightColor: '#244E43',
  },
  coverMetaLabel: {
    fontSize: 5.8,
    color: '#A9C3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 1.5,
  },
  coverMetaValue: {
    fontSize: 7.6,
    fontFamily: PDF_FONT,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  coverNoteBox: {
    marginTop: 14,
    backgroundColor: '#1D443A',
    borderWidth: 0.8,
    borderColor: '#356B5C',
    borderLeftWidth: 2.5,
    borderLeftColor: C.terracotta,
    borderRadius: 4,
    padding: 9,
  },
  coverNoteTitle: {
    fontSize: 6.6,
    fontFamily: PDF_FONT,
    fontWeight: 'bold',
    color: '#F5C49F',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 2,
  },
  coverNoteText: {
    fontSize: 6.3,
    color: '#D4E2DC',
    lineHeight: 1.4,
  },

  coverBottom: {
    borderTopWidth: 0.8,
    borderTopColor: '#2E6254',
    paddingTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coverBottomText: {
    fontSize: 6.2,
    color: '#A9C3B8',
  },

  // ── Running Header ──
  runningHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 8,
    paddingBottom: 5,
    borderBottomWidth: 1.2,
    borderBottomColor: C.forest,
  },
  runningHeaderLogo: {
    fontSize: 10.5,
    fontFamily: PDF_FONT,
    fontWeight: 'bold',
    color: C.forest,
    letterSpacing: 1.5,
  },
  runningHeaderSection: {
    fontSize: 6.4,
    color: C.greyLt,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginTop: 1.5,
  },
  runningHeaderMeta: {
    fontSize: 6,
    color: C.greyLt,
    textAlign: 'right',
    lineHeight: 1.3,
  },

  // ── Running Footer ──
  footer: {
    position: 'absolute',
    bottom: 14,
    left: 30,
    right: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 0.5,
    borderTopColor: C.border,
    paddingTop: 4,
    fontSize: 5.8,
    color: C.greyLt,
  },

  // ── Section Titles ──
  sectionBanner: {
    backgroundColor: C.forest,
    paddingVertical: 4.5,
    paddingHorizontal: 8,
    borderRadius: 3,
    marginTop: 6,
    marginBottom: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionBannerText: {
    fontSize: 7,
    fontFamily: PDF_FONT,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  sectionBannerSub: {
    fontSize: 6,
    color: '#C9D8D1',
  },

  subSectionTitle: {
    fontSize: 6.8,
    fontFamily: PDF_FONT,
    fontWeight: 'bold',
    color: C.forest,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 7,
    marginBottom: 3.5,
  },

  // ── Summary KPI Cards ──
  kpiRow: {
    flexDirection: 'row',
    gap: 5,
    marginBottom: 6,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: C.bgSage,
    borderRadius: 3.5,
    padding: 6,
    borderWidth: 0.5,
    borderColor: C.sageBorder,
    borderLeftWidth: 2.2,
    borderLeftColor: C.forest,
  },
  kpiCardAlt: {
    flex: 1,
    backgroundColor: '#FAEEE8',
    borderRadius: 3.5,
    padding: 6,
    borderWidth: 0.5,
    borderColor: '#E8C5B8',
    borderLeftWidth: 2.2,
    borderLeftColor: C.terracotta,
  },
  kpiLabel: {
    fontSize: 5.6,
    color: C.greyLt,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 1.5,
  },
  kpiValue: {
    fontSize: 8.8,
    fontFamily: PDF_FONT,
    fontWeight: 'bold',
    color: C.titleDark,
  },
  kpiSub: {
    fontSize: 5.6,
    color: C.grey,
    marginTop: 1.5,
  },

  // ── Tables ──
  tableContainer: {
    borderWidth: 0.6,
    borderColor: C.borderDark,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: C.bgAlt,
    borderBottomWidth: 1,
    borderBottomColor: C.forest,
    paddingVertical: 3.5,
    paddingHorizontal: 6,
    gap: 6,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: C.border,
    paddingVertical: 2.8,
    paddingHorizontal: 6,
    gap: 6,
    alignItems: 'center',
  },
  tableRowAlt: {
    backgroundColor: C.bgAlt,
  },
  th: {
    fontSize: 5.8,
    fontFamily: PDF_FONT,
    fontWeight: 'bold',
    color: C.forest,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  td: {
    fontSize: 6.3,
    color: C.charcoal,
  },
  tdMuted: {
    fontSize: 5.9,
    color: C.grey,
  },
  tdBold: {
    fontSize: 6.3,
    fontFamily: PDF_FONT,
    fontWeight: 'bold',
    color: C.titleDark,
  },
  tdRight: {
    textAlign: 'right',
  },
  totalRow: {
    flexDirection: 'row',
    backgroundColor: C.forest,
    paddingVertical: 4,
    paddingHorizontal: 6,
    gap: 6,
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 6.6,
    fontFamily: PDF_FONT,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  totalValue: {
    fontSize: 7.4,
    fontFamily: PDF_FONT,
    fontWeight: 'bold',
    color: '#F5C49F',
    textAlign: 'right',
  },

  // ── Info Boxes ──
  infoBox: {
    backgroundColor: C.bgSage,
    padding: 6,
    borderRadius: 3.5,
    borderWidth: 0.5,
    borderColor: C.sageBorder,
    borderLeftWidth: 2.4,
    borderLeftColor: C.forest,
    marginTop: 5,
    marginBottom: 4,
  },
  warningBox: {
    backgroundColor: C.amberBg,
    padding: 6,
    borderRadius: 3.5,
    borderWidth: 0.5,
    borderColor: C.amberBorder,
    borderLeftWidth: 2.4,
    borderLeftColor: C.terracotta,
    marginTop: 5,
    marginBottom: 4,
  },
  boxTitle: {
    fontSize: 6.2,
    fontFamily: PDF_FONT,
    fontWeight: 'bold',
    color: C.forest,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  boxText: {
    fontSize: 5.9,
    color: C.grey,
    lineHeight: 1.38,
  },
});

export interface DetailedReportPdfProps {
  data: CalculationResult;
  projectName?: string;
  preparedFor?: string;
  specificationTier?: string;
  isPremium?: boolean;
  isSample?: boolean;
}

const fmt = (val?: number) => {
  if (!val && val !== 0) return '₹0';
  return '₹' + Math.round(val).toLocaleString('en-IN');
};
const num = (val?: number) => (val ?? 0).toLocaleString('en-IN');

export const DetailedReportPdfDocument: React.FC<DetailedReportPdfProps> = ({
  data,
  projectName = 'Residential Build Project',
  preparedFor = 'Valued Homeowner',
  specificationTier = 'Premium',
  isPremium = false,
  isSample = false,
}) => {
  const { input, report, area, budget, boq, materialSchedule, fixtureSchedule, timeline, paymentPlan, quantities } = data;
  const rateMeta = data.rateSourceMetadata || report?.rateSourceMetadata;

  const dateStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const refId = report?.projectId || 'HUTTY-2026';
  const city = input?.city || 'Bangalore';
  const houseType = input?.houseType || 'Duplex';
  const totalBUA = area?.totalBUASqFt || 0;
  const plotLength = input?.plotLength || 40;
  const plotWidth = input?.plotWidth || 30;
  const plotArea = area?.plotAreaSqFt || (plotLength * plotWidth);

  // Column width profiles
  const W_BOQ = { sl: '6%', desc: '48%', qty: '15%', rate: '14%', amt: '17%' };
  const W_COMM = { name: '46%', desc: '26%', amt: '16%', pct: '12%' };

  // Calculate realistic cost ranges (±4%)
  const totalCost = budget?.totalProjectCost || 0;
  const minCostRange = Math.round(totalCost * 0.96);
  const maxCostRange = Math.round(totalCost * 1.04);

  // Authoritative Setback & Planning limits
  const selectedSideSetback = (input as any)?.selectedSideSetback || 'left';
  const setbackDetails = evaluatePlotSetbackDetails({
    city,
    plotLength,
    plotWidth,
    selectedSideSetback,
  });

  const planningLimits = getCityPlanningLimits(city);

  const frontSetback = setbackDetails.front.feet;
  const rearSetback = setbackDetails.rear.feet;
  const leftSetback = setbackDetails.left.feet;
  const rightSetback = setbackDetails.right.feet;

  const buildableLength = setbackDetails.buildableDepthFt;
  const buildableWidth = setbackDetails.buildableWidthFt;
  const buildableFootprint = setbackDetails.buildableFootprintSqFt;
  const groundCoveragePct = setbackDetails.groundCoveragePct;
  const maxCoveragePct = planningLimits.maxGroundCoveragePct;

  // One-side setback detection
  const isOneSideSetback = setbackDetails.sideCondition === 'one_side';
  const requiredSideSetback = isOneSideSetback ? (setbackDetails.left.feet || setbackDetails.right.feet) : setbackDetails.left.feet;

  // Site plan SVG scaling calculations (525 x 308 box — generous side margins for dimension & setback labels)
  const SVG_SITE_W = 525;
  const SVG_SITE_H = 308;
  const aspect = plotWidth / (plotLength || 1);
  let pw = 250;
  let pl = 185;
  if (aspect <= 1) {
    pl = 185;
    pw = Math.max(225, Math.min(265, Math.round(pl * Math.max(0.75, aspect))));
  } else {
    pw = 265;
    pl = Math.max(145, Math.min(185, Math.round(pw / Math.min(1.5, aspect))));
  }
  const px = 152 + Math.round((265 - pw) / 2);
  const py = 58 + Math.round((185 - pl) / 2);

  const siteScaleX = pw / (plotWidth || 1);
  const siteScaleY = pl / (plotLength || 1);

  const fsPx = Math.min(pl * 0.35, Math.max(16, frontSetback * siteScaleY));
  const rsPx = rearSetback === 0 ? 0 : Math.min(pl * 0.35, Math.max(16, rearSetback * siteScaleY));
  const lsPx = leftSetback === 0 ? 0 : Math.min(pw * 0.35, Math.max(16, leftSetback * siteScaleX));
  const rsbPx = rightSetback === 0 ? 0 : Math.min(pw * 0.35, Math.max(16, rightSetback * siteScaleX));

  const bx = px + lsPx;
  const by = py + fsPx;
  const bw = Math.max(0, pw - (lsPx + rsbPx));
  const bh = Math.max(0, pl - (fsPx + rsPx));

  // Real share percentages for Cover & Section 05 consistency
  const matCost = budget?.directMaterialCost || 0;
  const labCost = budget?.directLabourCost || 0;
  const fixCost = budget?.directFixtureCost || 0;
  const safeTotal = totalCost > 0 ? totalCost : 1;
  const matPct = ((matCost / safeTotal) * 100).toFixed(1);
  const labPct = ((labCost / safeTotal) * 100).toFixed(1);
  const fixPct = ((fixCost / safeTotal) * 100).toFixed(1);

  // Actual planned ground floor area vs max permissible footprint
  const plannedFloorSqFt = area?.buaPerFloorSqFt || Math.round(totalBUA / Math.max(1, input?.floors || 2));
  const plannedCoveragePct = plotArea > 0 ? Math.round((plannedFloorSqFt / plotArea) * 100) : groundCoveragePct;

  // Authoritative Building height evaluation
  const numFloors = input?.floors || 2;
  const roadWidthFt = input?.roadWidthFt || 30;
  const hasStilt = input?.parkingType === 'Stilt' || input?.parkingType === 'Stilt Parking';
  const heightDetails = evaluateBuildingHeight({
    city,
    numFloors,
    hasStilt,
    roadWidthFt,
  });

  const plinthHt = heightDetails.plinthHtFt;
  const floorHt = heightDetails.floorHtFt;
  const stairHt = heightDetails.stairHtFt;
  const terraceLevel = plinthHt + (numFloors * floorHt);
  const totalStructureHeight = heightDetails.totalProposedHeightFt;
  const maxStatutoryHeight = heightDetails.maxPermittedHeightFt;

  // Running Header Helper
  const RunHeader = ({ section }: { section: string }) => (
    <View style={styles.runningHeader} fixed>
      <View>
        <Text style={styles.runningHeaderLogo}>HUTTY</Text>
        <Text style={styles.runningHeaderSection}>{section}</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        {isSample ? (
          <Text style={{ fontSize: 6.2, fontFamily: PDF_FONT, fontWeight: 'bold', color: C.terracottaDark, letterSpacing: 0.4 }}>
            SAMPLE REPORT &bull; FOR DEMONSTRATION
          </Text>
        ) : (
          <Text style={styles.runningHeaderMeta}>Ref: {refId} &bull; Date: {dateStr}</Text>
        )}
        <Text style={styles.runningHeaderMeta}>{projectName} &bull; {city}</Text>
      </View>
    </View>
  );

  // Running Footer Helper
  const DocFooter = ({ section }: { section: string }) => (
    <View style={styles.footer} fixed>
      <Text>
        {isSample
          ? `Hutty Sample Construction Report (Demonstration) · Ref: ${refId} · ${section}`
          : `Hutty Residential Construction Dossier · Ref: ${refId} · ${section}`}
      </Text>
      <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
    </View>
  );

  // Fixtures categorize helper
  const allFixtures = fixtureSchedule || [];
  const electricalFixtures = allFixtures.filter(
    (f) => f.category === 'Electrical Fixtures' || f.category.toLowerCase().includes('electrical')
  );
  const plumbingFixtures = allFixtures.filter(
    (f) => f.category === 'Plumbing Tanks & Pumps' || f.category.toLowerCase().includes('plumbing')
  );
  const sanitaryFixtures = allFixtures.filter(
    (f) => f.category === 'Sanitary Fixtures' || f.category.toLowerCase().includes('sanitary')
  );
  const doorWindowFixtures = allFixtures.filter(
    (f) => f.category === 'Doors' || f.category === 'Windows'
  );

  // Group BOQ into divisions
  const boqItems = boq || [];
  const divSubstructure = boqItems.filter(b => b.category.includes('Site') || b.category.includes('Excavation') || b.category.includes('PCC') || b.category.includes('Foundation') || b.category.includes('Plinth'));
  const divSuperstructure = boqItems.filter(b => b.category.includes('RCC') || b.category.includes('Roofing'));
  const divMasonryPlaster = boqItems.filter(b => b.category.includes('Masonry') || b.category.includes('Plastering'));
  const divFinishes = boqItems.filter(b => b.category.includes('Flooring') || b.category.includes('Doors') || b.category.includes('Windows') || b.category.includes('Painting'));
  const divMEP = boqItems.filter(b => b.category.includes('Electrical') || b.category.includes('Plumbing'));

  return (
    <Document
      title={`Hutty-Construction-Report-${refId}`}
      author="Hutty Construction Technologies"
      subject="Residential Construction Planning & Estimation Report"
    >

      {/* ══════════════════════════════════════════════════
          PAGE 1 — SECTION 01: COVER PAGE
      ══════════════════════════════════════════════════ */}
      <Page size="A4" style={styles.coverPage}>
        {/* Deep Forest Top Header */}
        <View style={styles.coverTop}>
          <View style={styles.coverLogoRow}>
            <View>
              <Text style={styles.coverLogoText}>HUTTY</Text>
              <Text style={styles.coverTagline}>Residential Construction Planning &amp; Cost Platform</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ fontSize: 6.5, color: '#A9C3B8' }}>Reference: {refId}</Text>
              <Text style={{ fontSize: 6.5, color: '#A9C3B8', marginTop: 1.5 }}>Issued: {dateStr}</Text>
            </View>
          </View>
        </View>

        <View style={styles.coverMid}>
          {isSample && (
            <View style={{ backgroundColor: C.terracotta, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 3, marginBottom: 10, alignSelf: 'flex-start' }}>
              <Text style={{ color: '#FFFFFF', fontSize: 7.2, fontFamily: PDF_FONT, fontWeight: 'bold', letterSpacing: 1 }}>
                SAMPLE REPORT &bull; FOR DEMONSTRATION
              </Text>
            </View>
          )}
          <Text style={styles.coverDocBadge}>Home Construction Planning &amp; Cost Report</Text>
          <Text style={styles.coverMainTitle}>
            {houseType} Home Plan &bull; {num(totalBUA)} sq.ft Total Built Area
          </Text>
          <Text style={styles.coverSubtitle}>
            Prepared for building in {city}. Includes your plot open-space rules, building height guide, step-by-step work &amp; cost list, materials needed, construction timeline, and safe stage-by-stage payment plan.
          </Text>

          {/* 4 Primary Project KPIs */}
          <View style={styles.coverKpiRow}>
            <View style={styles.coverKpiPrimary}>
              <Text style={[styles.coverKpiLabel, { color: '#F5C49F' }]}>Estimated Total Cost</Text>
              <Text style={styles.coverKpiValue}>{fmt(totalCost)}</Text>
              <Text style={styles.coverKpiSub}>Complete home estimate</Text>
            </View>
            <View style={styles.coverKpi}>
              <Text style={styles.coverKpiLabel}>Cost Per Sq.Ft</Text>
              <Text style={styles.coverKpiValue}>₹{num(budget?.costPerSqFt)} / sq.ft</Text>
              <Text style={styles.coverKpiSub}>Based on total built area</Text>
            </View>
            <View style={styles.coverKpi}>
              <Text style={styles.coverKpiLabel}>Total Built Area</Text>
              <Text style={styles.coverKpiValue}>{num(totalBUA)} sq.ft</Text>
              <Text style={styles.coverKpiSub}>{input?.floors || 2} Floors &bull; {houseType}</Text>
            </View>
            <View style={styles.coverKpi}>
              <Text style={styles.coverKpiLabel}>Estimated Time</Text>
              <Text style={styles.coverKpiValue}>{timeline?.totalMonths || 8} Months</Text>
              <Text style={styles.coverKpiSub}>Start to handover</Text>
            </View>
          </View>

          {/* 3 Core Execution Sub-Cards (Synced with Section 05 Percentages) */}
          <View style={[styles.coverKpiRow, { marginTop: 2, marginBottom: 14 }]}>
            <View style={styles.coverKpi}>
              <Text style={styles.coverKpiLabel}>Building Materials</Text>
              <Text style={[styles.coverKpiValue, { fontSize: 9.8 }]}>{fmt(matCost)}</Text>
              <Text style={styles.coverKpiSub}>Steel, cement, tiles &amp; paint ({matPct}%)</Text>
            </View>
            <View style={styles.coverKpi}>
              <Text style={styles.coverKpiLabel}>Work &amp; Labour</Text>
              <Text style={[styles.coverKpiValue, { fontSize: 9.8 }]}>{fmt(labCost)}</Text>
              <Text style={styles.coverKpiSub}>Site workers &amp; finishing ({labPct}%)</Text>
            </View>
            <View style={styles.coverKpi}>
              <Text style={styles.coverKpiLabel}>Fittings &amp; Fixtures</Text>
              <Text style={[styles.coverKpiValue, { fontSize: 9.8 }]}>{fmt(fixCost)}</Text>
              <Text style={styles.coverKpiSub}>Doors, windows, wiring &amp; pipes ({fixPct}%)</Text>
            </View>
          </View>

          {/* Project Parameter Grid */}
          <View style={styles.coverMetaGrid}>
            {[
              ['Project Reference', refId],
              ['Prepared For', preparedFor],
              ['Date Issued', dateStr],
              ['City & Authority', `${city} (${area?.authorityMetadata?.authority || 'BBMP/BDA'})`],
              ['Plot Size', `${plotLength}' × ${plotWidth}' (${num(plotArea)} sq.ft)`],
              ['Finish Quality', `${specificationTier.toUpperCase()} Quality`],
              ['Rate Catalog', rateMeta?.datasetVersion || 'HUTTY-RM-2026.1'],
              ['Calculation Engine', rateMeta?.calculationEngineVersion || 'v2.6.0'],
            ].map(([lbl, val], i) => (
              <View
                key={i}
                style={[
                  styles.coverMetaCell,
                  i % 2 === 1 ? { borderRightWidth: 0 } : {},
                  i >= 6 ? { borderBottomWidth: 0 } : {},
                ]}
              >
                <Text style={styles.coverMetaLabel}>{lbl}</Text>
                <Text style={styles.coverMetaValue}>{val}</Text>
              </View>
            ))}
          </View>

          {/* Early Estimate Advisory Notice */}
          <View style={styles.coverNoteBox}>
            <Text style={styles.coverNoteTitle}>Important Planning Note</Text>
            <Text style={styles.coverNoteText}>
              This is an early planning estimate to help you budget and compare contractor quotes with clarity. Final costs and quantities depend on on-site soil testing, structural drawings, and your final architectural design.
            </Text>
          </View>
        </View>

        <View style={styles.coverBottom}>
          <Text style={styles.coverBottomText}>Hutty Pre-Construction Platform &bull; https://hutty.in</Text>
          <Text style={styles.coverBottomText}>Preliminary Planning Estimate &bull; Page 1</Text>
        </View>
      </Page>

      {/* ══════════════════════════════════════════════════
          PAGE 2 — SECTION 02: ARCHITECTURAL SITE PLAN & STATUTORY SETBACKS
      ══════════════════════════════════════════════════ */}
      <Page size="A4" style={styles.page}>
        <RunHeader section="Section 02: Site Plan &amp; Statutory Setback Analysis" />

        <View style={styles.sectionBanner}>
          <Text style={styles.sectionBannerText}>Section 02 — Architectural Site Plan &amp; Statutory Setbacks</Text>
          <Text style={styles.sectionBannerSub}>Land Boundary, Road Frontage &amp; Permissible Footprint</Text>
        </View>

        <Text style={styles.paragraph}>
          Before construction, municipal planning authorities mandate open space buffers (setbacks) along plot boundaries to protect natural light, cross-ventilation, emergency fire access, and planned public road expansion. Below is the scaled 2D orthogonal site plan showing your property boundary, road access, statutory setback zones, and the permissible ground building footprint.
        </Text>

        {/* Large Architectural Site Plan */}
        <View style={{ backgroundColor: '#FAF9F6', borderWidth: 0.6, borderColor: C.borderDark, borderRadius: 4, padding: 6, alignItems: 'center' }}>
          <Svg width={SVG_SITE_W} height={SVG_SITE_H} viewBox={`0 0 ${SVG_SITE_W} ${SVG_SITE_H}`}>
            {/* 1. Road Frontage at top */}
            <Rect x={24} y={6} width={477} height={22} fill="#18211E" rx={2} />
            <Line x1={34} y1={17} x2={491} y2={17} stroke="#C66B4E" strokeWidth={1} strokeDasharray="5 4" />
            <Text x={262.5} y={15} textAnchor="middle" fill="#FFFFFF" style={{ fontSize: 7.4, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              {`ROAD FRONTAGE: ${roadWidthFt} FT WIDE ACCESS ROAD`}
            </Text>

            {/* Frontage line */}
            <Line x1={px - 16} y1={37} x2={px + pw + 16} y2={37} stroke="#183B32" strokeWidth={0.8} strokeDasharray="3 2" />
            <Text x={px + pw / 2} y={34} textAnchor="middle" fill="#183B32" style={{ fontSize: 5.8, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              FRONT PLOT BOUNDARY
            </Text>

            {/* 2. Outer Plot Boundary */}
            <Rect x={px} y={py} width={pw} height={pl} fill="#FAF7F2" stroke="#183B32" strokeWidth={1.5} rx={2} />

            {/* Top dimension (Plot Width) */}
            <Line x1={px} y1={py - 6} x2={px + pw} y2={py - 6} stroke="#183B32" strokeWidth={0.8} />
            <Line x1={px} y1={py - 9} x2={px} y2={py - 3} stroke="#183B32" strokeWidth={0.8} />
            <Line x1={px + pw} y1={py - 9} x2={px + pw} y2={py - 3} stroke="#183B32" strokeWidth={0.8} />
            <Text x={px + pw / 2} y={py - 9} textAnchor="middle" fill="#183B32" style={{ fontSize: 6.6, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              {`PLOT WIDTH: ${plotWidth} FT (${(plotWidth * 0.3048).toFixed(2)} m)`}
            </Text>

            {/* Far Left dimension (Plot Depth) — clear separation from Left Setback label */}
            <Line x1={52} y1={py} x2={52} y2={py + pl} stroke="#183B32" strokeWidth={0.8} />
            <Line x1={49} y1={py} x2={55} y2={py} stroke="#183B32" strokeWidth={0.8} />
            <Line x1={49} y1={py + pl} x2={55} y2={py + pl} stroke="#183B32" strokeWidth={0.8} />
            <Text x={46} y={py + pl / 2 - 2} textAnchor="end" fill="#183B32" style={{ fontSize: 6.5, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              {`${plotLength} FT`}
            </Text>
            <Text x={46} y={py + pl / 2 + 7} textAnchor="end" fill="#5C6964" style={{ fontSize: 5.5, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              DEPTH
            </Text>

            {/* 3. Setback Clearances */}
            <Rect x={px} y={py} width={pw} height={fsPx} fill="#FEF3C7" stroke="#F59E0B" strokeWidth={0.6} />
            <Text x={px + pw / 2} y={py + fsPx / 2 + 2} textAnchor="middle" fill="#92400E" style={{ fontSize: 6.4, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              {`FRONT OPEN SPACE: ${frontSetback.toFixed(2)} FT (${(frontSetback * 0.3048).toFixed(2)} m)`}
            </Text>

            {rsPx > 0 && (
              <Rect x={px} y={py + pl - rsPx} width={pw} height={rsPx} fill="#FEF3C7" stroke="#F59E0B" strokeWidth={0.6} />
            )}
            <Text x={px + pw / 2} y={py + pl - (rsPx > 0 ? rsPx / 2 : 4) + 2} textAnchor="middle" fill="#92400E" style={{ fontSize: 6.4, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              {rearSetback === 0
                ? 'BACK: 0 FT — CAN BUILD TO BOUNDARY'
                : `BACK OPEN SPACE: ${rearSetback.toFixed(2)} FT (${(rearSetback * 0.3048).toFixed(2)} m)`}
            </Text>

            {lsPx > 0 && (
              <Rect x={px} y={py + fsPx} width={lsPx} height={pl - fsPx - rsPx} fill="#FEF3C7" stroke="#F59E0B" strokeWidth={0.6} />
            )}

            {rsbPx > 0 && (
              <Rect x={px + pw - rsbPx} y={py + fsPx} width={rsbPx} height={pl - fsPx - rsPx} fill="#FEF3C7" stroke="#F59E0B" strokeWidth={0.6} />
            )}

            {/* 4. Permissible Buildable Footprint */}
            <Rect x={bx} y={by} width={bw} height={bh} fill="#FFFFFF" stroke="#183B32" strokeWidth={1.8} rx={2} />
            <Rect x={bx + 2} y={by + 2} width={bw - 4} height={bh - 4} fill="#EEF4F1" />

            {/* Center Labels inside Buildable Area */}
            <Text x={bx + bw / 2} y={by + bh / 2 - 16} textAnchor="middle" fill="#183B32" style={{ fontSize: 7.8, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              ALLOWED BUILDING AREA
            </Text>
            <Text x={bx + bw / 2} y={by + bh / 2 - 3} textAnchor="middle" fill="#A5543A" style={{ fontSize: 7.4, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              {`${buildableWidth.toFixed(2)} FT × ${buildableLength.toFixed(2)} FT`}
            </Text>
            <Text x={bx + bw / 2} y={by + bh / 2 + 10} textAnchor="middle" fill="#18211E" style={{ fontSize: 6.8, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              {`~${buildableFootprint.toLocaleString()} SQ.FT MAX GROUND SPACE`}
            </Text>
            <Text x={bx + bw / 2} y={by + bh / 2 + 21} textAnchor="middle" fill="#5C6964" style={{ fontSize: 5.8 }}>
              (Maximum space available for your house)
            </Text>

            {/* 5. Side Setback Descriptive Labels (Positioned safely between x=58..px-8 on left, and px+pw+8..520 on right) */}
            <Line x1={px - 10} y1={py + pl / 2} x2={px} y2={py + pl / 2} stroke="#C66B4E" strokeWidth={0.9} />
            <Text x={px - 13} y={py + pl / 2 - 2} textAnchor="end" fill="#A5543A" style={{ fontSize: 6.2, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              {leftSetback > 0 ? `LEFT: ${setbackDetails.left.displayFeet}` : 'LEFT: 0 FT'}
            </Text>
            <Text x={px - 13} y={py + pl / 2 + 8} textAnchor="end" fill="#5C6964" style={{ fontSize: 5.2 }}>
              {leftSetback > 0 ? `(${setbackDetails.left.displayMeters} Open)` : '(To Boundary)'}
            </Text>

            <Line x1={px + pw} y1={py + pl / 2} x2={px + pw + 10} y2={py + pl / 2} stroke="#C66B4E" strokeWidth={0.9} />
            <Text x={px + pw + 13} y={py + pl / 2 - 2} textAnchor="start" fill="#A5543A" style={{ fontSize: 6.2, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              {rightSetback > 0 ? `RIGHT: ${setbackDetails.right.displayFeet}` : 'RIGHT: 0 FT'}
            </Text>
            <Text x={px + pw + 13} y={py + pl / 2 + 8} textAnchor="start" fill="#5C6964" style={{ fontSize: 5.2 }}>
              {rightSetback > 0 ? `(${setbackDetails.right.displayMeters} Open)` : '(Can Build to Boundary)'}
            </Text>

            {/* Total Area Callout Box in Bottom Right */}
            <Rect x={px + pw - 140} y={py + pl + 14} width={140} height={17} fill="#EEF4F1" stroke="#C9DDD5" strokeWidth={0.6} rx={2} />
            <Text x={px + pw - 70} y={py + pl + 25} textAnchor="middle" fill="#183B32" style={{ fontSize: 5.8, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              {`TOTAL PLOT: ${plotWidth}' × ${plotLength}' = ${plotArea.toLocaleString()} SQ.FT`}
            </Text>
          </Svg>

          {/* SVG Legend */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 16, width: '100%', marginTop: 2, paddingVertical: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <View style={{ width: 8, height: 8, backgroundColor: '#FEF3C7', borderWidth: 0.5, borderColor: '#F59E0B' }} />
              <Text style={{ fontSize: 5.6, color: C.grey }}>Required Open Space (Setback)</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <View style={{ width: 8, height: 8, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#183B32' }} />
              <Text style={{ fontSize: 5.6, fontFamily: PDF_FONT, fontWeight: 'bold', color: C.forest }}>Allowed Building Area</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <View style={{ width: 14, height: 6, backgroundColor: '#18211E' }} />
              <Text style={{ fontSize: 5.6, color: C.grey }}>Access Road</Text>
            </View>
          </View>
        </View>

        {/* Compact Setback Schedule Table */}
        <View style={styles.tableContainer}>
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.th, { width: '25%' }]}>Setback Zone</Text>
            <Text style={[styles.th, { width: '25%' }]}>Statutory Limit</Text>
            <Text style={[styles.th, { width: '22%' }]}>Proposed Design</Text>
            <Text style={[styles.th, styles.tdRight, { width: '28%' }]}>Compliance &amp; Purpose</Text>
          </View>
          {[
            [
              'Front Road Setback',
              `${setbackDetails.front.displayFeet} (${setbackDetails.front.displayMeters})`,
              `${setbackDetails.front.displayFeet} planned`,
              'Compliant · Protects road alignment',
            ],
            [
              'Rear Boundary Setback',
              setbackDetails.rear.isZero ? '0 ft (Zero setback permitted)' : `${setbackDetails.rear.displayFeet} (${setbackDetails.rear.displayMeters})`,
              setbackDetails.rear.isZero ? '0 ft (Built to boundary)' : `${setbackDetails.rear.displayFeet} planned`,
              setbackDetails.rear.isZero ? 'Compliant · Micro-plot boundary' : 'Compliant · Ventilation & pipeline buffer',
            ],
            [
              'Side Setbacks (Left / Right)',
              setbackDetails.sideCondition === 'one_side'
                ? `${(setbackDetails.left.feet || setbackDetails.right.feet).toFixed(2)} ft on one side / 0 ft other`
                : `${setbackDetails.left.displayFeet} / ${setbackDetails.right.displayFeet}`,
              `L: ${setbackDetails.left.displayFeet} · R: ${setbackDetails.right.displayFeet}`,
              setbackDetails.sideCondition === 'one_side'
                ? `Compliant · Clearance on ${setbackDetails.selectedSide} side`
                : 'Compliant · Air circulation gap',
            ],
            [
              'Ground Coverage (House Footprint)',
              planningLimits.isCoverageStatutory
                ? `Max ${planningLimits.maxGroundCoveragePct}% (${Math.round(plotArea * (planningLimits.maxGroundCoveragePct / 100)).toLocaleString()} sq.ft)`
                : `Guideline: ~${planningLimits.maxGroundCoveragePct}% (${Math.round(plotArea * (planningLimits.maxGroundCoveragePct / 100)).toLocaleString()} sq.ft)`,
              `Planned: ${plannedCoveragePct}% (${plannedFloorSqFt.toLocaleString()} sq.ft) · Max Envelope: ${setbackDetails.groundCoveragePct}% (${setbackDetails.buildableFootprintSqFt.toLocaleString()} sq.ft)`,
              planningLimits.isCoverageStatutory
                ? (plannedCoveragePct <= planningLimits.maxGroundCoveragePct ? 'Within Allowed Limit' : 'Exceeds Limit')
                : (plannedCoveragePct <= planningLimits.maxGroundCoveragePct ? 'Within Guideline (~70%)' : 'Exceeds ~70% · Subject to Approval'),
            ],
            [
              'Floor Area Ratio (FAR)',
              planningLimits.isFARStatutory
                ? `Base FAR ${planningLimits.baseFAR.toFixed(2)} (${Math.round(plotArea * planningLimits.baseFAR).toLocaleString()} sq.ft)`
                : `Baseline: ~${planningLimits.baseFAR.toFixed(2)} (${planningLimits.farSourceNote})`,
              `${(totalBUA / (plotArea || 1)).toFixed(2)} (${totalBUA.toLocaleString()} sq.ft)`,
              planningLimits.isFARStatutory
                ? ((totalBUA / (plotArea || 1)) <= planningLimits.baseFAR ? 'Compliant with Zonal Master Plan' : 'Requires Premium FAR Sanction')
                : ((totalBUA / (plotArea || 1)) <= planningLimits.baseFAR ? 'Within Assumed Baseline (~1.75)' : 'Exceeds Assumed Baseline (~1.75) · Subject to Sanction'),
            ],
          ].map(([param, stat, prop, statLabel], idx) => (
            <View key={idx} style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]}>
              <Text style={[styles.tdBold, { width: '25%' }]}>{param}</Text>
              <Text style={[styles.tdMuted, { width: '25%' }]}>{stat}</Text>
              <Text style={[styles.td, { width: '22%' }]}>{prop}</Text>
              <Text style={[styles.tdBold, styles.tdRight, { width: '28%', color: C.forestLt }]}>{statLabel}</Text>
            </View>
          ))}
        </View>

        {/* Small Compliance Notice */}
        <View style={styles.infoBox}>
          <Text style={styles.boxTitle}>Statutory Planning &amp; Setback Notice</Text>
          <Text style={styles.boxText}>
            Setbacks are computed per applicable municipal building byelaws ({area?.authorityMetadata?.source || 'BBMP Building Bye-laws 2003 / BDA Revised Master Plan'}). This schematic is an architectural planning guide. Exact property boundary markers and road crown levels should be verified on-site by a licensed land surveyor before foundation excavation.
          </Text>
        </View>

        <DocFooter section="Section 02: Site Plan &amp; Statutory Setback Analysis" />
      </Page>

      {/* ══════════════════════════════════════════════════
          PAGE 3 — SECTION 03: BUILDING HEIGHT & VERTICAL ELEVATION PROFILE
      ══════════════════════════════════════════════════ */}
      <Page size="A4" style={styles.page}>
        <RunHeader section="Section 03: Building Height &amp; Vertical Stacking" />

        <View style={styles.sectionBanner}>
          <Text style={styles.sectionBannerText}>Section 03 — Permissible Building Height &amp; Vertical Elevation Profile</Text>
          <Text style={styles.sectionBannerSub}>Vertical Stacking Rules, Floor Heights &amp; Road Width Ceilings</Text>
        </View>

        <Text style={styles.paragraph}>
          Under applicable municipal building regulations ({heightDetails.ruleTitle}), permissible residential building height is determined by zoning framework and stilt parking provision. {heightDetails.ruleDescription} For an abutting road width of {roadWidthFt} ft in {city}, the maximum permissible building height is {heightDetails.maxPermittedHeightFt.toFixed(2)} ft ({heightDetails.maxPermittedHeightM.toFixed(2)}m). Proposed total building height is {heightDetails.totalProposedHeightFt.toFixed(2)} ft ({heightDetails.totalProposedHeightM.toFixed(2)}m). Below is the scaled architectural elevation profile displaying every level from road datum to rooftop stair enclosure.
        </Text>

        {/* Large Architectural Building Height Elevation */}
        <View style={{ backgroundColor: '#FAF9F6', borderWidth: 0.6, borderColor: C.borderDark, borderRadius: 4, padding: 6, alignItems: 'center' }}>
          <Svg width={515} height={272} viewBox="0 0 515 272">
            {/* Ground / Road Level Line */}
            <Line x1={150} y1={226} x2={500} y2={226} stroke="#183B32" strokeWidth={2} />
            {/* Earth hatching lines — stopped cleanly at y=234 above label */}
            {[160, 180, 200, 220, 240, 260, 280, 300, 320, 340, 360, 380, 400, 420, 440, 460, 480].map((hx, i) => (
              <Line key={i} x1={hx} y1={226} x2={hx - 6} y2={234} stroke="#9CA3AF" strokeWidth={0.8} />
            ))}
            <Text x={325} y={248} textAnchor="middle" fill="#5C6964" style={{ fontSize: 6.2, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              STREET LEVEL / NATURAL GROUND LEVEL (± 0.00 FT)
            </Text>

            {/* Plinth Level (y = 208 to 226, height 18) */}
            <Rect x={180} y={208} width={200} height={18} fill="#E5E7EB" stroke="#4A5550" strokeWidth={0.8} />
            <Text x={280} y={219.5} textAnchor="middle" fill="#18211E" style={{ fontSize: 6, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              PLINTH LEVEL (+2.5 FT ABOVE ROAD) · RAINWATER PROTECTION
            </Text>

            {/* Ground Floor (y = 142 to 208, height 66) */}
            <Rect x={180} y={142} width={200} height={66} fill="#FFFFFF" stroke="#183B32" strokeWidth={1.4} />
            {/* Columns */}
            <Rect x={180} y={142} width={8} height={66} fill="#183B32" />
            <Rect x={372} y={142} width={8} height={66} fill="#183B32" />
            {/* Entrance Door (Left side, clear of center text) */}
            <Rect x={194} y={166} width={22} height={42} fill="#FAEEE8" stroke="#C66B4E" strokeWidth={0.9} />
            <Line x1={205} y1={166} x2={205} y2={208} stroke="#C66B4E" strokeWidth={0.6} />
            {/* Ground Floor Window (Right side, clear of center text) */}
            <Rect x={332} y={162} width={32} height={28} fill="#EEF4F1" stroke="#2B5E50" strokeWidth={0.9} />
            <Line x1={348} y1={162} x2={348} y2={190} stroke="#2B5E50" strokeWidth={0.6} />
            {/* Ground Floor Labels — cleanly centered in open zone x=216..332 */}
            <Text x={274} y={162} textAnchor="middle" fill="#183B32" style={{ fontSize: 7.2, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              GROUND FLOOR
            </Text>
            <Text x={274} y={176} textAnchor="middle" fill="#5C6964" style={{ fontSize: 5.8 }}>
              10&apos; 0&quot; Floor Height
            </Text>
            <Text x={274} y={187} textAnchor="middle" fill="#5C6964" style={{ fontSize: 5.6 }}>
              (9&apos; 0&quot; Clear Headroom)
            </Text>

            {/* Ground Floor Slab (y = 137 to 142) */}
            <Rect x={178} y={137} width={204} height={5} fill="#183B32" />

            {/* First Floor (y = 71 to 137, height 66) */}
            <Rect x={180} y={71} width={200} height={66} fill="#FFFFFF" stroke="#183B32" strokeWidth={1.4} />
            {/* Columns */}
            <Rect x={180} y={71} width={8} height={66} fill="#183B32" />
            <Rect x={372} y={71} width={8} height={66} fill="#183B32" />
            {/* Balcony Projection on Left */}
            <Rect x={150} y={101} width={30} height={36} fill="none" stroke="#C66B4E" strokeWidth={0.9} />
            <Line x1={150} y1={101} x2={180} y2={101} stroke="#C66B4E" strokeWidth={1.2} />
            <Text x={165} y={120} textAnchor="middle" fill="#A5543A" style={{ fontSize: 5.5, fontFamily: PDF_FONT, fontWeight: 'bold' }}>Balcony</Text>
            {/* First Floor Windows (Outer sides, leaving wide center clear) */}
            <Rect x={194} y={88} width={30} height={28} fill="#EEF4F1" stroke="#2B5E50" strokeWidth={0.9} />
            <Rect x={336} y={88} width={30} height={28} fill="#EEF4F1" stroke="#2B5E50" strokeWidth={0.9} />
            {/* First Floor Labels — cleanly centered in open zone x=224..336 */}
            <Text x={280} y={92} textAnchor="middle" fill="#183B32" style={{ fontSize: 7.2, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              FIRST FLOOR
            </Text>
            <Text x={280} y={106} textAnchor="middle" fill="#5C6964" style={{ fontSize: 5.8 }}>
              10&apos; 0&quot; Floor Height
            </Text>
            <Text x={280} y={117} textAnchor="middle" fill="#5C6964" style={{ fontSize: 5.6 }}>
              (9&apos; 0&quot; Clear Headroom)
            </Text>

            {/* Roof Slab / Terrace Level (y = 66 to 71) */}
            <Rect x={178} y={66} width={204} height={5} fill="#183B32" />

            {/* Rooftop Parapet Wall (y = 48 to 66, height 18 = 3 ft) */}
            <Rect x={180} y={48} width={46} height={18} fill="#E2E6E2" stroke="#4A5550" strokeWidth={0.8} />
            <Text x={203} y={59} textAnchor="middle" fill="#18211E" style={{ fontSize: 5.5 }}>3&apos; Parapet</Text>
            <Rect x={334} y={48} width={46} height={18} fill="#E2E6E2" stroke="#4A5550" strokeWidth={0.8} />
            <Text x={357} y={59} textAnchor="middle" fill="#18211E" style={{ fontSize: 5.5 }}>3&apos; Parapet</Text>

            {/* Staircase Headroom Enclosure (y = 22 to 66) */}
            <Rect x={228} y={22} width={104} height={44} fill="#F8F8F6" stroke="#183B32" strokeWidth={1.4} />
            {/* Overhead Water Tank Tower */}
            <Rect x={248} y={8} width={64} height={14} fill="#0284C7" stroke="#0369A1" strokeWidth={0.9} rx={1} />
            <Text x={280} y={18} textAnchor="middle" fill="#FFFFFF" style={{ fontSize: 5.5, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              WATER TANK
            </Text>
            <Text x={280} y={46} textAnchor="middle" fill="#183B32" style={{ fontSize: 6.4, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              STAIR HEADROOM (+7.5 FT)
            </Text>

            {/* ── Left Elevation Datum Spine (x = 75) ── */}
            <Line x1={75} y1={226} x2={75} y2={22} stroke="#183B32" strokeWidth={1.2} />
            {[
              { y: 226, lbl: '± 0.00 FT', desc: 'Road Level' },
              { y: 208, lbl: '+ 2.50 FT', desc: 'Plinth Top' },
              { y: 137, lbl: '+ 12.50 FT', desc: 'Ground Slab' },
              { y: 66, lbl: '+ 22.50 FT', desc: 'First Slab' },
              { y: 48, lbl: '+ 25.50 FT', desc: 'Terrace Wall' },
              { y: 22, lbl: '+ 30.00 FT', desc: 'Stair Top' },
            ].map((lm, i) => (
              <G key={i}>
                <Line x1={67} y1={lm.y} x2={83} y2={lm.y} stroke="#183B32" strokeWidth={0.9} />
                <Text x={64} y={lm.y + 2.5} textAnchor="end" fill="#183B32" style={{ fontSize: 6.3, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
                  {lm.lbl}
                </Text>
                <Text x={86} y={lm.y + 2.5} fill="#5C6964" style={{ fontSize: 5.5 }}>
                  {lm.desc}
                </Text>
              </G>
            ))}

            {/* ── Prominent Total Height Callout Badge on Right (x = 390) ── */}
            <Rect x={390} y={44} width={118} height={96} fill="#183B32" stroke="#2B5E50" strokeWidth={1} rx={4} />
            <Text x={449} y={59} textAnchor="middle" fill="#F5C49F" style={{ fontSize: 6.6, fontFamily: PDF_FONT, fontWeight: 'bold', letterSpacing: 0.7 }}>
              TOTAL BUILDING HEIGHT
            </Text>
            <Text x={449} y={79} textAnchor="middle" fill="#FFFFFF" style={{ fontSize: 17, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              {`${heightDetails.totalProposedHeightFt.toFixed(1)} FT`}
            </Text>
            <Text x={449} y={92} textAnchor="middle" fill="#F5C49F" style={{ fontSize: 6.6, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              {`${heightDetails.totalProposedHeightM.toFixed(2)} METERS OVERALL`}
            </Text>
            <Line x1={400} y1={100} x2={498} y2={100} stroke="#336B5B" strokeWidth={0.8} />
            <Text x={449} y={112} textAnchor="middle" fill="#C9D8D1" style={{ fontSize: 6 }}>
              {`Max Allowed: ${heightDetails.maxPermittedHeightFt.toFixed(1)} FT`}
            </Text>
            <Text x={449} y={125} textAnchor="middle" fill={heightDetails.isCompliant ? '#86EFAC' : '#FCA5A5'} style={{ fontSize: 6.6, fontFamily: PDF_FONT, fontWeight: 'bold' }}>
              {heightDetails.statusBadge}
            </Text>
          </Svg>
        </View>

        {/* Vertical Stacking & Level Schedule Table */}
        <View style={styles.tableContainer}>
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.th, { width: '22%' }]}>Building Level</Text>
            <Text style={[styles.th, { width: '20%' }]}>Finished Level</Text>
            <Text style={[styles.th, { width: '16%' }]}>Floor Height</Text>
            <Text style={[styles.th, { width: '26%' }]}>Clear Headroom &amp; Purpose</Text>
            <Text style={[styles.th, styles.tdRight, { width: '16%' }]}>Bylaw Status</Text>
          </View>
          {[
            ['Road Crown Datum', '± 0.00 FT (0.00m)', '—', 'Permanent street datum reference', 'Datum Reference'],
            ['Finished Plinth Top', '+ 2.50 FT (0.76m)', '2.5 FT', 'Rainwater runoff defense & plinth beam', 'Mandatory Buffer'],
            ['Ground Floor Slab', '+ 12.50 FT (3.81m)', '10.0 FT', '9.0 ft clear living headroom (NBC min 2.75m)', 'Compliant'],
            ['First Floor Slab', '+ 22.50 FT (6.86m)', '10.0 FT', '9.0 ft clear living headroom (NBC min 2.75m)', 'Compliant'],
            ['Terrace & Parapet', '+ 25.50 FT (7.77m)', '3.0 FT', 'Safety parapet wall (exceeds 1.0m safety rule)', 'Permitted'],
            ['Staircase Headroom', '+ 30.00 FT (9.14m)', '7.5 FT', 'Weather enclosure & water tank tower', 'Permitted Feature'],
            ['TOTAL STRUCTURE HEIGHT', `${heightDetails.totalProposedHeightFt.toFixed(2)} FT (${heightDetails.totalProposedHeightM.toFixed(2)}m)`, '—', `Statutory ceiling: ${heightDetails.maxPermittedHeightFt.toFixed(2)} FT (${heightDetails.maxPermittedHeightM.toFixed(2)}m)`, heightDetails.isCompliant ? 'STRICTLY COMPLIANT' : 'NON-COMPLIANT'],
          ].map(([lvl, fin, flHt, purp, stat], idx) => (
            <View key={idx} style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}, idx === 6 ? { backgroundColor: '#F0F5F3' } : {}]}>
              <Text style={[styles.tdBold, { width: '22%', color: idx === 6 ? C.forest : C.charcoal }]}>{lvl}</Text>
              <Text style={[styles.tdBold, { width: '20%', color: idx === 6 ? C.terracotta : C.charcoal }]}>{fin}</Text>
              <Text style={[styles.td, { width: '16%' }]}>{flHt}</Text>
              <Text style={[styles.tdMuted, { width: '26%' }]}>{purp}</Text>
              <Text style={[styles.tdBold, styles.tdRight, { width: '16%', color: C.forestLt }]}>{stat}</Text>
            </View>
          ))}
        </View>

        {/* Small Building Height Assumption Note */}
        <View style={styles.infoBox}>
          <Text style={styles.boxTitle}>Municipal Building Height Framework &amp; Safety Notice</Text>
          <Text style={styles.boxText}>
            {heightDetails.ruleTitle}: {heightDetails.ruleDescription} {heightDetails.roadWidthConditionNote ? `${heightDetails.roadWidthConditionNote}. ` : ''}Building height is measured from the permanent center crown of the abutting public road to the top of the roof slab / stair headroom. Any residential structure proposed above 15m (49.21 ft) triggers mandatory high-rise categorization and requires Fire and Emergency Services Department statutory clearance.
          </Text>
        </View>

        <DocFooter section="Section 03: Building Height &amp; Vertical Stacking" />
      </Page>

      {/* ══════════════════════════════════════════════════
          PAGE 4 — SECTION 04: CONFIGURATION & SECTION 05: COST OVERVIEW
      ══════════════════════════════════════════════════ */}
      <Page size="A4" style={styles.page}>
        <RunHeader section="Section 04 &amp; 05: Configuration &amp; Cost Overview" />

        {/* Section 04 */}
        <View style={styles.sectionBanner}>
          <Text style={styles.sectionBannerText}>Section 04 — Home Configuration &amp; Area Schedule</Text>
          <Text style={styles.sectionBannerSub}>Spatial Breakdown &amp; Area Definitions</Text>
        </View>

        {/* Area Definitions Box */}
        <View style={{ flexDirection: 'row', gap: 4, marginBottom: 5 }}>
          {[
            ['Plot Area', `${num(plotArea)} sq.ft`, 'Total surveyed land boundary.'],
            ['Buildable Footprint', `${num(buildableFootprint)} sq.ft`, 'Ground building envelope within setbacks.'],
            ['Built-Up Area (BUA)', `${num(totalBUA)} sq.ft`, 'Total covered area across all floors.'],
            ['Carpet Usable Area', `${num(Math.round(totalBUA * 0.76))} sq.ft`, 'Net usable interior floor space.'],
          ].map(([title, val, sub], idx) => (
            <View key={idx} style={[styles.kpiCard, { flex: 1 }]}>
              <Text style={styles.kpiLabel}>{title}</Text>
              <Text style={[styles.kpiValue, { fontSize: 8 }]}>{val}</Text>
              <Text style={styles.kpiSub}>{sub}</Text>
            </View>
          ))}
        </View>

        {/* Floor-by-Floor Table */}
        <View style={styles.tableContainer}>
          <View style={styles.tableHeaderRow} fixed>
            <Text style={[styles.th, { width: '22%' }]}>Floor Level</Text>
            <Text style={[styles.th, { width: '48%' }]}>Allocated Program &amp; Spaces</Text>
            <Text style={[styles.th, styles.tdRight, { width: '15%' }]}>Gross BUA</Text>
            <Text style={[styles.th, styles.tdRight, { width: '15%' }]}>Est. Carpet</Text>
          </View>
          {[
            ['Ground Floor', `Living, Kitchen, Dining, 1 Guest Bed, 1 Bath, Car Parking (${input?.carCount || 1} Car, ${input?.bikeCount || 2} Bikes)`, `${num(area?.buaPerFloorSqFt || Math.round(totalBUA / 2))} sq.ft`, `${num(Math.round((area?.buaPerFloorSqFt || Math.round(totalBUA / 2)) * 0.76))} sq.ft`],
            ['First Floor', `Master Bedroom with attached bath, 1 Child Bedroom, 1 Family Lounge, Balcony, Pooja`, `${num(totalBUA - (area?.buaPerFloorSqFt || Math.round(totalBUA / 2)))} sq.ft`, `${num(Math.round((totalBUA - (area?.buaPerFloorSqFt || Math.round(totalBUA / 2))) * 0.76))} sq.ft`],
            ['Rooftop Terrace', `Overhead water tank tower, solar water heater provisions, stair headroom`, 'Excluded from BUA', 'Open to Sky'],
          ].map(([lvl, prog, buaCol, carpCol], idx) => (
            <View key={idx} style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]}>
              <Text style={[styles.tdBold, { width: '22%' }]}>{lvl}</Text>
              <Text style={[styles.tdMuted, { width: '48%' }]}>{prog}</Text>
              <Text style={[styles.td, styles.tdRight, { width: '15%' }]}>{buaCol}</Text>
              <Text style={[styles.tdBold, styles.tdRight, { width: '15%' }]}>{carpCol}</Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { width: '70%' }]}>Total Residential Built-Up Area (Gross BUA)</Text>
            <Text style={[styles.totalValue, { width: '30%' }]}>{num(totalBUA)} sq.ft</Text>
          </View>
        </View>

        {/* Section 05 */}
        <View style={[styles.sectionBanner, { marginTop: 4 }]}>
          <Text style={styles.sectionBannerText}>Section 05 — Construction Cost Overview &amp; Distribution</Text>
          <Text style={styles.sectionBannerSub}>Financial Model &amp; Commercial Allocation</Text>
        </View>

        {/* 4 Financial Metric Cards with Realistic Range */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCardAlt}>
            <Text style={[styles.kpiLabel, { color: C.terracotta }]}>Total Estimated Budget</Text>
            <Text style={[styles.kpiValue, { fontSize: 10, color: C.forest }]}>{fmt(totalCost)}</Text>
            <Text style={styles.kpiSub}>All-Inclusive Complete Build</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Effective All-In Rate</Text>
            <Text style={styles.kpiValue}>₹{num(budget?.costPerSqFt)} / sq.ft</Text>
            <Text style={styles.kpiSub}>Gross Built-Up Area basis</Text>
          </View>
          <View style={styles.kpiCardAlt}>
            <Text style={[styles.kpiLabel, { color: C.terracotta }]}>Realistic Cost Range (±4%)</Text>
            <Text style={[styles.kpiValue, { fontSize: 8.5 }]}>{fmt(minCostRange)} – {fmt(maxCostRange)}</Text>
            <Text style={styles.kpiSub}>Standard construction tolerance</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Direct Construction</Text>
            <Text style={styles.kpiValue}>{fmt(budget?.directConstructionBudget)}</Text>
            <Text style={styles.kpiSub}>₹{num(budget?.directCostPerSqFt)}/sq.ft (Materials + Labour)</Text>
          </View>
        </View>

        {/* Commercial Cost Distribution Table */}
        <View style={styles.tableContainer}>
          <View style={styles.tableHeaderRow} fixed>
            <Text style={[styles.th, { width: W_COMM.name }]}>Cost Category</Text>
            <Text style={[styles.th, { width: W_COMM.desc }]}>What It Covers</Text>
            <Text style={[styles.th, styles.tdRight, { width: W_COMM.amt }]}>Amount (₹)</Text>
            <Text style={[styles.th, styles.tdRight, { width: W_COMM.pct }]}>Share</Text>
          </View>
          {[
            ['1. Building Materials', 'Steel, cement, sand, stone, blocks, tiles & paint', budget?.directMaterialCost || 0],
            ['2. Work & Labour', 'Concrete work, wall building, plastering & tiling labour', budget?.directLabourCost || 0],
            ['3. Fittings & Fixtures', 'Doors, windows, switches, lights, taps & sanitaryware', budget?.directFixtureCost || 0],
            ['4. Contractor Margin', 'Site supervision, tools, scaffolding & overheads', budget?.contractorMargin || 0],
            ['5. Safety Buffer (Contingency)', 'Buffer for small market price or site changes', budget?.contingency || 0],
            ['6. Engineering & Design Fees', 'Architectural drawings and structural design', budget?.professionalFees || 0],
            ['7. Taxes (GST)', 'Applicable GST on construction works', budget?.gstAmount || 0],
          ]
            .filter(([, , amt]) => (amt as number) > 0)
            .map(([headName, scopeDesc, amt], idx) => (
              <View key={idx} style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]}>
                <Text style={[styles.tdBold, { width: W_COMM.name }]}>{headName as string}</Text>
                <Text style={[styles.tdMuted, { width: W_COMM.desc }]}>{scopeDesc as string}</Text>
                <Text style={[styles.tdBold, styles.tdRight, { width: W_COMM.amt }]}>{fmt(amt as number)}</Text>
                <Text style={[styles.tdMuted, styles.tdRight, { width: W_COMM.pct }]}>
                  {(((amt as number) / safeTotal) * 100).toFixed(1)}%
                </Text>
              </View>
            ))}
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { width: '72%' }]}>Total Estimated Home Construction Cost</Text>
            <Text style={[styles.totalValue, { width: '16%' }]}>{fmt(totalCost)}</Text>
            <Text style={[styles.totalValue, { width: '12%' }]}>100.0%</Text>
          </View>
        </View>

        {/* Cost Disclaimer */}
        <View style={styles.warningBox} wrap={false}>
          <Text style={[styles.boxTitle, { color: C.terracottaDark }]}>How These Costs Are Calculated</Text>
          <Text style={styles.boxText}>
            All amounts reflect Q1 2026 {city} market rates and include standard material, labour, and execution allowances within the unit rates above. Actual contractor quotes usually fall within ±4% depending on site access and final design choices.
          </Text>
        </View>

        <DocFooter section="Section 04 &amp; 05: Configuration &amp; Cost Overview" />
      </Page>

      {/* ══════════════════════════════════════════════════
          PAGE 5 — SECTION 06: DETAILED WORKS BOQ (PART 1)
      ══════════════════════════════════════════════════ */}
      <Page size="A4" style={styles.page}>
        <RunHeader section="Section 06: Detailed Works Bill of Quantities (BOQ)" />

        <View style={styles.sectionBanner}>
          <Text style={styles.sectionBannerText}>Section 06 — Detailed Works Bill of Quantities (BOQ)</Text>
          <Text style={styles.sectionBannerSub}>Part 1: Substructure, Superstructure &amp; Masonry</Text>
        </View>

        <Text style={styles.subSectionTitle}>Division A &amp; B — Pre-Construction, Excavation &amp; Substructure Works</Text>
        <View style={styles.tableContainer}>
          <View style={styles.tableHeaderRow} fixed>
            <Text style={[styles.th, { width: W_BOQ.sl }]}>Sl</Text>
            <Text style={[styles.th, { width: W_BOQ.desc }]}>Trade Activity &amp; Engineering Specification</Text>
            <Text style={[styles.th, styles.tdRight, { width: W_BOQ.qty }]}>Qty / Unit</Text>
            <Text style={[styles.th, styles.tdRight, { width: W_BOQ.rate }]}>Rate (₹)</Text>
            <Text style={[styles.th, styles.tdRight, { width: W_BOQ.amt }]}>Amount (₹)</Text>
          </View>
          {divSubstructure.map((item, idx) => (
            <View key={idx} style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]} wrap={false}>
              <Text style={[styles.tdMuted, { width: W_BOQ.sl }]}>{idx + 1}</Text>
              <View style={{ width: W_BOQ.desc }}>
                <Text style={styles.tdBold}>{item.description}</Text>
                {item.remarks ? <Text style={[styles.tdMuted, { fontSize: 5.2 }]}>{item.remarks}</Text> : null}
              </View>
              <Text style={[styles.tdMuted, styles.tdRight, { width: W_BOQ.qty }]}>
                {num(item.quantity)} {formatUnitLabel(item.unit)}
              </Text>
              <Text style={[styles.tdMuted, styles.tdRight, { width: W_BOQ.rate }]}>
                ₹{item.unitRate?.toLocaleString('en-IN')}
              </Text>
              <Text style={[styles.tdBold, styles.tdRight, { width: W_BOQ.amt }]}>{fmt(item.amount)}</Text>
            </View>
          ))}
          <View style={[styles.tableRow, { backgroundColor: C.bgSage }]}>
            <Text style={[styles.tdBold, { width: '70%', color: C.forest }]}>Subtotal — Division A &amp; B Substructure</Text>
            <Text style={[styles.tdBold, styles.tdRight, { width: '30%', color: C.forest }]}>
              {fmt(divSubstructure.reduce((s, i) => s + (i.amount || 0), 0))}
            </Text>
          </View>
        </View>

        <Text style={styles.subSectionTitle}>Division C — Superstructure RCC Concrete &amp; Rebar Framing</Text>
        <View style={styles.tableContainer}>
          <View style={styles.tableHeaderRow} fixed>
            <Text style={[styles.th, { width: W_BOQ.sl }]}>Sl</Text>
            <Text style={[styles.th, { width: W_BOQ.desc }]}>Trade Activity &amp; Engineering Specification</Text>
            <Text style={[styles.th, styles.tdRight, { width: W_BOQ.qty }]}>Qty / Unit</Text>
            <Text style={[styles.th, styles.tdRight, { width: W_BOQ.rate }]}>Rate (₹)</Text>
            <Text style={[styles.th, styles.tdRight, { width: W_BOQ.amt }]}>Amount (₹)</Text>
          </View>
          {divSuperstructure.map((item, idx) => (
            <View key={idx} style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]} wrap={false}>
              <Text style={[styles.tdMuted, { width: W_BOQ.sl }]}>{divSubstructure.length + idx + 1}</Text>
              <View style={{ width: W_BOQ.desc }}>
                <Text style={styles.tdBold}>{item.description}</Text>
                {item.remarks ? <Text style={[styles.tdMuted, { fontSize: 5.2 }]}>{item.remarks}</Text> : null}
              </View>
              <Text style={[styles.tdMuted, styles.tdRight, { width: W_BOQ.qty }]}>
                {num(item.quantity)} {formatUnitLabel(item.unit)}
              </Text>
              <Text style={[styles.tdMuted, styles.tdRight, { width: W_BOQ.rate }]}>
                ₹{item.unitRate?.toLocaleString('en-IN')}
              </Text>
              <Text style={[styles.tdBold, styles.tdRight, { width: W_BOQ.amt }]}>{fmt(item.amount)}</Text>
            </View>
          ))}
          <View style={[styles.tableRow, { backgroundColor: C.bgSage }]}>
            <Text style={[styles.tdBold, { width: '70%', color: C.forest }]}>Subtotal — Division C RCC Superstructure</Text>
            <Text style={[styles.tdBold, styles.tdRight, { width: '30%', color: C.forest }]}>
              {fmt(divSuperstructure.reduce((s, i) => s + (i.amount || 0), 0))}
            </Text>
          </View>
        </View>

        <DocFooter section="Section 06: Detailed Works BOQ (Part 1)" />
      </Page>

      {/* ══════════════════════════════════════════════════
          PAGE 6 — SECTION 06: DETAILED WORKS BOQ (PART 2)
      ══════════════════════════════════════════════════ */}
      <Page size="A4" style={styles.page}>
        <RunHeader section="Section 06: Detailed Works Bill of Quantities (BOQ)" />

        <View style={styles.sectionBanner}>
          <Text style={styles.sectionBannerText}>Section 06 — Detailed Works Bill of Quantities (BOQ)</Text>
          <Text style={styles.sectionBannerSub}>Part 2: Walls, Finishes, Doors/Windows &amp; Wiring/Plumbing</Text>
        </View>

        <Text style={styles.subSectionTitle}>Division D &amp; E — Masonry Walls, Plastering &amp; Waterproofing</Text>
        <View style={styles.tableContainer}>
          <View style={styles.tableHeaderRow} fixed>
            <Text style={[styles.th, { width: W_BOQ.sl }]}>Sl</Text>
            <Text style={[styles.th, { width: W_BOQ.desc }]}>Trade Activity &amp; Engineering Specification</Text>
            <Text style={[styles.th, styles.tdRight, { width: W_BOQ.qty }]}>Qty / Unit</Text>
            <Text style={[styles.th, styles.tdRight, { width: W_BOQ.rate }]}>Rate (₹)</Text>
            <Text style={[styles.th, styles.tdRight, { width: W_BOQ.amt }]}>Amount (₹)</Text>
          </View>
          {divMasonryPlaster.map((item, idx) => (
            <View key={idx} style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]} wrap={false}>
              <Text style={[styles.tdMuted, { width: W_BOQ.sl }]}>{divSubstructure.length + divSuperstructure.length + idx + 1}</Text>
              <View style={{ width: W_BOQ.desc }}>
                <Text style={styles.tdBold}>{item.description}</Text>
                {item.remarks ? <Text style={[styles.tdMuted, { fontSize: 5.2 }]}>{item.remarks}</Text> : null}
              </View>
              <Text style={[styles.tdMuted, styles.tdRight, { width: W_BOQ.qty }]}>
                {num(item.quantity)} {formatUnitLabel(item.unit)}
              </Text>
              <Text style={[styles.tdMuted, styles.tdRight, { width: W_BOQ.rate }]}>
                ₹{item.unitRate?.toLocaleString('en-IN')}
              </Text>
              <Text style={[styles.tdBold, styles.tdRight, { width: W_BOQ.amt }]}>{fmt(item.amount)}</Text>
            </View>
          ))}
          <View style={[styles.tableRow, { backgroundColor: C.bgSage }]}>
            <Text style={[styles.tdBold, { width: '70%', color: C.forest }]}>Subtotal — Division D &amp; E Masonry &amp; Plaster</Text>
            <Text style={[styles.tdBold, styles.tdRight, { width: '30%', color: C.forest }]}>
              {fmt(divMasonryPlaster.reduce((s, i) => s + (i.amount || 0), 0))}
            </Text>
          </View>
        </View>

        <Text style={styles.subSectionTitle}>Division F, G &amp; H — Flooring, Doors, Painting, Wiring &amp; Plumbing</Text>
        <View style={styles.tableContainer}>
          <View style={styles.tableHeaderRow} fixed>
            <Text style={[styles.th, { width: W_BOQ.sl }]}>Sl</Text>
            <Text style={[styles.th, { width: W_BOQ.desc }]}>Trade Activity &amp; Engineering Specification</Text>
            <Text style={[styles.th, styles.tdRight, { width: W_BOQ.qty }]}>Qty / Unit</Text>
            <Text style={[styles.th, styles.tdRight, { width: W_BOQ.rate }]}>Rate (₹)</Text>
            <Text style={[styles.th, styles.tdRight, { width: W_BOQ.amt }]}>Amount (₹)</Text>
          </View>
          {[...divFinishes, ...divMEP].map((item, idx) => (
            <View key={idx} style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]} wrap={false}>
              <Text style={[styles.tdMuted, { width: W_BOQ.sl }]}>{divSubstructure.length + divSuperstructure.length + divMasonryPlaster.length + idx + 1}</Text>
              <View style={{ width: W_BOQ.desc }}>
                <Text style={styles.tdBold}>{item.description}</Text>
                {item.remarks ? <Text style={[styles.tdMuted, { fontSize: 5.2 }]}>{item.remarks}</Text> : null}
              </View>
              <Text style={[styles.tdMuted, styles.tdRight, { width: W_BOQ.qty }]}>
                {num(item.quantity)} {formatUnitLabel(item.unit)}
              </Text>
              <Text style={[styles.tdMuted, styles.tdRight, { width: W_BOQ.rate }]}>
                ₹{item.unitRate?.toLocaleString('en-IN')}
              </Text>
              <Text style={[styles.tdBold, styles.tdRight, { width: W_BOQ.amt }]}>{fmt(item.amount)}</Text>
            </View>
          ))}
          <View style={[styles.tableRow, { backgroundColor: C.bgSage }]}>
            <Text style={[styles.tdBold, { width: '70%', color: C.forest }]}>Subtotal — Division F, G &amp; H Finishes &amp; Services</Text>
            <Text style={[styles.tdBold, styles.tdRight, { width: '30%', color: C.forest }]}>
              {fmt([...divFinishes, ...divMEP].reduce((s, i) => s + (i.amount || 0), 0))}
            </Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { width: '70%' }]}>Section 06 Grand Total — Complete Works BOQ</Text>
            <Text style={[styles.totalValue, { width: '30%' }]}>{fmt(budget?.baseConstructionCost)}</Text>
          </View>
        </View>

        <DocFooter section="Section 06: Detailed Works BOQ (Part 2)" />
      </Page>

      {/* ══════════════════════════════════════════════════
          PAGE 6 — SECTION 07: PHYSICAL MATERIAL TAKEOFF
      ══════════════════════════════════════════════════ */}
      <Page size="A4" style={styles.page}>
        <RunHeader section="Section 07: Physical Material Takeoff Schedule" />

        <View style={styles.sectionBanner}>
          <Text style={styles.sectionBannerText}>Section 07 — Physical Material Takeoff Schedule (Consumables)</Text>
          <Text style={styles.sectionBannerSub}>Quantities What We Consume</Text>
        </View>

        {/* Core Material KPI Cards */}
        <View style={styles.kpiRow}>
          {[
            ['Structural TMT Steel', `${quantities?.steelTonnes || 0} Tonnes`, `${num(quantities?.steelKg)} kg (${input?.materialBrands?.steel || 'Tata Tiscon'})`],
            ['Portland Cement', `${num(quantities?.cementBags)} Bags`, `50 kg Bags (${input?.materialBrands?.cement || 'UltraTech OPC 53'})`],
            [
              'Sand & Aggregates',
              `${num((quantities?.mSandCuFt || 0) + (quantities?.pSandCuFt || 0) + (quantities?.coarseAggregateCuFt || 0))} CFT`,
              'M-Sand + P-Sand + 20mm Metal',
            ],
            [
              'Masonry Wall Units',
              `${num(quantities?.masonryUnitsCount)} Pieces`,
              `${num(quantities?.blockWallCoverageSqFt || quantities?.netWallAreaSqFt)} sq.ft wall face`,
            ],
          ].map(([lbl, val, sub], i) => (
            <View key={i} style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>{lbl}</Text>
              <Text style={styles.kpiValue}>{val}</Text>
              <Text style={styles.kpiSub}>{sub}</Text>
            </View>
          ))}
        </View>

        {/* Itemized Material Schedule Table */}
        <View style={styles.tableContainer}>
          <View style={styles.tableHeaderRow} fixed>
            <Text style={[styles.th, { width: '6%' }]}>Sl</Text>
            <Text style={[styles.th, { width: '48%' }]}>Material &amp; Specification Brand</Text>
            <Text style={[styles.th, styles.tdRight, { width: '15%' }]}>Physical Qty</Text>
            <Text style={[styles.th, styles.tdRight, { width: '15%' }]}>Unit Rate (₹)</Text>
            <Text style={[styles.th, styles.tdRight, { width: '16%' }]}>Total Cost (₹)</Text>
          </View>
          {(materialSchedule || []).map((mat, idx) => (
            <View key={idx} style={[styles.tableRow, { paddingVertical: 2.1 }, idx % 2 === 1 ? styles.tableRowAlt : {}]} wrap={false}>
              <Text style={[styles.tdMuted, { width: '6%' }]}>{mat.slNo}</Text>
              <View style={{ width: '48%' }}>
                <Text style={styles.tdBold}>{mat.material}</Text>
                <Text style={[styles.tdMuted, { fontSize: 5.3 }]}>
                  {mat.brand} &bull; {mat.specification}
                </Text>
              </View>
              <Text style={[styles.tdMuted, styles.tdRight, { width: '15%' }]}>
                {num(mat.quantity)} {formatUnitLabel(mat.unit)}
              </Text>
              <Text style={[styles.tdMuted, styles.tdRight, { width: '15%' }]}>
                ₹{mat.unitRate?.toLocaleString('en-IN')}
              </Text>
              <Text style={[styles.tdBold, styles.tdRight, { width: '16%' }]}>{fmt(mat.amount)}</Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { width: '70%' }]}>Section 07 Total — Direct Physical Consumables</Text>
            <Text style={[styles.totalValue, { width: '30%' }]}>
              {fmt((materialSchedule || []).reduce((s, m) => s + (m.amount || 0), 0))}
            </Text>
          </View>
        </View>

        {/* Material Invariance Principle Box */}
        <View style={styles.infoBox} wrap={false}>
          <Text style={styles.boxTitle}>Physical Consumption &amp; Brand Invariance Principle</Text>
          <Text style={styles.boxText}>
            Physical material quantities (steel tonnage, cement bags, masonry block counts, sand CFT) are calculated directly from architectural dimensions, structural loads, and floor areas. Selecting alternative brands (e.g. Tata Tiscon vs JSW Steel, or UltraTech vs ACC Cement) adjusts the unit rate and commercial budget while physical quantities remain strictly invariant.
          </Text>
        </View>

        <DocFooter section="Section 07: Physical Material Takeoff" />
      </Page>

      {/* ══════════════════════════════════════════════════
          PAGE 7 — SECTION 08: SPECIFICATIONS & SECTION 09: FINISHES/FIXTURES
      ══════════════════════════════════════════════════ */}
      <Page size="A4" style={styles.page}>
        <RunHeader section="Section 08 &amp; 09: Specifications &amp; Installed Fixtures" />

        {/* Section 08 */}
        <View style={styles.sectionBanner}>
          <Text style={styles.sectionBannerText}>Section 08 — Structural &amp; Material Specifications</Text>
          <Text style={styles.sectionBannerSub}>Selected Standards &amp; Engineering Grades</Text>
        </View>

        <View style={styles.tableContainer}>
          <View style={styles.tableHeaderRow} fixed>
            <Text style={[styles.th, { width: '30%' }]}>Component / Category</Text>
            <Text style={[styles.th, { width: '40%' }]}>Material Specification &amp; Engineering Grade</Text>
            <Text style={[styles.th, styles.tdRight, { width: '30%' }]}>Benchmark Standard</Text>
          </View>
          {[
            ['Structural Steel Rebar', `High-Yield TMT Fe 550D (${input?.materialBrands?.steel || 'Tata Tiscon'})`, 'IS 1786 (Seismic Resistant)'],
            ['Portland Cement', `53-Grade Ordinary Portland Cement (${input?.materialBrands?.cement || 'UltraTech'})`, 'IS 269 / IS 12269'],
            ['Ready-Mix Concrete', 'M25 Columns/Slabs (28-day 25 N/mm²), M20 Footings', 'IS 456:2000 Code of Practice'],
            ['Masonry Wall Blocks', 'Solid Concrete Blocks 6" External / 4" Internal', 'IS 2185 (Part 1) Heavy Duty'],
            ['Fine Aggregate (Sand)', 'Manufactured Sand (M-Sand) Zone II for RCC, P-Sand for Plaster', 'IS 383:2016 Silt Free'],
            ['Anti-Termite Treatment', 'Chlorpyrifos chemical soil barrier along foundation trenches', 'IS 6313 (Part 2)'],
          ].map(([comp, spec, std], idx) => (
            <View key={idx} style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]}>
              <Text style={[styles.tdBold, { width: '30%' }]}>{comp}</Text>
              <Text style={[styles.td, { width: '40%' }]}>{spec}</Text>
              <Text style={[styles.tdMuted, styles.tdRight, { width: '30%' }]}>{std}</Text>
            </View>
          ))}
        </View>

        {/* Section 09 */}
        <View style={[styles.sectionBanner, { marginTop: 4 }]}>
          <Text style={styles.sectionBannerText}>Section 09 — Finishes &amp; Installed Fixtures Schedule</Text>
          <Text style={styles.sectionBannerSub}>What We Install</Text>
        </View>

        {/* Installed Systems Overview */}
        <View style={styles.kpiRow}>
          {[
            ['Electrical Points', `${quantities?.totalElectricalPoints || 90} Points`, `${quantities?.lightingPoints || 36} lights · ${quantities?.socketPoints || 35} sockets`],
            ['Plumbing Outlets', `${(quantities?.totalWaterPoints || 15) + (quantities?.totalDrainagePoints || 9)} Points`, `${quantities?.totalWaterPoints || 15} supply · ${quantities?.totalDrainagePoints || 9} drain`],
            ['Sanitary Suites', `${quantities?.bathroomFixtureSets || 3} Suites`, `${quantities?.wcCount || 3} EWCs · ${quantities?.washBasinCount || 3} Basins`],
            ['Doors & Windows', `${(quantities?.totalDoorsCount || 10) + (quantities?.windowsCount || 11)} Units`, `${quantities?.totalDoorsCount || 10} doors · ${quantities?.windowsCount || 11} windows`],
          ].map(([lbl, val, sub], i) => (
            <View key={i} style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>{lbl}</Text>
              <Text style={styles.kpiValue}>{val}</Text>
              <Text style={styles.kpiSub}>{sub}</Text>
            </View>
          ))}
        </View>

        {/* Compact Fixtures Table */}
        <View style={styles.tableContainer}>
          <View style={styles.tableHeaderRow} fixed>
            <Text style={[styles.th, { width: '8%' }]}>Sl</Text>
            <Text style={[styles.th, { width: '46%' }]}>System / Installed Specification</Text>
            <Text style={[styles.th, styles.tdRight, { width: '15%' }]}>Qty / Unit</Text>
            <Text style={[styles.th, styles.tdRight, { width: '15%' }]}>Unit Rate (₹)</Text>
            <Text style={[styles.th, styles.tdRight, { width: '16%' }]}>Amount (₹)</Text>
          </View>
          {allFixtures.slice(0, 10).map((item, idx) => (
            <View key={idx} style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]} wrap={false}>
              <Text style={[styles.tdMuted, { width: '8%' }]}>{item.slNo}</Text>
              <View style={{ width: '46%' }}>
                <Text style={styles.tdBold}>{item.item}</Text>
                <Text style={[styles.tdMuted, { fontSize: 5.2 }]}>{item.brand} · {item.specification}</Text>
              </View>
              <Text style={[styles.tdMuted, styles.tdRight, { width: '15%' }]}>
                {num(item.quantity)} {formatUnitLabel(item.unit)}
              </Text>
              <Text style={[styles.tdMuted, styles.tdRight, { width: '15%' }]}>
                ₹{item.unitRate?.toLocaleString('en-IN')}
              </Text>
              <Text style={[styles.tdBold, styles.tdRight, { width: '16%' }]}>{fmt(item.amount)}</Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { width: '70%' }]}>Section 09 Total — Installed Fixtures &amp; Systems</Text>
            <Text style={[styles.totalValue, { width: '30%' }]}>
              {fmt(allFixtures.reduce((s, f) => s + (f.amount || 0), 0))}
            </Text>
          </View>
        </View>

        {/* Fixtures Note */}
        <View style={styles.infoBox} wrap={false}>
          <Text style={styles.boxTitle}>MEP &amp; Fixture Engineering Note</Text>
          <Text style={styles.boxText}>
            Conduit gauges, copper wire circuit runs, and water supply pipe sizing reflect standard Indian architectural benchmarks. Final electrical load sanctions (BESCOM) and plumbing invert levels should be validated by appointed consultants before wall chasses closure.
          </Text>
        </View>

        <DocFooter section="Section 08 &amp; 09: Specifications &amp; Installed Fixtures" />
      </Page>

      {/* ══════════════════════════════════════════════════
          PAGE 8 — SECTION 10: SCOPE, INCLUSIONS & EXCLUSIONS
      ══════════════════════════════════════════════════ */}
      <Page size="A4" style={styles.page}>
        <RunHeader section="Section 10: Scope Boundaries, Inclusions &amp; Exclusions" />

        <View style={styles.sectionBanner}>
          <Text style={styles.sectionBannerText}>Section 10 — Scope Boundaries: Inclusions &amp; Exclusions</Text>
          <Text style={styles.sectionBannerSub}>Transparent Scope Demarcation for Contractor Review</Text>
        </View>

        {/* 2-Column Side-by-Side Checklist */}
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
          {/* Column 1: Inclusions */}
          <View style={{ flex: 1, backgroundColor: C.bgSage, borderWidth: 0.8, borderColor: C.sageBorder, borderRadius: 4, padding: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 6, borderBottomWidth: 0.8, borderBottomColor: C.forest, paddingBottom: 4 }}>
              <Svg width={10} height={10} viewBox="0 0 12 12">
                <Rect x={0.5} y={0.5} width={11} height={11} rx={2} fill={C.forest} />
                <Path d="M3 6.2 L5.1 8.3 L9.2 3.8" stroke="#FFFFFF" strokeWidth={1.5} fill="none" />
              </Svg>
              <Text style={{ fontSize: 7, fontFamily: PDF_FONT, fontWeight: 'bold', color: C.forest, textTransform: 'uppercase' }}>
                Included in This Estimate
              </Text>
            </View>
            {[
              'Complete site clearing, land demarcation & foundation excavation',
              'Substructure PCC bed, isolated footings & reinforced plinth beam framing',
              'Superstructure RCC framed columns, beams, staircase & floor slabs',
              'Full external (150mm) and internal (100mm) solid masonry block walls',
              'Internal smooth sponge plastering (1:4) & external double-coat sand plaster',
              'Waterproofing: sunken bathroom slabs, water sump & top terrace slab',
              'Vitrified tile supply & laying across all living, dining, bed & kitchen areas',
              'Anti-skid ceramic tiles in bathrooms/balconies with wall dado up to 7ft',
              'Teakwood main entrance door with brass lock; internal flush & WPC bath doors',
              '2.5-track uPVC sliding windows with mosquito mesh and louvred ventilators',
              'Concealed heavy-duty PVC conduits, FRLS copper wiring & modular switches',
              'Concealed CPVC hot/cold water supply lines, SWR drainage & sanitary suites',
              'Full 2-coat interior wall putty, acrylic primer & luxury emulsion painting',
              'Site engineer supervision, scaffolding, curing water storage & safety gear',
            ].map((item, idx) => (
              <View key={idx} style={{ flexDirection: 'row', gap: 5, marginBottom: 3.5, alignItems: 'flex-start' }}>
                <Svg width={7} height={7} viewBox="0 0 12 12" style={{ marginTop: 1.5 }}>
                  <Path d="M2 6.5 L4.8 9.2 L10 3.2" stroke={C.forest} strokeWidth={2} fill="none" />
                </Svg>
                <Text style={{ fontSize: 6, color: C.charcoal, flex: 1, lineHeight: 1.3 }}>{item}</Text>
              </View>
            ))}
          </View>

          {/* Column 2: Exclusions */}
          <View style={{ flex: 1, backgroundColor: '#FAEEE8', borderWidth: 0.8, borderColor: '#E8C5B8', borderRadius: 4, padding: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 6, borderBottomWidth: 0.8, borderBottomColor: C.terracottaDark, paddingBottom: 4 }}>
              <Svg width={10} height={10} viewBox="0 0 12 12">
                <Rect x={0.5} y={0.5} width={11} height={11} rx={2} fill={C.terracottaDark} />
                <Path d="M3.5 3.5 L8.5 8.5 M8.5 3.5 L3.5 8.5" stroke="#FFFFFF" strokeWidth={1.5} fill="none" />
              </Svg>
              <Text style={{ fontSize: 7, fontFamily: PDF_FONT, fontWeight: 'bold', color: C.terracottaDark, textTransform: 'uppercase' }}>
                Not Included (Separate Budget)
              </Text>
            </View>
            {[
              'Compound boundary wall and main gate beyond front column allowance',
              'Municipal building plan sanction fees, betterment charges & trade licenses',
              'BESCOM 3-phase permanent power meter deposit & external pole cable draw',
              'BWSSB permanent water meter deposit & underground sewer line connection',
              'Deep borewell drilling, casing pipe, submersible pump & yield testing',
              'Interior woodwork: modular kitchen cabinets, chimney, hob & wardrobes',
              'Loose furniture, curtains, decorative light fittings (fans/chandeliers) & ACs',
              'Solar rooftop photovoltaic (PV) power system and battery inverter',
              'Solar water heater rooftop installation and piping to bathrooms',
              'Garden landscaping, lawn preparation, compound exterior paver tiles',
              'Elevator / lift machine supply and commissioning (unless specifically checked)',
              'Structural changes after column casting or foundation excavation',
            ].map((item, idx) => (
              <View key={idx} style={{ flexDirection: 'row', gap: 5, marginBottom: 3.5, alignItems: 'flex-start' }}>
                <Svg width={7} height={7} viewBox="0 0 12 12" style={{ marginTop: 1.5 }}>
                  <Path d="M3 3 L9 9 M9 3 L3 9" stroke={C.terracottaDark} strokeWidth={2} fill="none" />
                </Svg>
                <Text style={{ fontSize: 6, color: C.charcoal, flex: 1, lineHeight: 1.3 }}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Site Conditions & Assumptions Box */}
        <View style={styles.infoBox} wrap={false}>
          <Text style={styles.boxTitle}>Standard Site Conditions &amp; Geotechnical Assumptions</Text>
          <Text style={styles.boxText}>
            1. Site Soil Strata: Assumed uniform firm gravelly soil with safe bearing capacity (SBC) of at least 180 kN/m² at 1.5m foundation depth. Black cotton, waterlogged, or rock strata require separate structural engineering design.{'\n'}
            2. Site Utilities: Assumes motorable road access and availability of potable construction curing water and temporary 3-phase electricity at the site boundary.{'\n'}
            3. Ground Slope: Assumes a level plot with no major slope cutting or retaining wall requirements.
          </Text>
        </View>

        <DocFooter section="Section 10: Scope Boundaries, Inclusions &amp; Exclusions" />
      </Page>

      {/* ══════════════════════════════════════════════════
          PAGE 9 — SECTION 11: TIMELINE & SECTION 12: MILESTONE PAYMENT PLANNING
      ══════════════════════════════════════════════════ */}
      <Page size="A4" style={styles.page}>
        <RunHeader section="Section 11 &amp; 12: Timeline &amp; Milestone Payment Plan" />

        {/* Section 11 */}
        <View style={styles.sectionBanner}>
          <Text style={styles.sectionBannerText}>Section 11 — Indicative Construction Timeline ({timeline?.totalMonths || 8} Months)</Text>
          <Text style={styles.sectionBannerSub}>Engineering Execution Roadmap</Text>
        </View>

        <View style={styles.tableContainer}>
          <View style={styles.tableHeaderRow} fixed>
            <Text style={[styles.th, { width: '15%' }]}>Phase</Text>
            <Text style={[styles.th, { width: '45%' }]}>Key Construction Works &amp; Milestones</Text>
            <Text style={[styles.th, { width: '20%' }]}>Window</Text>
            <Text style={[styles.th, styles.tdRight, { width: '20%' }]}>Status</Text>
          </View>
          {[
            ['Phase 1', 'Site setup, excavation, PCC bed & foundation footings', 'Weeks 1 – 6', 'Sequential'],
            ['Phase 2', 'Plinth beam casting, backfilling & ground floor columns', 'Weeks 7 – 12', 'Sequential'],
            ['Phase 3', 'Ground floor slab pour & first floor structural framing', 'Weeks 13 – 18', 'Sequential'],
            ['Phase 4', 'Terrace slab pour, external & internal block masonry', 'Weeks 19 – 24', 'Sequential'],
            ['Phase 5', 'Concealed electrical/plumbing rough-in & plastering', 'Weeks 25 – 28', 'Overlapping'],
            ['Phase 6', 'Waterproofing, vitrified tiling, door & window joinery', 'Weeks 29 – 32', 'Overlapping'],
            ['Phase 7', 'Painting, sanitary fixture install, testing & handover', 'Weeks 33 – 36', 'Final Stage'],
          ].map(([phaseNo, desc, win, status], idx) => (
            <View key={idx} style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]}>
              <Text style={[styles.tdBold, { width: '15%' }]}>{phaseNo}</Text>
              <Text style={[styles.tdMuted, { width: '45%' }]}>{desc}</Text>
              <Text style={[styles.td, { width: '20%' }]}>{win}</Text>
              <Text style={[styles.tdBold, styles.tdRight, { width: '20%', color: C.forestLt }]}>{status}</Text>
            </View>
          ))}
        </View>

        {/* Section 12 */}
        <View style={[styles.sectionBanner, { marginTop: 4 }]}>
          <Text style={styles.sectionBannerText}>Section 12 — Milestone Payment Planning Schedule</Text>
          <Text style={styles.sectionBannerSub}>Physical Work Verification Triggers</Text>
        </View>

        {/* Payment Plan Table */}
        <View style={styles.tableContainer}>
          <View style={styles.tableHeaderRow} fixed>
            <Text style={[styles.th, { width: '12%' }]}>Stage</Text>
            <Text style={[styles.th, { width: '48%' }]}>Construction Milestone &amp; Physical Verification Trigger</Text>
            <Text style={[styles.th, styles.tdRight, { width: '20%' }]}>Disbursement (INR)</Text>
            <Text style={[styles.th, styles.tdRight, { width: '20%' }]}>Stage %</Text>
          </View>
          {(paymentPlan && paymentPlan.length > 0 ? paymentPlan : [
            { stage: 1, title: 'Mobilization & Soil Setup', description: 'Advance upon agreement signing and excavation start', percentage: 10, amount: Math.round(totalCost * 0.10) },
            { stage: 2, title: 'Foundation & Plinth', description: 'Upon complete footing casting and plinth beam completion', percentage: 15, amount: Math.round(totalCost * 0.15) },
            { stage: 3, title: 'Ground Floor Slab', description: 'Upon casting and curing of ground floor ceiling slab', percentage: 15, amount: Math.round(totalCost * 0.15) },
            { stage: 4, title: 'First Floor Slab / Roof', description: 'Upon casting of upper floor framing and rooftop terrace slab', percentage: 15, amount: Math.round(totalCost * 0.15) },
            { stage: 5, title: 'Masonry & Plastering', description: 'Upon full blockwork completion and internal/external plaster', percentage: 15, amount: Math.round(totalCost * 0.15) },
            { stage: 6, title: 'Flooring & Rough-In', description: 'Upon vitrified tile laying and plumbing/wiring pulled', percentage: 15, amount: Math.round(totalCost * 0.15) },
            { stage: 7, title: 'Painting & Fixtures', description: 'Upon final paint coats, sanitary fitting and switches fitted', percentage: 10, amount: Math.round(totalCost * 0.10) },
            { stage: 8, title: 'Handover & Retention', description: 'Upon snagging clearance, deep clean and key handover', percentage: 5, amount: Math.round(totalCost * 0.05) },
          ]).map((stage, idx) => (
            <View key={idx} style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]} wrap={false}>
              <Text style={[styles.tdBold, { width: '12%' }]}>Stage {stage.stage}</Text>
              <View style={{ width: '48%' }}>
                <Text style={styles.tdBold}>{stage.title}</Text>
                {stage.description ? <Text style={[styles.tdMuted, { fontSize: 5.2 }]}>{stage.description}</Text> : null}
              </View>
              <Text style={[styles.tdBold, styles.tdRight, { width: '20%' }]}>{fmt(stage.amount)}</Text>
              <Text style={[styles.tdMuted, styles.tdRight, { width: '20%' }]}>{stage.percentage}%</Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { width: '60%' }]}>Total Scheduled Disbursements (All Stages)</Text>
            <Text style={[styles.totalValue, { width: '20%' }]}>{fmt(totalCost)}</Text>
            <Text style={[styles.totalValue, { width: '20%' }]}>100.0%</Text>
          </View>
        </View>

        {/* Homeowner Stage Payment Protection Guideline */}
        <View style={styles.warningBox} wrap={false}>
          <Text style={[styles.boxTitle, { color: C.terracottaDark }]}>Safe Payment Rule for Homeowners</Text>
          <Text style={styles.boxText}>
            Never pay by calendar dates alone. Release each stage payment only after checking that the work for that stage is finished on site. Hold back the final {(paymentPlan && paymentPlan.length > 0 ? paymentPlan[paymentPlan.length - 1]?.percentage : 5) ?? 5}% handover amount until all finishing checks and keys are handed over.
          </Text>
        </View>

        {/* Rate Master Source Metadata */}
        <View style={styles.infoBox} wrap={false}>
          <Text style={styles.boxTitle}>Rate Master Source &amp; Engineering Governance</Text>
          <Text style={styles.boxText}>
            Dataset: {rateMeta?.datasetVersion || 'HUTTY-RM-2026.1'} · Calculation Engine: {rateMeta?.calculationEngineVersion || 'v2.6.0'} · Mode: {rateMeta?.isLive ? 'Live Connected' : 'Q1 2026 Verified Baseline'} · Geographic Jurisdiction: {city}, Karnataka · Reference: IS 456, IS 1200, NBC 2016.
          </Text>
        </View>

        <DocFooter section="Section 11 &amp; 12: Timeline &amp; Milestone Payment Plan" />
      </Page>

      {/* ══════════════════════════════════════════════════
          PAGE 10 — ADDENDUM: CONTRACTOR QUOTE AUDIT & BENCHMARKS
      ══════════════════════════════════════════════════ */}
      <Page size="A4" style={styles.page}>
        <RunHeader section="Addendum: Contractor Quote Audit, Benchmarks &amp; Scenarios" />

        <View style={styles.sectionBanner}>
          <Text style={styles.sectionBannerText}>Addendum — Contractor Quote Vetting &amp; Market Tolerances</Text>
          <Text style={styles.sectionBannerSub}>Independent Quantity Surveying Benchmarks ({city} Q1 2026)</Text>
        </View>

        {/* Market Rate Tolerance Benchmarks */}
        <Text style={styles.subSectionTitle}>1. Key Trade Market Tolerances &amp; Allowable Variances</Text>
        <View style={styles.tableContainer}>
          <View style={styles.tableHeaderRow} fixed>
            <Text style={[styles.th, { width: '38%' }]}>Material / Trade Description</Text>
            <Text style={[styles.th, { width: '18%' }]}>Standard Unit</Text>
            <Text style={[styles.th, styles.tdRight, { width: '24%' }]}>Market Benchmark</Text>
            <Text style={[styles.th, styles.tdRight, { width: '20%' }]}>Allowable Variance</Text>
          </View>
          {[
            ['Structural TMT Steel (Fe 550D)', 'Per Kg', '₹68 – ₹76', '±5% tolerance'],
            ['53-Grade Portland Cement', '50kg Bag', '₹380 – ₹420', '±4% tolerance'],
            ['Solid Concrete Blocks (6")', 'Per Block', '₹42 – ₹48', '±5% tolerance'],
            ['Civil RCC Labour (Framed Structure)', 'Per sq.ft BUA', '₹240 – ₹280', '±6% tolerance'],
            ['Tile Laying & Grouting Labour', 'Per sq.ft', '₹35 – ₹45', '±8% tolerance'],
            ['Interior Emulsion Paint (2 Coats + Putty)', 'Per sq.ft', '₹18 – ₹26', '±7% tolerance'],
          ].map(([desc, u, bmk, tol], idx) => (
            <View key={idx} style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]}>
              <Text style={[styles.tdBold, { width: '38%' }]}>{desc}</Text>
              <Text style={[styles.tdMuted, { width: '18%' }]}>{u}</Text>
              <Text style={[styles.tdBold, styles.tdRight, { width: '24%' }]}>{bmk}</Text>
              <Text style={[styles.tdMuted, styles.tdRight, { width: '20%' }]}>{tol}</Text>
            </View>
          ))}
        </View>

        {/* High-Risk Missing Scope Checklist (Contractor Redlines) */}
        <Text style={styles.subSectionTitle}>2. Important Checks Before Signing a Contractor Quote</Text>
        <View style={{ marginBottom: 8, gap: 4 }}>
          {[
            ['Soil Bearing Capacity Test', 'Demand a written soil test report before foundation work starts. Turnkey contractors often skip this.'],
            ['Temporary Power & Curing Water', 'Confirm whether the temporary electricity meter, wiring, and curing water are included in the quote.'],
            ['Compound Wall & Gate Columns', 'Often billed as an extra cost later. Agree on boundary wall length and foundation depth in writing.'],
            ['Sump Waterproofing & Debris Removal', 'Confirm 2-coat waterproofing on underground water tanks and regular carting away of site debris.'],
          ].map(([head, note], idx) => (
            <View key={idx} style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-start', backgroundColor: '#FAEEE8', borderRadius: 3, padding: 5, borderWidth: 0.5, borderColor: '#E8C5B8' }}>
              <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: C.terracottaDark, alignItems: 'center', justifyContent: 'center', marginTop: 0.5 }}>
                <Text style={{ fontSize: 6.5, fontFamily: PDF_FONT, fontWeight: 'bold', color: '#FFFFFF' }}>!</Text>
              </View>
              <Text style={{ fontSize: 6, color: C.charcoal, flex: 1, lineHeight: 1.35 }}>
                <Text style={{ fontFamily: PDF_FONT, fontWeight: 'bold' }}>{head}: </Text>
                {note}
              </Text>
            </View>
          ))}
        </View>

        {/* Multi-Scenario Layout Comparison */}
        <Text style={styles.subSectionTitle}>3. Other Size Options on Your Plot ({plotLength}&apos; × {plotWidth}&apos;)</Text>
        <View style={styles.tableContainer}>
          <View style={styles.tableHeaderRow} fixed>
            <Text style={[styles.th, { width: '30%' }]}>Home Option</Text>
            <Text style={[styles.th, { width: '26%' }]}>Total Built Area</Text>
            <Text style={[styles.th, styles.tdRight, { width: '22%' }]}>Estimated Cost</Text>
            <Text style={[styles.th, styles.tdRight, { width: '22%' }]}>Rate Per Sq.Ft</Text>
          </View>
          {[
            ['Option A: Single Floor (Compact)', `${num(area?.buaPerFloorSqFt || Math.round(totalBUA / 2))} sq.ft`, fmt((area?.buaPerFloorSqFt || Math.round(totalBUA / 2)) * (budget?.costPerSqFt || 3592)), `₹${num(budget?.costPerSqFt || 3592)} / sq.ft`],
            ['Option B: Current Plan', `${num(totalBUA)} sq.ft`, fmt(totalCost), `₹${num(budget?.costPerSqFt)} / sq.ft`],
            ['Option C: +1 Extra Floor', `${num(totalBUA + Math.round(totalBUA / 2))} sq.ft`, fmt(totalCost + Math.round((totalBUA / 2) * (budget?.costPerSqFt || 3592) * 0.88)), `₹${num(Math.round((budget?.costPerSqFt || 3592) * 0.96))} / sq.ft`],
          ].map(([scen, buaCol, estBud, effR], idx) => (
            <View key={idx} style={[styles.tableRow, idx === 1 ? { backgroundColor: C.bgSage } : idx % 2 === 1 ? styles.tableRowAlt : {}]}>
              <Text style={[styles.tdBold, { width: '30%', color: idx === 1 ? C.forest : C.charcoal }]}>{scen}</Text>
              <Text style={[styles.tdBold, { width: '26%' }]}>{buaCol}</Text>
              <Text style={[styles.tdBold, styles.tdRight, { width: '22%' }]}>{estBud}</Text>
              <Text style={[styles.tdMuted, styles.tdRight, { width: '22%' }]}>{effR}</Text>
            </View>
          ))}
        </View>

        {/* Final Sign-off Box */}
        {isSample && (
          <View style={{ backgroundColor: '#FEF3C7', borderColor: '#F59E0B', borderWidth: 0.8, padding: 6, borderRadius: 2.5, marginBottom: 6 }} wrap={false}>
            <Text style={{ fontSize: 6.8, fontFamily: PDF_FONT, fontWeight: 'bold', color: '#92400E', marginBottom: 2 }}>
              SAMPLE REPORT NOTICE — NOT A REAL ESTIMATE
            </Text>
            <Text style={{ fontSize: 5.8, color: '#78350F', lineHeight: 1.35 }}>
              This is an illustrative sample construction report provided for demonstration purposes. It showcases the comprehensive structure, detailed works BOQ, material takeoff quantities, and payment schedules provided in Hutty's Complete Construction Planning &amp; Estimation Report. Figures in this sample are illustrative and must not be used for actual construction contracts.
            </Text>
          </View>
        )}
        <View style={styles.infoBox} wrap={false}>
          <Text style={styles.boxTitle}>Hutty Digital Quantity Surveying Assurance</Text>
          <Text style={styles.boxText}>
            Generated by Hutty Pre-Construction Technologies. This dossier is engineered to protect homeowners from contractor quotation ambiguities, unexpected budget escalation, and hidden scope exclusions. Visit https://hutty.in for live calculation updates and expert consultations.
          </Text>
        </View>

        <DocFooter section="Addendum: Contractor Quote Audit &amp; Benchmarks" />
      </Page>

      {/* ══════════════════════════════════════════════════
          PAGE 11 — PREMIUM CONSULTATION VETTING ANNEX
      ══════════════════════════════════════════════════ */}
      {isPremium && (
        <Page size="A4" style={styles.page}>
          <RunHeader section="Premium Annex: Expert Engineering Vetting Guide" />

          <View style={styles.sectionBanner}>
            <Text style={styles.sectionBannerText}>Supplementary Annex — Expert Consultation &amp; Vetting</Text>
            <Text style={styles.sectionBannerSub}>Structural Drawing Review &amp; Contractor Contract Guardrails</Text>
          </View>

          <Text style={styles.subSectionTitle}>1. Independent Structural Vetting Protocol</Text>
          <Text style={styles.paragraph}>
            This supplementary addendum is unlocked for project dossiers designated for senior architect or structural engineer review. Before executing an agreement with your general contractor, complete the following verification steps:
          </Text>

          <View style={styles.tableContainer}>
            <View style={styles.tableHeaderRow}>
              <Text style={[styles.th, { width: '25%' }]}>Checkpoint</Text>
              <Text style={[styles.th, { width: '45%' }]}>Standard Engineering Requirement</Text>
              <Text style={[styles.th, { width: '30%' }]}>Acceptable Tolerance</Text>
            </View>
            {[
              ['Soil SBC Test', 'Safe Bearing Capacity report by certified geotechnical lab', 'Minimum 150 kN/m² at 2.0m depth'],
              ['RCC Structural Drawings', 'Signed by licensed structural engineer (BBMP/Local Authority)', 'Zero deviation without written approval'],
              ['Concrete Mix Sampling', 'Cube compressive strength test at 7 and 28 days', 'M20: min 20 N/mm², M25: min 25 N/mm²'],
              ['Steel Rebar Heat Vetting', 'BIS certification tag and batch test certificates', 'Fe 550D / Fe 500D (IS 1786)'],
              ['Plinth Beam Elevation', 'Minimum 450mm above finished permanent road crown level', 'Strict mandatory barrier against water ingress'],
            ].map(([chk, req, tol], idx) => (
              <View key={idx} style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : {}]}>
                <Text style={[styles.tdBold, { width: '25%' }]}>{chk}</Text>
                <Text style={[styles.td, { width: '45%' }]}>{req}</Text>
                <Text style={[styles.tdMuted, { width: '30%' }]}>{tol}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.subSectionTitle}>2. Contractor Contractual Guardrails &amp; Penalty Clauses</Text>
          <View style={{ gap: 4, marginTop: 4 }}>
            {[
              'Defect Liability Period (DLP): Contractor must provide an unconditioned 12-month DLP backed by 5% retention money.',
              'Delay Liquidated Damages: Agreed penalty of 0.5% of remaining contract value per week of unexcused delay, capped at 5%.',
              'Material Substitution Ban: No brand substitutions permitted without prior written variance approval from the homeowner.',
              'Waterproofing Warranty: Minimum 10-year joint leak-free warranty certificate from chemical waterproofing specialist manufacturer.',
            ].map((clause, idx) => (
              <View key={idx} style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-start' }}>
                <Text style={{ fontSize: 7, color: C.forest, fontFamily: PDF_FONT, fontWeight: 'bold' }}>&bull;</Text>
                <Text style={{ fontSize: 6.6, color: C.charcoal, lineHeight: 1.35, flex: 1 }}>{clause}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.infoBox, { marginTop: 12 }]} wrap={false}>
            <Text style={styles.boxTitle}>Hutty Dedicated Expert Consultation</Text>
            <Text style={styles.boxText}>
              Homeowners preparing to sign construction contracts can book a 1-on-1 dossier vetting session with a Hutty Senior Architect or Quantity Surveyor. Visit https://hutty.in or WhatsApp Hutty Support for expedited scheduling.
            </Text>
          </View>

          <DocFooter section="Premium Annex: Structural &amp; Contractual Vetting Guide" />
        </Page>
      )}

    </Document>
  );
};
