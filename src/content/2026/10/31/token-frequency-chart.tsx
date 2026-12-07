"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import rawData from "./token-frequency-data.json";

type FrequencyData = {
  vocabularySize: number;
  maximumCount: number;
  singletonTypes: number;
  singletonRankInterval: [number, number];
  topTokens: [number, string][];
  runs: [number, number][];
};

const DATA = rawData as FrequencyData;
const CHART_HEIGHT = 360;
const DEFAULT_WIDTH = 624;
const numberFormat = new Intl.NumberFormat("ko-KR");

const TOP_TOKENS = new Map<number, string>(DATA.topTokens);
const RUN_ENDS = DATA.runs.map(([end]) => end);

function frequencyAt(rank: number): number {
  let low = 0;
  let high = RUN_ENDS.length - 1;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (RUN_ENDS[mid] < rank) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return DATA.runs[low][1];
}

function logTicks(maximum: number, budget: number): number[] {
  if (maximum <= 1) return [1];
  const exponent = Math.floor(Math.log10(maximum));
  const step = Math.max(1, Math.ceil((exponent + 1) / Math.max(1, budget - 1)));
  const ticks: number[] = [];
  for (let exp = 0; exp <= exponent; exp += step) {
    ticks.push(10 ** exp);
  }
  if (!ticks.includes(maximum)) ticks.push(maximum);
  while (ticks.length > budget && ticks.length > 2) {
    ticks.splice(ticks.length - 2, 1);
  }
  return ticks;
}

function makeLogScale(
  domain: [number, number],
  range: [number, number],
): {
  (value: number): number;
  invert: (pixel: number) => number;
} {
  const logMin = Math.log10(domain[0]);
  const logMax = Math.log10(domain[1]);
  const span = logMax - logMin || 1;
  const [r0, r1] = range;

  const scale = (value: number) =>
    r0 + ((Math.log10(Math.max(value, 1e-9)) - logMin) / span) * (r1 - r0);

  scale.invert = (pixel: number) => {
    const t = (pixel - r0) / (r1 - r0 || 1);
    return 10 ** (logMin + t * span);
  };

  return scale;
}

function filterOverlappingTicks(
  ticks: { value: number; pos: number; label: string }[],
  minGap: number,
) {
  const kept: typeof ticks = [];
  for (let i = 0; i < ticks.length; i += 1) {
    const item = ticks[i];
    const prev = kept[kept.length - 1];
    if (!prev || Math.abs(item.pos - prev.pos) >= minGap) {
      kept.push(item);
    } else if (i === ticks.length - 1) {
      kept.pop();
      const beforePrev = kept[kept.length - 1];
      if (!beforePrev || Math.abs(item.pos - beforePrev.pos) >= minGap) {
        kept.push(item);
      }
    }
  }
  return kept;
}

