/** 원리를 설명하기 위한 작은 모델. 실제 학습한 가중치가 아니다. */
export const EMBEDDINGS = {
  철수는: [0.2, 0.8],
  영희는: [-0.4, 0.6],
  사과를: [0.6, -0.4],
  바나나를: [-0.2, 0.9],
} as const;

export const SUBJECTS = ["철수는", "영희는"] as const;
export const OBJECTS = ["사과를", "바나나를"] as const;
export const CANDIDATES = ["좋아해", "싫어해"] as const;
export type Subject = (typeof SUBJECTS)[number];
export type ObjectToken = (typeof OBJECTS)[number];
export type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface Parameters {
  w: number[];
  b: number;
  v: number[];
  c: number[];
}

export const PARAMETERS: Parameters = {
  w: [0.5, -0.25, 1, 0.75],
  b: 0.1,
  v: [1.2, -0.8],
  c: [0.35, 1.75],
};

export const LEARNING_RATE = 0.1;

export function forward(x: number[], parameters = PARAMETERS) {
  const a = parameters.w.reduce((sum, w, i) => sum + w * x[i], parameters.b);
  const h = Math.tanh(a);
  const z = parameters.v.map((v, i) => v * h + parameters.c[i]);
  // 큰 점수에도 안정적으로 계산한다. 공통 상수를 빼도 Softmax는 같다.
  const maximum = Math.max(...z);
  const exponentials = z.map((value) => Math.exp(value - maximum));
  const total = exponentials.reduce((sum, value) => sum + value, 0);
  const probabilities = exponentials.map((value) => value / total);
  // 이 예제의 정답은 항상 첫 후보인 '좋아해'다.
  const loss = Math.log(total) + maximum - z[0];
  return { x, a, h, z, probabilities, loss };
}

export type Prediction = ReturnType<typeof forward>;

export function backward(prediction: Prediction, parameters = PARAMETERS) {
  const dz = prediction.probabilities.map((p, i) => p - (i === 0 ? 1 : 0));
  const dv = dz.map((gradient) => gradient * prediction.h);
  const dh = dz.reduce((sum, gradient, i) => sum + gradient * parameters.v[i], 0);
  const da = dh * (1 - prediction.h ** 2);
  return {
    dz,
    dv,
    dc: [...dz],
    dh,
    da,
    dw: prediction.x.map((x) => da * x),
    dx: parameters.w.map((w) => da * w),
  };
}

export function calculateExample(subject: Subject, object: ObjectToken) {
  const prediction = forward([...EMBEDDINGS[subject], ...EMBEDDINGS[object]]);
  const gradient = backward(prediction);
  // 모든 값은 같은 갱신 전 기울기로 동시에 수정한다.
  const updatedParameters: Parameters = {
    w: PARAMETERS.w.map((w, i) => w - LEARNING_RATE * gradient.dw[i]),
    b: PARAMETERS.b - LEARNING_RATE * gradient.da,
    v: PARAMETERS.v.map((v, i) => v - LEARNING_RATE * gradient.dv[i]),
    c: PARAMETERS.c.map((c, i) => c - LEARNING_RATE * gradient.dc[i]),
  };
  const updatedEmbedding = prediction.x.map((x, i) => x - LEARNING_RATE * gradient.dx[i]);
  return { prediction, gradient, updated: forward(updatedEmbedding, updatedParameters), updatedParameters };
}

export const number = (value: number, digits = 4) =>
  (Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits);
export const percent = (value: number) => `${(value * 100).toFixed(2)}%`;

export const STEPS = [
  { label: "① 임베딩", title: "단어를 숫자 벡터로", formula: "e = E[단어 ID],  x = [e₁; e₂]", description: "E는 임베딩표입니다. 각 단어의 행을 찾아 두 벡터를 이어 붙입니다." },
  { label: "② 은닉", title: "곱하고 더한 뒤 활성화", formula: "a = xW₁ + b₁,  h = tanh(a)", description: "W₁은 연결의 가중치, b₁은 편향입니다. tanh는 합산 결과를 −1~1 사이의 값으로 바꿉니다." },
  { label: "③ 출력", title: "후보마다 점수 계산", formula: "z = hW₂ + b₂", description: "같은 은닉값에 후보별 가중치와 편향을 적용합니다. z는 아직 확률이 아닌 점수입니다." },
  { label: "④ Softmax", title: "점수를 확률로", formula: "pᵢ = exp(zᵢ) / Σⱼ exp(zⱼ)", description: "각 지수값을 전체 합으로 나눕니다. 두 후보의 확률 합은 100%입니다." },
  { label: "⑤ Loss", title: "정답 확률을 채점", formula: "L = −Σᵢ yᵢ ln(pᵢ) = −ln(p정답)", description: "정답은 ‘좋아해’, 정답 표시는 y = [1, 0]입니다. 정답 확률이 높을수록 Loss는 낮습니다." },
  { label: "⑥ ← 역전파", title: "반대 방향으로 기울기 계산", formula: "δz = p − y,  δa = (δz W₂ᵀ) × (1 − h²)", description: "기울기는 값을 조금 키울 때 Loss가 변하는 방향과 크기입니다. 이 단계는 계산만 하며 아직 값을 바꾸지 않습니다." },
  { label: "⑦ 가중치 갱신", title: "기울기 반대로 한 번 이동", formula: "θ새값 = θ − η × ∂L/∂θ", description: "θ는 임베딩·가중치·편향, η는 학습률 0.1입니다. 모두 갱신한 뒤 같은 입력을 다시 계산합니다." },
] as const;
