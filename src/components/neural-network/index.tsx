"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  CANDIDATES,
  EMBEDDINGS,
  OBJECTS,
  PARAMETERS,
  STEPS,
  SUBJECTS,
  calculateExample,
  number,
  percent,
  type ObjectToken,
  type Prediction,
  type Step,
  type Subject,
} from "./model";
import { StepExplanation } from "./step-explanation";
import styles from "./neural-network.module.css";

type Example = ReturnType<typeof calculateExample>;

function CalculationTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((value, cell) => (
                <td key={cell}>{value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StepCalculation({
  step,
  example,
  subject,
  object,
}: {
  step: Step;
  example: Example;
  subject: Subject;
  object: ObjectToken;
}) {
  const {
    prediction: r,
    gradient: g,
    updated,
    updatedParameters: next,
  } = example;
  switch (step) {
    case 0:
      return (
        <CalculationTable
          headers={["단어", "사전 ID", "벡터"]}
          rows={[subject, object].map((token) => [
            token,
            Object.keys(EMBEDDINGS).indexOf(token),
            `[${EMBEDDINGS[token].map((x) => number(x, 1)).join(", ")}]`,
          ])}
        />
      );
    case 1:
      return (
        <>
          <CalculationTable
            headers={["입력 xᵢ", "가중치 wᵢ", "곱 xᵢwᵢ"]}
            rows={r.x.map((x, i) => [
              `x${i + 1} = ${number(x, 2)}`,
              number(PARAMETERS.w[i], 2),
              number(x * PARAMETERS.w[i]),
            ])}
          />
          <p className={styles.formula}>
            a = {number(r.a - PARAMETERS.b)} + {number(PARAMETERS.b)} ={" "}
            {number(r.a)}
            <br />h = tanh({number(r.a)}) = {number(r.h)}
          </p>
        </>
      );
    case 2:
      return (
        <CalculationTable
          headers={["후보", "가중치", "편향", "점수 z"]}
          rows={CANDIDATES.map((name, i) => [
            name,
            number(PARAMETERS.v[i], 2),
            number(PARAMETERS.c[i], 2),
            number(r.z[i]),
          ])}
        />
      );
    case 3:
      return (
        <>
          <CalculationTable
            headers={["후보", "점수", "exp(점수)", "확률"]}
            rows={CANDIDATES.map((name, i) => [
              name,
              number(r.z[i]),
              number(Math.exp(r.z[i])),
              percent(r.probabilities[i]),
            ])}
          />
          <p className={styles.formula}>
            분모 = {number(Math.exp(r.z[0]))} + {number(Math.exp(r.z[1]))}
          </p>
        </>
      );
    case 4:
      return (
        <p className={styles.formula}>
          L = −ln({number(r.probabilities[0], 6)}) ≈ {number(r.loss)}
          <br />
          정답 표시 1을 ln에 넣는 것이 아니라, 정답에 준 확률을 넣습니다.
        </p>
      );
    case 5:
      return (
        <>
          <p className={styles.formula}>
            δz = [{g.dz.map((value) => number(value)).join(", ")}]<br />
            ∂L/∂h = {number(g.dh)}, δa = {number(g.da)}
            <br />
            ∂L/∂wᵢ = xᵢδa, ∂L/∂xᵢ = wᵢδa
          </p>
          <CalculationTable
            headers={["연결", "가중치 기울기", "임베딩 기울기"]}
            rows={r.x.map((_, i) => [
              `x${i + 1}`,
              number(g.dw[i]),
              number(g.dx[i]),
            ])}
          />
        </>
      );
    case 6:
      return (
        <>
          <CalculationTable
            headers={["갱신 예", "이전", "기울기", "이후"]}
            rows={[
              [
                "임베딩 x₁",
                number(r.x[0]),
                number(g.dx[0]),
                number(r.x[0] - 0.1 * g.dx[0]),
              ],
              [
                "가중치 w₁",
                number(PARAMETERS.w[0]),
                number(g.dw[0]),
                number(next.w[0]),
              ],
              ["편향 b₁", number(PARAMETERS.b), number(g.da), number(next.b)],
            ]}
          />
          <div className={styles.result}>
            <span>
              p(좋아해): {percent(r.probabilities[0])} →{" "}
              {percent(updated.probabilities[0])}
            </span>
            <span>
              Loss: {number(r.loss)} → {number(updated.loss)}
            </span>
          </div>
          <p className={styles.caption}>
            모든 임베딩·가중치·편향을 갱신한 결과입니다. 여기에는 세 값의 갱신
            예만 표시합니다.
          </p>
        </>
      );
  }
}

function NetworkDiagram({
  prediction: r,
  subject,
  object,
  width,
  selected,
  onSelect,
  id,
  detailId,
}: {
  prediction: Prediction;
  subject: Subject;
  object: ObjectToken;
  width: number;
  selected: Step | null;
  onSelect: (step: Step) => void;
  id: string;
  detailId: string;
}) {
  const small = width < 620;
  const cy = small ? 190 : 215;
  const pos = small
    ? {
        input: 55,
        e: width / 2,
        h: width - 59,
        z: width - 59,
        p: width / 2,
        l: 55,
      }
    : {
        input: width * 0.065,
        e: width * 0.23,
        h: width * 0.43,
        z: width * 0.62,
        p: width * 0.79,
        l: width * 0.94,
      };
  const inputY = small ? [130, 260] : [155, 275];
  const embeddingY = small ? [106, 154, 236, 284] : [131, 179, 251, 299];
  const outputY = small ? [495, 615] : [155, 275];
  const middle = (outputY[0] + outputY[1]) / 2;
  const lossY = small ? middle : cy;
  const backY = small ? 752 : 397;
  const height = small ? 800 : 445;
  const reversePath = small
    ? `M${pos.l} ${lossY + 31} V${backY} H12 V350 H${pos.e} V330`
    : `M${pos.l} ${lossY + 31} V${backY} H${pos.e} V362`;
  const headings: { step: Step; x: number; top: number }[] = [
    { step: 0, x: pos.e, top: 0 },
    { step: 1, x: pos.h, top: 0 },
    { step: 2, x: pos.z, top: small ? 400 : 0 },
    { step: 3, x: pos.p, top: small ? 400 : 0 },
    { step: 4, x: pos.l, top: small ? 400 : 0 },
  ];
  const nodeTarget = (step: Step) => ({
    className: styles.node,
    onClick: () => onSelect(step),
  });

  const text = (x: number, y: number, content: string, hint = false) => (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      className={hint ? styles.hint : undefined}
    >
      {content}
    </text>
  );
  const arrow = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    active = false,
  ) => (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={active ? "var(--nn-forward)" : "var(--nn-line)"}
      strokeWidth="1.4"
      markerEnd={`url(#${id}-forward)`}
    />
  );
  const circle = (x: number, y: number, radius: number, step: Step) => (
    <circle
      cx={x}
      cy={y}
      r={radius}
      fill="var(--nn-forward)"
      fillOpacity={selected === step ? 0.18 : 0.07}
      stroke={selected === step ? "var(--nn-forward)" : "var(--nn-line)"}
    />
  );
  const box = (x: number, y: number, w: number, h: number) => (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx="10"
      fill="var(--nn-forward)"
      fillOpacity="0.07"
      stroke="var(--nn-line)"
    />
  );

  return (
    <div className={styles.overview}>
      <svg
        className={styles.diagram}
        viewBox={`0 0 ${width} ${height}`}
        height={height}
        role="img"
        aria-labelledby={`${id}-title ${id}-description`}
      >
        <title id={`${id}-title`}>입력부터 Loss까지의 순방향과 역전파</title>
        <desc id={`${id}-description`}>
          {subject} {object}의 임베딩 4성분이 은닉 뉴런을 거쳐 두 출력 점수를
          만듭니다. 좋아해 확률은 {percent(r.probabilities[0])}, 싫어해 확률은{" "}
          {percent(r.probabilities[1])}, Loss는 {number(r.loss)}입니다.
        </desc>
        <defs>
          {["forward", "backward"].map((direction) => (
            <marker
              key={direction}
              id={`${id}-${direction}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M0 0 L10 5 L0 10 z" fill={`var(--nn-${direction})`} />
            </marker>
          ))}
        </defs>
        {text(pos.input, 27, "입력")}
        {inputY.map((y, i) => (
          <g key={`input-lines-${i}`}>
            {[0, 1].map((j) => (
              <g key={j}>
                {arrow(pos.input + 31, y, pos.e - 22, embeddingY[i * 2 + j])}
              </g>
            ))}
          </g>
        ))}
        {embeddingY.map((y, i) => (
          <g key={`hidden-line-${i}`}>
            {arrow(
              pos.e + 18,
              y,
              pos.h - 35,
              cy + (y - cy) * 0.23,
              selected === 1,
            )}
          </g>
        ))}
        {inputY.map((y, i) => (
          <g key={`input-${i}`}>
            {box(pos.input - 31, y - 19, 62, 38)}
            {text(pos.input, y + 4, i === 0 ? subject : object)}
          </g>
        ))}
        {embeddingY.map((y, i) => (
          <g key={`embedding-${i}`} {...nodeTarget(0)}>
            {circle(pos.e, y, 18, 0)}
            {text(pos.e, y + 4, number(r.x[i], 2))}
          </g>
        ))}
        {text(pos.e, small ? 323 : 345, "x = [e₁; e₂]", true)}
        <g {...nodeTarget(1)}>
          {circle(pos.h, cy, 35, 1)}
          {text(pos.h, cy - 9, "Σ + b₁")}
          {text(pos.h, cy + 14, "tanh")}
          {text(pos.h, cy + 61, `h = ${number(r.h, 3)}`)}
          {text(pos.h, cy + 82, "a = xW₁ + b₁", true)}
          {text(pos.h, cy + 100, "h = tanh(a)", true)}
        </g>
        {small ? (
          <>
            <path
              d={`M${pos.h + 35} ${cy} H${width - 7} V${outputY[1]}`}
              fill="none"
              stroke="var(--nn-line)"
              strokeWidth="1.4"
            />
            {outputY.map((y) => (
              <g key={`wrap-${y}`}>
                {arrow(width - 7, y, pos.z + 30, y, selected === 2)}
              </g>
            ))}
          </>
        ) : (
          outputY.map((y) => (
            <g key={`output-line-${y}`}>
              {arrow(pos.h + 35, cy, pos.z - 29, y, selected === 2)}
            </g>
          ))
        )}
        {outputY.map((y, i) => (
          <g key={`output-${i}`} {...nodeTarget(2)}>
            {circle(pos.z, y, 28, 2)}
            {text(pos.z, y - 7, `z${i + 1}`)}
            {text(pos.z, y + 13, number(r.z[i], 3))}
            {text(pos.z, y - 43, CANDIDATES[i])}
          </g>
        ))}
        {text(pos.z, outputY[1] + 59, "z = hW₂ + b₂", true)}
        {outputY.map((y) => (
          <g key={`softmax-line-${y}`}>
            {arrow(
              small ? pos.z - 28 : pos.z + 28,
              y,
              small ? pos.p + 45 : pos.p - 45,
              y,
              selected === 3,
            )}
          </g>
        ))}
        <g {...nodeTarget(3)}>
          {box(pos.p - 42, outputY[0] - 44, 84, outputY[1] - outputY[0] + 88)}
          {outputY.map((y, i) => (
            <g key={`probability-${i}`}>
              {text(pos.p, y - 7, `p${i + 1}`)}
              {text(pos.p, y + 15, percent(r.probabilities[i]))}
            </g>
          ))}
          {text(pos.p, middle - 5, "exp → ÷ 합")}
          {text(pos.p, middle + 16, "합계 100%", true)}
        </g>
        {arrow(
          small ? pos.p - 42 : pos.p + 42,
          outputY[0],
          small ? pos.l + 30 : pos.l - 31,
          lossY,
          selected === 4,
        )}
        <g {...nodeTarget(4)}>
          {circle(pos.l, lossY, 30, 4)}
          {text(pos.l, lossY - 8, "−ln(p₁)")}
          {text(pos.l, lossY + 14, number(r.loss, 3))}
          {text(pos.l, lossY - 56, "정답: 좋아해", true)}
        </g>
        <path
          d={reversePath}
          fill="none"
          stroke="var(--nn-backward)"
          strokeWidth={selected === 5 ? 2 : 1.4}
          markerEnd={`url(#${id}-backward)`}
        />
        {text(
          small ? width / 2 : width * 0.57,
          backY + 28,
          "← 역전파: Loss를 줄일 기울기 계산",
        )}
      </svg>
      {headings.map(({ step, x, top }) => (
        <div key={step} className={styles.heading} style={{ left: x, top }}>
          <button
            type="button"
            className={styles.button}
            aria-expanded={selected === step}
            aria-controls={detailId}
            onClick={() => onSelect(step)}
          >
            {STEPS[step].label}
          </button>
        </div>
      ))}
    </div>
  );
}

/** MDX 안에서 독립적으로 사용하는 순전파·역전파 설명 컴포넌트. */
export function NeuralNetwork() {
  const [subject, setSubject] = useState<Subject>("철수는");
  const [object, setObject] = useState<ObjectToken>("사과를");
  const [selected, setSelected] = useState<Step | null>(null);
  const [width, setWidth] = useState(624);
  const root = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLElement>(null);
  const uniqueId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = `neural-network-${uniqueId}`;
  const detailId = `${id}-detail`;
  const example = calculateExample(subject, object);
  const activeStep = selected === null ? null : STEPS[selected];
  const calculation = activeStep && selected !== null && (
    <>
      <p className={styles.formula}>{activeStep.formula}</p>
      <p className={styles.caption}>{activeStep.description}</p>
      <StepCalculation
        step={selected}
        example={example}
        subject={subject}
        object={object}
      />
    </>
  );

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const panel = detail.current;
    if (selected !== null && selected < 5 && panel) {
      const { top } = panel.getBoundingClientRect();
      if (top > window.innerHeight - 120) {
        panel.scrollIntoView({ block: "start" });
      }
    }
  }, [selected]);

  function selectStep(step: Step) {
    setSelected((current) => (current === step ? null : step));
  }

  function closeStep() {
    root.current
      ?.querySelector<HTMLButtonElement>(`button[aria-controls="${detailId}"][aria-expanded="true"]`)
      ?.focus();
    setSelected(null);
  }

  return (
    <div ref={root} className={`not-prose ${styles.root}`}>
      <p className={styles.title}>뉴럴 네트워크의 전체 계산</p>
      <p className={styles.caption}>
        설명용 작은 모델 · 임베딩 2차원 · 은닉 뉴런 1개 · 출력 후보 2개
      </p>
      <div className={styles.controls}>
        <label className={styles.field}>
          첫 단어
          <select
            className={styles.select}
            value={subject}
            onChange={(event) => setSubject(event.target.value as Subject)}
          >
            {SUBJECTS.map((token) => (
              <option key={token}>{token}</option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          두 번째 단어
          <select
            className={styles.select}
            value={object}
            onChange={(event) => setObject(event.target.value as ObjectToken)}
          >
            {OBJECTS.map((token) => (
              <option key={token}>{token}</option>
            ))}
          </select>
        </label>
        <span>→ 정답: 좋아해</span>
      </div>
      <NetworkDiagram
        prediction={example.prediction}
        subject={subject}
        object={object}
        width={width}
        selected={selected}
        onSelect={selectStep}
        id={id}
        detailId={detailId}
      />
      <div className={styles.actions}>
        {([5, 6] as const).map((step) => (
          <button
            type="button"
            key={step}
            className={styles.button}
            aria-expanded={selected === step}
            aria-controls={detailId}
            onClick={() => selectStep(step)}
          >
            {STEPS[step].label}
          </button>
        ))}
        <span className={styles.caption}>θ ← θ − η∇L → 다시 순방향</span>
      </div>
      <section
        ref={detail}
        id={detailId}
        className={styles.detailRegion}
        aria-labelledby={`${detailId}-title`}
        hidden={selected === null}
      >
        {selected !== null && activeStep && (
          <div className={styles.detail}>
            <div className={styles.detailHeader}>
              <h3 className={styles.detailTitle}>
                <span id={`${detailId}-title`}>
                  {activeStep.label}
                  {"title" in activeStep && ` · ${activeStep.title}`}
                </span>
              </h3>
              <button
                className={styles.button}
                type="button"
                onClick={closeStep}
              >
                접기
              </button>
            </div>
            {selected < 5 ? (
              <>
                <div className={styles.explanation}>
                  <StepExplanation
                    step={selected}
                    prediction={example.prediction}
                    subject={subject}
                    object={object}
                  />
                </div>
                {selected === 4 ? (
                  calculation
                ) : (
                  <details key={selected} className={styles.calculationDetails}>
                    <summary>계산 자세히 보기</summary>
                    <div className={styles.calculation}>{calculation}</div>
                  </details>
                )}
              </>
            ) : calculation}
          </div>
        )}
      </section>
    </div>
  );
}