export function TokenFrequencyChart() {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [activeRank, setActiveRank] = useState<number | null>(null);
  const [cursorX, setCursorX] = useState<number | null>(null);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;

    const update = () => {
      const next = Math.round(node.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };
    update();

    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const bounds = useMemo(
    () => ({
      left: 82,
      right: Math.max(86, width - 12),
      top: 38,
      bottom: CHART_HEIGHT - 58,
    }),
    [width],
  );

  const { xScale, yScale, pathD, xTicks, yTicks, singletonRect } =
    useMemo(() => {
      const xScale = makeLogScale(
        [1 / 1.04, DATA.vocabularySize * 1.04],
        [bounds.left + 4, bounds.right - 4],
      );
      const yScale = makeLogScale(
        [1 / 1.04, DATA.maximumCount * 1.04],
        [bounds.bottom - 4, bounds.top + 4],
      );

      // Build screen-space deduplicated SVG path from exact run-length encoded observations.
      const segments: string[] = [];
      let prevEnd = 0;
      let lastPx = Number.NEGATIVE_INFINITY;
      let lastPy = Number.NEGATIVE_INFINITY;

      const pushPoint = (rank: number, count: number, force = false) => {
        const px = xScale(rank);
        const py = yScale(count);
        if (
          force ||
          segments.length === 0 ||
          Math.abs(px - lastPx) >= 0.4 ||
          Math.abs(py - lastPy) >= 0.4
        ) {
          segments.push(
            `${segments.length === 0 ? "M" : "L"}${px.toFixed(2)},${py.toFixed(2)}`,
          );
          lastPx = px;
          lastPy = py;
        }
      };

      for (let i = 0; i < DATA.runs.length; i += 1) {
        const [end, count] = DATA.runs[i];
        const isLast = i === DATA.runs.length - 1;
        pushPoint(prevEnd + 1, count);
        if (end !== prevEnd + 1) {
          pushPoint(end, count, isLast);
        }
        prevEnd = end;
      }

      const rawXTicks = logTicks(
        DATA.vocabularySize,
        width <= 400 ? 4 : 6,
      ).map((value) => ({
        value,
        pos: xScale(value),
        label: numberFormat.format(value),
      }));
      const rawYTicks = logTicks(DATA.maximumCount, 5).map((value) => ({
        value,
        pos: yScale(value),
        label: numberFormat.format(value),
      }));

      const xTicks = filterOverlappingTicks(rawXTicks, width <= 400 ? 52 : 68);
      const yTicks = filterOverlappingTicks(rawYTicks, 24);

      const [startRank, endRank] = DATA.singletonRankInterval;
      const startX = xScale(startRank);
      const endX = xScale(endRank);
      const tailY = yScale(1);

      return {
        xScale,
        yScale,
        pathD: segments.join(""),
        xTicks,
        yTicks,
        singletonRect: {
          startX,
          endX,
          width: Math.max(0, endX - startX),
          tailY,
        },
      };
    }, [bounds, width]);

  const handlePointer = (
    event: React.PointerEvent<SVGRectElement>,
    shouldPin = false,
  ) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const rawX = event.clientX - rect.left;
    const clampedX = Math.min(bounds.right, Math.max(bounds.left, rawX));
    const rank = Math.min(
      DATA.vocabularySize,
      Math.max(1, Math.round(xScale.invert(clampedX))),
    );
    setActiveRank(rank);
    setCursorX(clampedX);
    if (shouldPin) setPinned(true);
  };

  const activeCount = activeRank !== null ? frequencyAt(activeRank) : null;
  const activeToken =
    activeRank !== null ? (TOP_TOKENS.get(activeRank) ?? null) : null;
  const activeY = activeCount !== null ? yScale(activeCount) : null;

  const tooltipLeft =
    cursorX !== null
      ? Math.min(Math.max(4, cursorX + 10), Math.max(4, width - 220))
      : 4;
  const tooltipTop = activeY !== null ? Math.max(4, activeY - 46) : 4;

  return (
    <figure
      ref={containerRef}
      className="not-prose relative my-6 min-w-0 text-foreground"
      aria-label="FineWiki 토큰 순위별 등장 횟수"
    >
      <svg
        ref={svgRef}
        className="block h-[360px] w-full overflow-visible tabular-nums"
        viewBox={`0 0 ${width} ${CHART_HEIGHT}`}
        role="img"
        aria-label="토큰 순위와 등장 횟수의 분포"
      >
        <title>토큰 순위와 등장 횟수</title>
        <desc>
          가로축은 토큰 순위, 세로축은 등장 횟수이며 두 축 모두 로그 눈금입니다.
        </desc>

        <rect
          x={bounds.left}
          y={bounds.top}
          width={bounds.right - bounds.left}
          height={bounds.bottom - bounds.top}
          className="fill-none stroke-border"
          strokeWidth={1}
        />

        {DATA.singletonTypes > 0 && (
          <g aria-hidden="true">
            <rect
              x={singletonRect.startX}
              y={bounds.top}
              width={singletonRect.width}
              height={bounds.bottom - bounds.top}
              fill="hsl(var(--chart-2))"
              opacity={0.1}
            />
          </g>
        )}

        <g aria-hidden="true">
          {yTicks.map((tick) => (
            <line
              key={tick.value}
              x1={bounds.left}
              x2={bounds.right}
              y1={tick.pos}
              y2={tick.pos}
              className="stroke-border"
              strokeWidth={1}
            />
          ))}
        </g>

        <path
          d={pathD}
          fill="none"
          stroke="hsl(var(--chart-3))"
          strokeWidth={2}
        />

        {DATA.singletonTypes > 0 && (
          <line
            x1={singletonRect.startX}
            x2={singletonRect.endX}
            y1={singletonRect.tailY}
            y2={singletonRect.tailY}
            stroke="hsl(var(--chart-2))"
            strokeWidth={3}
            aria-hidden="true"
          />
        )}

        <g>
          {xTicks.map((tick, index) => (
            <g key={tick.value} transform={`translate(${tick.pos},${bounds.bottom})`}>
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
                {tick.label}
              </text>
            </g>
          ))}
        </g>

        <g>
          {yTicks.map((tick) => (
            <g key={tick.value} transform={`translate(${bounds.left},${tick.pos})`}>
              <line x2={-6} className="stroke-border" />
              <text
                x={-10}
                dy="0.32em"
                textAnchor="end"
                className="fill-foreground text-[12px]"
              >
                {tick.label}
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
          토큰 순위
        </text>
        <text
          x={bounds.left}
          y={16}
          className="fill-foreground text-[12px] font-medium"
        >
          등장 횟수
        </text>

        {activeRank !== null && activeCount !== null && cursorX !== null && activeY !== null && (
          <g aria-hidden="true">
            <line
              x1={cursorX}
              x2={cursorX}
              y1={bounds.top}
              y2={bounds.bottom}
              className="stroke-muted-foreground"
              strokeWidth={1}
            />
            <circle
              cx={xScale(activeRank)}
              cy={activeY}
              r={4}
              fill={
                activeCount === 1
                  ? "hsl(var(--chart-2))"
                  : "hsl(var(--chart-3))"
              }
            />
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
            if (pinned && event.pointerType === "touch") return;
            handlePointer(event);
          }}
          onPointerLeave={() => {
            if (!pinned) {
              setActiveRank(null);
              setCursorX(null);
            }
          }}
          onPointerDown={(event) => {
            if (event.pointerType === "touch") {
              handlePointer(event, true);
            }
          }}
        />
      </svg>

      {activeRank !== null && activeCount !== null && (
        <div
          role="tooltip"
          style={{ left: tooltipLeft, top: tooltipTop }}
          className="pointer-events-none absolute z-10 max-w-[calc(100%-8px)] rounded-lg border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-sm tabular-nums"
        >
          {numberFormat.format(activeRank)}위 · {numberFormat.format(activeCount)}회
          {activeToken ? ` · ${activeToken}` : ""}
        </div>
      )}
    </figure>
  );
}
