"use client";

import { useEffect, useRef, useState } from "react";

const reports = {
  frequency: {
    path: "/reports/finewiki-token-frequency.html",
    title: "FineWiki 토큰 순위별 등장 횟수",
    initialHeight: 360,
  },
  coverage: {
    path: "/reports/finewiki-vocabulary-coverage.html",
    title: "FineWiki 사전 크기와 데이터 보존율",
    initialHeight: 390,
  },
  coverageBars: {
    path: "/reports/finewiki-vocabulary-coverage.html?view=bars",
    title: "FineWiki 사전 크기별 토큰 커버리지와 문장 유지율 막대 그래프",
    initialHeight: 390,
  },
  trainingLoss: {
    path: "/reports/finewiki-training-loss.html",
    title: "NPLM 훈련·검증 Loss",
    initialHeight: 340,
  },
  generationExamples: {
    path: "/reports/finewiki-generation-examples.html",
    title: "NPLM 문단 생성 예시",
    initialHeight: 460,
  },
};

type ReportMessage = {
  method?: string;
  params?: { height?: unknown };
};

const reportColorTokens = [
  "--foreground",
  "--muted",
  "--muted-foreground",
  "--card",
  "--card-foreground",
  "--popover",
  "--popover-foreground",
  "--secondary",
  "--secondary-foreground",
  "--border",
  "--input",
  "--ring",
  "--primary",
  "--primary-foreground",
  "--accent",
  "--accent-foreground",
] as const;

function readBlogTheme(iframe: HTMLIFrameElement) {
  const styles = getComputedStyle(iframe);
  const body = getComputedStyle(document.body);
  const dark = Boolean(iframe.closest(".dark"));
  const color = (token: string) =>
    `hsl(${styles.getPropertyValue(token).trim()})`;
  const deepen = (token: string) =>
    dark
      ? color(token)
      : `color-mix(in srgb, ${color(token)} 75%, ${color("--foreground")})`;

  return {
    appearance: dark ? "dark" : "light",
    variables: {
      ...Object.fromEntries(
        reportColorTokens.map((token) => [token, color(token)]),
      ),
      "--background": body.backgroundColor,
      "--border-strong": color("--input"),
      "--radius": styles.getPropertyValue("--radius").trim(),
      "--font-sans": body.fontFamily,
      "--font-mono": "ui-monospace, monospace",
      "--chart-1": color("--chart-3"),
      "--chart-2": color("--chart-2"),
      "--chart-3": deepen("--chart-4"),
      "--chart-4": deepen("--chart-1"),
    },
  };
}

export function FineWikiReport({ report }: { report: keyof typeof reports }) {
  const { path, title, initialHeight } = reports[report];
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number>();

  useEffect(() => {
    const iframe = frame.current;
    if (!iframe) return;

    function resize(event: MessageEvent<ReportMessage>) {
      if (
        event.source !== frame.current?.contentWindow ||
        event.origin !== "null" ||
        event.data?.method !== "ui/notifications/size-changed"
      ) {
        return;
      }

      const height = event.data.params?.height;
      if (
        typeof height === "number" &&
        Number.isFinite(height) &&
        height > 0 &&
        height <= 4000
      ) {
        setHeight(Math.ceil(height));
      }
    }

    window.addEventListener("message", resize);
    // The archived report accepts host theme variables before its first paint.
    const theme = encodeURIComponent(JSON.stringify(readBlogTheme(iframe)));
    iframe.src = `${path}#t3-theme=${theme}`;
    return () => window.removeEventListener("message", resize);
  }, [path]);

  return (
    <iframe
      ref={frame}
      className="not-prose my-6 block w-full border-0"
      title={title}
      height={height ?? initialHeight}
      loading="lazy"
      sandbox="allow-scripts"
    />
  );
}
