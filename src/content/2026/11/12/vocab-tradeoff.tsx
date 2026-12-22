import s from "./vocab-tradeoff.module.css";

const smallTokens = ["나", "는", "사", "과", "를", "먹", "었", "어", "요"];
const largeTokens = ["나는", "사과를", "먹", "었어요"];

const smallRows = [
  { key: "나", nums: "[ 0.12, -0.41, … ]" },
  { key: "먹", nums: "[ 0.73,  0.18, … ]" },
];

const largeRows = [
  { key: "나는", nums: "[ 0.44,  0.09, … ]" },
  { key: "사과를", nums: "[-0.21,  0.85, … ]" },
  { key: "먹", nums: "[ 0.73,  0.18, … ]" },
  { key: "었어요", nums: "[ 0.91, -0.34, … ]" },
  { key: "사과", nums: "[ 0.35,  0.62, … ]" },
];

export function VocabTradeoff() {
  return (
    <figure className={`not-prose ${s.figure}`} aria-label="어휘사전 크기에 따른 토큰 수와 임베딩 표 크기 비교">
      <div className={s.grid}>
        {/* Small Vocab */}
        <div className={s.card}>
          <div className={s.head}>
            <strong>어휘사전 작음</strong>
            <span>500개</span>
          </div>

          <div className={`${s.section} ${s.emphSection}`}>
            <div className={s.meta}>
              <span>문장 길이</span>
              <span className={`${s.pill} ${s.pillStrong}`}>9토큰 · 길어짐 ↑</span>
            </div>
            <div className={s.tokens}>
              {smallTokens.map((t, i) => (
                <span key={i} className={`${s.token} ${s.tokenStrong}`}>{t}</span>
              ))}
            </div>
          </div>

          <div className={s.section}>
            <div className={s.meta}>
              <span>임베딩 표</span>
              <span className={s.pill}>500줄 · 작아짐 ↓</span>
            </div>
            <div className={s.table}>
              <div className={s.tableHead}>
                <span>토큰</span>
                <span>벡터 (384차원)</span>
              </div>
              {smallRows.map((row) => (
                <div className={s.row} key={row.key}>
                  <span className={s.key}>{row.key}</span>
                  <span className={s.nums}>{row.nums}</span>
                </div>
              ))}
              <div className={s.more}>⋮ 500줄</div>
            </div>
          </div>
        </div>

        {/* Large Vocab */}
        <div className={s.card}>
          <div className={s.head}>
            <strong>어휘사전 큼</strong>
            <span>32,768개</span>
          </div>

          <div className={s.section}>
            <div className={s.meta}>
              <span>문장 길이</span>
              <span className={s.pill}>4토큰 · 짧아짐 ↓</span>
            </div>
            <div className={s.tokens}>
              {largeTokens.map((t, i) => (
                <span key={i} className={s.token}>{t}</span>
              ))}
            </div>
          </div>

          <div className={`${s.section} ${s.emphSection}`}>
            <div className={s.meta}>
              <span>임베딩 표</span>
              <span className={`${s.pill} ${s.pillStrong}`}>32,768줄 · 커짐 ↑</span>
            </div>
            <div className={`${s.table} ${s.tableStrong}`}>
              <div className={s.tableHead}>
                <span>토큰</span>
                <span>벡터 (384차원)</span>
              </div>
              {largeRows.map((row) => (
                <div className={s.row} key={row.key}>
                  <span className={s.key}>{row.key}</span>
                  <span className={s.nums}>{row.nums}</span>
                </div>
              ))}
              <div className={s.more}>⋮ 32,768줄</div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
