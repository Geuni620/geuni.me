"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export type SectionId = "emb" | "norm" | "attention" | "ffn" | "residual" | "lmHead";

export interface DetailMeta {
  title: string;
  shortTitle: string;
  trail: string;
  accent: "attn" | "ffn" | "head" | "neutral";
  summary: string;
  hint?: string;
}

export const TRANSFORMER_FIGURE =
  "not-prose my-7 break-keep text-[13px] leading-[1.5] text-foreground [--c-attn:173_58%_36%] [--c-bypass:36_86%_44%] [--c-ffn:22_82%_48%] [--c-head:215_62%_45%] [--c-res:215_16%_50%] dark:[--c-attn:166_64%_48%] dark:[--c-bypass:42_90%_58%] dark:[--c-ffn:27_88%_58%] dark:[--c-head:213_80%_62%] dark:[--c-res:215_18%_60%] [&_button]:focus-visible:outline [&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-offset-2 [&_button]:focus-visible:outline-foreground/35 [&_p]:m-0 [&_sub]:align-[-0.2em] [&_sub]:text-[0.76em] [&_sub]:leading-none [&_sup]:align-[0.35em] [&_sup]:text-[0.76em] [&_sup]:leading-none";

export const TRANSFORMER_DETAIL_PANEL =
  "min-w-0 rounded-lg border border-t-[2.5px] border-border bg-background px-4 py-3.5 min-[720px]:min-h-[730px]";

export const TRANSFORMER_PANEL_BORDER: Record<DetailMeta["accent"], string> = {
  attn: "border-t-[hsl(var(--c-attn))]",
  ffn: "border-t-[hsl(var(--c-ffn))]",
  head: "border-t-[hsl(var(--c-head))]",
  neutral: "border-t-foreground",
};

const ARROW_TONE = {
  muted: "text-muted-foreground",
  attn: "text-[hsl(var(--c-attn))]",
  ffn: "text-[hsl(var(--c-ffn))]",
  head: "text-[hsl(var(--c-head))]",
} as const;

const TRANSITION =
  "motion-safe:transition-[background-color,border-color,color] motion-safe:duration-150 motion-safe:ease-out";

const NODE_BASE = cn(
  "group flex w-full flex-col items-center justify-center gap-px rounded-md border-[1.5px] border-border bg-background px-2.5 py-[7px] text-center text-[12.5px] font-medium",
  "aria-pressed:border-solid aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background",
  "[@media(hover:hover)]:hover:[&:not([aria-pressed='true'])]:border-foreground/45",
  TRANSITION
);

const NODE_SM = cn(
  "group flex w-full flex-col items-center justify-center gap-px rounded-md border-[1.5px] border-border bg-background px-2 py-1 text-center text-[12px] font-medium",
  "aria-pressed:border-solid aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background",
  "[@media(hover:hover)]:hover:[&:not([aria-pressed='true'])]:border-foreground/45",
  TRANSITION
);

const NODE_ATTN = "border-[hsl(var(--c-attn)/0.55)] bg-[hsl(var(--c-attn)/0.07)]";
const NODE_FFN = "border-[hsl(var(--c-ffn)/0.55)] bg-[hsl(var(--c-ffn)/0.07)]";
const NODE_HEAD = "border-[hsl(var(--c-head)/0.55)] bg-[hsl(var(--c-head)/0.07)]";
const NODE_BYPASS = "border-[hsl(var(--c-bypass)/0.65)] bg-[hsl(var(--c-bypass)/0.1)]";
const FIXED = "border-dashed";
const DIM = "text-[10.5px] font-normal text-muted-foreground group-aria-pressed:text-background/[0.78]";
const IO_LABEL = "text-center text-[12px] font-medium text-muted-foreground";
const LEGEND = "!mt-3 text-[11px] text-muted-foreground";
const GROUP_LABEL =
  "absolute -top-2 left-2.5 bg-background px-1.5 text-[10.5px] font-semibold text-muted-foreground";
