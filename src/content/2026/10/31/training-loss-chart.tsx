"use client";

import { useEffect, useRef, useState } from "react";

type Point = readonly [number, number];

const STEP_LOSS: readonly Point[] = [
  [14507, 3.09592981338501],
  [44147, 2.9126954460144043],
  [74797, 2.8658627581596376],
  [104799, 2.8473696374893187],
  [134632, 2.8113057971000672],
  [164290, 2.832208225727081],
  [194000, 2.788700571060181],
  [223574, 2.8325116634368896],
  [242642, 2.7891442414811674],
  [272267, 2.792730371952057],
  [301912, 2.792273998260498],
  [331561, 2.7962123942375183],
  [361214, 2.793364326953888],
  [366913, 2.79832102060318],
  [397610, 2.8034599590301514],
  [425644, 2.819474446773529],
  [468805, 2.788326187133789],
  [485284, 2.8014335271409574],
  [508794, 2.7951570343971253],
  [532243, 2.779844009876251],
  [555530, 2.7853179788589477],
  [578909, 2.781195890903473],
  [602311, 2.803669731616974],
  [625756, 2.7667614245414733],
  [649139, 2.78290931224823],
  [672640, 2.8140169548988343],
  [696098, 2.7874975967407227],
  [719564, 2.7844336557388307],
  [727926, 2.800518664366045],
  [751305, 2.7843487071990967],
  [774741, 2.751793558597565],
  [798141, 2.802161602973938],
  [821561, 2.739960050582886],
  [844935, 2.8008242893218993],
  [868348, 2.7950362300872804],
  [891749, 2.792160363197327],
  [915144, 2.7908628034591674],
  [938572, 2.8012718200683593],
  [961864, 2.790810616016388],
  [970568, 2.757069598000011],
  [988614, 2.788811893463135],
];

const EPOCH_TRAINING_LOSS: readonly Point[] = [
  [1.0, 2.7891442414811674],
  [2.0, 2.8014335271409574],
  [3.0, 2.800518664366045],
  [4.0, 2.757069598000011],
  [4.074373045675998, 2.788811893463135],
];

const EPOCH_VALIDATION_LOSS: readonly Point[] = [
  [1.0, 2.8554278932062833],
  [2.0, 2.8377573626332206],
  [3.0, 2.8260535398165922],
  [4.0, 2.8302132965087523],
  [4.074373045675998, 2.83053760706715],
];

type SeriesConfig = {
  label: string;
  kind: "train" | "val";
  values: readonly Point[];
};

type LossPanelChartProps = {
  ariaLabel: string;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  xTicks: readonly (readonly [number, string])[];
  yTicks: readonly number[];
  xLabel: string;
  formatX: (value: number) => string;
  showLargePoints?: boolean;
  series: readonly SeriesConfig[];
};

const SVG_HEIGHT = 244;
const DEFAULT_PANEL_WIDTH = 304;

