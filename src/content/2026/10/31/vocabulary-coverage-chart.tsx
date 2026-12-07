"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import rawData from "./vocabulary-coverage-data.json";

type CoveragePoint = [k: number, coveredTokens: number, keptSentences: number];

type CoverageData = {
  totals: {
    tokens: number;
    sentences: number;
  };
  domain: [number, number];
  selectedK: number;
  candidateKneeK: number;
  barSizes: number[];
  selected: CoveragePoint[];
  curve: CoveragePoint[];
};

const DATA = rawData as CoverageData;
const CHART_HEIGHT = 360;
const DEFAULT_WIDTH = 624;
const Y_TICKS = [0, 25, 50, 75, 100];

const METRICS = [
  { label: "토큰 커버리지", color: "hsl(var(--chart-3))", unit: "회" },
  { label: "문장 유지율", color: "hsl(var(--chart-2))", unit: "개" },
] as const;

const numberFormat = new Intl.NumberFormat("ko-KR");
const percentFormat = new Intl.NumberFormat("ko-KR", {
  maximumFractionDigits: 2,
});

function formatPercent(value: number) {
  return `${percentFormat.format(value)}%`;
}

function formatCompact(value: number) {
  if (value === 0) return "0";
  if (value >= 1000) return `${Math.round(value / 1000)}k`;
  return String(value);
}

function metricPercent(point: CoveragePoint, index: 0 | 1): number {
  const total = index === 0 ? DATA.totals.tokens : DATA.totals.sentences;
  return (point[index + 1] / total) * 100;
}

function useContainerWidth(ref: React.RefObject<HTMLDivElement | null>) {
  const [width, setWidth] = useState(DEFAULT_WIDTH);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof ResizeObserver === "undefined") return;

    const update = () => {
      const next = Math.round(node.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };
    update();

    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}

function CoverageLegend() {
  return (
    <div
      className="mb-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-foreground"
      aria-label="범례"
    >
      {METRICS.map((metric) => (
        <span key={metric.label} className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-[3px] w-3.5 shrink-0"
            style={{ backgroundColor: metric.color }}
            aria-hidden="true"
          />
          <span>{metric.label}</span>
        </span>
      ))}
    </div>
  );
}

