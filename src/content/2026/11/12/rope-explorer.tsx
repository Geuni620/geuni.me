"use client";

import { useState } from "react";
import s from "./rope-explorer.module.css";

type Tone = "head" | "attn" | "bypass" | "ffn";

interface WordPoint {
  pos: number;
  word: string;
  tone: Tone;
  rad: number;
  deg: number;
  x: number;
  y: number;
}

const WORDS: WordPoint[] = (
  [
    { pos: 0, word: "어제", tone: "head" },
    { pos: 1, word: "아이가", tone: "attn" },
    { pos: 2, word: "부엌에서", tone: "bypass" },
    { pos: 3, word: "사과를", tone: "ffn" },
  ] as const
).map((item) => {
  const rad = item.pos * 1.0; // 1 rad ≈ 57.2958° (first RoPE pair speed)
  return {
    ...item,
    rad,
    deg: (rad * 180) / Math.PI,
    x: Math.cos(rad),
    y: Math.sin(rad),
  };
});

const PAIRS = [
  { a: 0, b: 1, label: "어제↔아이가 (1칸)" },
  { a: 1, b: 2, label: "아이가↔부엌에서 (1칸)" },
  { a: 2, b: 3, label: "부엌에서↔사과를 (1칸)" },
  { a: 0, b: 2, label: "어제↔부엌에서 (2칸)" },
  { a: 0, b: 3, label: "어제↔사과를 (3칸)" },
];

const CX = 176;
const CY = 208;
const R = 128;

const LABEL_OFFSETS: { dx: number; dy: number; anchor: "start" | "middle" | "end" }[] = [
  { dx: 0, dy: -16, anchor: "middle" },
  { dx: 10, dy: -12, anchor: "start" },
  { dx: -10, dy: -12, anchor: "end" },
  { dx: 0, dy: -16, anchor: "middle" },
];

function toSvg(x: number, y: number) {
  return { sx: CX + x * R, sy: CY - y * R };
}

