import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { SetbackEvaluationResult } from '../../calculation-engine/data/setbackRules';

export interface PlotSetbackDiagramProps {
  evaluation: SetbackEvaluationResult;
  className?: string;
  compact?: boolean;
  selectedSide?: 'left' | 'right';
  onSelectSide?: (side: 'left' | 'right') => void;
  roadWidthFt?: number;
}

export const PlotSetbackDiagram: React.FC<PlotSetbackDiagramProps> = ({
  evaluation,
  className = '',
  compact = false,
  selectedSide,
  onSelectSide,
  roadWidthFt = 30,
}) => {
  const {
    plotLength,
    plotWidth,
    front,
    rear,
    left,
    right,
    buildableWidthFt,
    buildableDepthFt,
    buildableFootprintSqFt,
    plotAreaSqFt,
    isOutOfScope,
    isSupportedLocation,
    isValidDimensions,
    sideCondition,
  } = evaluation;

  // Internal state fallback if no parent controller
  const [internalSideChoice, setInternalSideChoice] = useState<'left' | 'right'>('left');
  const activeSideChoice = selectedSide ?? evaluation.selectedSide ?? internalSideChoice;

  const handleSideClick = (choice: 'left' | 'right') => {
    if (onSelectSide) {
      onSelectSide(choice);
    } else {
      setInternalSideChoice(choice);
    }
  };

  if (!isSupportedLocation || !isValidDimensions || isOutOfScope) {
    return null;
  }

  // Diagram dimensions & coordinate space with generous horizontal & vertical zones
  const SVG_WIDTH = 580;
  const SVG_HEIGHT = compact ? 320 : 355;
  const PADDING_LEFT = 180;  // Reserves x=44 for Plot Depth spine + x=54..168 for Left Setback label
  const PADDING_RIGHT = 154; // Reserves x=plotX+rectW+14..575 for Right Setback label
  const PADDING_TOP = compact ? 54 : 58;    // Reserves space for Plot Width + Rear Setback above plot
  const PADDING_BOTTOM = compact ? 62 : 66; // Reserves space for Front Setback + Road bar below plot
  const PLOT_BOX_WIDTH = SVG_WIDTH - PADDING_LEFT - PADDING_RIGHT; // 246
  const PLOT_BOX_HEIGHT = SVG_HEIGHT - PADDING_TOP - PADDING_BOTTOM;

  // Compute scale to preserve plot aspect ratio without crowding inner or outer labels
  const aspect = plotWidth / (plotLength || 1);
  const clampedAspect = Math.max(0.58, Math.min(2.0, aspect));

  let rectW = PLOT_BOX_WIDTH;
  let rectH = rectW / clampedAspect;

  if (rectH > PLOT_BOX_HEIGHT) {
    rectH = PLOT_BOX_HEIGHT;
    rectW = rectH * clampedAspect;
  }

  const plotX = PADDING_LEFT + (PLOT_BOX_WIDTH - rectW) / 2;
  const plotY = PADDING_TOP + (PLOT_BOX_HEIGHT - rectH) / 2;

  // Scale setbacks to the SVG coordinate box
  const scaleX = rectW / (plotWidth || 1);
  const scaleY = rectH / (plotLength || 1);

  // Dynamic side setback positioning based on rule and homeowner preference
  const effectiveLeftFeet = sideCondition === 'one_side'
    ? (activeSideChoice === 'left' ? (left.feet > 0 ? left.feet : right.feet) : 0)
    : left.feet;
  const effectiveRightFeet = sideCondition === 'one_side'
    ? (activeSideChoice === 'right' ? (right.feet > 0 ? right.feet : left.feet) : 0)
    : right.feet;

  const singleSideVal = left.feet > 0 ? left.feet : right.feet;
  const singleSideMeters = left.meters > 0 ? left.meters : right.meters;

  const frontSbPx = Math.min(rectH * 0.42, front.feet * scaleY);
  const rearSbPx = Math.min(rectH * 0.42, rear.feet * scaleY);
  const leftSbPx = Math.min(rectW * 0.42, effectiveLeftFeet * scaleX);
  const rightSbPx = Math.min(rectW * 0.42, effectiveRightFeet * scaleX);

  const buildableX = plotX + leftSbPx;
  const buildableY = plotY + rearSbPx;
  const buildableW = Math.max(0, rectW - (leftSbPx + rightSbPx));
  const buildableH = Math.max(0, rectH - (frontSbPx + rearSbPx));
  const groundCoveragePct = plotAreaSqFt > 0 ? Math.round((buildableFootprintSqFt / plotAreaSqFt) * 100) : 75;
  const isNarrowBuildable = buildableW < 130;
  const depthSpineX = 44;

  return (
    <div className={`w-full bg-white rounded-2xl border-2 border-[#183B32]/20 ${compact ? 'p-2.5 sm:p-4' : 'p-3 sm:p-5'} flex flex-col items-center shadow-2xs overflow-hidden ${className}`}>
      {/* Diagram Subtitle / Legend Bar */}
      <div className={`w-full flex flex-wrap items-center justify-between gap-2 ${compact ? 'pb-2 mb-1.5' : 'pb-3 mb-2'} border-b border-[#E5E7EB] text-xs`}>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#183B32] shrink-0" />
          <span className="font-bold text-[#183B32]">Top View: Plot &amp; Required Open Spaces</span>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 sm:gap-4 text-[10px] sm:text-[11px] text-[#66716B]">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#FAF4E8] border border-[#EADBBD]" />
            <span>Open space</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#E8EFE9] border border-[#183B32]" />
            <strong className="text-[#183B32]">Buildable area</strong>
          </span>
        </div>
      </div>

      {/* Interactive side selector for one-side setback rules */}
      {sideCondition === 'one_side' && (
        <div className={`w-full ${compact ? 'mb-2 py-1.5 px-2.5' : 'mb-3 py-1.5 px-3'} flex flex-wrap items-center justify-between gap-2 bg-[#FAF4E8] rounded-xl border border-[#EADBBD] text-xs`}>
          <span className="text-[11px] text-[#183B32] font-medium">
            Required clearance — either side:
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleSideClick('left')}
              className={`px-2.5 py-1 sm:py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition-all whitespace-nowrap ${
                activeSideChoice === 'left'
                  ? 'bg-[#183B32] text-white shadow-2xs'
                  : 'bg-white text-[#183B32] hover:bg-[#F8F8F6] border border-[#CBD5CB]'
              }`}
            >
              Show on Left
            </button>
            <button
              type="button"
              onClick={() => handleSideClick('right')}
              className={`px-2.5 py-1 sm:py-0.5 rounded-md text-[10px] font-bold cursor-pointer transition-all whitespace-nowrap ${
                activeSideChoice === 'right'
                  ? 'bg-[#183B32] text-white shadow-2xs'
                  : 'bg-white text-[#183B32] hover:bg-[#F8F8F6] border border-[#CBD5CB]'
              }`}
            >
              Show on Right
            </button>
          </div>
        </div>
      )}

      {/* SVG Diagram Canvas (Uses full card width cleanly on phones and desktops) */}
      <div className={`w-full ${compact ? 'max-w-none sm:max-w-xl aspect-[580/320]' : 'max-w-none sm:max-w-2xl aspect-[580/355]'} mx-auto relative`}>
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="w-full h-full overflow-visible font-sans"
        >
          <defs>
            {/* Pattern for open space buffer */}
            <pattern id="setback-stripes" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#E5D5B4" strokeWidth="1.5" strokeOpacity="0.7" />
            </pattern>
          </defs>

          {/* 1. Road Bar at Bottom (Front of plot — well clear of Front Setback label) */}
          <g>
            <rect
              x={plotX - 42}
              y={plotY + rectH + 25}
              width={rectW + 84}
              height="24"
              rx="3"
              fill="#263238"
              stroke="#1E292E"
              strokeWidth="1.2"
            />
            {/* Road center dashed line */}
            <line
              x1={plotX - 35}
              y1={plotY + rectH + 37}
              x2={plotX + rectW + 35}
              y2={plotY + rectH + 37}
              stroke="#EA580C"
              strokeWidth="1.2"
              strokeDasharray="6 4"
            />
            <text
              x={plotX + rectW / 2}
              y={plotY + rectH + 40}
              textAnchor="middle"
              className="text-[8.5px] font-mono font-bold fill-white uppercase tracking-wider"
            >
              ROAD (FRONT SIDE) · {roadWidthFt} FT WIDE
            </text>
          </g>

          {/* 2. Outer Plot Boundary (Plot Area) */}
          <rect
            x={plotX}
            y={plotY}
            width={rectW}
            height={rectH}
            rx="2"
            fill="#FAF7F2"
            stroke="#1B3D34"
            strokeWidth="1.8"
          />

          {/* Diagonal hatch on setback space */}
          <rect
            x={plotX}
            y={plotY}
            width={rectW}
            height={rectH}
            fill="url(#setback-stripes)"
          />

          {/* Plot Corner Survey Markers */}
          {[
            [plotX, plotY],
            [plotX + rectW, plotY],
            [plotX, plotY + rectH],
            [plotX + rectW, plotY + rectH],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="2.6" fill="#FFFFFF" stroke="#1B3D34" strokeWidth="1.2" />
          ))}

          {/* North Arrow Badge */}
          <g transform={`translate(${SVG_WIDTH - 28}, 26)`}>
            <circle cx="0" cy="0" r="12" fill="#F8F8F6" stroke="#CBD5CB" strokeWidth="1" />
            <polygon points="0,-8 3.2,0 0,-2 -3.2,0" fill="#F28C28" />
            <text x="0" y="9" textAnchor="middle" className="text-[7px] font-bold fill-[#183B32] font-sans">
              N
            </text>
          </g>

          {/* 3. Inner Buildable Area */}
          {buildableW > 0 && buildableH > 0 && (
            <g>
              <motion.rect
                initial={false}
                animate={{ x: buildableX, y: buildableY, width: buildableW, height: buildableH }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                rx="2"
                fill="#FFFFFF"
                stroke="#1B3D34"
                strokeWidth="2"
              />
              <motion.rect
                initial={false}
                animate={{
                  x: buildableX + 2,
                  y: buildableY + 2,
                  width: Math.max(0, buildableW - 4),
                  height: Math.max(0, buildableH - 4),
                }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                fill="#EAF2EE"
              />

              {/* Buildable dimensions & label inside (smoothly tracks left/right shift) */}
              <motion.text
                initial={false}
                animate={{ x: buildableX + buildableW / 2, y: buildableY + buildableH / 2 - 15 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                textAnchor="middle"
                style={{ fontSize: isNarrowBuildable ? 8.2 : 9.8 }}
                className="font-extrabold fill-[#183B32] font-heading"
              >
                BUILDABLE AREA
              </motion.text>
              <motion.text
                initial={false}
                animate={{ x: buildableX + buildableW / 2, y: buildableY + buildableH / 2 - 1 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                textAnchor="middle"
                style={{ fontSize: isNarrowBuildable ? 7.8 : 9.2 }}
                className="font-mono font-bold fill-[#C2410C]"
              >
                {buildableWidthFt.toFixed(2)} ft × {buildableDepthFt.toFixed(2)} ft
              </motion.text>
              <motion.text
                initial={false}
                animate={{ x: buildableX + buildableW / 2, y: buildableY + buildableH / 2 + 12 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                textAnchor="middle"
                style={{ fontSize: isNarrowBuildable ? 7.8 : 9 }}
                className="font-mono font-bold fill-[#183B32]"
              >
                ~{buildableFootprintSqFt.toLocaleString()} sq.ft
              </motion.text>
              <motion.text
                initial={false}
                animate={{ x: buildableX + buildableW / 2, y: buildableY + buildableH / 2 + 23 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                textAnchor="middle"
                style={{ fontSize: isNarrowBuildable ? 6.8 : 7.8 }}
                className="font-mono fill-[#4A5550]"
              >
                ({groundCoveragePct}% Coverage)
              </motion.text>
            </g>
          )}

          {/* 4. Architectural Dimension Lines & Exterior Callouts (All placed outside strips — zero overlaps) */}
          {/* Top Row 1: PLOT WIDTH */}
          <text
            x={plotX + rectW / 2}
            y={plotY - 36}
            textAnchor="middle"
            className="text-[9.5px] font-mono font-bold fill-[#183B32]"
          >
            PLOT WIDTH: {plotWidth}&apos; 0&quot;
          </text>
          <line
            x1={plotX}
            y1={plotY - 27}
            x2={plotX + rectW}
            y2={plotY - 27}
            stroke="#1B3D34"
            strokeWidth="0.9"
          />
          <line x1={plotX} y1={plotY - 30} x2={plotX} y2={plotY - 24} stroke="#1B3D34" strokeWidth="0.9" />
          <line x1={plotX + rectW} y1={plotY - 30} x2={plotX + rectW} y2={plotY - 24} stroke="#1B3D34" strokeWidth="0.9" />

          {/* Top Row 2: Rear Setback Callout cleanly above outer plot edge */}
          <line x1={plotX + rectW / 2} y1={plotY - 5} x2={plotX + rectW / 2} y2={plotY} stroke="#C66B4E" strokeWidth="0.9" />
          <text
            x={plotX + rectW / 2}
            y={plotY - 9}
            textAnchor="middle"
            className="text-[8.5px] font-mono font-bold fill-[#92400E]"
          >
            REAR: {rear.isZero ? '0 FT (ZERO SETBACK)' : `${rear.feet.toFixed(2)} ft (${rear.displayMeters})`}
          </text>

          {/* Far Left Spine: PLOT DEPTH (horizontal two-line text to keep wide separation from Left Setback) */}
          <line
            x1={depthSpineX}
            y1={plotY}
            x2={depthSpineX}
            y2={plotY + rectH}
            stroke="#1B3D34"
            strokeWidth="0.9"
          />
          <line x1={depthSpineX - 3} y1={plotY} x2={depthSpineX + 3} y2={plotY} stroke="#1B3D34" strokeWidth="0.9" />
          <line x1={depthSpineX - 3} y1={plotY + rectH} x2={depthSpineX + 3} y2={plotY + rectH} stroke="#1B3D34" strokeWidth="0.9" />
          <text
            x={depthSpineX - 6}
            y={plotY + rectH / 2 - 2}
            textAnchor="end"
            className="text-[8.8px] font-mono font-bold fill-[#183B32]"
          >
            {plotLength}&apos; 0&quot;
          </text>
          <text
            x={depthSpineX - 6}
            y={plotY + rectH / 2 + 8}
            textAnchor="end"
            className="text-[7px] font-mono font-bold fill-[#5C6964] uppercase"
          >
            DEPTH
          </text>

          {/* Bottom: FRONT SETBACK CLEARANCE LABEL (clear gap from plot & road) */}
          <line x1={plotX + rectW / 2} y1={plotY + rectH} x2={plotX + rectW / 2} y2={plotY + rectH + 5} stroke="#C66B4E" strokeWidth="0.9" />
          <text
            x={plotX + rectW / 2}
            y={plotY + rectH + 15}
            textAnchor="middle"
            className="text-[8.8px] font-mono font-bold fill-[#C2410C]"
          >
            Front Setback: {front.feet.toFixed(2)} ft ({front.displayMeters})
          </text>

          {/* Left Side Label (Horizontal 2-line callout with leader tick — zero vertical text collision) */}
          <line x1={plotX - 10} y1={plotY + rectH / 2} x2={plotX} y2={plotY + rectH / 2} stroke="#C66B4E" strokeWidth="0.9" />
          {sideCondition === 'one_side' ? (
            <>
              <text
                x={plotX - 14}
                y={plotY + rectH / 2 - 2}
                textAnchor="end"
                className="text-[8.5px] font-mono font-bold fill-[#183B32]"
              >
                {activeSideChoice === 'left'
                  ? `LEFT: ${singleSideVal.toFixed(2)} ft`
                  : 'LEFT: 0 ft'}
              </text>
              <text
                x={plotX - 14}
                y={plotY + rectH / 2 + 9}
                textAnchor="end"
                className="text-[7.5px] font-mono fill-[#5C6964]"
              >
                {activeSideChoice === 'left'
                  ? `(${singleSideMeters.toFixed(2)}m open)`
                  : 'Can build to boundary (0 ft)'}
              </text>
            </>
          ) : (
            <>
              <text
                x={plotX - 14}
                y={plotY + rectH / 2 - 2}
                textAnchor="end"
                className="text-[8.5px] font-mono font-bold fill-[#183B32]"
              >
                LEFT: {left.feet.toFixed(2)} ft
              </text>
              <text
                x={plotX - 14}
                y={plotY + rectH / 2 + 9}
                textAnchor="end"
                className="text-[7.5px] font-mono fill-[#5C6964]"
              >
                ({left.displayMeters} open)
              </text>
            </>
          )}

          {/* Right Side Label (Horizontal 2-line callout with leader tick) */}
          <line x1={plotX + rectW} y1={plotY + rectH / 2} x2={plotX + rectW + 10} y2={plotY + rectH / 2} stroke="#C66B4E" strokeWidth="0.9" />
          {sideCondition === 'one_side' ? (
            <>
              <text
                x={plotX + rectW + 14}
                y={plotY + rectH / 2 - 2}
                textAnchor="start"
                className="text-[8.5px] font-mono font-bold fill-[#183B32]"
              >
                {activeSideChoice === 'right'
                  ? `RIGHT: ${singleSideVal.toFixed(2)} ft`
                  : 'RIGHT: 0 ft'}
              </text>
              <text
                x={plotX + rectW + 14}
                y={plotY + rectH / 2 + 9}
                textAnchor="start"
                className="text-[7.5px] font-mono fill-[#5C6964]"
              >
                {activeSideChoice === 'right'
                  ? `(${singleSideMeters.toFixed(2)}m open)`
                  : 'Can build to boundary (0 ft)'}
              </text>
            </>
          ) : (
            <>
              <text
                x={plotX + rectW + 14}
                y={plotY + rectH / 2 - 2}
                textAnchor="start"
                className="text-[8.5px] font-mono font-bold fill-[#183B32]"
              >
                RIGHT: {right.isZero ? '0 ft' : `${right.feet.toFixed(2)} ft`}
              </text>
              <text
                x={plotX + rectW + 14}
                y={plotY + rectH / 2 + 9}
                textAnchor="start"
                className="text-[7.5px] font-mono fill-[#5C6964]"
              >
                {right.isZero ? '(To boundary)' : `(${right.displayMeters} open)`}
              </text>
            </>
          )}
        </svg>
      </div>

      {/* Helpful neutral note for one-side setback rules */}
      {sideCondition === 'one_side' && (
        <div className="w-full mt-2.5 p-2 bg-[#FAF4E8] rounded-xl border border-[#EADBBD] text-[11px] text-[#183B32] leading-relaxed">
          💡 <strong>Required clearance — either side:</strong> Open space of {singleSideVal.toFixed(2)} ft ({singleSideMeters.toFixed(2)}m) is required on <strong>ONE</strong> side only. You can place this clearance on either side (left or right); the opposite side can be built up to the property boundary.
        </div>
      )}

      {/* Diagram Orientation Helper */}
      <div className="w-full pt-1.5 mt-2 border-t border-[#E5E7EB] flex items-center justify-between text-[11px] text-[#66716B]">
        <span>Front faces road at bottom · Left/Right when facing plot from road</span>
        <span className="font-mono font-semibold text-[#183B32]">
          Plot: {plotWidth}&apos; × {plotLength}&apos; ({plotWidth * plotLength} sq.ft)
        </span>
      </div>
    </div>
  );
};
