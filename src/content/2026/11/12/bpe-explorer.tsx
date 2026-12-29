"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface Tile {
  text: string;
  span?: 1 | 2 | 3;
  state?: "pair" | "merged";
}

interface WordGroup {
  word: string;
  tiles: readonly Tile[];
}

interface LearnedMerge {
  step: number;
  left: string;
  right: string;
  result: string;
  count: number;
}

interface BpeStage {
  tab: string;
  headline: string;
  totalTokens: number;
  groups: readonly WordGroup[];
  merges: readonly LearnedMerge[];
}

const stages: readonly BpeStage[] = [
  {
    tab: "초기 상태",
    headline: "‘어 + 요’ 쌍이 6개 — 가장 많음",
    totalTokens: 22,
    groups: [
      {
        word: "먹었어요",
        tiles: [
          { text: "먹" },
          { text: "었" },
          { text: "어", state: "pair" },
          { text: "요", state: "pair" },
        ],
      },
      {
        word: "갔었어요",
        tiles: [
          { text: "갔" },
          { text: "었" },
          { text: "어", state: "pair" },
          { text: "요", state: "pair" },
        ],
      },
      {
        word: "있어요",
        tiles: [
          { text: "있" },
          { text: "어", state: "pair" },
          { text: "요", state: "pair" },
        ],
      },
    ],
    merges: [],
  },
  {
    tab: "1차 병합",
    headline: "‘었 + 어요’ 쌍이 4개 — 다음으로 많음",
    totalTokens: 16,
    groups: [
      {
        word: "먹었어요",
        tiles: [
          { text: "먹" },
          { text: "었", state: "pair" },
          { text: "어요", span: 2, state: "pair" },
        ],
      },
      {
        word: "갔었어요",
        tiles: [
          { text: "갔" },
          { text: "었", state: "pair" },
          { text: "어요", span: 2, state: "pair" },
        ],
      },
      {
        word: "있어요",
        tiles: [
          { text: "있" },
          { text: "어요", span: 2, state: "merged" },
        ],
      },
    ],
    merges: [{ step: 1, left: "어", right: "요", result: "어요", count: 6 }],
  },
  {
    tab: "2차 병합",
    headline: "어간(먹·갔·있)과 어미(어요·었어요) 분리",
    totalTokens: 12,
    groups: [
      {
        word: "먹었어요",
        tiles: [
          { text: "먹" },
          { text: "었어요", span: 3, state: "merged" },
        ],
      },
      {
        word: "갔었어요",
        tiles: [
          { text: "갔" },
          { text: "었어요", span: 3, state: "merged" },
        ],
      },
      {
        word: "있어요",
        tiles: [
          { text: "있" },
          { text: "어요", span: 2, state: "merged" },
        ],
      },
    ],
    merges: [
      { step: 1, left: "어", right: "요", result: "어요", count: 6 },
      { step: 2, left: "었", right: "어요", result: "었어요", count: 4 },
    ],
  },
];

const NAV_BTN =
  "rounded-md border border-border bg-background px-[11px] py-[5px] text-[12px] font-medium disabled:cursor-not-allowed disabled:opacity-[0.36]";
const MINI_TILE =
  "rounded border border-border bg-muted/45 px-1.5 py-0.5 font-semibold leading-[1.25]";

