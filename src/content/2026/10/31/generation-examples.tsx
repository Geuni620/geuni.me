// Saved outputs: nplm-paragraphs-1000-20261026.paragraphs.jsonl.
// Selected IDs: 702, 437, 215 / 807, 727, 133.
const EXAMPLE_GROUPS = [
  {
    id: "natural-outputs",
    title: "잘 나온 문장 3개",
    samples: [
      { id: 702, text: "대한민국의 수도는 서울이다." },
      { id: 437, text: "그는 또한 유럽에서의 주요 활동을 시작했다." },
      {
        id: 215,
        text: "과학 기술은 현대화에 적응하기 위한 전략적 역할을 했다.",
      },
    ],
  },
  {
    id: "awkward-outputs",
    title: "못 나온 문장 3개",
    samples: [
      {
        id: 807,
        text: "조선 시대에는 중세 시대, 중기, 문학, 문학·문화, 문화, 문화·문화·문화·문화·사회·문화·문화· · · · · · · · · · · · · · · · · · · · 멸의 견을 막지 못했다.",
      },
      {
        id: 727,
        text: "조선 시대에는 조선시대의 문신, 관료·지주·귀족· · · · · · · · · · · · · · · · · · ·군사관료·사회 등 문화 등의 지위를 지닌 것은 아니다.",
      },
      {
        id: 133,
        text: "이 영화는 1781년에 개봉한 대한민국에서 개봉한 대한민국에서 개봉한 2020년 1월 19일까지 제20회 서울올림픽을 앞둔 20000년대 들어 2019년 5월 23일 일본은 2011년 15월 14일 대한민국의 국가등록문화재 제39호로 지정됐다.",
      },
    ],
  },
] as const;

export function GenerationExamples() {
  return (
    <div
      className="not-prose my-6 space-y-6 text-sm leading-relaxed text-foreground"
      aria-label="NPLM 문단 생성 예시"
    >
      {EXAMPLE_GROUPS.map((group) => (
        <section key={group.id} aria-labelledby={group.id}>
          <p id={group.id} className="mb-2 text-[15px] font-semibold">
            {group.title}
          </p>
          <ul
            role="list"
            className="m-0 divide-y divide-border p-0 list-none"
          >
            {group.samples.map((sample) => (
              <li
                key={sample.id}
                data-sample-id={sample.id}
                className="break-words py-2"
              >
                {sample.text}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
