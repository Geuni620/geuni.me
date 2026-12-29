"use client";

import { useState } from "react";
import s from "./transformer.module.css";

export type SectionId = "emb" | "norm" | "attention" | "ffn" | "residual" | "lmHead";

export interface DetailMeta {
  title: string;
  shortTitle: string;
  trail: string;
  accent: "attn" | "ffn" | "head" | "neutral";
  summary: string;
  hint?: string;
}

export const sectionMeta: Record<SectionId, DetailMeta> = {
  attention: {
    title: "어텐션 내부",
    shortTitle: "어텐션",
    trail: "트랜스포머 › 블록 × N › 어텐션",
    accent: "attn",
    summary:
      "Q와 K로 각 토큰을 얼마나 참고할지 가중치를 구하고, 우회해 내려온 V를 그 비율대로 가중합합니다.",
    hint: "각 단계를 눌러 역할을 확인해 보세요.",
  },
  ffn: {
    title: "SwiGLU FFN 내부",
    shortTitle: "SwiGLU FFN",
    trail: "트랜스포머 › 블록 × N › SwiGLU FFN",
    accent: "ffn",
    summary:
      "입력이 게이트(W_gate → SiLU)와 값(W_up) 두 갈래로 나뉘어 원소별로 곱해진(⊙) 뒤 원래 차원으로 줄어듭니다.",
    hint: "각 단계를 눌러 차원과 역할을 확인해 보세요.",
  },
  lmHead: {
    title: "언어모델 헤드 내부",
    shortTitle: "언어모델 헤드",
    trail: "트랜스포머 › 언어모델 헤드",
    accent: "head",
    summary:
      "최종 벡터를 정규화한 뒤 어휘 전체와 내적해 점수(로짓)를 구하고, Softmax 확률로 다음 단어를 고릅니다.",
    hint: "각 단계를 눌러 역할을 확인해 보세요.",
  },
  emb: {
    title: "토큰 임베딩",
    shortTitle: "토큰 임베딩",
    trail: "트랜스포머 › 토큰 임베딩",
    accent: "neutral",
    summary:
      "텍스트를 나눈 각 토큰 ID를 임베딩 표에서 찾아 모델이 계산할 수 있는 d차원 벡터로 바꿉니다.",
  },
  norm: {
    title: "RMSNorm (Pre-Norm)",
    shortTitle: "RMSNorm",
    trail: "트랜스포머 › 정규화",
    accent: "neutral",
    summary:
      "여러 블록을 거치며 벡터 값의 크기가 기하급수적으로 커지는 것을 막기 위해, 매 층마다 상대 비율은 유지한 채 크기만 일정하게 조율합니다.",
    hint: "아래 배율(×1·×10·×100)과 각 단계를 눌러 확인해 보세요.",
  },
  residual: {
    title: "잔차 연결 (+)",
    shortTitle: "잔차 연결 (+)",
    trail: "트랜스포머 › 블록 × N › 잔차 연결",
    accent: "neutral",
    summary:
      "서브 레이어(어텐션·FFN)를 통과한 변화량에 원래 입력 x를 그대로 더해, 층이 깊어져도 정보와 기울기가 잘 흐르게 합니다.",
  },
};

