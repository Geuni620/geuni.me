"use client";

import { useState } from "react";
import s from "./attention-explorer.module.css";
import { REAL_ATTENTION_EXAMPLES, type HeadTone } from "./attention-data";

function shortToken(tok: string) {
  return tok === "<bos>" ? "bos" : tok;
}

function fmtCell(v: number) {
  if (v >= 0.995) return "1.0";
  if (v < 0.01) return "·";
  return v.toFixed(2).replace(/^0/, "");
}

function fmtPct(v: number) {
  return `${(v * 100).toFixed(1)}%`;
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
            <strong className={s.cardTitle}>어텐션 행렬 ({head.id} · {head.shortLabel})</strong>
          </div>
          <span className={s.realBadge}>실측 · 90.38M GPT</span>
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
 * Multi-head attention arc visualizer (heads attending to different words simultaneously)
 * Defaults to all-heads overlay so multi-head specialization is immediately visible.
 */
export function MultiHeadArcs() {
  const [exIndex, setExIndex] = useState(0);
  const [selectedHead, setSelectedHead] = useState<number | "all">("all");
  const [queryIndex, setQueryIndex] = useState(REAL_ATTENTION_EXAMPLES[0].defaultQuery);

  const example = REAL_ATTENTION_EXAMPLES[exIndex];
  const tokens = example.tokens;
  const n = tokens.length;

  function selectExample(idx: number) {
    setExIndex(idx);
    setSelectedHead("all");
    setQueryIndex(REAL_ATTENTION_EXAMPLES[idx].defaultQuery);
  }

  const svgW = 650;
  const svgH = 110;
  const colW = svgW / n;
  const centerX = (i: number) => (i + 0.5) * colW;

  const isAll = selectedHead === "all";
  const activeHead = isAll ? null : (example.heads[selectedHead] ?? example.heads[0]);
  const activeRow = activeHead ? (activeHead.matrix[queryIndex] ?? []) : [];

  const headsToDraw: { headIdx: number; tone: HeadTone; id: string; row: number[] }[] = isAll
    ? example.heads.map((h, i) => ({
        headIdx: i,
        tone: h.tone,
        id: h.id,
        row: h.matrix[queryIndex] ?? [],
      }))
    : [
        {
          headIdx: selectedHead,
          tone: activeHead!.tone,
          id: activeHead!.id,
          row: activeRow,
        },
      ];

  const singleTop = activeHead
    ? activeRow
        .slice(0, queryIndex + 1)
        .map((w, k) => ({ k, w, token: tokens[k] }))
        .sort((a, b) => b.w - a.w)
        .slice(0, 4)
    : [];

  return (
    <figure className={`not-prose ${s.figure}`} aria-label="멀티헤드 어텐션 아크 비교">
      <div className={s.card}>
        <div className={s.topBar}>
          <div className={s.exTabs} role="tablist" aria-label="실측 예문 선택">
            {REAL_ATTENTION_EXAMPLES.map((ex, i) => (
              <button
                key={ex.id}
                role="tab"
                aria-selected={exIndex === i}
                className={s.exBtn}
                onClick={() => selectExample(i)}
              >
                {ex.tab}
              </button>
            ))}
          </div>
          <span className={s.realBadge}>실측 · 90.38M GPT</span>
        </div>

        <div className={s.headBar}>
          <div className={s.headPills} role="group" aria-label="헤드 필터">
            <button
              className={s.allBtn}
              aria-pressed={isAll}
              onClick={() => setSelectedHead("all")}
            >
              전체 겹쳐보기
            </button>
            {example.heads.map((h, i) => (
              <button
                key={h.id}
                className={`${s.headBtn} ${s[`pill_${h.tone}`]}`}
                aria-pressed={selectedHead === i}
                onClick={() => setSelectedHead(i)}
              >
                <span className={`${s.dot} ${s[`dot_${h.tone}`]}`} aria-hidden="true" />
                <span className={s.headId}>{h.id}</span>
                <span>{h.shortLabel}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={s.statusStrip} aria-live="polite">
          {isAll ? (
            <div className={s.multiSummary}>
              <span className={s.queryLabel}>‘{shortToken(tokens[queryIndex])}’ 기준</span>
              {example.heads.map((h) => {
                const row = h.matrix[queryIndex] ?? [];
                let bestK = 0;
                let bestW = -1;
                for (let k = 0; k <= queryIndex; k++) {
                  if (row[k] > bestW) {
                    bestW = row[k];
                    bestK = k;
                  }
                }
                return (
                  <span key={h.id} className={s.multiChip}>
                    <span className={`${s.dot} ${s[`dot_${h.tone}`]}`} aria-hidden="true" />
                    <span>{h.shortLabel}</span>
                    <strong>{shortToken(tokens[bestK])} {fmtPct(bestW)}</strong>
                  </span>
                );
              })}
            </div>
          ) : (
            <div className={s.statusLine}>
              <span className={`${s.dot} ${s[`dot_${activeHead!.tone}`]}`} aria-hidden="true" />
              <span className={s.statusTag}>{activeHead!.id}</span>
              <strong>‘{shortToken(tokens[queryIndex])}’</strong>
              <span className={s.arrow}>→</span>
              <span className={s.topList}>
                {singleTop.map((item, idx) => (
                  <span key={item.k} className={idx === 0 ? s.topFirst : s.topRest}>
                    {shortToken(item.token)} {fmtPct(item.w)}
                  </span>
                ))}
              </span>
            </div>
          )}
        </div>

        <div className={s.scrollWrap}>
          <div className={s.arcOnly}>
            <svg
              className={s.arcSvg}
              viewBox={`0 0 ${svgW} ${svgH}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {headsToDraw.map(({ headIdx, tone, row }) => {
                const threshold = isAll ? 0.14 : 0.03;
                return row.slice(0, queryIndex + 1).map((w, k) => {
                  if (w < threshold || k === queryIndex) return null;
                  const x1 = centerX(queryIndex);
                  const x2 = centerX(k);
                  const dist = Math.abs(queryIndex - k);
                  const offset = isAll ? (headIdx - 1.5) * 4.5 : 0;
                  const peakY = Math.max(8, svgH - 18 - dist * 9.5 + offset);
                  const mx = (x1 + x2) / 2;
                  const strokeW = 1.3 + w * 4.4;
                  const opacity = isAll
                    ? Math.min(0.92, 0.28 + w * 0.88)
                    : Math.min(0.95, 0.24 + w * 0.92);
                  return (
                    <g key={`${headIdx}-${k}`} className={s[`arc_${tone}`]}>
                      <path
                        d={`M ${x1} ${svgH - 2} Q ${mx} ${peakY} ${x2} ${svgH - 4}`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={strokeW}
                        strokeLinecap="round"
                        opacity={opacity}
                      />
                      <circle
                        cx={x2}
                        cy={svgH - 4}
                        r={Math.min(4.2, 1.8 + w * 2.8)}
                        fill="currentColor"
                        opacity={opacity}
                      />
                    </g>
                  );
                });
              })}
            </svg>

            <div className={s.tokenGrid} role="group" aria-label="기준 토큰 선택">
              {tokens.map((tok, i) => {
                const isQuery = i === queryIndex;
                const isFuture = i > queryIndex;
                const w = !isAll && !isFuture ? activeRow[i] ?? 0 : 0;
                return (
                  <button
                    key={`${example.id}-${i}`}
                    className={`${s.tokBtn} ${isQuery ? s.tokQuery : ""} ${isFuture ? s.tokFuture : ""}`}
                    style={
                      !isQuery && !isFuture && activeHead && w >= 0.05
                        ? {
                            background: `hsl(var(--c-${activeHead.tone}) / ${(0.06 + w * 0.34).toFixed(2)})`,
                            borderColor: `hsl(var(--c-${activeHead.tone}) / ${(0.3 + w * 0.65).toFixed(2)})`,
                          }
                        : undefined
                    }
                    aria-pressed={isQuery}
                    onClick={() => setQueryIndex(i)}
                  >
                    <span>{shortToken(tok)}</span>
                    {!isAll && !isFuture && w >= 0.05 && (
                      <span className={s.tokPct}>{Math.round(w * 100)}%</span>
                    )}
                    {isFuture && <span className={s.tokMask}>가림</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className={s.footnote}>
          단어나 헤드를 눌러 같은 위치에서 각 헤드가 서로 다른 앞 단어에 집중하는 모습을 비교해 보세요.
        </p>
      </div>
    </figure>
  );
}
