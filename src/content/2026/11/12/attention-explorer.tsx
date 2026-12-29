"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { REAL_ATTENTION_EXAMPLES, type HeadTone } from "./attention-data";

function shortToken(tok: string) {
  return tok === "<bos>" ? "bos" : tok;
}

function formatLayerHead(id: string) {
  const m = /^L(\d+)H(\d+)$/.exec(id);
  return m ? `${m[1]}층 ${m[2]}번` : id;
}

function eulReul(word: string) {
  const last = word.charCodeAt(word.length - 1);
  if (last >= 0xac00 && last <= 0xd7a3) {
    return (last - 0xac00) % 28 !== 0 ? "을" : "를";
  }
  return "를";
}

const ARC_SHORT_TAG: Record<string, string> = {
  L12H7: "무엇을",
  L11H6: "누가",
  L1H7: "어디서",
  L3H8: "바로 앞",
};

function fmtCell(v: number) {
  if (v >= 0.995) return "1.0";
  if (v < 0.01) return "·";
  return v.toFixed(2).replace(/^0/, "");
}

function fmtPct(v: number) {
  return `${(v * 100).toFixed(1)}%`;
}

function fmtRoundPct(v: number) {
  return `${Math.round(v * 100)}%`;
}

const FIGURE =
  "not-prose my-6 break-keep text-[13px] leading-[1.5] text-foreground [--c-attn:173_58%_36%] [--c-bypass:36_86%_44%] [--c-ffn:16_80%_50%] [--c-head:215_62%_45%] dark:[--c-attn:166_64%_48%] dark:[--c-bypass:42_90%_58%] dark:[--c-ffn:18_85%_60%] dark:[--c-head:213_80%_62%] [&_button]:focus-visible:outline [&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-offset-2 [&_button]:focus-visible:outline-foreground/35 [&_p]:m-0";

const DOT_TONE: Record<HeadTone, string> = {
  attn: "bg-[hsl(var(--c-attn))]",
  ffn: "bg-[hsl(var(--c-ffn))]",
  bypass: "bg-[hsl(var(--c-bypass))]",
  head: "bg-[hsl(var(--c-head))]",
};

const ARC_TONE: Record<HeadTone, string> = {
  attn: "text-[hsl(var(--c-attn))]",
  ffn: "text-[hsl(var(--c-ffn))]",
  bypass: "text-[hsl(var(--c-bypass))]",
  head: "text-[hsl(var(--c-head))]",
};

const ARC_PILL_TONE: Record<HeadTone, string> = {
  attn: "border-[hsl(var(--c-attn)/0.7)] text-[hsl(var(--c-attn))]",
  ffn: "border-[hsl(var(--c-ffn)/0.7)] text-[hsl(var(--c-ffn))]",
  bypass: "border-[hsl(var(--c-bypass)/0.7)] text-[hsl(var(--c-bypass))]",
  head: "border-[hsl(var(--c-head)/0.7)] text-[hsl(var(--c-head))]",
};

const TOK_HIT_TONE: Record<HeadTone, string> = {
  attn: "border-[hsl(var(--c-attn)/0.65)] bg-[hsl(var(--c-attn)/0.1)]",
  ffn: "border-[hsl(var(--c-ffn)/0.65)] bg-[hsl(var(--c-ffn)/0.1)]",
  bypass: "border-[hsl(var(--c-bypass)/0.65)] bg-[hsl(var(--c-bypass)/0.1)]",
  head: "border-[hsl(var(--c-head)/0.65)] bg-[hsl(var(--c-head)/0.1)]",
};

const HEAD_CARD_SELECTED_TONE: Record<HeadTone, string> = {
  attn: "border-[hsl(var(--c-attn))] bg-[hsl(var(--c-attn)/0.1)]",
  ffn: "border-[hsl(var(--c-ffn))] bg-[hsl(var(--c-ffn)/0.1)]",
  bypass: "border-[hsl(var(--c-bypass))] bg-[hsl(var(--c-bypass)/0.1)]",
  head: "border-[hsl(var(--c-head))] bg-[hsl(var(--c-head)/0.1)]",
};

/**
 * Single-head lower-triangular attention matrix (Q·K weights + Causal Mask)
 * Uses real weights from our trained 90.38M Korean Wiki GPT (L12H7 on coref_apple).
 */
