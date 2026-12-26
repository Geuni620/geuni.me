"use client";

import { useState } from "react";
import s from "./attention-explorer.module.css";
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
    <figure className={`not-prose ${s.figure}`} aria-label="단일 헤드 어텐션 행렬과 인과 마스크">
      <div className={s.card}>
        <div className={s.topBar}>
          <div className={s.titleGroup}>
            <span className={`${s.dot} ${s.dot_attn}`} aria-hidden="true" />
            <strong className={s.cardTitle}>
              어텐션 행렬 · {formatLayerHead(head.id)}
            </strong>
          </div>
          <span className={s.realBadge}>90M 모델 실측</span>
        </div>

        <div className={s.statusStrip} aria-live="polite">
          {hoveredCell ? (
            <div className={s.statusLine}>
              <strong>{shortToken(tokens[hoveredCell.q])}</strong>
              <span className={s.arrow}>→</span>
              <strong>{shortToken(tokens[hoveredCell.k])}</strong>
              <span className={s.statusPct}>
                {fmtPct(head.matrix[hoveredCell.q][hoveredCell.k])}
              </span>
            </div>
          ) : (
            <div className={s.statusLine}>
              <strong>‘{shortToken(tokens[queryIndex])}’</strong>
              <span className={s.arrow}>→</span>
              <span className={s.topList}>
                {topTargets.map((item, idx) => (
                  <span key={item.k} className={idx === 0 ? s.topFirst : s.topRest}>
                    {shortToken(item.token)} {fmtPct(item.w)}
                  </span>
                ))}
              </span>
            </div>
          )}
        </div>

        <div className={s.scrollWrap}>
          <div className={s.matrixWrap}>
            <div className={s.matrixArea}>
              <div className={s.matrixHeadRow}>
                <span className={s.corner}>Q \ K</span>
                {tokens.map((tok, k) => (
                  <span
                    key={k}
                    className={`${s.colLabel} ${k > queryIndex ? s.colMuted : ""}`}
                  >
                    {shortToken(tok)}
                  </span>
                ))}
              </div>

              <div className={s.matrixBody}>
                <span className={s.maskOverlay} aria-hidden="true">
                  아직 안 나온 미래 (가림)
                </span>
                {tokens.map((rowTok, q) => {
                  const isActiveRow = q === queryIndex;
                  const row = head.matrix[q] ?? [];
                  return (
                    <div
                      key={q}
                      className={`${s.matrixRow} ${isActiveRow ? s.matrixRowActive : ""}`}
                    >
                      <button
                        className={s.rowLabel}
                        aria-pressed={isActiveRow}
                        onClick={() => setQueryIndex(q)}
                      >
                        {shortToken(rowTok)}
                      </button>
                      {tokens.map((_, k) => {
                        if (k > q) {
                          return <span key={k} className={s.cellMasked} aria-hidden="true" />;
                        }
                        const v = row[k] ?? 0;
                        const alpha =
                          v < 0.01 ? 0 : Math.min(0.82, 0.06 + Math.pow(v, 0.72) * 0.78);
                        const strongText = v >= 0.48;
                        return (
                          <button
                            key={k}
                            className={`${s.cell} ${strongText ? s.cellStrong : ""} ${v < 0.01 ? s.cellTiny : ""}`}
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

        <p className={s.footnote}>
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
    // Prefer a previous token if queryIndex > 0, unless self holds nearly all weight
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
    <figure className={`not-prose ${s.figure}`} aria-label="멀티헤드 어텐션 비교">
      <div className={s.card}>
        <div className={s.topBar}>
          <div className={s.titleGroup}>
            <strong className={s.cardTitle}>
              ‘{queryLabel}’{eulReul(queryLabel)} 바라보는 4개 헤드
            </strong>
          </div>
          <div className={s.topRight}>
            {isSingleSelected ? (
              <button
                className={s.resetBtn}
                onClick={() => setSelectedHead(null)}
              >
                전체 보기
              </button>
            ) : (
              <span className={s.realBadge}>14층 × 10헤드 중 4개</span>
            )}
          </div>
        </div>

        <div className={s.scrollWrap}>
          <div className={s.arcStage}>
            <div className={s.arcCanvas} style={{ height: `${svgH}px` }}>
              <svg
                className={s.arcSvgTall}
                viewBox={`0 0 ${svgW} ${svgH}`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {/* Secondary arcs when one head is selected */}
                {secondaryArcs.map((arc) => (
                  <g key={`sec-${arc.k}`} className={s[`arc_${arc.tone}`]}>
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
                    <g key={arc.head.id} className={s[`arc_${arc.head.tone}`]}>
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
                    className={`${s.arcPill} ${s[`arcPill_${arc.head.tone}`]} ${
                      isDimmed ? s.arcPillDim : ""
                    }`}
                    style={{
                      left: `${(arc.mx / svgW) * 100}%`,
                      top: `${arc.yApex}px`,
                    }}
                  >
                    <span className={s.arcPillTag}>{arc.shortTag}</span>
                    <span className={s.arcPillPct}>{fmtRoundPct(arc.bestW)}</span>
                  </span>
                );
              })}

              {primaryArcs.length === 0 && (
                <div className={s.arcEmptyNote}>
                  문장 시작 토큰(bos)은 앞 단어가 없어 자기 자신만 바라봅니다.
                </div>
              )}
            </div>

            <div className={s.tokenGrid} role="group" aria-label="기준 단어 선택">
              {tokens.map((tok, i) => {
                const isQuery = i === queryIndex;
                const isFuture = i > queryIndex;
                const singleW = isSingleSelected && !isFuture ? activeRow[i] ?? 0 : 0;
                const overviewTone = !isSingleSelected && !isQuery && !isFuture ? tokenToneMap.get(i) : undefined;
                return (
                  <button
                    key={i}
                    className={`${s.tokBtn} ${isQuery ? s.tokQuery : ""} ${
                      isFuture ? s.tokFuture : ""
                    } ${overviewTone ? s[`tokHit_${overviewTone}`] : ""}`}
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
                      <span className={s.tokPct}>{fmtRoundPct(singleW)}</span>
                    )}
                    {isFuture && <span className={s.tokMask}>가림</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className={s.headCards} role="group" aria-label="헤드 선택">
          {headSummaries.map((item) => {
            const isSelected = selectedHead === item.headIdx;
            const isDimmed = focusedHead !== null && focusedHead !== item.headIdx;
            return (
              <button
                key={item.head.id}
                className={`${s.headCard} ${s[`headCard_${item.head.tone}`]} ${
                  isSelected ? s.headCardSelected : ""
                } ${isDimmed ? s.headCardDim : ""}`}
                aria-pressed={isSelected}
                onClick={() =>
                  setSelectedHead((prev) => (prev === item.headIdx ? null : item.headIdx))
                }
              >
                <span className={s.headCardName}>
                  <span className={`${s.dot} ${s[`dot_${item.head.tone}`]}`} aria-hidden="true" />
                  <strong>{item.shortTag}</strong>
                  <span className={s.headCoord}>{formatLayerHead(item.head.id)}</span>
                </span>
                <span className={s.headCardVal}>
                  <strong className={s.headTarget}>{shortToken(tokens[item.bestK])}</strong>
                  <span className={s.headPct}>{fmtRoundPct(item.bestW)}</span>
                </span>
              </button>
            );
          })}
        </div>

        <p className={s.footnote}>
          단어나 아래 헤드를 눌러 집중 대상을 비교해 보세요.
        </p>
      </div>
    </figure>
  );
}
