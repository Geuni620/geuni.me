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