export function BpeExplorer() {
  const [index, setIndex] = useState(0);
  const current = stages[index];

  return (
    <figure
      className="not-prose my-6 break-keep text-[13px] leading-[1.5] text-foreground [--c-merged:173_58%_36%] [--c-pair:34_88%_45%] dark:[--c-merged:166_64%_48%] dark:[--c-pair:42_90%_58%] [&_button]:focus-visible:outline [&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-offset-2 [&_button]:focus-visible:outline-foreground/35 [&_p]:m-0"
      aria-label="BPE 자주 붙는 쌍 병합 예시"
    >
      <div className="rounded-lg border border-border bg-background p-4">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div
            className="inline-flex gap-1 rounded-[calc(var(--radius)-1px)] border border-border bg-muted/55 p-[3px]"
            role="tablist"
            aria-label="BPE 병합 단계"
          >
            {stages.map((st, i) => (
              <button
                key={st.tab}
                role="tab"
                aria-selected={index === i}
                className="rounded-sm px-2.5 py-1 text-[12px] font-medium text-muted-foreground aria-selected:bg-background aria-selected:font-semibold aria-selected:text-foreground aria-selected:shadow-[0_1px_2px_hsl(0_0%_0%/0.08)] [@media(hover:hover)]:hover:text-foreground"
                onClick={() => setIndex(i)}
              >
                {st.tab}
              </button>
            ))}
          </div>

          <div className="flex gap-1.5">
            <button
              className={cn(
                NAV_BTN,
                "[@media(hover:hover)]:enabled:hover:border-foreground/45"
              )}
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
            >
              ← 이전
            </button>
            {index < stages.length - 1 ? (
              <button
                key="next"
                className={cn(
                  NAV_BTN,
                  "border-[hsl(var(--c-merged))] bg-[hsl(var(--c-merged)/0.12)] font-semibold text-foreground [@media(hover:hover)]:hover:bg-[hsl(var(--c-merged)/0.2)]"
                )}
                onClick={() => setIndex((i) => i + 1)}
              >
                병합하기 →
              </button>
            ) : (
              <button
                key="reset"
                className={cn(
                  NAV_BTN,
                  "[@media(hover:hover)]:hover:border-foreground/45"
                )}
                onClick={() => setIndex(0)}
              >
                처음으로 ↺
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-4 min-[561px]:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] min-[561px]:gap-[18px]">
          <div>
            <div className="mb-2 flex items-center justify-between gap-2 text-[11.5px] text-muted-foreground">
              <span>데이터셋</span>
              <span className="rounded-full border border-border bg-muted/55 px-[7px] py-px text-[11px] font-semibold tabular-nums text-foreground">
                {current.totalTokens}토큰
              </span>
            </div>

            <strong
              className="mb-3 block text-[13.5px] leading-[1.4]"
              aria-live="polite"
            >
              {current.headline}
            </strong>

            <div className="flex flex-col gap-3.5">
              {current.groups.map((group) => (
                <div
                  className="grid grid-cols-[minmax(0,1fr)_64px] items-center gap-2.5"
                  key={group.word}
                >
                  <div className="flex flex-col gap-[5px]">
                    {[0, 1].map((dup) => (
                      <div className="flex flex-nowrap gap-[5px]" key={dup}>
                        {group.tiles.map((tile, ti) => (
                          <span
                            key={ti}
                            className={cn(
                              "inline-flex h-8 w-9 shrink-0 items-center justify-center whitespace-nowrap rounded-md border-[1.5px] border-border bg-muted/35 text-[13px] font-semibold",
                              tile.span === 2 && "w-[77px]",
                              tile.span === 3 && "w-[118px]",
                              tile.state === "pair" &&
                                "border-[hsl(var(--c-pair))] bg-[hsl(var(--c-pair)/0.12)] text-foreground",
                              tile.state === "merged" &&
                                "border-[hsl(var(--c-merged))] bg-[hsl(var(--c-merged)/0.12)] text-foreground"
                            )}
                          >
                            {tile.text}
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                  <span className="whitespace-nowrap text-right text-[12px] text-muted-foreground">
                    {group.word}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex min-h-[148px] flex-col border-t border-border pt-3.5 min-[561px]:min-h-0 min-[561px]:border-l min-[561px]:border-t-0 min-[561px]:pl-[18px] min-[561px]:pt-0">
            <div className="mb-2 flex items-center justify-between gap-2 text-[11.5px] text-muted-foreground">
              <span className="font-semibold text-[hsl(var(--c-pair))]">
                배운 병합
              </span>
            </div>

            {current.merges.length === 0 ? (
              <p className="!mt-6 text-[12px] leading-[1.6] text-muted-foreground">
                아직 없음
              </p>
            ) : (
              <ol className="m-0 mt-1 flex list-none flex-col gap-2 p-0">
                {current.merges.map((m, i) => {
                  const isLatest = i === current.merges.length - 1;
                  return (
                    <li
                      key={m.step}
                      className={cn(
                        "flex items-center gap-2 rounded-md border border-border bg-background px-2.5 py-2",
                        isLatest &&
                          "border-[hsl(var(--c-merged)/0.65)] bg-[hsl(var(--c-merged)/0.06)]"
                      )}
                    >
                      <span className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-muted text-[10.5px] font-semibold text-muted-foreground">
                        {m.step}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[12px]">
                        <span className={MINI_TILE}>{m.left}</span>
                        <span className="text-[11px] text-muted-foreground">+</span>
                        <span className={MINI_TILE}>{m.right}</span>
                        <span className="text-[11px] text-muted-foreground">→</span>
                        <span
                          className={cn(
                            MINI_TILE,
                            "border-[hsl(var(--c-merged)/0.7)] bg-[hsl(var(--c-merged)/0.14)]"
                          )}
                        >
                          {m.result}
                        </span>
                      </span>
                      <span className="ml-auto whitespace-nowrap text-[11px] tabular-nums text-muted-foreground">
                        {m.count}회
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}

            {index === stages.length - 1 && (
              <p className="!mt-3.5 text-center text-[11.5px] text-muted-foreground">
                ↻ 정한 횟수만큼 반복
              </p>
            )}
          </div>
        </div>
      </div>
    </figure>
  );
}