export const attnNodes: Record<string, { label: string; kind: string; desc: string }> = {
  q: {
    label: "Q · Query",
    kind: "학습 투영",
    desc: "현재 위치에서 어떤 정보를 찾고 싶은지 나타내는 질의 벡터입니다.",
  },
  k: {
    label: "K · Key",
    kind: "학습 투영",
    desc: "각 토큰이 가진 정보의 이름표 역할을 하며 Q와 내적으로 비교됩니다.",
  },
  v: {
    label: "V · Value",
    kind: "학습 투영",
    desc: "실제로 가져와 섞을 정보입니다. 점수 계산을 거치지 않고 가중합으로 바로 우회합니다.",
  },
  split: {
    label: "헤드 분리",
    kind: "고정 연산",
    desc: "모델 차원(d)을 여러 헤드로 나눠 각 헤드가 서로 다른 관점으로 문맥을 동시에 살핍니다.",
  },
  qknorm: {
    label: "QK-norm",
    kind: "학습 파라미터",
    desc: "Q와 K에 각각 RMSNorm을 적용해 벡터 크기 차이로 내적 점수가 폭주하는 것을 막습니다.",
  },
  rope: {
    label: "RoPE",
    kind: "고정 연산",
    desc: "토큰 위치에 따라 Q와 K를 회전시켜, 내적할 때 두 토큰의 상대 거리가 자연스럽게 반영되게 합니다.",
  },
  dot: {
    label: "Q · Kᵀ",
    kind: "고정 연산",
    desc: "회전된 Q와 K를 내적해 모든 토큰 쌍의 관련성 점수(Attention Score)를 계산합니다.",
  },
  scale: {
    label: "÷ √d_k",
    kind: "고정 연산",
    desc: "헤드 차원의 제곱근(64차원이면 8)으로 나눠 점수가 지나치게 커지지 않게 완화합니다.",
  },
  mask: {
    label: "인과 마스크",
    kind: "고정 연산",
    desc: "현재 위치보다 뒤에 있는 미래 토큰의 점수를 −∞로 가려 미리 참고하지 못하게 합니다.",
  },
  softmax: {
    label: "Softmax",
    kind: "고정 연산",
    desc: "점수를 합이 1인 비율(어텐션 가중치)로 변환합니다. −∞로 가린 미래 위치는 정확히 0이 됩니다.",
  },
  vbypass: {
    label: "V 우회 경로",
    kind: "데이터 흐름",
    desc: "V는 Q·K 점수 계산에 참여하지 않고 그대로 내려와 마지막 가중합 단계에서 합류합니다.",
  },
  weighted: {
    label: "가중합 · V",
    kind: "고정 연산",
    desc: "어텐션 가중치와 우회해 내려온 V를 곱해 모두 더해 새로운 문맥 벡터를 만듭니다.",
  },
  concat: {
    label: "헤드 합치기",
    kind: "고정 연산",
    desc: "여러 헤드에서 따로 계산한 결과 벡터를 다시 하나의 모델 차원(d)으로 이어 붙입니다.",
  },
  wo: {
    label: "출력 투영 W_o",
    kind: "학습 행렬",
    desc: "이어 붙인 헤드들의 정보를 최종적으로 섞어 어텐션 출력을 완성합니다.",
  },
};

export const ffnNodes: Record<string, { label: string; kind: string; desc: string }> = {
  gate: {
    label: "W_gate (d → d_ff)",
    kind: "학습 행렬",
    desc: "입력을 확장해 각 특징을 얼마나 통과시킬지 정할 게이트 후보를 만듭니다.",
  },
  silu: {
    label: "SiLU",
    kind: "고정 연산",
    desc: "W_gate 출력에 부드러운 비선형 활성화 함수를 적용해 각 칸의 통과량(게이트)을 만듭니다.",
  },
  up: {
    label: "W_up (d → d_ff)",
    kind: "학습 행렬",
    desc: "활성화 없이 입력을 그대로 넓혀 실제 특징 값들을 준비합니다.",
  },
  mul: {
    label: "⊙ 원소별 곱셈",
    kind: "고정 연산",
    desc: "게이트(SiLU)와 W_up의 값을 같은 위치끼리 곱해 중요한 특징만 통과시킵니다.",
  },
  down: {
    label: "W_down (d_ff → d)",
    kind: "학습 행렬",
    desc: "게이트로 걸러진 벡터를 다시 원래 모델 차원(d)으로 되돌려 FFN 출력을 만듭니다.",
  },
};

