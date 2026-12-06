import styles from "./cpu-training-diagrams.module.css";

const positions = [1, 2, 3, 4, 5, 6, 7, 8];

export function SimdComparison() {
  return (
    <figure className={`not-prose ${styles.figure} ${styles.comparison}`} aria-label="스칼라와 AVX2 SIMD의 배열 덧셈 비교">
      <div className={styles.panel}>
        <h3>스칼라</h3>
        <div className={styles.positions} aria-hidden="true">
          {positions.map((position) => <span key={position}>{position}</span>)}
        </div>
        <p className={styles.detail}>한 쌍씩 8번 덧셈</p>
        <pre><code>{`for (int i = 0; i < 8; i++)
    c[i] = a[i] + b[i];`}</code></pre>
      </div>
      <div className={`${styles.panel} ${styles.vector}`}>
        <h3>SIMD (AVX2)</h3>
        <div className={styles.positions} aria-hidden="true">
          {positions.map((position) => <span key={position}>{position}</span>)}
        </div>
        <p className={styles.detail}>여덟 쌍을 벡터 덧셈 1번으로</p>
        <pre><code>{`__m256 va = _mm256_loadu_ps(a);
__m256 vb = _mm256_loadu_ps(b);
__m256 vc = _mm256_add_ps(va, vb);
_mm256_storeu_ps(c, vc);`}</code></pre>
      </div>
    </figure>
  );
}

const exampleRanges = ["1–2", "3–4", "5–6", "7–8"];

export function OpenMpForkJoin() {
  return (
    <figure className={`not-prose ${styles.figure}`} aria-label="OpenMP의 4스레드 fork–join 실행 흐름">
      <div className={styles.threadLabels}>
        <span>메인 스레드</span>
        <span>다음 코드 실행</span>
      </div>
      <div className={styles.forkJoin}>
        <div className={styles.junction}><code>FORK</code></div>
        <ol className={styles.lanes}>
          {exampleRanges.map((range, index) => (
            <li key={range}>
              <span>스레드 {index + 1}</span>
              <span>예제 {range}</span>
            </li>
          ))}
        </ol>
        <div className={styles.junction}><code>JOIN</code></div>
      </div>
    </figure>
  );
}

// Median wall times from mps-combinations-round2-comparison-20261018-v1.json.
const benchmarkTimes = [
  { label: "M1 CPU (C)", seconds: 14.450135000050068 },
  { label: "M1 GPU (Metal/MPS)", seconds: 27.461870040977374 },
] as const;
const benchmarkScaleSeconds = 30;
const benchmarkAxis = [0, 10, 20, benchmarkScaleSeconds];

export function CpuGpuTrainingComparison() {
  const gpuToCpuRatio = benchmarkTimes[1].seconds / benchmarkTimes[0].seconds;

  return (
    <figure className={`not-prose ${styles.figure}`} aria-label="M1 CPU와 GPU의 학습 시간 비교">
      <p className={styles.benchmarkTitle}>짧은 학습 구간의 실측 시간</p>
      <p className={styles.detail}>
        동일한 NPLM 설정 · 배치 128 · 다음 토큰 예측 65,536개 · 가중치 갱신 512회 · 각 3회 측정의 중앙값
      </p>
      <ul className={styles.benchmarkBars}>
        {benchmarkTimes.map(({ label, seconds }) => (
          <li key={label}>
            <div className={styles.benchmarkLabel}>
              <span>{label}</span>
              <strong>{seconds.toFixed(2)}초</strong>
            </div>
            <div className={styles.benchmarkTrack} aria-hidden="true">
              <div style={{ width: `${(seconds / benchmarkScaleSeconds) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <div className={styles.benchmarkAxis} aria-hidden="true">
        {benchmarkAxis.map((seconds) => <span key={seconds}>{seconds}초</span>)}
      </div>
      <figcaption className={styles.detail}>
        이번 실험에서 GPU 경로는 CPU 경로의 약 {gpuToCpuRatio.toFixed(2)}배의 시간이 걸렸다.
        이 비교에는 C와 PyTorch/MPS의 구현 차이도 포함된다.
      </figcaption>
    </figure>
  );
}