function LossPanelChart({
  ariaLabel,
  xMin,
  xMax,
  yMin,
  yMax,
  xTicks,
  yTicks,
  xLabel,
  formatX,
  showLargePoints = false,
  series,
}: LossPanelChartProps) {
  const figureRef = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(DEFAULT_PANEL_WIDTH);

  useEffect(() => {
    const node = figureRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;

    const update = () => {
      const next = Math.round(node.getBoundingClientRect().width);
      if (next >= 100) setWidth(next);
    };
    update();

    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const top = 25;
  const left = 39;
  const right = width - 16;
  const bottom = 198;

  const x = (value: number) =>
    left + ((value - xMin) / (xMax - xMin)) * (right - left);
  const y = (value: number) =>
    bottom - ((value - yMin) / (yMax - yMin)) * (bottom - top);

  return (
    <figure ref={figureRef} className="m-0 mt-2.5">
      <svg
        className="block h-[244px] w-full overflow-visible tabular-nums"
        viewBox={`0 0 ${width} ${SVG_HEIGHT}`}
        role="img"
        aria-label={ariaLabel}
      >
        <text x={left} y={12} className="fill-foreground text-[11px] font-medium">
          Loss
        </text>

        {yTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={left}
              x2={right}
              y1={y(tick)}
              y2={y(tick)}
              className="stroke-border"
              strokeWidth={1}
            />
            <text
              x={left - 8}
              y={y(tick) + 4}
              textAnchor="end"
              className="fill-muted-foreground text-[11px]"
            >
              {tick.toFixed(2)}
            </text>
          </g>
        ))}

        <line
          x1={left}
          x2={right}
          y1={bottom}
          y2={bottom}
          className="stroke-muted-foreground"
          strokeWidth={1}
        />

        {xTicks.map(([tick, label]) => (
          <g key={tick}>
            <line
              x1={x(tick)}
              x2={x(tick)}
              y1={bottom}
              y2={bottom + 4}
              className="stroke-muted-foreground"
              strokeWidth={1}
            />
            <text
              x={x(tick)}
              y={bottom + 18}
              textAnchor={tick === xMax ? "end" : "middle"}
              className="fill-muted-foreground text-[11px]"
            >
              {label}
            </text>
          </g>
        ))}

        <text
          x={(left + right) / 2}
          y={239}
          textAnchor="middle"
          className="fill-foreground text-[11px] font-medium"
        >
          {xLabel}
        </text>

        {series.map((s) => {
          const color =
            s.kind === "val" ? "hsl(var(--chart-2))" : "hsl(var(--chart-3))";
          const polylinePoints = s.values
            .map(([a, b]) => `${x(a).toFixed(2)},${y(b).toFixed(2)}`)
            .join(" ");

          return (
            <g key={s.label}>
              <polyline
                points={polylinePoints}
                fill="none"
                stroke={color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeDasharray={s.kind === "val" ? "5 3" : undefined}
              />
              {s.values.map(([a, b], index) => {
                const cx = x(a);
                const cy = y(b);
                const radius =
                  index === s.values.length - 1 || showLargePoints ? 3.5 : 2;
                const tooltip = `${formatX(a)} · ${s.label} ${b.toFixed(4)}`;

                if (s.kind === "val") {
                  return (
                    <rect
                      key={`${s.label}-${a}`}
                      x={cx - radius}
                      y={cy - radius}
                      width={radius * 2}
                      height={radius * 2}
                      transform={`rotate(45 ${cx} ${cy})`}
                      fill={color}
                    >
                      <title>{tooltip}</title>
                    </rect>
                  );
                }

                return (
                  <circle
                    key={`${s.label}-${a}`}
                    cx={cx}
                    cy={cy}
                    r={radius}
                    fill={color}
                  >
                    <title>{tooltip}</title>
                  </circle>
                );
              })}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

export function TrainingLossChart() {
  return (
    <section
      className="not-prose my-6 text-foreground"
      aria-label="M1 CPU에서 학습한 NPLM의 Loss"
    >
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-4">
        <div className="min-w-0">
          <p className="m-0 text-sm font-medium text-foreground">
            업데이트에 따른 훈련 Loss
          </p>
          <LossPanelChart
            ariaLabel="첫 기록인 14,507회 업데이트부터 최종 988,614회까지의 훈련 Loss"
            xMin={0}
            xMax={1000000}
            yMin={2.7}
            yMax={3.14}
            xTicks={[
              [0, "0"],
              [250000, "25만"],
              [500000, "50만"],
              [750000, "75만"],
              [1000000, "100만"],
            ]}
            yTicks={[2.7, 2.8, 2.9, 3.0, 3.1]}
            xLabel="누적 가중치 업데이트 (회)"
            formatX={(n) => `${n.toLocaleString("ko-KR")}회`}
            series={[{ label: "훈련 Loss", kind: "train", values: STEP_LOSS }]}
          />
        </div>

        <div className="min-w-0">
          <p className="m-0 text-sm font-medium text-foreground">
            에폭별 훈련·검증 Loss
          </p>
          <LossPanelChart
            ariaLabel="1에폭부터 최종 4.074에폭까지의 훈련 및 검증 Loss"
            xMin={0.8}
            xMax={4.22}
            yMin={2.74}
            yMax={2.87}
            xTicks={[
              [1, "1"],
              [2, "2"],
              [3, "3"],
              [4, "4"],
            ]}
            yTicks={[2.74, 2.78, 2.82, 2.86]}
            xLabel="누적 학습량 (에폭)"
            formatX={(n) => `${Number(n.toFixed(3))}에폭`}
            showLargePoints
            series={[
              { label: "훈련 Loss", kind: "train", values: EPOCH_TRAINING_LOSS },
              {
                label: "검증 Loss",
                kind: "val",
                values: EPOCH_VALIDATION_LOSS,
              },
            ]}
          />
          <div
            className="mt-1 flex flex-wrap gap-x-3.5 gap-y-1 text-xs text-foreground"
            aria-hidden="true"
          >
            <span className="inline-flex items-center gap-1.5">
              <span style={{ color: "hsl(var(--chart-3))" }}>●</span>
              훈련 Loss
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span style={{ color: "hsl(var(--chart-2))" }}>◆</span>
              검증 Loss
            </span>
          </div>
        </div>
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        훈련은 최근 100개 배치 평균, 검증은 고정된 16,384개 예측 기준이다.
      </p>
    </section>
  );
}
