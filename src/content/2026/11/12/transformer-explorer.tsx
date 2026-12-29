"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  DownArrow,
  RightHead,
  SectionDetailBody,
  TRANSFORMER_DETAIL_PANEL,
  TRANSFORMER_FIGURE,
  TRANSFORMER_PANEL_BORDER,
  sectionMeta,
  type SectionId,
} from "./transformer-diagrams";

const TRANSITION =
  "motion-safe:transition-[background-color,border-color,color] motion-safe:duration-150 motion-safe:ease-out";

const MAP_NODE = cn(
  "flex w-full flex-col items-center gap-px rounded-md border-[1.5px] border-border bg-background px-2.5 py-[7px] text-center text-[12.5px] font-medium",
  "aria-pressed:border-foreground aria-pressed:bg-muted aria-pressed:font-semibold aria-pressed:text-foreground",
  "[@media(hover:hover)]:hover:[&:not([aria-pressed='true'])]:border-foreground/45",
  TRANSITION
);

const MAP_NODE_SM = cn(
  "flex w-full flex-col items-center gap-px rounded-md border border-border bg-background px-2 py-[5px] text-center text-[11.5px] font-normal text-muted-foreground",
  "aria-pressed:border-foreground aria-pressed:bg-muted aria-pressed:font-semibold aria-pressed:text-foreground",
  "[@media(hover:hover)]:hover:[&:not([aria-pressed='true'])]:border-foreground/45",
  TRANSITION
);

const DRILL_BTN = cn(
  "flex w-full items-center justify-between gap-1 rounded-md border-[1.5px] border-border bg-background px-2.5 py-[7px] text-[12.5px] font-semibold",
  "[@media(hover:hover)]:hover:brightness-[0.97]",
  TRANSITION
);

const PLUS_BTN = cn(
  "relative z-[1] inline-flex h-6 w-6 items-center justify-center rounded-full border-[1.5px] border-[hsl(var(--c-res)/0.8)] bg-background text-[14px] font-semibold leading-none text-[hsl(var(--c-res))]",
  "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background",
  "[@media(hover:hover)]:hover:[&:not([aria-pressed='true'])]:bg-[color-mix(in_srgb,hsl(var(--c-res))_14%,hsl(var(--background)))]",
  TRANSITION
);

const RES_SUB =
  "relative flex w-full flex-col items-center px-4 pt-2 after:pointer-events-none after:absolute after:left-1/2 after:top-0 after:h-2 after:w-[1.5px] after:-translate-x-1/2 after:bg-muted-foreground after:content-['']";

const RES_RAIL =
  "pointer-events-none absolute bottom-3 left-1 top-0 w-[calc(50%-4px)] rounded-l-[5px] border-b-[1.5px] border-l-[1.5px] border-t-[1.5px] border-[hsl(var(--c-res)/0.7)]";

