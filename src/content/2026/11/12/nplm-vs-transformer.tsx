import { cn } from "@/lib/utils";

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

const FIGURE =
  "not-prose my-5 break-keep text-[13px] leading-[1.55] text-foreground [--c-attn:173_58%_36%] dark:[--c-attn:166_64%_48%] [&_p]:m-0";

export function NplmComparisonTable() {
  return (
    <figure className={FIGURE} aria-label="NPLM과 트랜스포머 스펙 및 성능 비교">
      <div className="overflow-x-auto rounded-lg border border-border bg-background">
        <table className="w-full min-w-[480px] border-collapse text-left tabular-nums">
          <thead>
            <tr className="border-b border-border bg-muted/45">
              <th className="w-24 px-3 py-2.5 align-middle text-[12px] font-semibold text-muted-foreground">
                항목
              </th>
              <th className="w-[42%] px-3 py-2.5 align-middle text-[12px] font-semibold text-muted-foreground">
                이전 글 (NPLM)
              </th>
              <th className="w-[42%] px-3 py-2.5 align-middle text-[12px] font-semibold text-foreground">
                이번 글 (트랜스포머 · Medium)
              </th>
            </tr>
          </thead>
          <tbody>
            {SPEC_ROWS.map((row) => (
              <tr
                key={row.label}
                className={cn(
                  "border-b border-border/65 last:border-b-0",
                  row.highlight && "bg-[hsl(var(--c-attn)/0.07)]"
                )}
              >
                <th
                  scope="row"
                  className={cn(
                    "whitespace-nowrap px-3 py-2.5 align-middle text-[12px] font-semibold text-muted-foreground",
                    row.highlight && "font-bold text-foreground"
                  )}
                >
                  {row.label}
                </th>
                <td className="px-3 py-2.5 align-middle text-[12.5px] text-muted-foreground">
                  {row.nplm}
                </td>
                <td
                  className={cn(
                    "px-3 py-2.5 align-middle text-[12.5px] font-medium text-foreground",
                    row.highlight && "font-bold"
                  )}
                >
                  <span>{row.tf}</span>
                  {row.delta && (
                    <span className="ml-[7px] inline-block rounded-full bg-[hsl(var(--c-attn)/0.14)] px-[7px] py-px text-[11px] font-bold text-[hsl(var(--c-attn))]">
                      {row.delta}
                    </span>
                  )}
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
    <figure className={FIGURE} aria-label="동일 프롬프트 생성 결과 비교">
      <div className="flex flex-col gap-2.5">
        {PROMPT_SAMPLES.map((item) => (
          <section
            key={item.prompt}
            className="overflow-hidden rounded-lg border border-border bg-background"
          >
            <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-3 py-2">
              <span className="text-[10.5px] font-semibold text-muted-foreground">
                프롬프트
              </span>
              <strong className="text-[12.5px] font-bold text-foreground">
                {item.prompt}
              </strong>
            </div>
            <div className="grid grid-cols-1 min-[541px]:grid-cols-2">
              <div className="flex flex-col gap-1.5 px-3 py-[11px]">
                <span className="self-start rounded-full border border-border bg-muted/50 px-[7px] py-px text-[10.5px] font-semibold text-muted-foreground">
                  NPLM · 8토큰
                </span>
                <p className="text-[12.5px] leading-[1.55] text-muted-foreground">
                  {item.nplm}
                </p>
              </div>
              <div className="flex flex-col gap-1.5 border-t border-border bg-[hsl(var(--c-attn)/0.04)] px-3 py-[11px] min-[541px]:border-l min-[541px]:border-t-0">
                <span className="self-start rounded-full border border-[hsl(var(--c-attn)/0.45)] bg-[hsl(var(--c-attn)/0.12)] px-[7px] py-px text-[10.5px] font-semibold text-[hsl(var(--c-attn))]">
                  트랜스포머 · 256토큰
                </span>
                <p className="text-[12.5px] leading-[1.55] text-foreground">
                  {item.tf}
                </p>
              </div>
            </div>
          </section>
        ))}
      </div>
    </figure>
  );
}
