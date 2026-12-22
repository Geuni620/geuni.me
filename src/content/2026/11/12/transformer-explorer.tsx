"use client";

import { useState } from "react";
import s from "./transformer.module.css";
import {
  DownArrow,
  RightHead,
  SectionDetailBody,
  sectionMeta,
  type SectionId,
} from "./transformer-diagrams";

export function TransformerExplorer() {
  const [section, setSection] = useState<SectionId>("attention");

  return (
    <figure className={`not-prose ${s.figure}`} aria-label="트랜스포머 전체 구조 및 내부 탐색기">
      <div className={s.stage}>
        <div className={s.map} role="group" aria-label="트랜스포머 전체 구조">
          <div className={s.mapHead}>
            <span>전체 구조</span>
            <span className={s.mapSub}>요소를 눌러 내부 흐름 보기</span>
          </div>
          <div className={s.mapTrack}>
            <div className={s.io}>토큰 (컨텍스트)</div>
            <DownArrow compact />
            <button
              className={s.mapNode}
              aria-pressed={section === "emb"}
              onClick={() => setSection("emb")}
            >
              <span>토큰 임베딩</span>
              <span className={s.nodeHint}>ID → 384차원 벡터</span>
            </button>
            <DownArrow compact />

            <div className={s.blockBox}>
              <span className={s.blockBadge}>블록 × N</span>

              <div className={s.resSub}>
                <span className={s.resRail} aria-hidden="true">
                  <span className={s.resLabel}>x</span>
                </span>
                <button
                  className={s.mapNodeSm}
                  aria-pressed={section === "norm"}
                  onClick={() => setSection("norm")}
                >
                  RMSNorm
                </button>
                <DownArrow compact />
                <button
                  className={`${s.drillBtn} ${s.accentAttn}`}
                  aria-pressed={section === "attention"}
                  onClick={() => setSection("attention")}
                >
                  <span className={s.drillText}>
                    <span>어텐션</span>
                    <span className={s.nodeHint}>토큰 간 정보 혼합</span>
                  </span>
                  <span className={s.chev} aria-hidden="true">›</span>
                </button>
                <DownArrow compact />
                <div className={s.plusRow}>
                  <RightHead className={s.resTip} />
                  <button
                    className={s.plusBtn}
                    aria-label="어텐션 잔차 연결"
                    aria-pressed={section === "residual"}
                    onClick={() => setSection("residual")}
                  >
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                      <path d="M5 1.5V8.5M1.5 5H8.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
              </div>

              <DownArrow compact />

              <div className={s.resSub}>
                <span className={s.resRail} aria-hidden="true">
                  <span className={s.resLabel}>x</span>
                </span>
                <button
                  className={s.mapNodeSm}
                  aria-pressed={section === "norm"}
                  onClick={() => setSection("norm")}
                >
                  RMSNorm
                </button>
                <DownArrow compact />
                <button
                  className={`${s.drillBtn} ${s.accentFfn}`}
                  aria-pressed={section === "ffn"}
                  onClick={() => setSection("ffn")}
                >
                  <span className={s.drillText}>
                    <span>SwiGLU FFN</span>
                    <span className={s.nodeHint}>게이트로 특징 가공</span>
                  </span>
                  <span className={s.chev} aria-hidden="true">›</span>
                </button>
                <DownArrow compact />
                <div className={s.plusRow}>
                  <RightHead className={s.resTip} />
                  <button
                    className={s.plusBtn}
                    aria-label="FFN 잔차 연결"
                    aria-pressed={section === "residual"}
                    onClick={() => setSection("residual")}
                  >
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                      <path d="M5 1.5V8.5M1.5 5H8.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <DownArrow compact />
            <button
              className={s.mapNodeSm}
              aria-pressed={section === "norm"}
              onClick={() => setSection("norm")}
            >
              RMSNorm (최종)
            </button>
            <DownArrow compact />
            <button
              className={`${s.drillBtn} ${s.accentHead}`}
              aria-pressed={section === "lmHead"}
              onClick={() => setSection("lmHead")}
            >
              <span className={s.drillText}>
                <span>언어모델 헤드</span>
                <span className={s.nodeHint}>어휘 전체 내적 → 확률</span>
              </span>
              <span className={s.chev} aria-hidden="true">›</span>
            </button>
            <DownArrow compact />
            <div className={s.io}>다음 단어</div>
          </div>
        </div>

        <div
          className={`${s.detail} ${s[`panel_${sectionMeta[section].accent}`]}`}
          role="region"
          aria-label={sectionMeta[section].title}
        >
          <SectionDetailBody key={section} section={section} wide />
        </div>
      </div>

      <figcaption className={s.caption}>
        왼쪽 전체 구조에서 요소를 선택하면 오른쪽에 내부 흐름이 바로 바뀝니다.
      </figcaption>
    </figure>
  );
}
