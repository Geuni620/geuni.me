import {
  CANDIDATES,
  number,
  percent,
  type ObjectToken,
  type Prediction,
  type Step,
  type Subject,
} from "./model";

export function StepExplanation({
  step,
  prediction,
  subject,
  object,
}: {
  step: Step;
  prediction: Prediction;
  subject: Subject;
  object: ObjectToken;
}) {
  const { h, z, probabilities, loss } = prediction;
  const [answer, other] = CANDIDATES;

  switch (step) {
    case 0:
      return (
        <>
          <p>입력 토큰의 임베딩 벡터를 가져온다.</p>
          <p>
            위 예시에서는 임베딩이 2차원이므로 토큰마다 숫자 2개로 표현된다.
            두 토큰({subject}, {object})의 벡터를 이어 붙이면 총 4개의 숫자가
            은닉층의 입력이 된다.
          </p>
        </>
      );
    case 1:
      return (
        <p>
          은닉층에서는 입력 네 개에 각각 가중치를 곱하고, 그 결과를 모두 더한
          뒤 편향을 더한다. 여기에 <code>tanh</code>를 적용해 약{" "}
          <code>{number(h)}</code>을 얻는다.
        </p>
      );
    case 2:
      return (
        <p>
          은닉층에서 나온 값(약 <code>{number(h)}</code>)을 두 출력 뉴런에
          각각 넣는다. 각 뉴런은 자기 가중치를 곱하고 편향을 더해
          ‘{answer}’는 약 <code>{number(z[0], 3)}</code>,
          ‘{other}’는 약 <code>{number(z[1], 3)}</code>이라는 점수를 만든다.
        </p>
      );
    case 3:
      return (
        <>
          <p>
            Softmax는 출력에 나온 두 점수(약 <code>{number(z[0], 3)}</code>,{" "}
            <code>{number(z[1], 3)}</code>)를 ‘{answer}’ {percent(probabilities[0])},
            ‘{other}’ {percent(probabilities[1])}로 바꾼다. 두 확률의 합은 100%다.
          </p>
          <p>
            문장을 생성할 때는 이 확률 분포를 바탕으로 다음 토큰을 고르고,
            고른 토큰을 입력에 이어 붙여 다음 예측을 반복한다.
          </p>
        </>
      );
    case 4:
      return (
        <>
          <p>
            학습할 때 데이터에 실제로 이어진 토큰을 정답으로 삼는다. 이
            예시에서 정답은 ‘{answer}’이고, 모델은 여기에{" "}
            {percent(probabilities[0])}의 확률을 줬다. 이 확률을 소수로 바꿔{" "}
            <code>−ln({number(probabilities[0])}) ≈ {number(loss, 3)}</code>으로
            손실(Loss)을 계산한다.
          </p>
          <p>
            역전파로 손실을 줄이려면 각 가중치를 어느 방향으로 조정해야 하는지
            계산하고, 그 결과를 바탕으로 가중치를 갱신한다.
          </p>
          <p>
            여러 학습 예시에서 이 과정을 반복하면서, 모델은 실제로 이어진
            토큰에 더 높은 확률을 주도록 학습한다.
          </p>
        </>
      );
    default:
      return null;
  }
}