export function TransformerExplorer() {
  const [section, setSection] = useState<SectionId>("attention");

  return (
    <figure
      className={TRANSFORMER_FIGURE}
      aria-label="트랜스포머 전체 구조 및 내부 탐색기"
    >
      <div className="relative z-10 grid w-full grid-cols-[minmax(0,1fr)] items-stretch gap-3.5 min-[720px]:grid-cols-[264px_minmax(0,1fr)] lg:-ml-6 lg:w-[min(820px,calc(50vw+296px))] lg:grid-cols-[minmax(360px,1fr)_400px] xl:-ml-12 xl:w-[min(920px,calc(50vw+320px))] xl:grid-cols-[minmax(420px,1fr)_440px]">
        <div
          className="flex flex-col items-center rounded-lg border border-border bg-background px-4 pb-4 pt-3.5"
          role="group"
          aria-label="트랜스포머 전체 구조"
        >
          <div className="mb-3 flex w-full items-baseline justify-between gap-2 border-b border-border pb-2 text-[12px] font-semibold text-foreground">
            <span>전체 구조</span>
            <span className="text-[11px] font-normal text-muted-foreground">
              요소를 눌러 내부 흐름 보기
            </span>
          </div>

          <div className="mx-auto flex w-full max-w-[340px] flex-col items-center">
            <div className="text-center text-[12px] font-medium text-muted-foreground">
              토큰 (컨텍스트)
            </div>
            <DownArrow compact />
            <button
              className={MAP_NODE}
              aria-pressed={section === "emb"}
              onClick={() => setSection("emb")}
            >
              <span>토큰 임베딩</span>
              <span className="block text-[10.5px] font-normal text-muted-foreground">
                ID → 384차원 벡터
              </span>
            </button>
            <DownArrow compact />

            <div className="relative my-0.5 flex w-full flex-col items-center rounded-lg border border-border bg-muted/45 px-2 pb-2.5 pt-[18px]">
              <span className="absolute -top-2 left-2.5 rounded-full border border-border bg-background px-1.5 text-[10.5px] font-semibold text-muted-foreground">
                블록 × N
              </span>

              <div className={RES_SUB}>
                <span className={RES_RAIL} aria-hidden="true">
                  <span className="absolute -left-[5px] top-1/2 -translate-y-1/2 bg-muted px-0.5 text-[9.5px] font-semibold text-[hsl(var(--c-res))]">
                    x
                  </span>
                </span>
                <button
                  className={MAP_NODE_SM}
                  aria-pressed={section === "norm"}
                  onClick={() => setSection("norm")}
                >
                  RMSNorm
                </button>
                <DownArrow compact />
                <button
                  className={cn(
                    DRILL_BTN,
                    "border-[hsl(var(--c-attn)/0.55)] bg-[hsl(var(--c-attn)/0.06)] aria-pressed:border-[hsl(var(--c-attn))] aria-pressed:bg-[hsl(var(--c-attn)/0.16)] aria-pressed:shadow-[inset_3px_0_0_hsl(var(--c-attn))]"
                  )}
                  aria-pressed={section === "attention"}
                  onClick={() => setSection("attention")}
                >
                  <span className="flex flex-col items-start gap-px text-left">
                    <span>어텐션</span>
                    <span className="block text-[10.5px] font-normal text-muted-foreground">
                      토큰 간 정보 혼합
                    </span>
                  </span>
                  <span className="text-[14px] leading-none opacity-70" aria-hidden="true">
                    ›
                  </span>
                </button>
                <DownArrow compact />
                <div className="relative inline-flex items-center justify-center">
                  <RightHead className="pointer-events-none absolute -left-1.5 top-1/2 -translate-y-1/2 text-[hsl(var(--c-res))]" />
                  <button
                    className={PLUS_BTN}
                    aria-label="어텐션 잔차 연결"
                    aria-pressed={section === "residual"}
                    onClick={() => setSection("residual")}
                  >
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                      <path
                        d="M5 1.5V8.5M1.5 5H8.5"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              <DownArrow compact />

              <div className={RES_SUB}>
                <span className={RES_RAIL} aria-hidden="true">
                  <span className="absolute -left-[5px] top-1/2 -translate-y-1/2 bg-muted px-0.5 text-[9.5px] font-semibold text-[hsl(var(--c-res))]">
                    x
                  </span>
                </span>
                <button
                  className={MAP_NODE_SM}
                  aria-pressed={section === "norm"}
                  onClick={() => setSection("norm")}
                >
                  RMSNorm
                </button>
                <DownArrow compact />
                <button
                  className={cn(
                    DRILL_BTN,
                    "border-[hsl(var(--c-ffn)/0.55)] bg-[hsl(var(--c-ffn)/0.06)] aria-pressed:border-[hsl(var(--c-ffn))] aria-pressed:bg-[hsl(var(--c-ffn)/0.16)] aria-pressed:shadow-[inset_3px_0_0_hsl(var(--c-ffn))]"
                  )}
                  aria-pressed={section === "ffn"}
                  onClick={() => setSection("ffn")}
                >
                  <span className="flex flex-col items-start gap-px text-left">
                    <span>SwiGLU FFN</span>
                    <span className="block text-[10.5px] font-normal text-muted-foreground">
                      게이트로 특징 가공
                    </span>
                  </span>
                  <span className="text-[14px] leading-none opacity-70" aria-hidden="true">
                    ›
                  </span>
                </button>
                <DownArrow compact />
                <div className="relative inline-flex items-center justify-center">
                  <RightHead className="pointer-events-none absolute -left-1.5 top-1/2 -translate-y-1/2 text-[hsl(var(--c-res))]" />
                  <button
                    className={PLUS_BTN}
                    aria-label="FFN 잔차 연결"
                    aria-pressed={section === "residual"}
                    onClick={() => setSection("residual")}
                  >
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                      <path
                        d="M5 1.5V8.5M1.5 5H8.5"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <DownArrow compact />
            <button
              className={MAP_NODE_SM}
              aria-pressed={section === "norm"}
              onClick={() => setSection("norm")}
            >
              RMSNorm (최종)
            </button>
            <DownArrow compact />
            <button
              className={cn(
                DRILL_BTN,
                "border-[hsl(var(--c-head)/0.55)] bg-[hsl(var(--c-head)/0.06)] aria-pressed:border-[hsl(var(--c-head))] aria-pressed:bg-[hsl(var(--c-head)/0.16)] aria-pressed:shadow-[inset_3px_0_0_hsl(var(--c-head))]"
              )}
              aria-pressed={section === "lmHead"}
              onClick={() => setSection("lmHead")}
            >
              <span className="flex flex-col items-start gap-px text-left">
                <span>언어모델 헤드</span>
                <span className="block text-[10.5px] font-normal text-muted-foreground">
                  어휘 전체 내적 → 확률
                </span>
              </span>
              <span className="text-[14px] leading-none opacity-70" aria-hidden="true">
                ›
              </span>
            </button>
            <DownArrow compact />
            <div className="text-center text-[12px] font-medium text-muted-foreground">
              다음 단어
            </div>
          </div>
        </div>

        <div
          className={cn(
            TRANSFORMER_DETAIL_PANEL,
            TRANSFORMER_PANEL_BORDER[sectionMeta[section].accent]
          )}
          role="region"
          aria-label={sectionMeta[section].title}
        >
          <SectionDetailBody key={section} section={section} wide />
        </div>
      </div>

      <figcaption className="mt-2.5 text-[12px] text-muted-foreground">
        왼쪽 전체 구조에서 요소를 선택하면 오른쪽에 내부 흐름이 바로 바뀝니다.
      </figcaption>
    </figure>
  );
}