export const headNodes: Record<string, { label: string; kind: string; desc: string }> = {
  norm: {
    label: "RMSNorm",
    kind: "학습 파라미터",
    desc: "모든 블록을 통과한 최종 벡터의 크기를 일정하게 정리합니다.",
  },
  unembed: {
    label: "언임베딩 (Linear)",
    kind: "학습 행렬",
    desc: "어휘 표의 모든 단어 벡터(어휘 × 차원)와 줄마다 내적해 단어별 원시 점수(로짓)를 계산합니다.",
  },
  softmax: {
    label: "Softmax",
    kind: "고정 연산",
    desc: "어휘별 로짓을 합이 1인 확률 분포로 바꾸어 다음 단어를 결정할 수 있게 합니다.",
  },
};

export const normNodes: Record<string, { label: string; kind: string; desc: string }> = {
  rms: {
    label: "RMS 계산 (제곱 → 평균 → √)",
    kind: "고정 연산",
    desc: "벡터 원소를 각각 제곱해 평균을 낸 뒤 제곱근을 구해, 현재 벡터의 전반적인 크기(RMS)를 측정합니다. (0 방지용 ε 포함)",
  },
  divide: {
    label: "정규화 (입력 ÷ RMS)",
    kind: "고정 연산",
    desc: "원래 입력을 RMS로 나눕니다. 입력이 10배·100배 커져도 RMS도 같이 커지므로, 나눈 결과는 항상 똑같은 크기로 조율됩니다.",
  },
  gamma: {
    label: "스케일 복원 (× γ)",
    kind: "학습 파라미터",
    desc: "정규화만 하면 표현력이 좁아질 수 있어, 차원마다 학습 가능한 가중치 γ를 곱해 필요한 크기만큼 미세 조정합니다.",
  },
};

export function DownArrow({
  compact = false,
  tight = false,
  tone = "muted",
  label,
}: {
  compact?: boolean;
  tight?: boolean;
  tone?: "muted" | "attn" | "ffn" | "head";
  label?: string;
}) {
  const h = tight ? 10 : compact ? 14 : 20;
  return (
    <span className={`${s.arrowWrap} ${s[`tone_${tone}`]}`} aria-hidden="true">
      <svg width="10" height={h} viewBox={`0 0 10 ${h}`} fill="none">
        <line x1="5" y1="0" x2="5" y2={h - 4} stroke="currentColor" strokeWidth="1.5" />
        <path d={`M1.5 ${h - 5.5} L5 ${h - 0.5} L8.5 ${h - 5.5} Z`} fill="currentColor" />
      </svg>
      {label && <span className={s.edgePill}>{label}</span>}
    </span>
  );
}

export function RightHead({ className }: { className?: string }) {
  return (
    <svg className={className} width="7" height="9" viewBox="0 0 7 9" fill="none" aria-hidden="true">
      <path d="M0.5 1 L6.5 4.5 L0.5 8 Z" fill="currentColor" />
    </svg>
  );
}

export function LeftHead({ className }: { className?: string }) {
  return (
    <svg className={className} width="7" height="9" viewBox="0 0 7 9" fill="none" aria-hidden="true">
      <path d="M6.5 1 L0.5 4.5 L6.5 8 Z" fill="currentColor" />
    </svg>
  );
}