function wedgePath(r: number, rad1: number, rad2: number) {
  const start = Math.min(rad1, rad2);
  const end = Math.max(rad1, rad2);
  const x1 = CX + r * Math.cos(start);
  const y1 = CY - r * Math.sin(start);
  const x2 = CX + r * Math.cos(end);
  const y2 = CY - r * Math.sin(end);
  const large = end - start > Math.PI ? 1 : 0;
  return `M ${CX} ${CY} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 0 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
}

export function RopeExplorer() {
  const [pairIdx, setPairIdx] = useState(1); // default: 아이가 ↔ 부엌에서 (1칸)

  const pair = PAIRS[pairIdx];
  const a = WORDS[pair.a];
  const b = WORDS[pair.b];

  const diffDeg = Math.abs(b.deg - a.deg);
  const dist = Math.abs(b.pos - a.pos);
  const dot = a.x * b.x + a.y * b.y;

  const midRad = (a.rad + b.rad) / 2;
  const lx = CX + 62 * Math.cos(midRad);
  const ly = CY - 62 * Math.sin(midRad);

  return (
    <figure className={`not-prose ${s.figure}`} aria-label="RoPE 2D 회전 위치 비교">
      <div className={s.card}>
        <div className={s.topBar}>
          <strong className={s.cardTitle}>자리 번호만큼 2D 회전한 Q · K 비교</strong>
          <span className={s.badge}>1칸당 57.3° 회전</span>
        </div>

        <div className={s.pairBtns} role="group" aria-label="비교할 단어 쌍 선택">
          {PAIRS.map((p, idx) => (
            <button
              key={p.label}
              className={s.pairBtn}
              aria-pressed={pairIdx === idx}
              onClick={() => setPairIdx(idx)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className={s.grid}>
          <div className={s.plotWrap}>
            <svg
              className={s.plotSvg}
              viewBox="0 0 352 252"
              role="img"
              aria-label={`${a.word}와 ${b.word}의 RoPE 회전 각도 ${diffDeg.toFixed(1)}도`}
            >
              {/* Unit semicircle & axes */}
              <path
                d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`}
                fill="none"
                stroke="currentColor"
                strokeOpacity={0.2}
                strokeWidth={1.3}
                strokeDasharray="4 4"
              />
              <line
                x1={CX - R - 18}
                y1={CY}
                x2={CX + R + 22}
                y2={CY}
                stroke="currentColor"
                strokeOpacity={0.22}
                strokeWidth={1.3}
              />
              <line
                x1={CX}
                y1={CY + 20}
                x2={CX}
                y2={CY - R - 22}
                stroke="currentColor"
                strokeOpacity={0.22}
                strokeWidth={1.3}
              />

              <text x={CX + R + 16} y={CY - 5} fontSize={10} fill="currentColor" opacity={0.55}>
                x
              </text>
              <text x={CX + 6} y={CY - R - 11} fontSize={10} fill="currentColor" opacity={0.55}>
                y (sin)
              </text>
              <text
                x={CX + R}
                y={CY + 14}
                fontSize={9.5}
                textAnchor="middle"
                fill="currentColor"
                opacity={0.5}
              >
                +1
              </text>
              <text
                x={CX - R}
                y={CY + 14}
                fontSize={9.5}
                textAnchor="middle"
                fill="currentColor"
                opacity={0.5}
              >
                -1
              </text>
              <text
                x={CX - 8}
                y={CY - R + 4}
                fontSize={9.5}
                textAnchor="end"
                fill="currentColor"
                opacity={0.5}
              >
                +1
              </text>
              <text
                x={CX - 8}
                y={CY + 13}
                fontSize={9.5}
                textAnchor="end"
                fill="currentColor"
                opacity={0.5}
              >
                0
              </text>

              {/* Angle wedge */}
              <path
                d={wedgePath(80, a.rad, b.rad)}
                className={s.wedgeFill}
              />
              <rect
                x={lx - 29}
                y={ly - 10}
                width={58}
                height={20}
                rx={10}
                className={s.anglePillBg}
              />
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={10}
                fontWeight={700}
                className={s.anglePillText}
              >
                {diffDeg.toFixed(1)}°
              </text>

              {/* 4 word vectors */}
              {WORDS.map((item, idx) => {
                const { sx, sy } = toSvg(item.x, item.y);
                const isSel = idx === pair.a || idx === pair.b;
                const off = LABEL_OFFSETS[idx];
                return (
                  <g key={item.pos} className={s[`tone_${item.tone}`]}>
                    {isSel && (
                      <>
                        <line
                          x1={sx}
                          y1={sy}
                          x2={sx}
                          y2={CY}
                          stroke="currentColor"
                          strokeWidth={1}
                          strokeDasharray="3 3"
                          opacity={0.42}
                        />
                        <line
                          x1={sx}
                          y1={sy}
                          x2={CX}
                          y2={sy}
                          stroke="currentColor"
                          strokeWidth={1}
                          strokeDasharray="3 3"
                          opacity={0.42}
                        />
                      </>
                    )}
                    <line
                      x1={CX}
                      y1={CY}
                      x2={sx}
                      y2={sy}
                      stroke="currentColor"
                      strokeWidth={isSel ? 3 : 1.6}
                      strokeLinecap="round"
                      opacity={isSel ? 0.95 : 0.25}
                    />
                    <circle
                      cx={sx}
                      cy={sy}
                      r={isSel ? 5 : 3.4}
                      fill="currentColor"
                      opacity={isSel ? 1 : 0.35}
                    />
                    <text
                      x={sx + off.dx}
                      y={sy + off.dy}
                      textAnchor={off.anchor}
                      fontSize={11}
                      fontWeight={isSel ? 700 : 500}
                      className={isSel ? s.lblActive : s.lblMuted}
                    >
                      {item.pos}. {item.word}
                    </text>
                  </g>
                );
              })}

              <circle cx={CX} cy={CY} r={3.2} fill="currentColor" />
            </svg>
          </div>

          <div className={s.side}>
            <div className={s.wordList}>
              {WORDS.map((item, idx) => {
                const isSel = idx === pair.a || idx === pair.b;
                return (
                  <div
                    key={item.pos}
                    className={`${s.wordRow} ${isSel ? s.wordRowSel : ""}`}
                  >
                    <span className={s.wordLeft}>
                      <span className={`${s.dot} ${s[`dot_${item.tone}`]}`} aria-hidden="true" />
                      <span>
                        {item.pos}. {item.word}
                      </span>
                    </span>
                    <span className={s.coord}>
                      {item.deg.toFixed(1)}° · ({item.x.toFixed(2)}, {item.y.toFixed(2)})
                    </span>
                  </div>
                );
              })}
            </div>

            <div className={s.calcBox} aria-live="polite">
              <div className={s.calcHead}>
                {a.word}({a.pos}) · {b.word}({b.pos}) 내적 (거리 {dist}칸)
              </div>
              <div className={s.calcFormula}>
                ({a.x.toFixed(2)} × {b.x.toFixed(2)}) + ({a.y.toFixed(2)} × {b.y.toFixed(2)})
              </div>
              <div className={s.calcRes}>
                = {dot >= 0 ? "+" : ""}
                {dot.toFixed(2)}
                <span className={s.calcNote}>사잇각 {diffDeg.toFixed(1)}°</span>
              </div>
            </div>
          </div>
        </div>

        <p className={s.footnote}>
          같은 1칸 차이 버튼 세 개를 차례로 눌러 보세요. 좌표는 계속 바뀌지만 사잇각과 내적(+0.54)은 그대로 유지됩니다.
        </p>
      </div>
    </figure>
  );
}
