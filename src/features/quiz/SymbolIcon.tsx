import type { LadderElement } from "../../domain/types.ts";
import { SLOT_WIDTH } from "../ladder/ladderLayout.ts";
import { describeElement, ElementSymbol } from "../ladder/LadderSymbol";

// 회로도 기호 하나만 작게 그린다.
export default function SymbolIcon({
  element,
  className = "h-12 w-20",
}: {
  element: LadderElement;
  className?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${SLOT_WIDTH} 56`}
      className={className}
      role="img"
      aria-label={describeElement(element).trim()}
    >
      <ElementSymbol element={element} x={SLOT_WIDTH / 2} y={24} />
    </svg>
  );
}
