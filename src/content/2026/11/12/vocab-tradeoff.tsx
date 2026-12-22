import s from "./vocab-tradeoff.module.css";

const smallTokens = ["나", "는", "사", "과", "를", "먹", "었", "어", "요"];
const largeTokens = ["나는", "사과를", "먹", "었어요"];

const smallRows = [
  { token: "나", vec: "[0.12, -0.41, …]" },
  { token: "먹", vec: "[0.73, 0.18, …]" },
];

const largeRows = [
  { token: "나는", vec: "[0.44, 0.09, …]" },
  { token: "사과를", vec: "[-0.21, 0.85, …]" },
  { token: "먹", vec: "[0.73, 0.18, …]" },
  { token: "었어요", vec: "[0.91, -0.34, …]" },
];

export function VocabTradeoff() {
  return (
    <figure className={`not-prose ${s.figure}`} aria-label="어휘사전 크기에 따른 토큰 수와 임베딩 표 크기 비교">
      <div className={s.grid}>
        {/* Small Vocab */}
        <div className={s.card}>
          <div className={s.cardHead}>
            <strong>어휘사전 작음</strong>
            <span className={s.vocabTag}>예: 500개</span>
          </div>

          <div className={s.block}>
            <div className={s.metricRow}>
              <span className={s.label}>문장 길이 (토큰 수)</span>
              <span className={`${s.badge} ${s.cost}`}>9토큰 ↑</span>
            </div>
            <div className={s.barTrack} aria-hidden="true">
              <span className={`${s.barFill} ${s.fillCost}`} style={{ width: "100%" }} />
            </div>
            <div className={s.tokens} aria-label="작은 사전으로 나눈 9개 토큰">
              {smallTokens.map((t, i) => (
                <span key={i} className={`${s.token} ${s.tokenCost}`}>{t}</span>
              ))}
            </div>
          </div>

          <div className={s.block}>
            <div className={s.metricRow}>
              <span className={s.label}>임베딩 표 (어휘 × 384)</span>
              <span className={`${s.badge} ${s.good}`}>작음 ↓</span>
            </div>
            <div className={s.tableWrap}>
              <div className={`${s.table} ${s.tableGood}`}>
                {smallRows.map((r) => (
                  <div className={s.tableRow} key={r.token}>
                    <span className={s.rowKey}>{r.token}</span>
                    <span className={s.rowVec}>{r.vec}</span>
                  </div>
                ))}
                <div className={s.tableMore}>⋮ 총 500줄</div>
              </div>
            </div>
          </div>
        </div>

        {/* Large Vocab */}
        <div className={s.card}>
          <div className={s.cardHead}>
            <strong>어휘사전 큼</strong>
            <span className={s.vocabTag}>예: 32,768개</span>
          </div>

          <div className={s.block}>
            <div className={s.metricRow}>
              <span className={s.label}>문장 길이 (토큰 수)</span>
              <span className={`${s.badge} ${s.good}`}>4토큰 ↓</span>
            </div>
            <div className={s.barTrack} aria-hidden="true">
              <span className={`${s.barFill} ${s.fillGood}`} style={{ width: "44%" }} />
            </div>
            <div className={s.tokens} aria-label="큰 사전으로 나눈 4개 토큰">
              {largeTokens.map((t, i) => (
                <span key={i} className={`${s.token} ${s.tokenGood}`}>{t}</span>
              ))}
            </div>
          </div>

          <div className={s.block}>
            <div className={s.metricRow}>
              <span className={s.label}>임베딩 표 (어휘 × 384)</span>
              <span className={`${s.badge} ${s.cost}`}>커짐 ↑</span>
            </div>
            <div className={s.tableWrap}>
              <div className={`${s.table} ${s.tableCost}`}>
                {largeRows.map((r) => (
                  <div className={s.tableRow} key={r.token}>
                    <span className={s.rowKey}>{r.token}</span>
                    <span className={s.rowVec}>{r.vec}</span>
                  </div>
                ))}
                <div className={s.tableMore}>⋮ 총 32,768줄</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
