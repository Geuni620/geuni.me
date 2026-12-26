import s from "./nplm-vs-transformer.module.css";

interface SpecRow {
  label: string;
  nplm: string;
  tf: string;
  delta?: string;
  highlight?: boolean;
}

const SPEC_ROWS: SpecRow[] = [
  {
    label: "토크나이저",
    nplm: "Kiwi 형태소 (약 55% 문장 제외)",
    tf: "BPE 32,768 (원문 100% 유지)",
  },
  {
    label: "문맥 길이",
    nplm: "앞 8토큰",
    tf: "최대 256토큰",
  },
  {
    label: "파라미터 수",
    nplm: "약 6.9M",
    tf: "약 33.8M",
  },
  {
    label: "학습 환경",
    nplm: "M1 CPU (4.07에폭 · 약 20시간)",
    tf: "GCP L4 GPU (4에폭 · 2시간 23분)",
  },
  {
    label: "검증 BPB",
    nplm: "1.3417",
    tf: "1.1173",
    delta: "-16.7%",
    highlight: true,
  },
];

interface PromptSample {
  prompt: string;
  nplm: string;
  tf: string;
}

const PROMPT_SAMPLES: PromptSample[] = [
  {
    prompt: "대한민국의 수도는",
    nplm: "대한민국의 수도는 1969년 5월까지 약 100개 정도까지 다양한 주제 및 다른 게임 중 두판으로는 이 때들이 3-0 승리를 거뒀다.",
    tf: "대한민국의 수도는 서울특별시이다.",
  },
  {
    prompt: "이 영화는",
    nplm: "이 영화는 1781년에 개봉한 대한민국에서 개봉한 대한민국에서 개봉한 2020년 1월 19일까지 제20회 서울올림픽을 앞둔...",
    tf: "이 영화는 2015년 5월 7일 오스트레일리아에서 공개되었다.",
  },
  {
    prompt: "조선 시대에는",
    nplm: "조선 시대에는 중세 시대, 중기, 문학, 문학·문화, 문화, 문화·문화·문화·문화·사회·문화...",
    tf: "조선 시대에는 사거촌으로 불렸다. 1914년 부군면 통폐합으로 종촌면이 되었다.",
  },
];

export function NplmComparisonTable() {
  return (
    <figure className={`not-prose ${s.figure}`} aria-label="NPLM과 트랜스포머 스펙 및 성능 비교">
      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead>
            <tr>
              <th className={s.colLabel}>항목</th>
              <th className={s.colNplm}>이전 글 (NPLM)</th>
              <th className={s.colTf}>이번 글 (트랜스포머 · Medium)</th>
            </tr>
          </thead>
          <tbody>
            {SPEC_ROWS.map((row) => (
              <tr key={row.label} className={row.highlight ? s.rowHighlight : undefined}>
                <th scope="row" className={s.rowHead}>
                  {row.label}
                </th>
                <td className={s.cellMuted}>{row.nplm}</td>
                <td className={s.cellStrong}>
                  <span>{row.tf}</span>
                  {row.delta && <span className={s.deltaPill}>{row.delta}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

export function NplmPromptComparison() {
  return (
    <figure className={`not-prose ${s.figure}`} aria-label="동일 프롬프트 생성 결과 비교">
      <div className={s.sampleList}>
        {PROMPT_SAMPLES.map((item) => (
          <section key={item.prompt} className={s.sampleCard}>
            <div className={s.promptBar}>
              <span className={s.promptTag}>프롬프트</span>
              <strong className={s.promptText}>{item.prompt}</strong>
            </div>
            <div className={s.sampleCols}>
              <div className={s.sampleCol}>
                <span className={s.modelBadge}>NPLM · 8토큰</span>
                <p className={s.sampleTextMuted}>{item.nplm}</p>
              </div>
              <div className={`${s.sampleCol} ${s.sampleColTf}`}>
                <span className={`${s.modelBadge} ${s.modelBadgeTf}`}>트랜스포머 · 256토큰</span>
                <p className={s.sampleText}>{item.tf}</p>
              </div>
            </div>
          </section>
        ))}
      </div>
    </figure>
  );
}