export function SectionDetailBody({
  section,
  showHeader = true,
  wide = false,
}: {
  section: SectionId;
  showHeader?: boolean;
  wide?: boolean;
}) {
  const [node, setNode] = useState<string | null>(null);
  const [normScale, setNormScale] = useState<1 | 10 | 100>(1);
  const meta = sectionMeta[section];

  function toggleNode(id: string) {
    setNode((prev) => (prev === id ? null : id));
  }

  const activeNodeInfo = (() => {
    if (!node) return null;
    if (section === "attention") return attnNodes[node] ?? null;
    if (section === "ffn") return ffnNodes[node] ?? null;
    if (section === "lmHead") return headNodes[node] ?? null;
    if (section === "norm") return normNodes[node] ?? null;
    return null;
  })();

  return (
    <div className={s.detailInner}>
      {showHeader && (
        <div className={s.detailHead}>
          <div className={s.trail}>{meta.trail}</div>
          <div className={s.detailTitle}>{meta.title}</div>
        </div>
      )}

      <div className={s.callout} aria-live="polite">
        {activeNodeInfo ? (
          <>
            <div className={s.calloutTop}>
              <strong>{activeNodeInfo.label}</strong>
              <span className={s.kindBadge}>{activeNodeInfo.kind}</span>
            </div>
            <p>{activeNodeInfo.desc}</p>
          </>
        ) : (
          <>
            <p>{meta.summary}</p>
            {meta.hint && <span className={s.hint}>{meta.hint}</span>}
          </>
        )}
      </div>

      {section === "attention" && (
        <div className={`${s.body} ${wide ? s.bodyWide : ""}`} role="group" aria-label="어텐션 내부 흐름">
          <div className={s.io}>입력 벡터</div>
          <div className={s.qkvSplit} aria-hidden="true">
            <svg viewBox="0 0 240 20" preserveAspectRatio="none">
              <path d="M120 0 V8 M40 8 H200 M40 8 V19 M120 8 V19 M200 8 V19" />
            </svg>
          </div>
          <div className={s.qkvRow}>
            <button
              className={`${s.nodeSm} ${s.nodeAttn}`}
              aria-pressed={node === "q"}
              onClick={() => toggleNode("q")}
            >
              Q
            </button>
            <button
              className={`${s.nodeSm} ${s.nodeAttn}`}
              aria-pressed={node === "k"}
              onClick={() => toggleNode("k")}
            >
              K
            </button>
            <button
              className={`${s.nodeSm} ${s.nodeBypass}`}
              aria-pressed={node === "v"}
              onClick={() => toggleNode("v")}
            >
              V
            </button>
          </div>
          <div className={s.qkvMerge} aria-hidden="true">
            <svg viewBox="0 0 240 16" preserveAspectRatio="none">
              <path d="M40 0 V8 M120 0 V16 M200 0 V8 M40 8 H200" />
            </svg>
          </div>
          <button
            className={`${s.nodeSm} ${s.fixed}`}
            aria-pressed={node === "split"}
            onClick={() => toggleNode("split")}
          >
            헤드 분리
          </button>

          <div className={s.attnGrid}>
            <div className={s.qkTopConn} aria-hidden="true">
              <DownArrow tight tone="attn" />
            </div>
            <div className={s.vTopConn} aria-hidden="true" />

            <div className={s.qkGroup}>
              <span className={s.groupLabel}>Q · K 가중치 계산</span>
              <button
                className={`${s.nodeSm} ${s.nodeAttn}`}
                aria-pressed={node === "qknorm"}
                onClick={() => toggleNode("qknorm")}
              >
                QK-norm
              </button>
              <DownArrow tight tone="attn" />
              <button
                className={`${s.nodeSm} ${s.fixed}`}
                aria-pressed={node === "rope"}
                onClick={() => toggleNode("rope")}
              >
                RoPE
              </button>
              <DownArrow tight tone="attn" />
              <button
                className={`${s.nodeSm} ${s.fixed}`}
                aria-pressed={node === "dot"}
                onClick={() => toggleNode("dot")}
              >
                <span>Q · K<sup>T</sup></span>
              </button>
              <DownArrow tight tone="attn" />
              <button
                className={`${s.nodeSm} ${s.fixed}`}
                aria-pressed={node === "scale"}
                onClick={() => toggleNode("scale")}
              >
                <span>÷ √d<sub>k</sub></span>
              </button>
              <DownArrow tight tone="attn" />
              <button
                className={`${s.nodeSm} ${s.fixed}`}
                aria-pressed={node === "mask"}
                onClick={() => toggleNode("mask")}
              >
                인과 마스크
              </button>
              <DownArrow tight tone="attn" />
              <button
                className={`${s.nodeSm} ${s.fixed}`}
                aria-pressed={node === "softmax"}
                onClick={() => toggleNode("softmax")}
              >
                Softmax
              </button>
            </div>

            <div className={s.vRail}>
              <button
                className={s.vPill}
                aria-pressed={node === "vbypass"}
                onClick={() => toggleNode("vbypass")}
              >
                V 우회
              </button>
            </div>

            <div className={s.attnMergeLeft}>
              <DownArrow tight tone="attn" />
              <button
                className={`${s.nodeSm} ${s.nodeAttn} ${s.fixed}`}
                aria-pressed={node === "weighted"}
                onClick={() => toggleNode("weighted")}
              >
                가중합 · V
              </button>
            </div>
            <div className={s.vJoin} aria-hidden="true">
              <LeftHead className={s.vJoinTip} />
            </div>

            <div className={s.attnTail}>
              <DownArrow tight />
              <button
                className={`${s.nodeSm} ${s.fixed}`}
                aria-pressed={node === "concat"}
                onClick={() => toggleNode("concat")}
              >
                헤드 합치기
              </button>
              <DownArrow tight />
              <button
                className={`${s.nodeSm} ${s.nodeAttn}`}
                aria-pressed={node === "wo"}
                onClick={() => toggleNode("wo")}
              >
                <span>출력 투영 W<sub>o</sub></span>
              </button>
              <DownArrow tight />
              <div className={s.io}>어텐션 출력</div>
            </div>
          </div>

          <p className={s.legend}>실선: 학습 파라미터 · 점선: 고정 연산</p>
        </div>
      )}

      {section === "ffn" && (
        <div className={`${s.body} ${wide ? s.bodyWide : ""}`} role="group" aria-label="SwiGLU FFN 내부 흐름">
          <div className={s.io}>입력 (d)</div>
          <div className={s.ffnSplit} aria-hidden="true">
            <svg viewBox="0 0 240 22" preserveAspectRatio="none">
              <path className={s.strokeMuted} d="M120 0 V9" />
              <path className={s.strokeFfn} d="M120 9 H58 V21" />
              <path className={s.strokeHead} d="M120 9 H182 V21" />
            </svg>
          </div>

          <div className={s.ffnFork}>
            <div className={s.ffnLane}>
              <span className={`${s.laneBadge} ${s.badgeFfn}`}>게이트 경로</span>
              <button
                className={`${s.node} ${s.nodeFfn}`}
                aria-pressed={node === "gate"}
                onClick={() => toggleNode("gate")}
              >
                <span>W<sub>gate</sub></span>
                <span className={s.dim}>d → d<sub>ff</sub></span>
              </button>
              <DownArrow compact tone="ffn" />
              <button
                className={`${s.node} ${s.nodeFfn} ${s.fixed}`}
                aria-pressed={node === "silu"}
                onClick={() => toggleNode("silu")}
              >
                <span>SiLU</span>
                <span className={s.dim}>게이트 값</span>
              </button>
              <span className={`${s.ffnStem} ${s.stemFfn}`} aria-hidden="true" />
            </div>

            <div className={s.ffnLane}>
              <span className={`${s.laneBadge} ${s.badgeHead}`}>값 경로</span>
              <button
                className={`${s.node} ${s.nodeHead}`}
                aria-pressed={node === "up"}
                onClick={() => toggleNode("up")}
              >
                <span>W<sub>up</sub></span>
                <span className={s.dim}>d → d<sub>ff</sub></span>
              </button>
              <span className={s.passTag}>활성화 없이 그대로</span>
              <span className={`${s.ffnStem} ${s.stemHead}`} aria-hidden="true" />
            </div>
          </div>

          <div className={s.ffnMerge}>
            <span className={s.mergeLeft} aria-hidden="true" />
            <RightHead className={s.mergeTipLeft} />
            <button
              className={`${s.opCircle} ${s.fixed}`}
              aria-label="원소별 곱셈"
              aria-pressed={node === "mul"}
              onClick={() => toggleNode("mul")}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="9" cy="9" r="2" fill="currentColor" />
              </svg>
            </button>
            <LeftHead className={s.mergeTipRight} />
            <span className={s.mergeRight} aria-hidden="true" />
          </div>

          <DownArrow tone="ffn" label="게이트 × 값" />

          <div className={s.ffnDown}>
            <button
              className={`${s.node} ${s.nodeFfn}`}
              aria-pressed={node === "down"}
              onClick={() => toggleNode("down")}
            >
              <span>W<sub>down</sub></span>
              <span className={s.dim}>d<sub>ff</sub> → d</span>
            </button>
          </div>
          <DownArrow tone="ffn" />
          <div className={s.io}>FFN 출력 (d)</div>
          <p className={s.legend}>실선: 학습 행렬 · 점선: 고정 연산</p>
        </div>
      )}

      {section === "lmHead" && (
        <div className={`${s.body} ${wide ? s.bodyWide : ""}`} role="group" aria-label="언어모델 헤드 내부 흐름">
          <div className={s.io}>입력 (마지막 블록 출력)</div>
          <DownArrow tone="head" />
          <button
            className={s.node}
            aria-pressed={node === "norm"}
            onClick={() => toggleNode("norm")}
          >
            <span>RMSNorm</span>
            <span className={s.dim}>최종 정규화</span>
          </button>
          <DownArrow tone="head" />
          <div className={s.headGroup}>
            <span className={s.groupLabel}>언어모델 헤드</span>
            <button
              className={`${s.node} ${s.nodeHead}`}
              aria-pressed={node === "unembed"}
              onClick={() => toggleNode("unembed")}
            >
              <span>언임베딩 (Linear)</span>
              <span className={s.dim}>어휘 × 차원 · 줄마다 내적</span>
            </button>
            <DownArrow tone="head" label="로짓 · 어휘마다 점수" />
            <button
              className={`${s.node} ${s.nodeHead} ${s.fixed}`}
              aria-pressed={node === "softmax"}
              onClick={() => toggleNode("softmax")}
            >
              <span>Softmax</span>
              <span className={s.dim}>고정 연산 · 확률 변환</span>
            </button>
          </div>
          <DownArrow tone="head" />
          <div className={s.io}>다음 단어</div>
          <p className={s.legend}>실선: 학습 파라미터 · 점선: 고정 연산</p>
        </div>
      )}

      {section === "emb" && (
        <div className={`${s.body} ${wide ? s.bodyWide : ""}`}>
          <div className={s.miniFlow}>
            <div className={s.miniCard}>토큰 ID <span>예: “사과를” → 4128</span></div>
            <DownArrow />
            <div className={s.miniCard}>임베딩 표 조회 <span>어휘 수(32,768) × 모델 차원(384)</span></div>
            <DownArrow />
            <div className={s.miniCard}>384차원 벡터 <span>블록 1로 전달</span></div>
          </div>
        </div>
      )}

      {section === "norm" && (() => {
        const base = [1, 1, 5, 3];
        const scaled = base.map((v) => v * normScale);
        const rms = 3 * normScale;
        const meanSq = 9 * normScale * normScale;
        return (
          <div className={`${s.body} ${wide ? s.bodyWide : ""}`} role="group" aria-label="RMSNorm 동작 원리">
            {/* Why needed: layer depth explosion vs stability */}
            <div className={s.normCompare}>
              <div className={s.normCase}>
                <div className={s.normCaseHead}>
                  <span>RMSNorm 없음</span>
                  <span className={s.normWarn}>층마다 폭주 ↑</span>
                </div>
                <div className={s.normBars} aria-hidden="true">
                  {[
                    { layer: "1층", h: "16%" },
                    { layer: "4층", h: "34%" },
                    { layer: "8층", h: "64%" },
                    { layer: "12층", h: "100%" },
                  ].map((item) => (
                    <div className={s.normBarCol} key={item.layer}>
                      <span className={s.normBarTrack}>
                        <span className={`${s.normBar} ${s.normBarWarn}`} style={{ height: item.h }} />
                      </span>
                      <span>{item.layer}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={s.normCase}>
                <div className={s.normCaseHead}>
                  <span>RMSNorm 있음</span>
                  <span className={s.normOk}>크기 일정</span>
                </div>
                <div className={s.normBars} aria-hidden="true">
                  {["1층", "4층", "8층", "12층"].map((layer) => (
                    <div className={s.normBarCol} key={layer}>
                      <span className={s.normBarTrack}>
                        <span className={`${s.normBar} ${s.normBarOk}`} style={{ height: "38%" }} />
                      </span>
                      <span>{layer}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive scale multiplier */}
            <div className={s.scaleRow}>
              <span className={s.scaleLabel}>입력 크기를 키워보기</span>
              <div className={s.scaleTabs} role="group" aria-label="입력 벡터 배율 선택">
                {([1, 10, 100] as const).map((m) => (
                  <button
                    key={m}
                    className={s.scaleBtn}
                    aria-pressed={normScale === m}
                    onClick={() => setNormScale(m)}
                  >
                    ×{m}
                  </button>
                ))}
              </div>
            </div>

            <div className={s.normInputCard}>
              <span>입력 벡터</span>
              <code>[{scaled.join(", ")}]</code>
            </div>

            <DownArrow tight />

            <button
              className={`${s.nodeSm} ${s.fixed}`}
              aria-pressed={node === "rms"}
              onClick={() => toggleNode("rms")}
            >
              <span>RMS = √(평균 {meanSq.toLocaleString()}) = <strong>{rms}</strong></span>
              <span className={s.dim}>각 값 제곱 → 평균 → 제곱근</span>
            </button>

            <DownArrow tight tone="attn" label={`입력 ÷ ${rms}`} />

            <button
              className={`${s.nodeSm} ${s.nodeAttn} ${s.fixed}`}
              aria-pressed={node === "divide"}
              onClick={() => toggleNode("divide")}
            >
              <span>[0.33, 0.33, 1.67, 1.00]</span>
              <span className={s.dim}>
                {normScale === 1
                  ? "비율 유지 · 크기 조율 완료"
                  : `입력이 ${normScale}배 커져도 결과는 완전히 동일`}
              </span>
            </button>

            <DownArrow tight />

            <button
              className={s.nodeSm}
              aria-pressed={node === "gamma"}
              onClick={() => toggleNode("gamma")}
            >
              <span>× 학습 스케일 γ</span>
              <span className={s.dim}>층에 맞는 크기로 미세 조정 후 전달</span>
            </button>

            <p className={s.legend}>실선: 학습 파라미터 · 점선: 고정 연산</p>
          </div>
        );
      })()}

      {section === "residual" && (
        <div className={`${s.body} ${wide ? s.bodyWide : ""}`}>
          <div className={s.miniFlow}>
            <div className={s.miniCard}>원래 입력 x <span>변형 없이 왼쪽 우회선으로 직통</span></div>
            <DownArrow label="서브 레이어 출력 F(x)와 덧셈" />
            <div className={s.miniCard}>x + F(x) <span>기존 정보 보존 + 새 변화량 누적</span></div>
          </div>
        </div>
      )}
    </div>
  );
}

/* Standalone wrappers for embedding into individual blog sections later */
export function AttentionDiagram() {
  return (
    <figure className={`not-prose ${s.figure}`}>
      <div className={`${s.detail} ${s.panel_attn}`}>
        <SectionDetailBody section="attention" wide />
      </div>
    </figure>
  );
}

export function SwiGluDiagram() {
  return (
    <figure className={`not-prose ${s.figure}`}>
      <div className={`${s.detail} ${s.panel_ffn}`}>
        <SectionDetailBody section="ffn" wide />
      </div>
    </figure>
  );
}

export function LmHeadDiagram() {
  return (
    <figure className={`not-prose ${s.figure}`}>
      <div className={`${s.detail} ${s.panel_head}`}>
        <SectionDetailBody section="lmHead" wide />
      </div>
    </figure>
  );
}
