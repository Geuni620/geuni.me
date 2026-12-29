"use client";

import { useState, type PointerEvent } from "react";
import s from "./model-scaling.module.css";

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

export function ScalingSpecTable() {
  return (
    <figure className={`not-prose ${s.figure}`} aria-label="Tiny, Medium, Large 모델 스펙 및 검증 성능 비교">
      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>모델</th>
              <th>구조 (차원)</th>
              <th>임베딩 vs 블록 비중</th>
              <th>학습 (L4)</th>
              <th>검증 BPB</th>
            </tr>
          </thead>
          <tbody>
            {MODELS.map((m) => (
              <tr key={m.name} className={m.highlight ? s.rowHighlight : undefined}>
                <td>
                  <div className={s.modelName}>{m.name}</div>
                  <div className={s.modelSub}>{m.params}</div>
                </td>
                <td>
                  <div className={s.cellMain}>{m.arch}</div>
                  <div className={s.cellSub}>d = {m.dModel}</div>
                </td>
                <td>
                  <div className={s.barTrack} aria-hidden="true">
                    <span className={s.barEmb} style={{ width: `${m.embPct}%` }} />
                    <span className={s.barBlk} style={{ width: `${100 - m.embPct}%` }} />
                  </div>
                  <div className={s.barLegend}>
                    <span>임베딩 {m.embPct}%</span>
                    <strong>블록 {100 - m.embPct}%</strong>
                  </div>
                </td>
                <td>
                  <div className={s.cellMain}>{m.trainTime}</div>
                  <div className={s.cellSub}>정상 종료 {m.eos}</div>
                </td>
                <td>
                  <div className={s.bpbVal}>{m.bpb}</div>
                  <span className={s.deltaPill}>{m.delta}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={s.footnote}>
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

  // Position callout box safely above the X-axis ticks (no overlap with 1에폭)
  const boxW = 156;
  const boxH = 22;
  const boxX = crossX - boxW - 14;
  const boxY = crossY + 8;

  return (
    <figure className={`not-prose ${s.figure}`} aria-label="모델 크기별 에폭당 검증 BPB 학습 곡선">
      <div className={s.chartCard}>
        <div className={s.chartHead}>
          <strong className={s.chartTitle}>에폭별 검증 BPB 변화 (낮을수록 우수)</strong>
          <div className={s.legend}>
            <span className={s.legendItem}>
              <span className={`${s.swatch} ${s.swatchTiny}`} />
              Tiny 9M
            </span>
            <span className={s.legendItem}>
              <span className={`${s.swatch} ${s.swatchMed}`} />
              Medium 34M
            </span>
            <span className={s.legendItem}>
              <span className={`${s.swatch} ${s.swatchLarge}`} />
              Large 90M
            </span>
            <span className={s.legendItem}>
              <span className={`${s.swatchDash} ${s.swatchNplm}`} />
              NPLM
            </span>
          </div>
        </div>

        <svg
          className={s.chartSvg}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Tiny, Medium, Large 세 모델의 에폭별 검증 BPB 곡선과 NPLM 기준선 비교"
        >
          {/* Horizontal grid + Y axis labels */}
          {yTicks.map((t) => {
            const y = sy(t);
            return (
              <g key={t}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} className={s.gridLine} />
                <text x={padL - 8} y={y + 3.5} textAnchor="end" className={s.axisText}>
                  {t.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* Vertical grid + X axis labels */}
          {xTicks.map((ep) => {
            const x = sx(ep);
            return (
              <g key={ep}>
                <line x1={x} y1={padT} x2={x} y2={H - padB} className={s.gridLineVert} />
                <text x={x} y={H - 10} textAnchor="middle" className={s.axisText}>
                  {ep === 0 ? "0" : `${ep}에폭`}
                </text>
              </g>
            );
          })}

          {/* NPLM baseline */}
          <line x1={padL} y1={nplmY} x2={W - padR} y2={nplmY} className={s.lineNplm} />
          <text x={W - padR + 6} y={nplmY + 3.5} className={`${s.endLabel} ${s.toneNplm}`}>
            NPLM
          </text>

          {/* Guide line from Large 1.88ep breakthrough to Medium 4ep end */}
          <line x1={crossX} y1={medEndY} x2={sx(4.0)} y2={medEndY} className={s.guideLine} />

          {/* 3 model curves */}
          <path d={toPath(TINY_CURVE)} className={s.lineTiny} />
          <path d={toPath(MEDIUM_CURVE)} className={s.lineMed} />
          <path d={toPath(LARGE_CURVE)} className={s.lineLarge} />

          {/* End points & right labels */}
          <circle cx={sx(tinyLast[0])} cy={sy(tinyLast[1])} r={3} className={s.dotTiny} />
          <text x={W - padR + 6} y={sy(tinyLast[1]) + 3.5} className={`${s.endLabel} ${s.toneTiny}`}>
            Tiny
          </text>

          <circle cx={sx(medLast[0])} cy={sy(medLast[1])} r={3} className={s.dotMed} />
          <text x={W - padR + 6} y={sy(medLast[1]) + 3.5} className={`${s.endLabel} ${s.toneMed}`}>
            Medium
          </text>

          <circle cx={sx(largeLast[0])} cy={sy(largeLast[1])} r={3.4} className={s.dotLarge} />
          <text
            x={sx(largeLast[0]) + 8}
            y={sy(largeLast[1]) + 3.5}
            className={`${s.endLabel} ${s.toneLarge}`}
          >
            Large (3에폭)
          </text>

          {/* Breakthrough marker at 1.88ep */}
          <circle cx={crossX} cy={crossY} r={4.5} className={s.crossRing} />
          <line
            x1={crossX - 4}
            y1={crossY + 3}
            x2={boxX + boxW}
            y2={boxY + boxH / 2}
            className={s.calloutStem}
          />
          <rect x={boxX} y={boxY} width={boxW} height={boxH} rx={6} className={s.calloutBg} />
          <text
            x={boxX + boxW / 2}
            y={boxY + boxH / 2 + 3.5}
            textAnchor="middle"
            className={s.calloutText}
          >
            1.88에폭에 Medium 4에폭 돌파
          </text>
        </svg>

        <p className={s.footnote}>
          학습 중 2,000스텝마다 측정한 고정 검증 구간(500블록) BPB 추이입니다.
        </p>
      </div>
    </figure>
  );
}

export function ScalingOutputComparison() {
  return (
    <figure className={`not-prose ${s.figure}`} aria-label="모델 크기별 동일 프롬프트 생성 비교">
      <div className={s.sampleCard}>
        <div className={s.promptBar}>
          <span className={s.promptTag}>동일 프롬프트</span>
          <strong className={s.promptText}>과학 기술은</strong>
          <span className={s.promptMeta}>T = 0.8 · top_k = 50</span>
        </div>

        <div className={s.sampleRows}>
          {SAMPLES.map((item) => (
            <div
              key={item.model}
              className={`${s.sampleRow} ${item.tone === "best" ? s.sampleRowBest : ""}`}
            >
              <div className={s.sampleHead}>
                <span className={s.sampleModel}>
                  <strong>{item.model}</strong>
                  <span className={s.sampleParams}>{item.params}</span>
                </span>
                <span className={`${s.statusPill} ${s[`status_${item.tone}`]}`}>
                  {item.status}
                </span>
              </div>
              <p className={item.tone === "muted" ? s.sampleTextMuted : s.sampleText}>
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

  // Shaded area polygon between val curve (top) and train curve (bottom)
  const areaPoints = [
    ...points.map(([ep, , va]) => `${sx(ep).toFixed(1)},${sy(va).toFixed(1)}`),
    ...[...points].reverse().map(([ep, tr]) => `${sx(ep).toFixed(1)},${sy(tr).toFixed(1)}`),
  ].join(" ");

  const last = points[points.length - 1];
  const lastX = sx(last[0]);
  const lastTrY = sy(last[1]);
  const lastVaY = sy(last[2]);

  return (
    <div className={s.overfitPanel}>
      <div className={s.overfitPanelHead}>
        <span>
          <strong className={s.gapName}>{title}</strong>
          <span className={s.gapSub}> {sub}</span>
        </span>
        <span className={`${s.ratioPill} ${hot ? s.ratioHot : ""}`}>{gapText}</span>
      </div>

      <svg
        className={s.chartSvg}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${title} 모델의 학습 손실과 검증 손실 변화 곡선`}
      >
        {yTicks.map((t) => {
          const y = sy(t);
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} className={s.gridLine} />
              <text x={padL - 6} y={y + 3.5} textAnchor="end" className={s.axisText}>
                {t.toFixed(1)}
              </text>
            </g>
          );
        })}

        {[1, 2, 3].map((ep) => {
          const x = sx(ep);
          return (
            <g key={ep}>
              <line x1={x} y1={padT} x2={x} y2={H - padB} className={s.gridLineVert} />
              <text x={x} y={H - 8} textAnchor="middle" className={s.axisText}>
                {ep}에폭
              </text>
            </g>
          );
        })}

        {/* Shaded overfitting gap */}
        <polygon points={areaPoints} className={hot ? s.gapAreaHot : s.gapAreaSoft} />

        {/* Train (dashed) & Val (solid) */}
        <path d={trainPath} className={s.lineTrain} />
        <path d={valPath} className={hot ? s.lineValHot : s.lineValSoft} />

        {/* End gap bracket */}
        <line x1={lastX} y1={lastVaY} x2={lastX} y2={lastTrY} className={s.gapBracket} />
        <circle cx={lastX} cy={lastVaY} r={2.8} className={hot ? s.dotValHot : s.dotValSoft} />
        <circle cx={lastX} cy={lastTrY} r={2.5} className={s.dotTrain} />
      </svg>
    </div>
  );
}

export function OverfitGapChart() {
  return (
    <figure className={`not-prose ${s.figure}`} aria-label="Tiny와 Large의 학습 손실 대비 검증 손실 격차 비교">
      <div className={s.chartCard}>
        <div className={s.chartHead}>
          <strong className={s.chartTitle}>학습 손실 vs 검증 손실 (두 선 사이가 과적합 격차)</strong>
          <div className={s.legend}>
            <span className={s.legendItem}>
              <span className={`${s.swatch} ${s.swatchVal}`} />
              검증 손실 (실전)
            </span>
            <span className={s.legendItem}>
              <span className={`${s.swatchDash} ${s.swatchTrain}`} />
              학습 손실 (연습)
            </span>
          </div>
        </div>

        <div className={s.overfitGrid}>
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

        <p className={s.footnote}>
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
    <figure className={`not-prose ${s.figure}`} aria-label="온도별 4-gram 반복률 변화">
      <div className={s.chartCard}>
        <div className={s.chartHead}>
          <strong className={s.chartTitle}>온도별 구절 반복률 (낮을수록 자연스러움)</strong>
          <div className={s.legend}>
            <span className={s.legendItem}>
              <span className={`${s.swatch} ${s.swatchTiny}`} />
              Tiny 9M
            </span>
            <span className={s.legendItem}>
              <span className={`${s.swatch} ${s.swatchMed}`} />
              Medium 34M
            </span>
            <span className={s.legendItem}>
              <span className={`${s.swatch} ${s.swatchLarge}`} />
              Large 90M
            </span>
          </div>
        </div>

        <svg
          className={s.chartSvg}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="온도 0.0부터 1.3까지 모델 크기별 4-gram 반복률 추이"
        >
          {/* Recommended temperature zone (0.7 ~ 1.0) */}
          <rect
            x={sweetX1}
            y={padT}
            width={sweetX2 - sweetX1}
            height={plotH}
            rx={6}
            className={s.sweetZone}
          />
          <text
            x={(sweetX1 + sweetX2) / 2}
            y={padT - 9}
            textAnchor="middle"
            className={s.sweetLabel}
          >
            권장 구간
          </text>

          {/* Horizontal grid + Y labels */}
          {yTicks.map((t) => {
            const y = sy(t);
            return (
              <g key={t}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} className={s.gridLine} />
                <text x={padL - 8} y={y + 3.5} textAnchor="end" className={s.axisText}>
                  {t}%
                </text>
              </g>
            );
          })}

          {/* X labels */}
          {TEMP_XS.map((temp, i) => (
            <text key={temp} x={sx(i)} y={H - 9} textAnchor="middle" className={s.axisText}>
              T={temp.toFixed(1)}
            </text>
          ))}

          {/* Curves */}
          <path d={toPath(TEMP_TINY)} className={s.lineTiny} />
          <path d={toPath(TEMP_MED)} className={s.lineMed} />
          <path d={toPath(TEMP_LARGE)} className={s.lineLarge} />

          {/* Points */}
          {TEMP_TINY.map((v, i) => (
            <circle key={`t-${i}`} cx={sx(i)} cy={sy(v)} r={3.2} className={s.dotTiny} />
          ))}
          {TEMP_MED.map((v, i) => (
            <circle key={`m-${i}`} cx={sx(i)} cy={sy(v)} r={3.2} className={s.dotMed} />
          ))}
          {TEMP_LARGE.map((v, i) => (
            <circle key={`l-${i}`} cx={sx(i)} cy={sy(v)} r={3.6} className={s.dotLarge} />
          ))}

          {/* Value annotations at T=0.7 */}
          <text x={sx(2) + 8} y={sy(17.48) - 2} className={`${s.endLabel} ${s.toneTiny}`}>
            17.5%
          </text>
          <text x={sx(2) + 8} y={sy(6.54) - 4} className={`${s.endLabel} ${s.toneMed}`}>
            6.5%
          </text>
          <text x={sx(2) + 8} y={sy(3.06) + 12} className={`${s.endLabel} ${s.toneLarge}`}>
            3.1%
          </text>
        </svg>

        <p className={s.footnote}>
          10개 프롬프트 기준 4-gram 반복률 실측. T = 1.3에서는 반복이 사라지지만 문맥 이탈과 비문이 늘어납니다.
        </p>
      </div>
    </figure>
  );
}

const HALLUCINATIONS = [
  {
    prompt: "부산은",
    tag: "사실 오류",
    text: "부산은 일본의 행정 구역 가운데 하나로, 행정 구역상으로는 도쿄도 오타구 일부에 속한다.",
  },
  {
    prompt: "이 회사는",
    tag: "시간 모순",
    text: "이 회사는 2012년 5월 21일에 파산했으며 그 이전인 2015년 2월 23일에 파산했다.",
  },
];

export function HallucinationExamples() {
  return (
    <figure className={`not-prose ${s.figure}`} aria-label="트랜스포머 모델의 환각 생성 예시">
      <div className={s.halGrid}>
        {HALLUCINATIONS.map((h) => (
          <div key={h.prompt} className={s.halCard}>
            <div className={s.halHead}>
              <strong className={s.halPrompt}>{h.prompt}</strong>
              <span className={s.halTag}>{h.tag}</span>
            </div>
            <p className={s.halText}>{h.text}</p>
          </div>
        ))}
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
    <figure className={`not-prose ${s.figure}`} aria-label="그로킹 실험 학습 정확도 및 검증 정확도 변화">
      <div className={s.chartCard}>
        <div className={s.chartHead}>
          <strong className={s.chartTitle}>나머지 덧셈 그로킹 실험</strong>
          <div className={s.legend}>
            <span className={s.legendItem}>
              <span className={`${s.swatch} ${s.swatchMed}`} />
              학습 정확도
            </span>
            <span className={s.legendItem}>
              <span className={`${s.swatch} ${s.swatchLarge}`} />
              검증 (Weight Decay 켬)
            </span>
            <span className={s.legendItem}>
              <span className={`${s.swatchDash} ${s.swatchTrain}`} />
              검증 (Weight Decay 끔)
            </span>
          </div>
        </div>

        <div className={s.grokCanvasWrap}>
          <svg
            className={`${s.chartSvg} ${s.grokInteractive}`}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="학습 정확도가 75스텝에 100%에 도달한 뒤 Weight Decay를 켠 모델의 검증 정확도가 3000스텝 부근에서 급등해 5400스텝에 최고 99.1%에 도달하고, 끈 모델은 8000스텝까지 3.6%에 머무는 그로킹 곡선"
            onPointerMove={handlePointer}
            onPointerDown={handlePointer}
            onPointerLeave={() => setHoverIdx(null)}
          >
            {/* Y-axis title */}
            <text x={padL - 8} y={padT - 10} textAnchor="end" className={s.axisTitle}>
              정확도
            </text>

            {/* Horizontal grid + Y labels */}
            {yTicks.map((t) => {
              const y = sy(t);
              return (
                <g key={t}>
                  <line x1={padL} y1={y} x2={W - padR} y2={y} className={s.gridLine} />
                  <text x={padL - 8} y={y + 3.5} textAnchor="end" className={s.axisText}>
                    {t}%
                  </text>
                </g>
              );
            })}

            {/* Vertical log grid + X labels */}
            {xTicks.map((st) => {
              const x = sx(st);
              return (
                <g key={st}>
                  <line x1={x} y1={padT} x2={x} y2={H - padB} className={s.gridLineVert} />
                  <text
                    x={x}
                    y={H - padB + 15}
                    textAnchor={st === 8000 ? "end" : "middle"}
                    className={s.axisText}
                  >
                    {st.toLocaleString()}
                  </text>
                </g>
              );
            })}

            {/* X-axis title */}
            <text x={padL + plotW / 2} y={H - 5} textAnchor="middle" className={s.axisTitle}>
              학습 스텝 (로그 스케일)
            </text>

            {/* Curves */}
            <path d={valWd0Path} className={s.lineTrain} />
            <path d={trainPath} className={s.lineMed} style={{ strokeWidth: 1.8 }} />
            <path d={valWd1Path} className={s.lineLarge} style={{ strokeWidth: 2.1 }} />

            {/* Interactive crosshair & snapped points */}
            {active && activeWd0 !== null && (
              <g pointerEvents="none">
                <line
                  x1={hx}
                  y1={padT}
                  x2={hx}
                  y2={H - padB}
                  className={s.crosshairLine}
                />
                <line
                  x1={padL}
                  y1={hyVal1}
                  x2={hx}
                  y2={hyVal1}
                  className={s.crosshairH}
                />
                <circle cx={hx} cy={hyVal0} r={3.4} className={s.hoverDotMuted} />
                <circle cx={hx} cy={hyTrain} r={3.8} className={s.hoverDotMed} />
                <circle cx={hx} cy={hyVal1} r={4.2} className={s.hoverDotLarge} />
              </g>
            )}
          </svg>

          {active && activeWd0 !== null && (
            <div
              className={s.grokTooltip}
              style={{
                left: `${(hx / W) * 100}%`,
                transform: flipTooltipLeft
                  ? "translate(calc(-100% - 10px), 0)"
                  : "translate(10px, 0)",
              }}
            >
              <div className={s.grokTooltipStep}>
                {active[0].toLocaleString()} 스텝
              </div>
              <div className={s.grokTooltipRow}>
                <span className={s.grokTooltipKey}>
                  <span className={`${s.swatch} ${s.swatchMed}`} />
                  학습 정확도
                </span>
                <strong className={s.grokTooltipVal}>{active[1].toFixed(1)}%</strong>
              </div>
              <div className={s.grokTooltipRow}>
                <span className={s.grokTooltipKey}>
                  <span className={`${s.swatch} ${s.swatchLarge}`} />
                  검증 (WD 켬)
                </span>
                <strong className={`${s.grokTooltipVal} ${s.grokValLarge}`}>
                  {active[2].toFixed(1)}%
                </strong>
              </div>
              <div className={s.grokTooltipRow}>
                <span className={s.grokTooltipKey}>
                  <span className={`${s.swatchDash} ${s.swatchTrain}`} />
                  검증 (WD 끔)
                </span>
                <strong className={s.grokTooltipVal}>{activeWd0.toFixed(1)}%</strong>
              </div>
            </div>
          )}
        </div>
      </div>
    </figure>
  );
}