const MINI_CARD =
  "flex w-full flex-col gap-0.5 rounded-md border border-border bg-muted/45 px-3 py-2.5 text-center text-[12.5px] font-semibold [&_span]:text-[11.5px] [&_span]:font-normal [&_span]:text-muted-foreground";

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
    <span
      className={cn("flex items-center justify-center gap-1.5 leading-none", ARROW_TONE[tone])}
      aria-hidden="true"
    >
      <svg width="10" height={h} viewBox={`0 0 10 ${h}`} fill="none">
        <line x1="5" y1="0" x2="5" y2={h - 4} stroke="currentColor" strokeWidth="1.5" />
        <path d={`M1.5 ${h - 5.5} L5 ${h - 0.5} L8.5 ${h - 5.5} Z`} fill="currentColor" />
      </svg>
      {label && (
        <span className="rounded-full bg-muted px-[7px] py-px text-[11px] text-muted-foreground">
          {label}
        </span>
      )}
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

  const bodyCls = cn(
    "mx-auto flex flex-col items-center",
    wide ? "max-w-[380px]" : "max-w-[340px]"
  );

  return (
    <div className="min-w-0">
      {showHeader && (
        <div className="mb-2">
          <div className="text-[11px] text-muted-foreground">{meta.trail}</div>
          <div className="text-[15px] font-semibold leading-[1.35]">{meta.title}</div>
        </div>
      )}

      <div
        className="mb-3 flex h-auto min-h-24 flex-col justify-center overflow-hidden rounded-md bg-muted/70 px-3 py-2 text-[12.5px] leading-[1.48] min-[720px]:h-[92px] min-[720px]:min-h-0"
        aria-live="polite"
      >
        {activeNodeInfo ? (
          <>
            <div className="mb-[3px] flex items-center gap-2">
              <strong>{activeNodeInfo.label}</strong>
              <span className="rounded-full border border-border bg-background px-1.5 py-px text-[10.5px] text-muted-foreground">
                {activeNodeInfo.kind}
              </span>
            </div>
            <p>{activeNodeInfo.desc}</p>
          </>
        ) : (
          <>
            <p>{meta.summary}</p>
            {meta.hint && (
              <span className="mt-1 block text-[11px] text-muted-foreground">
                {meta.hint}
              </span>
            )}
          </>
        )}
      </div>

      {section === "attention" && (
        <div className={bodyCls} role="group" aria-label="어텐션 내부 흐름">
          <div className={IO_LABEL}>입력 벡터</div>
          <div className="w-full" aria-hidden="true">
            <svg className="block h-3.5 w-full" viewBox="0 0 240 20" preserveAspectRatio="none">
              <path
                className="fill-none stroke-muted-foreground [stroke-width:1.5] [vector-effect:non-scaling-stroke]"
                d="M120 0 V8 M40 8 H200 M40 8 V19 M120 8 V19 M200 8 V19"
              />
            </svg>
          </div>
          <div className="grid w-full grid-cols-3 gap-2">
            <button
              className={cn(NODE_SM, NODE_ATTN)}
              aria-pressed={node === "q"}
              onClick={() => toggleNode("q")}
            >
              Q
            </button>
            <button
              className={cn(NODE_SM, NODE_ATTN)}
              aria-pressed={node === "k"}
              onClick={() => toggleNode("k")}
            >
              K
            </button>
            <button
              className={cn(NODE_SM, NODE_BYPASS)}
              aria-pressed={node === "v"}
              onClick={() => toggleNode("v")}
            >
              V
            </button>
          </div>
          <div className="w-full" aria-hidden="true">
            <svg className="block h-3 w-full" viewBox="0 0 240 16" preserveAspectRatio="none">
              <path
                className="fill-none stroke-muted-foreground [stroke-width:1.5] [vector-effect:non-scaling-stroke]"
                d="M40 0 V8 M120 0 V16 M200 0 V8 M40 8 H200"
              />
            </svg>
          </div>
          <button
            className={cn(NODE_SM, FIXED)}
            aria-pressed={node === "split"}
            onClick={() => toggleNode("split")}
          >
            헤드 분리
          </button>

          <div className="grid w-full grid-cols-[minmax(0,1fr)_74px]">
            <div className="flex justify-center" aria-hidden="true">
              <DownArrow tight tone="attn" />
            </div>
            <div
              className="relative after:absolute after:bottom-0 after:left-1/2 after:top-0 after:w-0.5 after:-translate-x-1/2 after:bg-[hsl(var(--c-bypass))] after:content-['']"
              aria-hidden="true"
            />

            <div className="relative flex flex-col items-center rounded-lg border border-[hsl(var(--c-attn)/0.35)] bg-[hsl(var(--c-attn)/0.04)] px-2.5 pb-2 pt-3">
              <span className={GROUP_LABEL}>Q · K 가중치 계산</span>
              <button
                className={cn(NODE_SM, NODE_ATTN)}
                aria-pressed={node === "qknorm"}
                onClick={() => toggleNode("qknorm")}
              >
                QK-norm
              </button>
              <DownArrow tight tone="attn" />
              <button
                className={cn(NODE_SM, FIXED)}
                aria-pressed={node === "rope"}
                onClick={() => toggleNode("rope")}
              >
                RoPE
              </button>
              <DownArrow tight tone="attn" />
              <button
                className={cn(NODE_SM, FIXED)}
                aria-pressed={node === "dot"}
                onClick={() => toggleNode("dot")}
              >
                <span>
                  Q · K<sup>T</sup>
                </span>
              </button>
              <DownArrow tight tone="attn" />
              <button
                className={cn(NODE_SM, FIXED)}
                aria-pressed={node === "scale"}
                onClick={() => toggleNode("scale")}
              >
                <span>
                  ÷ √d<sub>k</sub>
                </span>
              </button>
              <DownArrow tight tone="attn" />
              <button
                className={cn(NODE_SM, FIXED)}
                aria-pressed={node === "mask"}
                onClick={() => toggleNode("mask")}
              >
                인과 마스크
              </button>
              <DownArrow tight tone="attn" />
              <button
                className={cn(NODE_SM, FIXED)}
                aria-pressed={node === "softmax"}
                onClick={() => toggleNode("softmax")}
              >
                Softmax
              </button>
            </div>

            <div className="relative flex items-center justify-center before:absolute before:bottom-0 before:left-1/2 before:top-0 before:w-0.5 before:-translate-x-1/2 before:bg-[hsl(var(--c-bypass))] before:content-['']">
              <button
                className={cn(
                  "relative z-[1] whitespace-nowrap rounded-full border-[1.5px] border-[hsl(var(--c-bypass))] bg-background px-1.5 py-[3px] text-[10.5px] font-semibold text-[hsl(var(--c-bypass))]",
                  "aria-pressed:border-solid aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background",
                  "[@media(hover:hover)]:hover:[&:not([aria-pressed='true'])]:bg-[color-mix(in_srgb,hsl(var(--c-bypass))_16%,hsl(var(--background)))]",
                  TRANSITION
                )}
                aria-pressed={node === "vbypass"}
                onClick={() => toggleNode("vbypass")}
              >
                V 우회
              </button>
            </div>

            <div className="flex flex-col items-center">
              <DownArrow tight tone="attn" />
              <button
                className={cn(NODE_SM, NODE_ATTN, FIXED)}
                aria-pressed={node === "weighted"}
                onClick={() => toggleNode("weighted")}
              >
                가중합 · V
              </button>
            </div>
            <div
              className="relative before:absolute before:bottom-3.5 before:left-1 before:right-[calc(50%-1px)] before:top-0 before:rounded-br-[6px] before:border-b-2 before:border-r-2 before:border-[hsl(var(--c-bypass))] before:content-['']"
              aria-hidden="true"
            >
              <LeftHead className="absolute bottom-[10.5px] left-0 text-[hsl(var(--c-bypass))]" />
            </div>

            <div className="col-start-1 flex flex-col items-center">
              <DownArrow tight />
              <button
                className={cn(NODE_SM, FIXED)}
                aria-pressed={node === "concat"}
                onClick={() => toggleNode("concat")}
              >
                헤드 합치기
              </button>
              <DownArrow tight />
              <button
                className={cn(NODE_SM, NODE_ATTN)}
                aria-pressed={node === "wo"}
                onClick={() => toggleNode("wo")}
              >
                <span>
                  출력 투영 W<sub>o</sub>
                </span>
              </button>
              <DownArrow tight />
              <div className={IO_LABEL}>어텐션 출력</div>
            </div>
          </div>

          <p className={LEGEND}>실선: 학습 파라미터 · 점선: 고정 연산</p>
        </div>
      )}

      {section === "ffn" && (
        <div className={bodyCls} role="group" aria-label="SwiGLU FFN 내부 흐름">
          <div className={IO_LABEL}>입력 (d)</div>
          <div className="w-full" aria-hidden="true">
            <svg className="block h-5 w-full" viewBox="0 0 240 22" preserveAspectRatio="none">
              <path
                className="fill-none stroke-muted-foreground [stroke-width:1.75] [vector-effect:non-scaling-stroke]"
                d="M120 0 V9"
              />
              <path
                className="fill-none stroke-[hsl(var(--c-ffn))] [stroke-width:1.75] [vector-effect:non-scaling-stroke]"
                d="M120 9 H58 V21"
              />
              <path
                className="fill-none stroke-[hsl(var(--c-head))] [stroke-width:1.75] [vector-effect:non-scaling-stroke]"
                d="M120 9 H182 V21"
              />
            </svg>
          </div>

          <div className="grid w-full grid-cols-2 gap-3">
            <div className="flex flex-col items-center">
              <span className="mb-1.5 rounded-full bg-[hsl(var(--c-ffn)/0.12)] px-[7px] py-px text-[10.5px] font-semibold text-[hsl(var(--c-ffn))]">
                게이트 경로
              </span>
              <button
                className={cn(NODE_BASE, NODE_FFN)}
                aria-pressed={node === "gate"}
                onClick={() => toggleNode("gate")}
              >
                <span>
                  W<sub>gate</sub>
                </span>
                <span className={DIM}>
                  d → d<sub>ff</sub>
                </span>
              </button>
              <DownArrow compact tone="ffn" />
              <button
                className={cn(NODE_BASE, NODE_FFN, FIXED)}
                aria-pressed={node === "silu"}
                onClick={() => toggleNode("silu")}
              >
                <span>SiLU</span>
                <span className={DIM}>게이트 값</span>
              </button>
              <span
                className="mt-1.5 min-h-3.5 w-0.5 flex-1 bg-[hsl(var(--c-ffn))]"
                aria-hidden="true"
              />
            </div>

            <div className="flex flex-col items-center">
              <span className="mb-1.5 rounded-full bg-[hsl(var(--c-head)/0.12)] px-[7px] py-px text-[10.5px] font-semibold text-[hsl(var(--c-head))]">
                값 경로
              </span>
              <button
                className={cn(NODE_BASE, NODE_HEAD)}
                aria-pressed={node === "up"}
                onClick={() => toggleNode("up")}
              >
                <span>
                  W<sub>up</sub>
                </span>
                <span className={DIM}>
                  d → d<sub>ff</sub>
                </span>
              </button>
              <span className="mt-2 text-[11px] text-muted-foreground">
                활성화 없이 그대로
              </span>
              <span
                className="mt-1.5 min-h-3.5 w-0.5 flex-1 bg-[hsl(var(--c-head))]"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="relative flex h-10 w-full items-center justify-center">
            <span
              className="pointer-events-none absolute left-[calc(25%-4px)] right-[calc(50%+25px)] top-0 h-1/2 rounded-bl-[6px] border-b-2 border-l-2 border-[hsl(var(--c-ffn))]"
              aria-hidden="true"
            />
            <RightHead className="pointer-events-none absolute right-[calc(50%+20px)] top-1/2 -translate-y-1/2 text-[hsl(var(--c-ffn))]" />
            <button
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-dashed border-[hsl(var(--c-ffn))] bg-[hsl(var(--c-ffn)/0.08)] text-[18px] leading-none",
                "aria-pressed:border-solid aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background",
                "[@media(hover:hover)]:hover:[&:not([aria-pressed='true'])]:bg-[color-mix(in_srgb,hsl(var(--c-ffn))_18%,hsl(var(--background)))]",
                TRANSITION
              )}
              aria-label="원소별 곱셈"
              aria-pressed={node === "mul"}
              onClick={() => toggleNode("mul")}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="9" cy="9" r="2" fill="currentColor" />
              </svg>
            </button>
            <LeftHead className="pointer-events-none absolute left-[calc(50%+20px)] top-1/2 -translate-y-1/2 text-[hsl(var(--c-head))]" />
            <span
              className="pointer-events-none absolute left-[calc(50%+25px)] right-[calc(25%-4px)] top-0 h-1/2 rounded-br-[6px] border-b-2 border-r-2 border-[hsl(var(--c-head))]"
              aria-hidden="true"
            />
          </div>

          <DownArrow tone="ffn" label="게이트 × 값" />

          <div className="w-[min(100%,190px)]">
            <button
              className={cn(NODE_BASE, NODE_FFN)}
              aria-pressed={node === "down"}
              onClick={() => toggleNode("down")}
            >
              <span>
                W<sub>down</sub>
              </span>
              <span className={DIM}>
                d<sub>ff</sub> → d
              </span>
            </button>
          </div>
          <DownArrow tone="ffn" />
          <div className={IO_LABEL}>FFN 출력 (d)</div>
          <p className={LEGEND}>실선: 학습 행렬 · 점선: 고정 연산</p>
        </div>
      )}

      {section === "lmHead" && (
        <div className={bodyCls} role="group" aria-label="언어모델 헤드 내부 흐름">
          <div className={IO_LABEL}>입력 (마지막 블록 출력)</div>
          <DownArrow tone="head" />
          <button
            className={NODE_BASE}
            aria-pressed={node === "norm"}
            onClick={() => toggleNode("norm")}
          >
            <span>RMSNorm</span>
            <span className={DIM}>최종 정규화</span>
          </button>
          <DownArrow tone="head" />
          <div className="relative flex w-full flex-col items-center rounded-lg border border-[hsl(var(--c-head)/0.35)] bg-[hsl(var(--c-head)/0.04)] px-3 pb-3 pt-4">
            <span className={GROUP_LABEL}>언어모델 헤드</span>
            <button
              className={cn(NODE_BASE, NODE_HEAD)}
              aria-pressed={node === "unembed"}
              onClick={() => toggleNode("unembed")}
            >
              <span>언임베딩 (Linear)</span>
              <span className={DIM}>어휘 × 차원 · 줄마다 내적</span>
            </button>
            <DownArrow tone="head" label="로짓 · 어휘마다 점수" />
            <button
              className={cn(NODE_BASE, NODE_HEAD, FIXED)}
              aria-pressed={node === "softmax"}
              onClick={() => toggleNode("softmax")}
            >
              <span>Softmax</span>
              <span className={DIM}>고정 연산 · 확률 변환</span>
            </button>
          </div>
          <DownArrow tone="head" />
          <div className={IO_LABEL}>다음 단어</div>
          <p className={LEGEND}>실선: 학습 파라미터 · 점선: 고정 연산</p>
        </div>
      )}

      {section === "emb" && (
        <div className={bodyCls}>
          <div className="flex w-full flex-col items-center pb-1.5 pt-5">
            <div className={MINI_CARD}>
              토큰 ID <span>예: “사과를” → 4128</span>
            </div>
            <DownArrow />
            <div className={MINI_CARD}>
              임베딩 표 조회 <span>어휘 수(32,768) × 모델 차원(384)</span>
            </div>
            <DownArrow />
            <div className={MINI_CARD}>
              384차원 벡터 <span>블록 1로 전달</span>
            </div>
          </div>
        </div>
      )}

      {section === "norm" &&
        (() => {
          const base = [1, 1, 5, 3];
          const scaled = base.map((v) => v * normScale);
          const rms = 3 * normScale;
          const meanSq = 9 * normScale * normScale;
          return (
            <div className={bodyCls} role="group" aria-label="RMSNorm 동작 원리">
              <div className="mb-3 grid w-full grid-cols-2 gap-2">
                <div className="rounded-md border border-border bg-muted/35 px-2.5 py-2">
                  <div className="mb-2 flex items-center justify-between gap-1 text-[11px] font-semibold">
                    <span>RMSNorm 없음</span>
                    <span className="text-[10px] text-[hsl(var(--c-ffn))]">
                      층마다 폭주 ↑
                    </span>
                  </div>
                  <div className="grid h-[54px] grid-cols-4 gap-1.5" aria-hidden="true">
                    {[
                      { layer: "1층", h: "16%" },
                      { layer: "4층", h: "34%" },
                      { layer: "8층", h: "64%" },
                      { layer: "12층", h: "100%" },
                    ].map((item) => (
                      <div
                        className="flex h-full flex-col items-center gap-[3px] text-[9.5px] text-muted-foreground"
                        key={item.layer}
                      >
                        <span className="flex w-full flex-1 items-end justify-center">
                          <span
                            className="w-full max-w-[18px] rounded-t-[3px] bg-[hsl(var(--c-ffn)/0.78)]"
                            style={{ height: item.h }}
                          />
                        </span>
                        <span>{item.layer}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-md border border-border bg-muted/35 px-2.5 py-2">
                  <div className="mb-2 flex items-center justify-between gap-1 text-[11px] font-semibold">
                    <span>RMSNorm 있음</span>
                    <span className="text-[10px] text-[hsl(var(--c-attn))]">
                      크기 일정
                    </span>
                  </div>
                  <div className="grid h-[54px] grid-cols-4 gap-1.5" aria-hidden="true">
                    {["1층", "4층", "8층", "12층"].map((layer) => (
                      <div
                        className="flex h-full flex-col items-center gap-[3px] text-[9.5px] text-muted-foreground"
                        key={layer}
                      >
                        <span className="flex w-full flex-1 items-end justify-center">
                          <span
                            className="w-full max-w-[18px] rounded-t-[3px] bg-[hsl(var(--c-attn)/0.78)]"
                            style={{ height: "38%" }}
                          />
                        </span>
                        <span>{layer}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mb-2 flex w-full items-center justify-between gap-2">
                <span className="text-[11.5px] font-medium text-muted-foreground">
                  입력 크기를 키워보기
                </span>
                <div
                  className="inline-flex gap-[3px] rounded-md border border-border bg-muted/55 p-0.5"
                  role="group"
                  aria-label="입력 벡터 배율 선택"
                >
                  {([1, 10, 100] as const).map((m) => (
                    <button
                      key={m}
                      className="rounded-sm px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground aria-pressed:bg-background aria-pressed:font-semibold aria-pressed:text-foreground aria-pressed:shadow-[0_1px_2px_hsl(0_0%_0%/0.08)]"
                      aria-pressed={normScale === m}
                      onClick={() => setNormScale(m)}
                    >
                      ×{m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex w-full items-center justify-between gap-2 rounded-md border border-border bg-muted/40 px-2.5 py-1.5 text-[12px]">
                <span className="font-medium text-muted-foreground">입력 벡터</span>
                <code className="[font-family:var(--font-geist-mono),ui-monospace,monospace] text-[11.5px] font-semibold tabular-nums text-foreground">
                  [{scaled.join(", ")}]
                </code>
              </div>

              <DownArrow tight />

              <button
                className={cn(NODE_SM, FIXED)}
                aria-pressed={node === "rms"}
                onClick={() => toggleNode("rms")}
              >
                <span>
                  RMS = √(평균 {meanSq.toLocaleString()}) = <strong>{rms}</strong>
                </span>
                <span className={DIM}>각 값 제곱 → 평균 → 제곱근</span>
              </button>

              <DownArrow tight tone="attn" label={`입력 ÷ ${rms}`} />

              <button
                className={cn(NODE_SM, NODE_ATTN, FIXED)}
                aria-pressed={node === "divide"}
                onClick={() => toggleNode("divide")}
              >
                <span>[0.33, 0.33, 1.67, 1.00]</span>
                <span className={DIM}>
                  {normScale === 1
                    ? "비율 유지 · 크기 조율 완료"
                    : `입력이 ${normScale}배 커져도 결과는 완전히 동일`}
                </span>
              </button>

              <DownArrow tight />

              <button
                className={NODE_SM}
                aria-pressed={node === "gamma"}
                onClick={() => toggleNode("gamma")}
              >
                <span>× 학습 스케일 γ</span>
                <span className={DIM}>층에 맞는 크기로 미세 조정 후 전달</span>
              </button>

              <p className={LEGEND}>실선: 학습 파라미터 · 점선: 고정 연산</p>
            </div>
          );
        })()}

      {section === "residual" && (
        <div className={bodyCls}>
          <div className="flex w-full flex-col items-center pb-1.5 pt-5">
            <div className={MINI_CARD}>
              원래 입력 x <span>변형 없이 왼쪽 우회선으로 직통</span>
            </div>
            <DownArrow label="서브 레이어 출력 F(x)와 덧셈" />
            <div className={MINI_CARD}>
              x + F(x) <span>기존 정보 보존 + 새 변화량 누적</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* Standalone wrappers for embedding into individual blog sections later */
export function AttentionDiagram() {
  return (
    <figure className={TRANSFORMER_FIGURE}>
      <div className={cn(TRANSFORMER_DETAIL_PANEL, TRANSFORMER_PANEL_BORDER.attn)}>
        <SectionDetailBody section="attention" wide />
      </div>
    </figure>
  );
}

export function SwiGluDiagram() {
  return (
    <figure className={TRANSFORMER_FIGURE}>
      <div className={cn(TRANSFORMER_DETAIL_PANEL, TRANSFORMER_PANEL_BORDER.ffn)}>
        <SectionDetailBody section="ffn" wide />
      </div>
    </figure>
  );
}

export function LmHeadDiagram() {
  return (
    <figure className={TRANSFORMER_FIGURE}>
      <div className={cn(TRANSFORMER_DETAIL_PANEL, TRANSFORMER_PANEL_BORDER.head)}>
        <SectionDetailBody section="lmHead" wide />
      </div>
    </figure>
  );
}
