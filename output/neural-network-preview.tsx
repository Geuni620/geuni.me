import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { NeuralNetwork } from "../src/components/neural-network";

const host = document.getElementById("neural-network-preview")!;
flushSync(() => createRoot(host).render(<NeuralNetwork />));

// 실제 컴포넌트의 버튼과 선택 입력을 사용해 표시 동작을 확인한다.
requestAnimationFrame(() => requestAnimationFrame(() => {
  const findButton = (label: string) => [...host.querySelectorAll("button")].find((button) => button.textContent === label)!;
  const labels = ["① 임베딩", "② 은닉", "③ 출력", "④ Softmax", "⑤ Loss", "⑥ ← 역전파", "⑦ 가중치 갱신"];
  for (const label of labels) {
    flushSync(() => findButton(label).click());
    if (findButton(label).getAttribute("aria-expanded") !== "true") throw new Error("단계 펼침 실패: " + label);
  }
  flushSync(() => findButton("접기").click());
  const selects = host.querySelectorAll("select");
  const previousText = host.querySelector("svg desc")!.textContent;
  flushSync(() => { selects[0].value = "영희는"; selects[0].dispatchEvent(new Event("change", { bubbles: true })); });
  if (host.querySelector("svg desc")!.textContent === previousText) throw new Error("입력 변경 후 계산이 갱신되지 않음");
  flushSync(() => { selects[0].value = "철수는"; selects[0].dispatchEvent(new Event("change", { bubbles: true })); });
  console.log(JSON.stringify({ component: "NeuralNetwork", expandCollapse: "7/7", inputRecalculated: true, horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth }));
}));
