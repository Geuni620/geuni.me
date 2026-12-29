"use client";

import { useState } from "react";
import s from "./bpe-explorer.module.css";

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

export function BpeExplorer() {
  const [index, setIndex] = useState(0);
  const current = stages[index];

  return (
    <figure className={`not-prose ${s.figure}`} aria-label="BPE 자주 붙는 쌍 병합 예시">
      <div className={s.card}>
        <div className={s.topBar}>
          <div className={s.tabs} role="tablist" aria-label="BPE 병합 단계">
            {stages.map((st, i) => (
              <button
                key={st.tab}
                role="tab"
                aria-selected={index === i}
                className={s.tabBtn}
                onClick={() => setIndex(i)}
              >
                {st.tab}
              </button>
            ))}
          </div>

          <div className={s.controls}>
            <button
              className={s.navBtn}
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
            >
              ← 이전
            </button>
            {index < stages.length - 1 ? (
              <button
                key="next"
                className={`${s.navBtn} ${s.navPrimary}`}
                onClick={() => setIndex((i) => i + 1)}
              >
                병합하기 →
              </button>
            ) : (
              <button
                key="reset"
                className={s.navBtn}
                onClick={() => setIndex(0)}
              >
                처음으로 ↺
              </button>
            )}
          </div>
        </div>

        <div className={s.board}>
          <div className={s.dataset}>
            <div className={s.colMeta}>
              <span>데이터셋</span>
              <span className={s.countBadge}>{current.totalTokens}토큰</span>
            </div>

            <strong className={s.headline} aria-live="polite">
              {current.headline}
            </strong>

            <div className={s.wordList}>
              {current.groups.map((group) => (
                <div className={s.wordGroup} key={group.word}>
                  <div className={s.rows}>
                    {[0, 1].map((dup) => (
                      <div className={s.tileRow} key={dup}>
                        {group.tiles.map((tile, ti) => (
                          <span
                            key={ti}
                            className={`${s.tile} ${
                              tile.span === 2
                                ? s.span2
                                : tile.span === 3
                                  ? s.span3
                                  : ""
                            } ${
                              tile.state === "pair"
                                ? s.tilePair
                                : tile.state === "merged"
                                  ? s.tileMerged
                                  : ""
                            }`}
                          >
                            {tile.text}
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                  <span className={s.wordLabel}>{group.word}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={s.merges}>
            <div className={s.colMeta}>
              <span className={s.mergeTitle}>배운 병합</span>
            </div>

            {current.merges.length === 0 ? (
              <p className={s.empty}>아직 없음</p>
            ) : (
              <ol className={s.mergeList}>
                {current.merges.map((m, i) => {
                  const isLatest = i === current.merges.length - 1;
                  return (
                    <li
                      key={m.step}
                      className={`${s.mergeCard} ${isLatest ? s.mergeLatest : ""}`}
                    >
                      <span className={s.mergeStep}>{m.step}</span>
                      <span className={s.mergeRule}>
                        <span className={s.miniTile}>{m.left}</span>
                        <span className={s.plus}>+</span>
                        <span className={s.miniTile}>{m.right}</span>
                        <span className={s.arrow}>→</span>
                        <span className={`${s.miniTile} ${s.miniMerged}`}>{m.result}</span>
                      </span>
                      <span className={s.mergeCount}>{m.count}회</span>
                    </li>
                  );
                })}
              </ol>
            )}

            {index === stages.length - 1 && (
              <p className={s.repeatHint}>↻ 정한 횟수만큼 반복</p>
            )}
          </div>
        </div>
      </div>
    </figure>
  );
}
