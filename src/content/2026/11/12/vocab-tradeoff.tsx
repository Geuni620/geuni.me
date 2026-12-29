import { cn } from "@/lib/utils";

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

const CARD =
  "flex flex-col gap-3 rounded-lg border border-border bg-background p-3.5";
const HEAD =
  "flex items-baseline justify-between border-b border-border pb-2 text-[13.5px]";
const SECTION = "flex flex-col gap-2 rounded-md border border-transparent p-2.5";
const SECTION_EMPH = "border-foreground/[0.16] bg-muted/55";
const META =
  "flex items-center justify-between gap-1.5 text-[12px] text-muted-foreground";
const PILL =
  "whitespace-nowrap rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-semibold tabular-nums text-muted-foreground";
const PILL_STRONG = "border-foreground bg-foreground text-background";
const TOKENS = "flex min-h-[54px] flex-wrap content-start gap-1";
const TOKEN =
  "rounded border border-border bg-background px-[7px] py-0.5 text-[12px] font-medium leading-[1.4]";
const TOKEN_STRONG = "border-foreground/35 font-semibold";
const TABLE =
  "overflow-hidden rounded-md border border-border bg-background text-[11.5px]";
const ROW_GRID =
  "grid grid-cols-[54px_minmax(0,1fr)] items-center border-b border-border";
const KEY_CELL =
  "border-r border-border bg-muted/35 px-1.5 py-1 text-center font-medium";
const NUMS_CELL =
  "overflow-hidden text-ellipsis whitespace-nowrap px-2 py-1 [font-family:var(--font-geist-mono),ui-monospace,monospace] text-[10.5px] text-muted-foreground";

export function VocabTradeoff() {
  return (
    <figure
      className="not-prose my-6 break-keep text-[13px] leading-[1.5] text-foreground"
      aria-label="어휘사전 크기에 따른 토큰 수와 임베딩 표 크기 비교"
    >
      <div className="grid grid-cols-1 items-stretch gap-3 min-[561px]:grid-cols-2">
        {/* Small Vocab */}
        <div className={CARD}>
          <div className={HEAD}>
            <strong>어휘사전 작음</strong>
            <span className="text-[11.5px] tabular-nums text-muted-foreground">
              500개
            </span>
          </div>

          <div className={cn(SECTION, SECTION_EMPH)}>
            <div className={META}>
              <span>문장 길이</span>
              <span className={cn(PILL, PILL_STRONG)}>9토큰 · 길어짐 ↑</span>
            </div>
            <div className={TOKENS}>
              {smallTokens.map((t, i) => (
                <span key={i} className={cn(TOKEN, TOKEN_STRONG)}>
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className={SECTION}>
            <div className={META}>
              <span>임베딩 표</span>
              <span className={PILL}>500줄 · 작아짐 ↓</span>
            </div>
            <div className={TABLE}>
              <div
                className={cn(
                  ROW_GRID,
                  "bg-muted/60 text-[10.5px] font-semibold text-muted-foreground"
                )}
              >
                <span className="border-r border-border px-2 py-1 text-center">
                  토큰
                </span>
                <span className="px-2 py-1">벡터 (384차원)</span>
              </div>
              {smallRows.map((row) => (
                <div className={ROW_GRID} key={row.key}>
                  <span className={KEY_CELL}>{row.key}</span>
                  <span className={NUMS_CELL}>{row.nums}</span>
                </div>
              ))}
              <div className="py-1 text-center text-[11px] tabular-nums text-muted-foreground">
                ⋮ 500줄
              </div>
            </div>
          </div>
        </div>

        {/* Large Vocab */}
        <div className={CARD}>
          <div className={HEAD}>
            <strong>어휘사전 큼</strong>
            <span className="text-[11.5px] tabular-nums text-muted-foreground">
              32,768개
            </span>
          </div>

          <div className={SECTION}>
            <div className={META}>
              <span>문장 길이</span>
              <span className={PILL}>4토큰 · 짧아짐 ↓</span>
            </div>
            <div className={TOKENS}>
              {largeTokens.map((t, i) => (
                <span key={i} className={TOKEN}>
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className={cn(SECTION, SECTION_EMPH)}>
            <div className={META}>
              <span>임베딩 표</span>
              <span className={cn(PILL, PILL_STRONG)}>32,768줄 · 커짐 ↑</span>
            </div>
            <div className={cn(TABLE, "border-foreground/35")}>
              <div
                className={cn(
                  ROW_GRID,
                  "bg-muted/60 text-[10.5px] font-semibold text-muted-foreground"
                )}
              >
                <span className="border-r border-border px-2 py-1 text-center">
                  토큰
                </span>
                <span className="px-2 py-1">벡터 (384차원)</span>
              </div>
              {largeRows.map((row) => (
                <div className={ROW_GRID} key={row.key}>
                  <span className={KEY_CELL}>{row.key}</span>
                  <span className={NUMS_CELL}>{row.nums}</span>
                </div>
              ))}
              <div className="py-1 text-center text-[11px] tabular-nums text-muted-foreground">
                ⋮ 32,768줄
              </div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