export function AttentionMatrix() {
  const example = REAL_ATTENTION_EXAMPLES[0];
  const head = example.heads[0]; // L12H7 (그것을 → 사과를 60.1%)
  const tokens = example.tokens;

  const [queryIndex, setQueryIndex] = useState(head.defaultQuery);
  const [hoveredCell, setHoveredCell] = useState<{ q: number; k: number } | null>(null);

  const activeRow = head.matrix[queryIndex] ?? [];
  const topTargets = activeRow
    .slice(0, queryIndex + 1)
    .map((w, k) => ({ k, w, token: tokens[k] }))
    .sort((a, b) => b.w - a.w)
    .slice(0, 4);

  return (
    <figure className={FIGURE} aria-label="단일 헤드 어텐션 행렬과 인과 마스크">
      <div className="rounded-lg border border-border bg-background p-3.5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-[7px]">
            <span
              className={cn("h-[7px] w-[7px] shrink-0 rounded-full", DOT_TONE.attn)}
              aria-hidden="true"
            />
            <strong className="text-[13px] font-semibold">
              어텐션 행렬 · {formatLayerHead(head.id)}
            </strong>
          </div>
          <span className="rounded-full border border-border bg-muted/45 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            90M 모델 실측
          </span>
        </div>

        <div
          className="mb-2.5 flex min-h-10 items-center rounded-md bg-muted/60 px-2.5 py-1.5 text-[12px]"
          aria-live="polite"
        >
          {hoveredCell ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <strong>{shortToken(tokens[hoveredCell.q])}</strong>
              <span className="text-muted-foreground">→</span>
              <strong>{shortToken(tokens[hoveredCell.k])}</strong>
              <span className="font-bold tabular-nums">
                {fmtPct(head.matrix[hoveredCell.q][hoveredCell.k])}
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5">
              <strong>‘{shortToken(tokens[queryIndex])}’</strong>
              <span className="text-muted-foreground">→</span>
              <span className="inline-flex flex-wrap gap-2 tabular-nums">
                {topTargets.map((item, idx) => (
                  <span
                    key={item.k}
                    className={
                      idx === 0 ? "font-bold text-foreground" : "text-muted-foreground"
                    }
                  >
                    {shortToken(item.token)} {fmtPct(item.w)}
                  </span>
                ))}
              </span>
            </div>
          )}
        </div>

        <div className="overflow-x-auto pb-0.5">
          <div className="min-w-[550px]">
            <div className="overflow-hidden rounded-md border border-border">
              <div className="grid grid-cols-[44px_repeat(13,minmax(0,1fr))] items-stretch border-b border-border bg-muted/45">
                <span className="overflow-hidden whitespace-nowrap px-px py-[5px] text-center text-[10px] font-semibold text-muted-foreground">
                  Q \ K
                </span>
                {tokens.map((tok, k) => (
                  <span
                    key={k}
                    className={cn(
                      "overflow-hidden whitespace-nowrap px-px py-[5px] text-center text-[10px] font-semibold text-muted-foreground",
                      k > queryIndex && "opacity-45"
                    )}
                  >
                    {shortToken(tok)}
                  </span>
                ))}
              </div>

              <div className="relative">
                <span
                  className="pointer-events-none absolute right-[5%] top-[24%] z-[2] rounded-full border border-foreground/[0.22] bg-background px-2.5 py-1 text-[10.5px] font-semibold text-foreground shadow-[0_1px_3px_hsl(0_0%_0%/0.08)]"
                  aria-hidden="true"
                >
                  아직 안 나온 미래 (가림)
                </span>
                {tokens.map((rowTok, q) => {
                  const isActiveRow = q === queryIndex;
                  const row = head.matrix[q] ?? [];
                  return (
                    <div
                      key={q}
                      className={cn(
                        "grid grid-cols-[44px_repeat(13,minmax(0,1fr))] items-stretch border-b border-border/55 last:border-b-0",
                        isActiveRow &&
                          "relative z-[1] shadow-[inset_0_0_0_1.5px_hsl(var(--foreground))]"
                      )}
                    >
                      <button
                        className="whitespace-nowrap border-r border-border bg-muted/35 px-[3px] text-center text-[10px] font-medium text-muted-foreground aria-pressed:bg-foreground aria-pressed:font-semibold aria-pressed:text-background"
                        aria-pressed={isActiveRow}
                        onClick={() => setQueryIndex(q)}
                      >
                        {shortToken(rowTok)}
                      </button>
                      {tokens.map((_, k) => {
                        if (k > q) {
                          return (
                            <span
                              key={k}
                              className="h-6 border-r border-foreground/[0.06] bg-[repeating-linear-gradient(-45deg,hsl(var(--foreground)/0.07)_0_4px,hsl(var(--foreground)/0.14)_4px_8px)] dark:bg-[repeating-linear-gradient(-45deg,hsl(var(--foreground)/0.09)_0_4px,hsl(var(--foreground)/0.18)_4px_8px)]"
                              aria-hidden="true"
                            />
                          );
                        }
                        const v = row[k] ?? 0;
                        const alpha =
                          v < 0.01 ? 0 : Math.min(0.82, 0.06 + Math.pow(v, 0.72) * 0.78);
                        const strongText = v >= 0.48;
                        return (
                          <button
                            key={k}
                            className={cn(
                              "inline-flex h-6 items-center justify-center border-r border-border/40 p-0 [font-family:var(--font-geist-mono),ui-monospace,monospace] text-[9.5px] tabular-nums text-foreground",
                              strongText &&
                                "font-bold text-white dark:text-[hsl(0_0%_6%)]",
                              v < 0.01 && "text-muted-foreground/45"
                            )}
                            style={{
                              background:
                                alpha > 0
                                  ? `hsl(var(--c-attn) / ${alpha.toFixed(2)})`
                                  : undefined,
                            }}
                            onMouseEnter={() => setHoveredCell({ q, k })}
                            onMouseLeave={() => setHoveredCell(null)}
                            onClick={() => setQueryIndex(q)}
                            aria-label={`${shortToken(rowTok)}에서 ${shortToken(tokens[k])}로 가중치 ${fmtPct(v)}`}
                          >
                            {fmtCell(v)}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <p className="!mt-2.5 text-[11px] text-muted-foreground">
          가로줄(Q)을 눌러 각 단어가 앞 단어(K)에 주는 비중을 확인해 보세요. 모든 가로줄의 합은 1.00입니다.
        </p>
      </div>
    </figure>
  );
}

/**
 * Multi-head attention arc visualizer (single sentence, 4 non-overlapping labeled arcs + interactive head cards)
 */
export function MultiHeadArcs() {
  const example = REAL_ATTENTION_EXAMPLES[0]; // "어제 아이가 부엌에서 사과를 씻어서 그것을 먹었다."
  const tokens = example.tokens;
  const n = tokens.length;

  const [selectedHead, setSelectedHead] = useState<number | null>(null);
  const [queryIndex, setQueryIndex] = useState(example.defaultQuery);

  const focusedHead = selectedHead;
  const isSingleSelected = selectedHead !== null;
  const activeHead = isSingleSelected ? example.heads[selectedHead] : null;
  const activeRow = activeHead ? (activeHead.matrix[queryIndex] ?? []) : [];

  // For each head, find its strongest target token at the current query position
  const headSummaries = example.heads.map((h, headIdx) => {
    const row = h.matrix[queryIndex] ?? [];
    let bestK = 0;
    let bestW = -1;
    for (let k = 0; k <= queryIndex; k++) {
      if (row[k] > bestW) {
        bestW = row[k];
        bestK = k;
      }
    }
    return {
      headIdx,
      head: h,
      shortTag: ARC_SHORT_TAG[h.id] ?? h.shortLabel,
      bestK,
      bestW: Math.max(0, bestW),
      row,
    };
  });

  // Assign non-overlapping vertical tiers sorted by span distance (longest on top)
  const svgW = 650;
  const svgH = 188;
  const yBase = 182;
  const colW = svgW / n;
  const centerX = (i: number) => (i + 0.5) * colW;

  const primaryArcs = [...headSummaries]
    .filter((item) => item.bestK !== queryIndex && item.bestW >= 0.05)
    .sort((a, b) => {
      const spanDiff = (queryIndex - b.bestK) - (queryIndex - a.bestK);
      if (spanDiff !== 0) return spanDiff;
      return a.headIdx - b.headIdx;
    })
    .map((item, tierIdx, arr) => {
      const count = arr.length;
      const topY = 24;
      const bottomY = count <= 1 ? 76 : 138;
      const yApex =
        count <= 1
          ? topY + 26
          : topY + (tierIdx * (bottomY - topY)) / (count - 1);
      const x1 = centerX(queryIndex);
      const x2 = centerX(item.bestK);
      const mx = (x1 + x2) / 2;
      const ctrlY = 2 * yApex - yBase;
      return {
        ...item,
        x1,
        x2,
        mx,
        yApex,
        ctrlY,
      };
    });

  // In single-head locked mode, also collect secondary arcs for that head
  const secondaryArcs =
    isSingleSelected && activeHead
      ? activeRow
          .slice(0, queryIndex)
          .map((w, k) => ({ k, w }))
          .filter(({ k, w }) => w >= 0.04 && k !== headSummaries[selectedHead].bestK)
          .map(({ k, w }) => {
            const x1 = centerX(queryIndex);
            const x2 = centerX(k);
            const dist = Math.abs(queryIndex - k);
            const yApex = Math.max(36, yBase - 32 - dist * 13);
            const mx = (x1 + x2) / 2;
            const ctrlY = 2 * yApex - yBase;
            return { k, w, x1, x2, mx, yApex, ctrlY, tone: activeHead.tone };
          })
      : [];

  // Map target token index -> primary head tone (for subtle token indicator in overview mode)
  const tokenToneMap = new Map<number, HeadTone>();
  for (const arc of primaryArcs) {
    if (focusedHead === null || focusedHead === arc.headIdx) {
      if (!tokenToneMap.has(arc.bestK)) {
        tokenToneMap.set(arc.bestK, arc.head.tone);
      }
    }
  }

  const queryLabel = shortToken(tokens[queryIndex]);

  return (
    <figure className={FIGURE} aria-label="멀티헤드 어텐션 비교">
      <div className="rounded-lg border border-border bg-background p-3.5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-[7px]">
            <strong className="text-[13px] font-semibold">
              ‘{queryLabel}’{eulReul(queryLabel)} 바라보는 4개 헤드
            </strong>
          </div>
          <div className="inline-flex min-h-6 items-center">
            {isSingleSelected ? (
              <button
                className="rounded-full border border-foreground bg-foreground px-2.5 py-0.5 text-[11px] font-semibold text-background"
                onClick={() => setSelectedHead(null)}
              >
                전체 보기
              </button>
            ) : (
              <span className="rounded-full border border-border bg-muted/45 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                14층 × 10헤드 중 4개
              </span>
            )}
          </div>
        </div>

        <div className="overflow-x-auto pb-0.5">
          <div className="min-w-[550px]">
            <div className="relative w-full" style={{ height: `${svgH}px` }}>
              <svg
                className="block h-full w-full"
                viewBox={`0 0 ${svgW} ${svgH}`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {/* Secondary arcs when one head is selected */}
                {secondaryArcs.map((arc) => (
                  <g key={`sec-${arc.k}`} className={ARC_TONE[arc.tone]}>
                    <path
                      d={`M ${arc.x1} ${yBase} Q ${arc.mx} ${arc.ctrlY} ${arc.x2} ${yBase - 2}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.4 + arc.w * 2.8}
                      strokeLinecap="round"
                      opacity={0.32}
                    />
                    <circle cx={arc.x2} cy={yBase - 2} r={2.5} fill="currentColor" opacity={0.36} />
                  </g>
                ))}

                {/* Primary arcs (1 clean curve per head, zero crossings) */}
                {primaryArcs.map((arc) => {
                  const isDimmed = focusedHead !== null && focusedHead !== arc.headIdx;
                  const isEmphasized = focusedHead === arc.headIdx;
                  const strokeW = isEmphasized ? 3.4 : 2.5;
                  const opacity = isDimmed ? 0.12 : 0.9;
                  return (
                    <g key={arc.head.id} className={ARC_TONE[arc.head.tone]}>
                      <path
                        d={`M ${arc.x1} ${yBase} Q ${arc.mx} ${arc.ctrlY} ${arc.x2} ${yBase - 3}`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={strokeW}
                        strokeLinecap="round"
                        opacity={opacity}
                      />
                      <circle
                        cx={arc.x2}
                        cy={yBase - 3}
                        r={isEmphasized ? 4.2 : 3.4}
                        fill="currentColor"
                        opacity={opacity}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Static labels pinned directly onto each arc apex */}
              {primaryArcs.map((arc) => {
                const isDimmed = focusedHead !== null && focusedHead !== arc.headIdx;
                return (
                  <span
                    key={`lbl-${arc.head.id}`}
                    className={cn(
                      "pointer-events-none absolute z-[2] inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 whitespace-nowrap rounded-full border-[1.5px] border-border bg-background px-2 py-0.5 text-[11px] leading-[1.25]",
                      ARC_PILL_TONE[arc.head.tone],
                      isDimmed && "opacity-[0.16]"
                    )}
                    style={{
                      left: `${(arc.mx / svgW) * 100}%`,
                      top: `${arc.yApex}px`,
                    }}
                  >
                    <span className="font-bold">{arc.shortTag}</span>
                    <span className="font-semibold tabular-nums opacity-90">
                      {fmtRoundPct(arc.bestW)}
                    </span>
                  </span>
                );
              })}

              {primaryArcs.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-[12px] text-muted-foreground">
                  문장 시작 토큰(bos)은 앞 단어가 없어 자기 자신만 바라봅니다.
                </div>
              )}
            </div>

            <div
              className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-[3px]"
              role="group"
              aria-label="기준 단어 선택"
            >
              {tokens.map((tok, i) => {
                const isQuery = i === queryIndex;
                const isFuture = i > queryIndex;
                const singleW = isSingleSelected && !isFuture ? activeRow[i] ?? 0 : 0;
                const overviewTone =
                  !isSingleSelected && !isQuery && !isFuture
                    ? tokenToneMap.get(i)
                    : undefined;
                return (
                  <button
                    key={i}
                    className={cn(
                      "flex min-h-10 flex-col items-center justify-center gap-px rounded-[5px] border border-border bg-background px-px py-[3px] text-[11px] font-medium leading-[1.15]",
                      !isQuery &&
                        !isFuture &&
                        "[@media(hover:hover)]:hover:border-foreground/45",
                      overviewTone && TOK_HIT_TONE[overviewTone],
                      isQuery &&
                        "border-[1.5px] border-foreground bg-foreground font-semibold text-background",
                      isFuture &&
                        "border-dashed border-foreground/[0.28] bg-[repeating-linear-gradient(-45deg,hsl(var(--foreground)/0.04)_0_4px,hsl(var(--foreground)/0.11)_4px_8px)] text-muted-foreground/85 dark:bg-[repeating-linear-gradient(-45deg,hsl(var(--foreground)/0.06)_0_4px,hsl(var(--foreground)/0.15)_4px_8px)]"
                    )}
                    style={
                      isSingleSelected && !isQuery && !isFuture && activeHead && singleW >= 0.04
                        ? {
                            background: `hsl(var(--c-${activeHead.tone}) / ${(0.07 + singleW * 0.34).toFixed(2)})`,
                            borderColor: `hsl(var(--c-${activeHead.tone}) / ${(0.35 + singleW * 0.6).toFixed(2)})`,
                          }
                        : undefined
                    }
                    aria-pressed={isQuery}
                    onClick={() => setQueryIndex(i)}
                  >
                    <span>{shortToken(tok)}</span>
                    {isSingleSelected && !isFuture && singleW >= 0.04 && (
                      <span className="text-[9px] tabular-nums opacity-85">
                        {fmtRoundPct(singleW)}
                      </span>
                    )}
                    {isFuture && <span className="text-[8.5px] opacity-70">가림</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div
          className="mt-2.5 grid grid-cols-1 gap-1.5 min-[521px]:grid-cols-2"
          role="group"
          aria-label="헤드 선택"
        >
          {headSummaries.map((item) => {
            const isSelected = selectedHead === item.headIdx;
            const isDimmed = focusedHead !== null && focusedHead !== item.headIdx;
            return (
              <button
                key={item.head.id}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-md border border-border bg-muted/25 px-2.5 py-[7px]",
                  !isSelected && "[@media(hover:hover)]:hover:border-foreground/45",
                  isSelected && HEAD_CARD_SELECTED_TONE[item.head.tone],
                  isDimmed && "opacity-45"
                )}
                aria-pressed={isSelected}
                onClick={() =>
                  setSelectedHead((prev) => (prev === item.headIdx ? null : item.headIdx))
                }
              >
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] text-foreground">
                  <span
                    className={cn(
                      "h-[7px] w-[7px] shrink-0 rounded-full",
                      DOT_TONE[item.head.tone]
                    )}
                    aria-hidden="true"
                  />
                  <strong>{item.shortTag}</strong>
                  <span className="text-[10.5px] tabular-nums text-muted-foreground">
                    {formatLayerHead(item.head.id)}
                  </span>
                </span>
                <span className="inline-flex items-baseline gap-1 whitespace-nowrap text-[12px]">
                  <strong className="font-bold text-foreground">
                    {shortToken(tokens[item.bestK])}
                  </strong>
                  <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
                    {fmtRoundPct(item.bestW)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <p className="!mt-2.5 text-[11px] text-muted-foreground">
          단어나 아래 헤드를 눌러 집중 대상을 비교해 보세요.
        </p>
      </div>
    </figure>
  );
}
