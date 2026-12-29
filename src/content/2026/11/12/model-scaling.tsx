"use client";

import { useState, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

interface ModelPreset {
  name: string;
  params: string;
  arch: string;
  dModel: string;
  embPct: number;
  trainTime: string;
  bpb: string;
  delta: string;
  eos: string;
  highlight?: boolean;
}

const MODELS: ModelPreset[] = [
  {
    name: "Tiny",
    params: "8.95M",
    arch: "6층 × 3헤드",
    dModel: "192",
    embPct: 70,
    trainTime: "4에폭 · 53분",
    bpb: "1.2578",
    delta: "-6.3%",
    eos: "86.7%",
  },
  {
    name: "Medium",
    params: "33.83M",
    arch: "12층 × 6헤드",
    dModel: "384",
    embPct: 37,
    trainTime: "4에폭 · 2시간 23분",
    bpb: "1.1173",
    delta: "-16.7%",
    eos: "96.7%",
  },
  {
    name: "Large",
    params: "90.38M",
    arch: "14층 × 10헤드",
    dModel: "640",
    embPct: 23,
    trainTime: "3에폭 · 4시간 8분",
    bpb: "1.0588",
    delta: "-21.1%",
    eos: "100%",
    highlight: true,
  },
];

// Real validation BPB curves from metrics.jsonl (fixed 500-block eval every 2,000 steps)
type CurvePoint = readonly [number, number];

const TINY_CURVE: readonly CurvePoint[] = [
  [0.078, 1.5109], [0.156, 1.4039], [0.235, 1.3783], [0.313, 1.3638], [0.391, 1.3586],
  [0.469, 1.3473], [0.547, 1.3446], [0.626, 1.3439], [0.704, 1.3422], [0.782, 1.3316],
  [0.86, 1.332], [0.938, 1.3298], [1.016, 1.3269], [1.095, 1.3257], [1.173, 1.325],
  [1.251, 1.321], [1.329, 1.3193], [1.407, 1.3154], [1.486, 1.3137], [1.564, 1.3135],
  [1.642, 1.3112], [1.72, 1.3048], [1.798, 1.3054], [1.877, 1.3054], [1.955, 1.3038],
  [2.033, 1.2966], [2.111, 1.2969], [2.189, 1.2923], [2.267, 1.2874], [2.346, 1.2868],
  [2.424, 1.288], [2.502, 1.2833], [2.58, 1.2781], [2.658, 1.2768], [2.737, 1.2751],
  [2.815, 1.2707], [2.893, 1.2642], [2.971, 1.2641], [3.049, 1.2598], [3.128, 1.2588],
  [3.206, 1.2526], [3.284, 1.2498], [3.362, 1.2504], [3.44, 1.2451], [3.519, 1.2416],
  [3.597, 1.241], [3.675, 1.2385], [3.753, 1.2365], [3.831, 1.2347], [3.909, 1.2386],
  [3.988, 1.2366], [4.0, 1.2364],
];

const MEDIUM_CURVE: readonly CurvePoint[] = [
  [0.078, 1.4588], [0.156, 1.3401], [0.235, 1.303], [0.313, 1.2788], [0.391, 1.2655],
  [0.469, 1.2518], [0.547, 1.2442], [0.626, 1.2393], [0.704, 1.2351], [0.782, 1.2227],
  [0.86, 1.22], [0.938, 1.2183], [1.016, 1.2132], [1.095, 1.2108], [1.173, 1.2088],
  [1.251, 1.2043], [1.329, 1.2009], [1.407, 1.1971], [1.486, 1.1944], [1.564, 1.1914],
  [1.642, 1.1907], [1.72, 1.1852], [1.798, 1.1805], [1.877, 1.1798], [1.955, 1.1775],
  [2.033, 1.1729], [2.111, 1.1675], [2.189, 1.1651], [2.267, 1.1586], [2.346, 1.1552],
  [2.424, 1.1543], [2.502, 1.1481], [2.58, 1.1445], [2.658, 1.1395], [2.737, 1.1361],
  [2.815, 1.1304], [2.893, 1.1253], [2.971, 1.1215], [3.049, 1.117], [3.128, 1.1161],
  [3.206, 1.1094], [3.284, 1.1065], [3.362, 1.1041], [3.44, 1.1], [3.519, 1.0965],
  [3.597, 1.0934], [3.675, 1.0918], [3.753, 1.0883], [3.831, 1.0858], [3.909, 1.0866],
  [3.988, 1.0845], [4.0, 1.0838],
];

const LARGE_CURVE: readonly CurvePoint[] = [
  [0.078, 1.458], [0.156, 1.3137], [0.235, 1.2608], [0.313, 1.2348], [0.391, 1.2167],
  [0.469, 1.1992], [0.547, 1.1903], [0.626, 1.1834], [0.704, 1.1729], [0.782, 1.1613],
  [0.86, 1.1556], [0.938, 1.1504], [1.016, 1.1444], [1.095, 1.1405], [1.173, 1.1356],
  [1.251, 1.1266], [1.329, 1.122], [1.407, 1.115], [1.486, 1.1096], [1.564, 1.1054],
  [1.642, 1.1], [1.72, 1.0931], [1.798, 1.0864], [1.877, 1.0824], [1.955, 1.0782],
  [2.033, 1.0723], [2.111, 1.0654], [2.189, 1.0614], [2.267, 1.0547], [2.346, 1.0494],
  [2.424, 1.0463], [2.502, 1.0422], [2.58, 1.0374], [2.658, 1.0328], [2.737, 1.0301],
  [2.815, 1.0268], [2.893, 1.0243], [2.971, 1.0234], [3.0, 1.0238],
];

const NPLM_BPB = 1.3417;

interface ScalingSample {
  model: string;
  params: string;
  status: string;
  tone: "muted" | "mid" | "best";
  text: string;
}

const SAMPLES: ScalingSample[] = [
  {
    model: "Tiny",
    params: "8.95M",
    status: "반복 붕괴",
    tone: "muted",
    text: "과학 기술은 한 개의 우주적 우주와 우주적 우주, 그리고 우주론적 우주론적 우주적 우주와 같이 우주적 우주적 우주적...",
  },
  {
    model: "Medium",
    params: "33.83M",
    status: "문법 유지 · 내용 모호",
    tone: "mid",
    text: "과학 기술은 한 사람 한 사람이 다른 사람에게 어떤 의미를 부여하지 않는 것에 대해 (주)나 심지어 다른 사람을 위해 자신의 지식을 제공하는 것을 말한다.",
  },
  {
    model: "Large",
    params: "90.38M",
    status: "문체 안정 · 정상 종료",
    tone: "best",
    text: "과학 기술은 전 세계 인구, 노동, 재화와 관련된 모든 것의 필수 요소이다. 이는 산업화의 이전 시대에 비해 훨씬 덜 흔하며, 일반적으로 산업화된 국가의 농업 생산, 생산성, 인프라, 정보, 기술 및 서비스 개발 분야에서 상당한 기여를 한다.",
  },
];

const FIGURE =
  "not-prose my-5 break-keep text-[13px] leading-[1.55] text-foreground [--c-attn:173_58%_36%] [--c-bypass:36_86%_44%] [--c-ffn:10_74%_52%] [--c-head:215_62%_45%] dark:[--c-attn:166_64%_48%] dark:[--c-bypass:42_90%_58%] dark:[--c-ffn:12_82%_62%] dark:[--c-head:213_80%_62%] [&_p]:m-0";
const CHART_CARD = "rounded-lg border border-border bg-background p-3.5";
const CHART_HEAD = "mb-2.5 flex flex-wrap items-center justify-between gap-2";
const CHART_TITLE = "text-[13px] font-semibold text-foreground";
const LEGEND = "flex flex-wrap items-center gap-2.5 text-[11px] text-muted-foreground";
const LEGEND_ITEM = "inline-flex items-center gap-[5px]";
const SWATCH = "h-[2.5px] w-3 rounded-full";
const SWATCH_DASH = "h-0 w-3 border-t-2 border-dashed border-current";
const AXIS_TEXT =
  "[font-family:var(--font-geist-mono),ui-monospace,monospace] text-[10px] fill-muted-foreground";
const GRID_H = "stroke-border stroke-[1] opacity-75";
const GRID_V = "stroke-border stroke-[1] opacity-45";
const FOOTNOTE = "!mt-2 text-[11px] text-muted-foreground";

const STATUS_PILL_TONE: Record<ScalingSample["tone"], string> = {
  muted: "bg-muted/55 text-muted-foreground",
  mid: "bg-muted/35 text-foreground",
  best: "border-[hsl(var(--c-attn)/0.45)] bg-[hsl(var(--c-attn)/0.13)] text-[hsl(var(--c-attn))]",
};

export function ScalingSpecTable() {
  return (
    <figure className={FIGURE} aria-label="Tiny, Medium, Large 모델 스펙 및 검증 성능 비교">
      <div className="overflow-x-auto rounded-lg border border-border bg-background">
        <table className="w-full min-w-[520px] border-collapse text-left tabular-nums">
          <thead>
            <tr className="border-b border-border bg-muted/45">
              <th className="whitespace-nowrap px-[11px] py-2.5 align-middle text-[11.5px] font-semibold text-muted-foreground">
                모델
              </th>
              <th className="whitespace-nowrap px-[11px] py-2.5 align-middle text-[11.5px] font-semibold text-muted-foreground">
                구조 (차원)
              </th>
              <th className="whitespace-nowrap px-[11px] py-2.5 align-middle text-[11.5px] font-semibold text-muted-foreground">
                임베딩 vs 블록 비중
              </th>
              <th className="whitespace-nowrap px-[11px] py-2.5 align-middle text-[11.5px] font-semibold text-muted-foreground">
                학습 (L4)
              </th>
              <th className="whitespace-nowrap px-[11px] py-2.5 align-middle text-[11.5px] font-semibold text-muted-foreground">
                검증 BPB
              </th>
            </tr>
          </thead>
          <tbody>
            {MODELS.map((m) => (
              <tr
                key={m.name}
                className={cn(
                  "border-b border-border/65 last:border-b-0",
                  m.highlight && "bg-[hsl(var(--c-attn)/0.06)]"
                )}
              >
                <td className="px-[11px] py-2.5 align-middle">
                  <div className="text-[13px] font-bold text-foreground">{m.name}</div>
                  <div className="[font-family:var(--font-geist-mono),ui-monospace,monospace] text-[11px] text-muted-foreground">
                    {m.params}
                  </div>
                </td>
                <td className="px-[11px] py-2.5 align-middle">
                  <div className="whitespace-nowrap text-[12px] font-medium text-foreground">
                    {m.arch}
                  </div>
                  <div className="whitespace-nowrap text-[11px] text-muted-foreground">
                    d = {m.dModel}
                  </div>
                </td>
                <td className="px-[11px] py-2.5 align-middle">
                  <div
                    className="mb-[5px] flex h-[7px] w-full min-w-[124px] overflow-hidden rounded-full bg-muted"
                    aria-hidden="true"
                  >
                    <span
                      className="bg-foreground/[0.22]"
                      style={{ width: `${m.embPct}%` }}
                    />
                    <span
                      className="bg-[hsl(var(--c-attn))]"
                      style={{ width: `${100 - m.embPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between gap-2.5 whitespace-nowrap text-[10.5px] text-muted-foreground">
                    <span>임베딩 {m.embPct}%</span>
                    <strong className="font-semibold text-foreground">
                      블록 {100 - m.embPct}%
                    </strong>
                  </div>
                </td>
                <td className="px-[11px] py-2.5 align-middle">
                  <div className="whitespace-nowrap text-[12px] font-medium text-foreground">
                    {m.trainTime}
                  </div>
                  <div className="whitespace-nowrap text-[11px] text-muted-foreground">
                    정상 종료 {m.eos}
                  </div>
                </td>
                <td className="px-[11px] py-2.5 align-middle">
                  <div className="mb-0.5 [font-family:var(--font-geist-mono),ui-monospace,monospace] text-[13px] font-bold text-foreground">
                    {m.bpb}
                  </div>
                  <span className="inline-block whitespace-nowrap rounded-full bg-[hsl(var(--c-attn)/0.13)] px-[7px] py-px text-[10.5px] font-bold text-[hsl(var(--c-attn))]">
                    {m.delta}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={FOOTNOTE}>
        세 모델 모두 BPE 32,768 · 문맥 256토큰 · 헤드당 64차원 기준이며, 배지는 이전 글 NPLM(1.3417) 대비 개선율입니다.
      </p>
    </figure>
  );
}

export function ScalingCurveChart() {
  const W = 580;
  const H = 268;
  const padL = 44;
  const padR = 64;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xMin = 0;
  const xMax = 4.05;
  const yMin = 0.96;
  const yMax = 1.54;

  const sx = (ep: number) => padL + ((ep - xMin) / (xMax - xMin)) * plotW;
  const sy = (bpb: number) => padT + ((yMax - bpb) / (yMax - yMin)) * plotH;

  const toPath = (pts: readonly CurvePoint[]) =>
    pts
      .map(([ep, bpb], idx) => `${idx === 0 ? "M" : "L"} ${sx(ep).toFixed(1)} ${sy(bpb).toFixed(1)}`)
      .join(" ");

  const yTicks = [1.0, 1.1, 1.2, 1.3, 1.4, 1.5];
  const xTicks = [0, 1, 2, 3, 4];

  const nplmY = sy(NPLM_BPB);
  const crossX = sx(1.877);
  const crossY = sy(1.0824);
  const medEndY = sy(1.0838);

  const tinyLast = TINY_CURVE[TINY_CURVE.length - 1];
  const medLast = MEDIUM_CURVE[MEDIUM_CURVE.length - 1];
  const largeLast = LARGE_CURVE[LARGE_CURVE.length - 1];

  const boxW = 156;
  const boxH = 22;
  const boxX = crossX - boxW - 14;
  const boxY = crossY + 8;

  return (
    <figure className={FIGURE} aria-label="모델 크기별 에폭당 검증 BPB 학습 곡선">
      <div className={CHART_CARD}>
        <div className={CHART_HEAD}>
          <strong className={CHART_TITLE}>에폭별 검증 BPB 변화 (낮을수록 우수)</strong>
          <div className={LEGEND}>
            <span className={LEGEND_ITEM}>
              <span className={cn(SWATCH, "bg-[hsl(var(--c-bypass))]")} />
              Tiny 9M
            </span>
            <span className={LEGEND_ITEM}>
              <span className={cn(SWATCH, "bg-[hsl(var(--c-head))]")} />
              Medium 34M
            </span>
            <span className={LEGEND_ITEM}>
              <span className={cn(SWATCH, "bg-[hsl(var(--c-attn))]")} />
              Large 90M
            </span>
            <span className={LEGEND_ITEM}>
              <span className={cn(SWATCH_DASH, "text-[hsl(var(--c-ffn))]")} />
              NPLM
            </span>
          </div>
        </div>

        <svg
          className="block h-auto w-full"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Tiny, Medium, Large 세 모델의 에폭별 검증 BPB 곡선과 NPLM 기준선 비교"
        >
          {yTicks.map((t) => {
            const y = sy(t);
            return (
              <g key={t}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} className={GRID_H} />
                <text x={padL - 8} y={y + 3.5} textAnchor="end" className={AXIS_TEXT}>
                  {t.toFixed(2)}
                </text>
              </g>
            );
          })}

          {xTicks.map((ep) => {
            const x = sx(ep);
            return (
              <g key={ep}>
                <line x1={x} y1={padT} x2={x} y2={H - padB} className={GRID_V} />
                <text x={x} y={H - 10} textAnchor="middle" className={AXIS_TEXT}>
                  {ep === 0 ? "0" : `${ep}에폭`}
                </text>
              </g>
            );
          })}

          <line
            x1={padL}
            y1={nplmY}
            x2={W - padR}
            y2={nplmY}
            className="stroke-[hsl(var(--c-ffn))] opacity-85 [stroke-dasharray:5_4] [stroke-width:1.5]"
          />
          <text
            x={W - padR + 6}
            y={nplmY + 3.5}
            className="fill-[hsl(var(--c-ffn))] text-[10.5px] font-bold"
          >
            NPLM
          </text>

          <line
            x1={crossX}
            y1={medEndY}
            x2={sx(4.0)}
            y2={medEndY}
            className="stroke-[hsl(var(--c-head)/0.45)] [stroke-dasharray:3_3] [stroke-width:1.2]"
          />

          <path
            d={toPath(TINY_CURVE)}
            className="fill-none stroke-[hsl(var(--c-bypass))] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.2]"
          />
          <path
            d={toPath(MEDIUM_CURVE)}
            className="fill-none stroke-[hsl(var(--c-head))] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.2]"
          />
          <path
            d={toPath(LARGE_CURVE)}
            className="fill-none stroke-[hsl(var(--c-attn))] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.8]"
          />

          <circle
            cx={sx(tinyLast[0])}
            cy={sy(tinyLast[1])}
            r={3}
            className="fill-[hsl(var(--c-bypass))]"
          />
          <text
            x={W - padR + 6}
            y={sy(tinyLast[1]) + 3.5}
            className="fill-[hsl(var(--c-bypass))] text-[10.5px] font-bold"
          >
            Tiny
          </text>

          <circle
            cx={sx(medLast[0])}
            cy={sy(medLast[1])}
            r={3}
            className="fill-[hsl(var(--c-head))]"
          />
          <text
            x={W - padR + 6}
            y={sy(medLast[1]) + 3.5}
            className="fill-[hsl(var(--c-head))] text-[10.5px] font-bold"
          >
            Medium
          </text>

          <circle
            cx={sx(largeLast[0])}
            cy={sy(largeLast[1])}
            r={3.4}
            className="fill-[hsl(var(--c-attn))]"
          />
          <text
            x={sx(largeLast[0]) + 8}
            y={sy(largeLast[1]) + 3.5}
            className="fill-[hsl(var(--c-attn))] text-[10.5px] font-bold"
          >
            Large (3에폭)
          </text>

          <circle
            cx={crossX}
            cy={crossY}
            r={4.5}
            className="fill-background stroke-[hsl(var(--c-attn))] [stroke-width:2.4]"
          />
          <line
            x1={crossX - 4}
            y1={crossY + 3}
            x2={boxX + boxW}
            y2={boxY + boxH / 2}
            className="stroke-[hsl(var(--c-attn)/0.75)] [stroke-dasharray:3_2] [stroke-width:1.2]"
          />
          <rect
            x={boxX}
            y={boxY}
            width={boxW}
            height={boxH}
            rx={6}
            className="fill-background stroke-[hsl(var(--c-attn)/0.65)] [stroke-width:1.2]"
          />
          <text
            x={boxX + boxW / 2}
            y={boxY + boxH / 2 + 3.5}
            textAnchor="middle"
            className="fill-[hsl(var(--c-attn))] text-[10.5px] font-semibold"
          >
            1.88에폭에 Medium 4에폭 돌파
          </text>
        </svg>

        <p className={FOOTNOTE}>
          학습 중 2,000스텝마다 측정한 고정 검증 구간(500블록) BPB 추이입니다.
        </p>
      </div>
    </figure>
  );
}

export function ScalingOutputComparison() {
  return (
    <figure className={FIGURE} aria-label="모델 크기별 동일 프롬프트 생성 비교">
      <div className="overflow-hidden rounded-lg border border-border bg-background">
        <div className="flex flex-wrap items-center gap-2 border-b border-border bg-muted/40 px-3 py-[9px]">
          <span className="text-[10.5px] font-semibold text-muted-foreground">
            동일 프롬프트
          </span>
          <strong className="text-[12.5px] font-bold text-foreground">과학 기술은</strong>
          <span className="ml-auto [font-family:var(--font-geist-mono),ui-monospace,monospace] text-[10.5px] text-muted-foreground">
            T = 0.8 · top_k = 50
          </span>
        </div>

        <div className="flex flex-col">
          {SAMPLES.map((item) => (
            <div
              key={item.model}
              className={cn(
                "flex flex-col gap-[5px] border-b border-border/65 px-3 py-[11px] last:border-b-0",
                item.tone === "best" && "bg-[hsl(var(--c-attn)/0.045)]"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-baseline gap-1.5 text-[12.5px] text-foreground">
                  <strong>{item.model}</strong>
                  <span className="[font-family:var(--font-geist-mono),ui-monospace,monospace] text-[11px] text-muted-foreground">
                    {item.params}
                  </span>
                </span>
                <span
                  className={cn(
                    "rounded-full border border-border px-[7px] py-px text-[10.5px] font-semibold",
                    STATUS_PILL_TONE[item.tone]
                  )}
                >
                  {item.status}
                </span>
              </div>
              <p
                className={cn(
                  "text-[12.5px] leading-[1.55]",
                  item.tone === "muted" ? "text-muted-foreground" : "text-foreground"
                )}
              >
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}

// Real Train CE (3k-step moving avg) vs Est. Full Val CE across epochs 0.4 ~ 3.0
type GapPoint = readonly [number, number, number]; // [epoch, trainCE, valCE]

const OVERFIT_TINY: readonly GapPoint[] = [
  [0.39, 5.356, 5.416], [0.55, 5.33, 5.361], [0.7, 5.253, 5.351], [0.86, 5.248, 5.311],
  [1.02, 5.264, 5.291], [1.17, 5.251, 5.284], [1.33, 5.212, 5.261], [1.49, 5.159, 5.24],
  [1.64, 5.194, 5.23], [1.8, 5.129, 5.207], [1.95, 5.151, 5.201], [2.11, 5.092, 5.174],
  [2.27, 5.108, 5.137], [2.42, 5.085, 5.139], [2.58, 5.051, 5.1], [2.74, 5.039, 5.088],
  [2.89, 5.019, 5.046], [3.0, 4.971, 5.029],
];

const OVERFIT_LARGE: readonly GapPoint[] = [
  [0.39, 4.837, 4.907], [0.55, 4.747, 4.804], [0.7, 4.606, 4.735], [0.86, 4.571, 4.668],
  [1.02, 4.547, 4.624], [1.17, 4.49, 4.589], [1.33, 4.41, 4.536], [1.49, 4.36, 4.487],
  [1.64, 4.363, 4.45], [1.8, 4.266, 4.396], [1.95, 4.264, 4.364], [2.11, 4.098, 4.314],
  [2.27, 4.101, 4.272], [2.42, 4.052, 4.239], [2.58, 4.037, 4.204], [2.74, 4.015, 4.176],
  [2.89, 4.004, 4.153], [3.0, 3.968, 4.151],
];

function OverfitPanel({
  title,
  sub,
  gapText,
  hot,
  points,
  yMin,
  yMax,
  yTicks,
}: {
  title: string;
  sub: string;
  gapText: string;
  hot?: boolean;
  points: readonly GapPoint[];
  yMin: number;
  yMax: number;
  yTicks: readonly number[];
}) {
  const W = 280;
  const H = 188;
  const padL = 36;
  const padR = 14;
  const padT = 14;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xMin = 0.35;
  const xMax = 3.05;
  const sx = (ep: number) => padL + ((ep - xMin) / (xMax - xMin)) * plotW;
  const sy = (ce: number) => padT + ((yMax - ce) / (yMax - yMin)) * plotH;

  const valPath = points
    .map(([ep, , va], i) => `${i === 0 ? "M" : "L"} ${sx(ep).toFixed(1)} ${sy(va).toFixed(1)}`)
    .join(" ");
  const trainPath = points
    .map(([ep, tr], i) => `${i === 0 ? "M" : "L"} ${sx(ep).toFixed(1)} ${sy(tr).toFixed(1)}`)
    .join(" ");

  const areaPoints = [
    ...points.map(([ep, , va]) => `${sx(ep).toFixed(1)},${sy(va).toFixed(1)}`),
    ...[...points].reverse().map(([ep, tr]) => `${sx(ep).toFixed(1)},${sy(tr).toFixed(1)}`),
  ].join(" ");

  const last = points[points.length - 1];
  const lastX = sx(last[0]);
  const lastTrY = sy(last[1]);
  const lastVaY = sy(last[2]);

  return (
    <div className="rounded-md border border-border bg-muted/[0.22] p-2.5">
      <div className="mb-1.5 flex items-center justify-between gap-1.5">
        <span>
          <strong className="text-[12.5px] font-bold text-foreground">{title}</strong>
          <span className="[font-family:var(--font-geist-mono),ui-monospace,monospace] text-[10.5px] text-muted-foreground">
            {" "}
            {sub}
          </span>
        </span>
        <span
          className={cn(
            "whitespace-nowrap rounded-full px-[7px] py-px text-[10px] font-bold tabular-nums",
            hot
              ? "bg-[hsl(var(--c-ffn)/0.14)] text-[hsl(var(--c-ffn))]"
              : "bg-muted/75 text-muted-foreground"
          )}
        >
          {gapText}
        </span>
      </div>

      <svg
        className="block h-auto w-full"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${title} 모델의 학습 손실과 검증 손실 변화 곡선`}
      >
        {yTicks.map((t) => {
          const y = sy(t);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} className={GRID_H} />
              <text x={padL - 6} y={y + 3.5} textAnchor="end" className={AXIS_TEXT}>
                {t.toFixed(1)}
              </text>
            </g>
          );
        })}

        {[1, 2, 3].map((ep) => {
          const x = sx(ep);
          return (
            <g key={ep}>
              <line x1={x} y1={padT} x2={x} y2={H - padB} className={GRID_V} />
              <text x={x} y={H - 8} textAnchor="middle" className={AXIS_TEXT}>
                {ep}에폭
              </text>
            </g>
          );
        })}

        <polygon
          points={areaPoints}
          className={
            hot ? "fill-[hsl(var(--c-ffn)/0.2)]" : "fill-[hsl(var(--c-bypass)/0.16)]"
          }
        />

        <path
          d={trainPath}
          className="fill-none stroke-muted-foreground [stroke-dasharray:4_3] [stroke-width:1.7]"
        />
        <path
          d={valPath}
          className={
            hot
              ? "fill-none stroke-[hsl(var(--c-ffn))] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.4]"
              : "fill-none stroke-[hsl(var(--c-bypass))] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.2]"
          }
        />

        <line
          x1={lastX}
          y1={lastVaY}
          x2={lastX}
          y2={lastTrY}
          className="stroke-foreground/40 [stroke-width:1.2]"
        />
        <circle
          cx={lastX}
          cy={lastVaY}
          r={2.8}
          className={hot ? "fill-[hsl(var(--c-ffn))]" : "fill-[hsl(var(--c-bypass))]"}
        />
        <circle cx={lastX} cy={lastTrY} r={2.5} className="fill-muted-foreground" />
      </svg>
    </div>
  );
}

export function OverfitGapChart() {
  return (
    <figure className={FIGURE} aria-label="Tiny와 Large의 학습 손실 대비 검증 손실 격차 비교">
      <div className={CHART_CARD}>
        <div className={CHART_HEAD}>
          <strong className={CHART_TITLE}>
            학습 손실 vs 검증 손실 (두 선 사이가 과적합 격차)
          </strong>
          <div className={LEGEND}>
            <span className={LEGEND_ITEM}>
              <span className={cn(SWATCH, "bg-[hsl(var(--c-ffn))]")} />
              검증 손실 (실전)
            </span>
            <span className={LEGEND_ITEM}>
              <span className={cn(SWATCH_DASH, "text-muted-foreground")} />
              학습 손실 (연습)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 min-[561px]:grid-cols-2">
          <OverfitPanel
            title="Tiny"
            sub="8.95M"
            gapText="3에폭 격차 +0.059"
            points={OVERFIT_TINY}
            yMin={4.6}
            yMax={5.7}
            yTicks={[4.7, 5.0, 5.3, 5.6]}
          />
          <OverfitPanel
            title="Large"
            sub="90.38M"
            gapText="3에폭 격차 +0.183 (3.1×)"
            hot
            points={OVERFIT_LARGE}
            yMin={3.85}
            yMax={4.95}
            yTicks={[3.9, 4.2, 4.5, 4.8]}
          />
        </div>

        <p className={FOOTNOTE}>
          두 그래프 모두 Y축 간격을 1.10 CE로 동일하게 맞췄습니다. Large는 2에폭 이후 연습 손실만 빠르게 내려가며 두 선 사이 띠가 넓어집니다.
        </p>
      </div>
    </figure>
  );
}

const TEMP_XS = [0.0, 0.3, 0.7, 1.0, 1.3];
const TEMP_TINY = [37.34, 48.3, 17.48, 2.44, 0.13];
const TEMP_MED = [29.59, 29.87, 6.54, 0.49, 0.18];
const TEMP_LARGE = [39.66, 37.37, 3.06, 2.58, 0.25];

export function TemperatureSweepChart() {
  const W = 580;
  const H = 242;
  const padL = 44;
  const padR = 26;
  const padT = 28;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const sx = (idx: number) => padL + (idx / (TEMP_XS.length - 1)) * plotW;
  const sy = (pct: number) => padT + ((50 - pct) / 50) * plotH;

  const toPath = (vals: number[]) =>
    vals.map((v, i) => `${i === 0 ? "M" : "L"} ${sx(i).toFixed(1)} ${sy(v).toFixed(1)}`).join(" ");

  const yTicks = [0, 10, 20, 30, 40, 50];
  const sweetX1 = sx(2) - 24;
  const sweetX2 = sx(3) + 24;

  return (
    <figure className={FIGURE} aria-label="온도별 4-gram 반복률 변화">
      <div className={CHART_CARD}>
        <div className={CHART_HEAD}>
          <strong className={CHART_TITLE}>온도별 구절 반복률 (낮을수록 자연스러움)</strong>
          <div className={LEGEND}>
            <span className={LEGEND_ITEM}>
              <span className={cn(SWATCH, "bg-[hsl(var(--c-bypass))]")} />
              Tiny 9M
            </span>
            <span className={LEGEND_ITEM}>
              <span className={cn(SWATCH, "bg-[hsl(var(--c-head))]")} />
              Medium 34M
            </span>
            <span className={LEGEND_ITEM}>
              <span className={cn(SWATCH, "bg-[hsl(var(--c-attn))]")} />
              Large 90M
            </span>
          </div>
        </div>

        <svg
          className="block h-auto w-full"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="온도 0.0부터 1.3까지 모델 크기별 4-gram 반복률 추이"
        >
          <rect
            x={sweetX1}
            y={padT}
            width={sweetX2 - sweetX1}
            height={plotH}
            rx={6}
            className="fill-[hsl(var(--c-attn)/0.08)]"
          />
          <text
            x={(sweetX1 + sweetX2) / 2}
            y={padT - 9}
            textAnchor="middle"
            className="fill-[hsl(var(--c-attn))] text-[10px] font-semibold"
          >
            권장 구간
          </text>

          {yTicks.map((t) => {
            const y = sy(t);
            return (
              <g key={t}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} className={GRID_H} />
                <text x={padL - 8} y={y + 3.5} textAnchor="end" className={AXIS_TEXT}>
                  {t}%
                </text>
              </g>
            );
          })}

          {TEMP_XS.map((temp, i) => (
            <text key={temp} x={sx(i)} y={H - 9} textAnchor="middle" className={AXIS_TEXT}>
              T={temp.toFixed(1)}
            </text>
          ))}

          <path
            d={toPath(TEMP_TINY)}
            className="fill-none stroke-[hsl(var(--c-bypass))] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.2]"
          />
          <path
            d={toPath(TEMP_MED)}
            className="fill-none stroke-[hsl(var(--c-head))] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.2]"
          />
          <path
            d={toPath(TEMP_LARGE)}
            className="fill-none stroke-[hsl(var(--c-attn))] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.8]"
          />

          {TEMP_TINY.map((v, i) => (
            <circle
              key={`t-${i}`}
              cx={sx(i)}
              cy={sy(v)}
              r={3.2}
              className="fill-[hsl(var(--c-bypass))]"
            />
          ))}
          {TEMP_MED.map((v, i) => (
            <circle
              key={`m-${i}`}
              cx={sx(i)}
              cy={sy(v)}
              r={3.2}
              className="fill-[hsl(var(--c-head))]"
            />
          ))}
          {TEMP_LARGE.map((v, i) => (
            <circle
              key={`l-${i}`}
              cx={sx(i)}
              cy={sy(v)}
              r={3.6}
              className="fill-[hsl(var(--c-attn))]"
            />
          ))}

          <text
            x={sx(2) + 8}
            y={sy(17.48) - 2}
            className="fill-[hsl(var(--c-bypass))] text-[10.5px] font-bold"
          >
            17.5%
          </text>
          <text
            x={sx(2) + 8}
            y={sy(6.54) - 4}
            className="fill-[hsl(var(--c-head))] text-[10.5px] font-bold"
          >
            6.5%
          </text>
          <text
            x={sx(2) + 8}
            y={sy(3.06) + 12}
            className="fill-[hsl(var(--c-attn))] text-[10.5px] font-bold"
          >
            3.1%
          </text>
        </svg>

        <p className={FOOTNOTE}>
          10개 프롬프트 기준 4-gram 반복률 실측. T = 1.3에서는 반복이 사라지지만 문맥 이탈과 비문이 늘어납니다.
        </p>
      </div>
    </figure>
  );
}

// Real Grokking experiment: (a + b) mod 31, 384 train / 577 val, 2-layer Transformer (104K params), full 8,000 steps
type GrokPoint = readonly [number, number, number]; // [step, trainAcc%, valAcc%]

const GROK_WD1: readonly GrokPoint[] = [
  [1, 2.9, 2.8], [3, 5.0, 2.4], [5, 5.7, 1.7], [7, 6.2, 1.7], [9, 7.3, 1.9], [11, 9.4, 0.5],
  [13, 11.7, 0.5], [15, 11.5, 0.4], [17, 14.1, 0.2], [19, 15.9, 0.5], [21, 18.0, 0.7], [23, 21.1, 0.2],
  [25, 26.0, 0.0], [27, 32.0, 0.0], [29, 38.5, 0.0], [31, 44.5, 0.0], [33, 53.6, 0.0], [35, 60.4, 0.0],
  [37, 65.9, 0.0], [39, 70.0, 0.0], [41, 75.5, 0.0], [43, 80.2, 0.2], [45, 84.6, 0.0], [47, 89.3, 0.2],
  [49, 94.3, 0.2], [50, 95.0, 0.2], [75, 100.0, 1.4], [100, 100.0, 1.4], [125, 100.0, 1.4], [150, 100.0, 1.9],
  [175, 100.0, 1.7], [200, 100.0, 2.1], [225, 100.0, 2.4], [250, 100.0, 2.1], [275, 100.0, 2.8], [300, 100.0, 3.6],
  [325, 100.0, 4.7], [350, 59.1, 0.7], [375, 100.0, 1.7], [400, 100.0, 3.1], [425, 100.0, 4.0], [450, 100.0, 4.3],
  [475, 100.0, 5.4], [500, 99.2, 2.1], [550, 100.0, 4.7], [600, 100.0, 6.4], [650, 98.7, 3.1], [700, 100.0, 5.9],
  [750, 100.0, 8.3], [800, 98.4, 4.9], [850, 100.0, 9.2], [900, 100.0, 12.3], [950, 73.2, 8.2], [1000, 100.0, 10.4],
  [1050, 100.0, 12.8], [1100, 100.0, 16.6], [1150, 100.0, 13.9], [1200, 100.0, 19.2], [1250, 100.0, 22.5], [1300, 100.0, 20.4],
  [1350, 100.0, 23.7], [1400, 100.0, 26.5], [1450, 100.0, 19.9], [1500, 100.0, 26.5], [1550, 100.0, 28.4], [1600, 93.5, 20.6],
  [1650, 100.0, 29.3], [1700, 100.0, 30.3], [1750, 99.5, 25.7], [1800, 100.0, 30.3], [1850, 100.0, 30.5], [1900, 100.0, 31.0],
  [1950, 100.0, 32.1], [2000, 98.7, 28.6], [2100, 100.0, 33.6], [2200, 100.0, 35.9], [2300, 100.0, 35.9], [2400, 100.0, 37.4],
  [2500, 100.0, 42.8], [2600, 100.0, 48.7], [2700, 100.0, 61.7], [2800, 100.0, 64.3], [2900, 100.0, 77.3], [3000, 100.0, 87.2],
  [3100, 100.0, 85.1], [3200, 100.0, 92.5], [3300, 100.0, 92.9], [3400, 100.0, 93.2], [3500, 100.0, 95.8], [3600, 100.0, 96.5],
  [3700, 100.0, 96.5], [3800, 100.0, 91.2], [3900, 100.0, 97.8], [4000, 100.0, 96.2], [4100, 100.0, 98.1], [4200, 100.0, 89.6],
  [4300, 100.0, 96.5], [4400, 100.0, 98.6], [4500, 100.0, 93.1], [4600, 55.5, 45.6], [4700, 100.0, 97.6], [4800, 100.0, 96.5],
  [4900, 99.7, 82.3], [5000, 100.0, 96.9], [5100, 100.0, 96.9], [5200, 100.0, 96.7], [5300, 98.7, 80.8], [5400, 100.0, 99.1],
  [5500, 100.0, 96.7], [5600, 100.0, 93.8], [5700, 97.9, 84.9], [5800, 100.0, 96.9], [5900, 100.0, 96.9], [6000, 100.0, 92.7],
  [6100, 100.0, 97.6], [6200, 100.0, 97.0], [6300, 100.0, 94.8], [6400, 22.1, 13.7], [6500, 100.0, 97.8], [6600, 100.0, 97.0],
  [6700, 100.0, 90.1], [6800, 100.0, 97.0], [6900, 100.0, 96.9], [7000, 100.0, 97.0], [7100, 100.0, 95.3], [7200, 100.0, 98.1],
  [7300, 100.0, 96.5], [7400, 100.0, 96.2], [7500, 100.0, 94.3], [7600, 75.8, 61.4], [7700, 100.0, 97.0], [7800, 100.0, 95.3],
  [7900, 100.0, 94.1], [8000, 90.6, 70.4],
];

const GROK_WD0_VAL: readonly (readonly [number, number])[] = [
  [1, 2.6], [3, 2.4], [5, 1.9], [7, 1.7], [9, 1.9], [11, 0.4], [13, 0.5], [15, 0.0],
  [17, 0.4], [19, 0.5], [21, 0.7], [23, 0.2], [25, 0.0], [27, 0.4], [29, 0.0], [31, 0.0],
  [33, 0.0], [35, 0.0], [37, 0.0], [39, 0.0], [41, 0.0], [43, 0.2], [45, 0.4], [47, 0.4],
  [49, 0.2], [50, 0.5], [75, 0.5], [100, 0.5], [125, 0.7], [150, 0.7], [175, 0.7], [200, 0.9],
  [225, 0.9], [250, 0.9], [275, 0.9], [300, 0.9], [325, 0.9], [350, 0.9], [375, 0.9], [400, 1.0],
  [425, 1.0], [450, 1.0], [475, 1.0], [500, 1.2], [550, 1.2], [600, 1.4], [650, 1.4], [700, 1.4],
  [750, 1.6], [800, 1.6], [850, 1.6], [900, 1.7], [950, 1.7], [1000, 1.7], [1050, 1.9], [1100, 1.7],
  [1150, 1.7], [1200, 1.9], [1250, 2.2], [1300, 2.6], [1350, 1.7], [1400, 1.7], [1450, 1.6], [1500, 1.6],
  [1550, 1.0], [1600, 1.0], [1650, 1.2], [1700, 1.2], [1750, 1.0], [1800, 1.0], [1850, 1.0], [1900, 1.0],
  [1950, 1.0], [2000, 1.2], [2100, 1.2], [2200, 1.2], [2300, 1.4], [2400, 1.6], [2500, 2.4], [2600, 2.2],
  [2700, 2.2], [2800, 2.2], [2900, 2.9], [3000, 2.8], [3100, 2.9], [3200, 3.3], [3300, 2.9], [3400, 2.8],
  [3500, 2.9], [3600, 3.1], [3700, 2.9], [3800, 3.1], [3900, 2.8], [4000, 3.1], [4100, 3.1], [4200, 3.1],
  [4300, 3.1], [4400, 3.1], [4500, 3.3], [4600, 3.3], [4700, 3.1], [4800, 3.5], [4900, 3.1], [5000, 3.3],
  [5100, 3.3], [5200, 3.3], [5300, 3.1], [5400, 3.1], [5500, 2.9], [5600, 3.3], [5700, 2.9], [5800, 3.1],
  [5900, 3.5], [6000, 2.9], [6100, 3.1], [6200, 3.1], [6300, 2.9], [6400, 2.6], [6500, 3.1], [6600, 3.1],
  [6700, 3.3], [6800, 3.1], [6900, 3.3], [7000, 3.3], [7100, 3.6], [7200, 3.3], [7300, 3.6], [7400, 3.5],
  [7500, 3.5], [7600, 3.3], [7700, 3.5], [7800, 3.8], [7900, 3.6], [8000, 3.6],
];

export function GrokkingChart() {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const W = 580;
  const H = 264;
  const padL = 46;
  const padR = 16;
  const padT = 26;
  const padB = 40;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const logMin = Math.log10(1);
  const logMax = Math.log10(8000);
  const sx = (step: number) =>
    padL + ((Math.log10(Math.max(1, step)) - logMin) / (logMax - logMin)) * plotW;
  const sy = (acc: number) => padT + ((100 - acc) / 100) * plotH;

  const trainPath = GROK_WD1.map(
    ([st, tr], i) => `${i === 0 ? "M" : "L"} ${sx(st).toFixed(1)} ${sy(tr).toFixed(1)}`
  ).join(" ");

  const valWd1Path = GROK_WD1.map(
    ([st, , va], i) => `${i === 0 ? "M" : "L"} ${sx(st).toFixed(1)} ${sy(va).toFixed(1)}`
  ).join(" ");

  const valWd0Path = GROK_WD0_VAL.map(
    ([st, va], i) => `${i === 0 ? "M" : "L"} ${sx(st).toFixed(1)} ${sy(va).toFixed(1)}`
  ).join(" ");

  const yTicks = [0, 25, 50, 75, 100];
  const xTicks = [1, 10, 100, 1000, 8000];

  const handlePointer = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const svgX = ((e.clientX - rect.left) / rect.width) * W;
    if (svgX < padL - 8 || svgX > W - padR + 8) {
      setHoverIdx(null);
      return;
    }
    const clampedX = Math.max(padL, Math.min(W - padR, svgX));
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < GROK_WD1.length; i++) {
      const dist = Math.abs(sx(GROK_WD1[i][0]) - clampedX);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    setHoverIdx(bestIdx);
  };

  const active = hoverIdx !== null ? GROK_WD1[hoverIdx] : null;
  const activeWd0 = hoverIdx !== null ? GROK_WD0_VAL[hoverIdx][1] : null;
  const hx = active ? sx(active[0]) : 0;
  const hyTrain = active ? sy(active[1]) : 0;
  const hyVal1 = active ? sy(active[2]) : 0;
  const hyVal0 = activeWd0 !== null ? sy(activeWd0) : 0;
  const flipTooltipLeft = active ? hx > padL + plotW * 0.62 : false;

  return (
    <figure className={FIGURE} aria-label="그로킹 실험 학습 정확도 및 검증 정확도 변화">
      <div className={CHART_CARD}>
        <div className={CHART_HEAD}>
          <strong className={CHART_TITLE}>나머지 덧셈 그로킹 실험</strong>
          <div className={LEGEND}>
            <span className={LEGEND_ITEM}>
              <span className={cn(SWATCH, "bg-[hsl(var(--c-head))]")} />
              학습 정확도
            </span>
            <span className={LEGEND_ITEM}>
              <span className={cn(SWATCH, "bg-[hsl(var(--c-attn))]")} />
              검증 (Weight Decay 켬)
            </span>
            <span className={LEGEND_ITEM}>
              <span className={cn(SWATCH_DASH, "text-muted-foreground")} />
              검증 (Weight Decay 끔)
            </span>
          </div>
        </div>

        <div className="relative">
          <svg
            className="block h-auto w-full cursor-crosshair touch-pan-y"
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="학습 정확도가 75스텝에 100%에 도달한 뒤 Weight Decay를 켠 모델의 검증 정확도가 3000스텝 부근에서 급등해 5400스텝에 최고 99.1%에 도달하고, 끈 모델은 8000스텝까지 3.6%에 머무는 그로킹 곡선"
            onPointerMove={handlePointer}
            onPointerDown={handlePointer}
            onPointerLeave={() => setHoverIdx(null)}
          >
            <text
              x={padL - 8}
              y={padT - 10}
              textAnchor="end"
              className="fill-muted-foreground text-[10.5px] font-semibold"
            >
              정확도
            </text>

            {yTicks.map((t) => {
              const y = sy(t);
              return (
                <g key={t}>
                  <line x1={padL} y1={y} x2={W - padR} y2={y} className={GRID_H} />
                  <text x={padL - 8} y={y + 3.5} textAnchor="end" className={AXIS_TEXT}>
                    {t}%
                  </text>
                </g>
              );
            })}

            {xTicks.map((st) => {
              const x = sx(st);
              return (
                <g key={st}>
                  <line x1={x} y1={padT} x2={x} y2={H - padB} className={GRID_V} />
                  <text
                    x={x}
                    y={H - padB + 15}
                    textAnchor={st === 8000 ? "end" : "middle"}
                    className={AXIS_TEXT}
                  >
                    {st.toLocaleString()}
                  </text>
                </g>
              );
            })}

            <text
              x={padL + plotW / 2}
              y={H - 5}
              textAnchor="middle"
              className="fill-muted-foreground text-[10.5px] font-semibold"
            >
              학습 스텝 (로그 스케일)
            </text>

            <path
              d={valWd0Path}
              className="fill-none stroke-muted-foreground [stroke-dasharray:4_3] [stroke-width:1.7]"
            />
            <path
              d={trainPath}
              className="fill-none stroke-[hsl(var(--c-head))] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]"
            />
            <path
              d={valWd1Path}
              className="fill-none stroke-[hsl(var(--c-attn))] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.1]"
            />

            {active && activeWd0 !== null && (
              <g pointerEvents="none">
                <line
                  x1={hx}
                  y1={padT}
                  x2={hx}
                  y2={H - padB}
                  className="stroke-foreground/35 [stroke-dasharray:3_3] [stroke-width:1]"
                />
                <line
                  x1={padL}
                  y1={hyVal1}
                  x2={hx}
                  y2={hyVal1}
                  className="stroke-[hsl(var(--c-attn)/0.35)] [stroke-dasharray:3_3] [stroke-width:1]"
                />
                <circle
                  cx={hx}
                  cy={hyVal0}
                  r={3.4}
                  className="fill-background stroke-muted-foreground [stroke-width:2]"
                />
                <circle
                  cx={hx}
                  cy={hyTrain}
                  r={3.8}
                  className="fill-background stroke-[hsl(var(--c-head))] [stroke-width:2.2]"
                />
                <circle
                  cx={hx}
                  cy={hyVal1}
                  r={4.2}
                  className="fill-background stroke-[hsl(var(--c-attn))] [stroke-width:2.4]"
                />
              </g>
            )}
          </svg>

          {active && activeWd0 !== null && (
            <div
              className="pointer-events-none absolute top-7 z-[5] min-w-[146px] rounded-lg border border-border bg-background/[0.94] px-2.5 py-2 text-[11px] tabular-nums shadow-[0_4px_14px_hsl(var(--foreground)/0.08)] backdrop-blur-[4px]"
              style={{
                left: `${(hx / W) * 100}%`,
                transform: flipTooltipLeft
                  ? "translate(calc(-100% - 10px), 0)"
                  : "translate(10px, 0)",
              }}
            >
              <div className="mb-[5px] border-b border-border pb-1 [font-family:var(--font-geist-mono),ui-monospace,monospace] text-[11px] font-bold text-foreground">
                {active[0].toLocaleString()} 스텝
              </div>
              <div className="flex items-center justify-between gap-2.5 leading-[1.6]">
                <span className="inline-flex items-center gap-[5px] text-muted-foreground">
                  <span className={cn(SWATCH, "bg-[hsl(var(--c-head))]")} />
                  학습 정확도
                </span>
                <strong className="[font-family:var(--font-geist-mono),ui-monospace,monospace] font-bold text-foreground">
                  {active[1].toFixed(1)}%
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2.5 leading-[1.6]">
                <span className="inline-flex items-center gap-[5px] text-muted-foreground">
                  <span className={cn(SWATCH, "bg-[hsl(var(--c-attn))]")} />
                  검증 (WD 켬)
                </span>
                <strong className="[font-family:var(--font-geist-mono),ui-monospace,monospace] font-bold text-[hsl(var(--c-attn))]">
                  {active[2].toFixed(1)}%
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2.5 leading-[1.6]">
                <span className="inline-flex items-center gap-[5px] text-muted-foreground">
                  <span className={cn(SWATCH_DASH, "text-muted-foreground")} />
                  검증 (WD 끔)
                </span>
                <strong className="[font-family:var(--font-geist-mono),ui-monospace,monospace] font-bold text-foreground">
                  {activeWd0.toFixed(1)}%
                </strong>
              </div>
            </div>
          )}
        </div>
      </div>
    </figure>
  );
}