function CoverageTooltip({
  point,
  left,
  top,
  showCount,
}: {
  point: CoveragePoint;
  left: number;
  top: number;
  showCount: boolean;
}) {
  return (
    <div
      role="tooltip"
      style={{ left, top }}
      className="pointer-events-none absolute z-10 min-w-[180px] max-w-[calc(100%-8px)] rounded-lg border border-border bg-popover p-3 text-xs text-popover-foreground shadow-sm"
    >
      <div className="mb-1.5 font-medium">
        사전 {numberFormat.format(point[0])}개
      </div>
      <div className="grid gap-1 tabular-nums">
        {METRICS.map((metric, index) => {
          const metricIndex = index as 0 | 1;
          const ratio = formatPercent(metricPercent(point, metricIndex));
          const count = point[metricIndex + 1];
          return (
            <div
              key={metric.label}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"
            >
              <span className="text-muted-foreground">{metric.label}</span>
              <span>
                {showCount
                  ? `${numberFormat.format(count)}${metric.unit} (${ratio})`
                  : ratio}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function VocabularyCoverageBars() {
  const containerRef = useRef<HTMLDivElement>(null);
  const width = useContainerWidth(containerRef);
  const [activePoint, setActivePoint] = useState<CoveragePoint | null>(null);

  const bounds = {
    left: 53,
    right: Math.max(100, width - 10),
    top: 42,
    bottom: CHART_HEIGHT - 54,
  };

  const plotWidth = bounds.right - bounds.left;
  const plotHeight = bounds.bottom - bounds.top;
  const groupCount = DATA.selected.length;
  const paddingOuter = 0.16;
  const step = plotWidth / (groupCount + paddingOuter);
  const bandWidth = step * (1 - paddingOuter);
  const startOffset = bounds.left + (plotWidth - step * groupCount + (step - bandWidth)) / 2;

  const barGap = bandWidth * 0.08;
  const barWidth = Math.max(4, (bandWidth - barGap) / 2);

  const yPos = (percent: number) =>
    bounds.bottom - (percent / 100) * plotHeight;

  const activeIndex = activePoint
    ? DATA.selected.findIndex(([k]) => k === activePoint[0])
    : -1;
  const tooltipAnchorX =
    activeIndex >= 0 ? startOffset + activeIndex * step + bandWidth / 2 : 0;
  const tooltipAnchorY = activePoint ? yPos(metricPercent(activePoint, 1)) : 0;

  return (
    <figure
      ref={containerRef}
      className="not-prose my-6 min-w-0 text-foreground"
      aria-label="FineWiki 사전 크기별 토큰 커버리지와 문장 유지율 막대 그래프"
    >
      <CoverageLegend />
      <div className="relative">
        <svg
        className="block w-full overflow-visible tabular-nums"
        viewBox={`0 0 ${width} ${CHART_HEIGHT}`}
        height={CHART_HEIGHT}
        role="group"
        aria-label="사전 크기별 토큰 커버리지와 문장 유지율 막대 그래프"
      >
        <title>사전 크기별 토큰 커버리지와 문장 유지율 막대 그래프</title>
        <desc>
          숫자 자릿수 분리 후 집계. 각 막대의 높이는 보존율, 상세 정보는 실제
          토큰 등장 횟수와 문장 수를 나타냅니다.
        </desc>

        <g aria-hidden="true">
          {Y_TICKS.map((tick) => {
            const y = yPos(tick);
            return (
              <line
                key={tick}
                x1={bounds.left}
                x2={bounds.right}
                y1={y}
                y2={y}
                className="stroke-border"
                strokeWidth={1}
              />
            );
          })}
        </g>

        <line
          x1={bounds.left}
          x2={bounds.right}
          y1={bounds.bottom}
          y2={bounds.bottom}
          className="stroke-border"
        />
        <line
          x1={bounds.left}
          x2={bounds.left}
          y1={bounds.top}
          y2={bounds.bottom}
          className="stroke-border"
        />

        <g>
          {Y_TICKS.map((tick) => (
            <g key={tick} transform={`translate(${bounds.left},${yPos(tick)})`}>
              <line x2={-6} className="stroke-border" />
              <text
                x={-10}
                dy="0.32em"
                textAnchor="end"
                className="fill-foreground text-[12px]"
              >
                {tick}
              </text>
            </g>
          ))}
        </g>

        <text
          x={(bounds.left + bounds.right) / 2}
          y={CHART_HEIGHT - 8}
          textAnchor="middle"
          className="fill-foreground text-[12px] font-medium"
        >
          사전 크기
        </text>
        <text
          x={bounds.left}
          y={15}
          className="fill-foreground text-[12px] font-medium"
        >
          보존율 (%)
        </text>

        {DATA.selected.map((point, index) => {
          const groupX = startOffset + index * step;
          const values: [number, number] = [
            metricPercent(point, 0),
            metricPercent(point, 1),
          ];
          const ariaLabel = `사전 ${numberFormat.format(point[0])}개, ${METRICS.map(
            (metric, idx) => {
              const i = idx as 0 | 1;
              return `${metric.label} ${numberFormat.format(point[i + 1])}${metric.unit} (${formatPercent(values[i])})`;
            },
          ).join(", ")}`;

          return (
            <g
              key={point[0]}
              transform={`translate(${groupX},0)`}
              role="group"
              tabIndex={0}
              aria-label={ariaLabel}
              className="cursor-pointer outline-none focus-visible:[&_.bar-hit]:stroke-ring"
              onPointerEnter={() => setActivePoint(point)}
              onPointerLeave={() => setActivePoint(null)}
              onFocus={() => setActivePoint(point)}
              onBlur={() => setActivePoint(null)}
              onClick={() => setActivePoint(point)}
            >
              <rect
                className="bar-hit fill-transparent"
                y={bounds.top - 15}
                width={bandWidth}
                height={bounds.bottom - bounds.top + 15}
              />

              {values.map((value, barIndex) => {
                const x = barIndex * (barWidth + barGap);
                const y = yPos(value);
                return (
                  <g key={barIndex}>
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={Math.max(0, bounds.bottom - y)}
                      fill={METRICS[barIndex].color}
                    />
                    <text
                      x={x + barWidth / 2}
                      y={y - 5}
                      textAnchor="middle"
                      aria-hidden="true"
                      className="fill-foreground text-[10px] sm:text-[11px]"
                    >
                      {value.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              <line
                x1={bandWidth / 2}
                x2={bandWidth / 2}
                y1={bounds.bottom}
                y2={bounds.bottom + 6}
                className="stroke-border"
              />
              <text
                x={bandWidth / 2}
                y={bounds.bottom + 20}
                textAnchor="middle"
                className="fill-foreground text-[12px]"
              >
                {numberFormat.format(point[0])}
              </text>
            </g>
          );
        })}
      </svg>

      {activePoint && (
        <CoverageTooltip
          point={activePoint}
          left={Math.min(
            Math.max(4, tooltipAnchorX + 10),
            Math.max(4, width - 256),
          )}
          top={Math.max(4, tooltipAnchorY - 60)}
          showCount
        />
      )}
      </div>
    </figure>
  );
}

export function VocabularyCoverageCurve() {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const width = useContainerWidth(containerRef);
  const [hoverState, setHoverState] = useState<{
    point: CoveragePoint;
    cursorX: number;
    cursorY: number;
  } | null>(null);
  const [pinned, setPinned] = useState(false);

  const bounds = useMemo(
    () => ({
      left: 64,
      right: Math.max(68, width - 12),
      top: 32,
      bottom: CHART_HEIGHT - 54,
    }),
    [width],
  );

  const [domainMin, domainMax] = DATA.domain;

  const xPos = useMemo(() => {
    const r0 = bounds.left + 4;
    const r1 = bounds.right - 4;
    return (k: number) => r0 + ((k - domainMin) / (domainMax - domainMin)) * (r1 - r0);
  }, [bounds, domainMin, domainMax]);

  const invertX = (px: number) => {
    const r0 = bounds.left + 4;
    const r1 = bounds.right - 4;
    return domainMin + ((px - r0) / (r1 - r0 || 1)) * (domainMax - domainMin);
  };

  const yPos = useMemo(() => {
    const r0 = bounds.bottom - 4;
    const r1 = bounds.top + 4;
    return (percent: number) => r0 + (percent / 100) * (r1 - r0);
  }, [bounds]);

  const paths = useMemo(() => {
    return ([0, 1] as const).map((metricIndex) =>
      DATA.curve
        .map(
          (point, i) =>
            `${i === 0 ? "M" : "L"}${xPos(point[0]).toFixed(2)},${yPos(metricPercent(point, metricIndex)).toFixed(2)}`,
        )
        .join(""),
    );
  }, [xPos, yPos]);

  const selectedPoint = useMemo(
    () => DATA.selected.find(([k]) => k === DATA.selectedK),
    [],
  );

  const xTicks = width <= 400
    ? [0, 100000, 200000]
    : [0, 50000, 100000, 150000, 200000];

  const findNearestPoint = (targetK: number): CoveragePoint => {
    let low = 0;
    let high = DATA.curve.length - 1;
    while (low < high) {
      const mid = (low + high) >>> 1;
      if (DATA.curve[mid][0] < targetK) low = mid + 1;
      else high = mid;
    }
    if (low === 0) return DATA.curve[0];
    const prev = DATA.curve[low - 1];
    const curr = DATA.curve[low];
    return Math.abs(targetK - prev[0]) <= Math.abs(curr[0] - targetK)
      ? prev
      : curr;
  };

  const handlePointer = (
    event: React.PointerEvent<SVGRectElement>,
    shouldPin = false,
  ) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const cursorX = Math.max(
      bounds.left,
      Math.min(bounds.right, event.clientX - rect.left),
    );
    const cursorY = event.clientY - rect.top;
    const targetK = Math.max(domainMin, Math.min(domainMax, invertX(cursorX)));
    const point = findNearestPoint(targetK);
    if (shouldPin) setPinned(true);
    setHoverState({ point, cursorX, cursorY });
  };

  return (
    <figure
      ref={containerRef}
      className="not-prose my-6 min-w-0 text-foreground"
      aria-label="FineWiki 사전 크기와 데이터 보존율"
    >
      <CoverageLegend />
      <div className="relative">
        <svg
        ref={svgRef}
        className="block w-full overflow-visible tabular-nums"
        viewBox={`0 0 ${width} ${CHART_HEIGHT}`}
        height={CHART_HEIGHT}
        role="img"
        aria-label="사전 크기별 토큰 커버리지와 문장 유지율"
      >
        <title>사전 크기별 토큰 커버리지와 문장 유지율</title>
        <desc>
          숫자 자릿수 분리 후 집계. 실선은 사전 크기 65,000개, 점선은
          35,328개를 표시합니다.
        </desc>

        <rect
          x={bounds.left}
          y={bounds.top}
          width={bounds.right - bounds.left}
          height={bounds.bottom - bounds.top}
          className="fill-none stroke-border"
          strokeWidth={1}
        />

        <g aria-hidden="true">
          {Y_TICKS.map((tick) => {
            const y = yPos(tick);
            return (
              <line
                key={tick}
                x1={bounds.left}
                x2={bounds.right}
                y1={y}
                y2={y}
                className="stroke-border"
                strokeWidth={1}
              />
            );
          })}
        </g>

        {paths.map((d, index) => (
          <path
            key={METRICS[index].label}
            d={d}
            fill="none"
            stroke={METRICS[index].color}
            strokeWidth={2}
          />
        ))}

        <line
          x1={xPos(DATA.selectedK)}
          x2={xPos(DATA.selectedK)}
          y1={bounds.top}
          y2={bounds.bottom}
          className="stroke-foreground opacity-60"
          strokeWidth={1}
        />

        <line
          x1={xPos(DATA.candidateKneeK)}
          x2={xPos(DATA.candidateKneeK)}
          y1={bounds.top}
          y2={bounds.bottom}
          className="stroke-muted-foreground"
          strokeWidth={1}
          strokeDasharray="3 3"
        />

        {selectedPoint &&
          ([0, 1] as const).map((index) => (
            <circle
              key={index}
              cx={xPos(DATA.selectedK)}
              cy={yPos(metricPercent(selectedPoint, index))}
              r={3}
              fill={METRICS[index].color}
            />
          ))}

        <g>
          {xTicks.map((tick, index) => (
            <g key={tick} transform={`translate(${xPos(tick)},${bounds.bottom})`}>
              <line y2={6} className="stroke-border" />
              <text
                y={20}
                textAnchor={
                  index === 0
                    ? "start"
                    : index === xTicks.length - 1
                      ? "end"
                      : "middle"
                }
                className="fill-foreground text-[12px]"
              >
                {formatCompact(tick)}
              </text>
            </g>
          ))}
        </g>

        <g>
          {Y_TICKS.map((tick) => (
            <g key={tick} transform={`translate(${bounds.left},${yPos(tick)})`}>
              <line x2={-6} className="stroke-border" />
              <text
                x={-10}
                dy="0.32em"
                textAnchor="end"
                className="fill-foreground text-[12px]"
              >
                {tick}
              </text>
            </g>
          ))}
        </g>

        <text
          x={(bounds.left + bounds.right) / 2}
          y={CHART_HEIGHT - 8}
          textAnchor="middle"
          className="fill-foreground text-[12px] font-medium"
        >
          사전 크기
        </text>
        <text
          x={bounds.left}
          y={15}
          className="fill-foreground text-[12px] font-medium"
        >
          보존율 (%)
        </text>

        {hoverState && (
          <g aria-hidden="true">
            <line
              x1={hoverState.cursorX}
              x2={hoverState.cursorX}
              y1={bounds.top}
              y2={bounds.bottom}
              className="stroke-muted-foreground"
              strokeWidth={1}
            />
            {([0, 1] as const).map((index) => (
              <circle
                key={index}
                cx={xPos(hoverState.point[0])}
                cy={yPos(metricPercent(hoverState.point, index))}
                r={4}
                fill={METRICS[index].color}
              />
            ))}
          </g>
        )}

        <rect
          x={bounds.left}
          y={bounds.top}
          width={bounds.right - bounds.left}
          height={bounds.bottom - bounds.top}
          fill="transparent"
          className="cursor-pointer touch-pan-y"
          onPointerMove={(event) => {
            if (!pinned || event.pointerType !== "touch") {
              handlePointer(event);
            }
          }}
          onPointerLeave={() => {
            if (!pinned) setHoverState(null);
          }}
          onPointerDown={(event) => {
            if (event.pointerType === "touch") {
              handlePointer(event, true);
            }
          }}
        />
      </svg>

      {hoverState && (
        <CoverageTooltip
          point={hoverState.point}
          left={Math.min(
            Math.max(4, hoverState.cursorX + 10),
            Math.max(4, width - 200),
          )}
          top={Math.max(4, hoverState.cursorY - 76)}
          showCount={false}
        />
      )}
      </div>
    </figure>
  );
}
