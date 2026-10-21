"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import type { TerminalRef, Wire } from "../../domain/types.ts";
import {
  readWireStorage,
  subscribeWireStorage,
  writeWireStorage,
} from "./wireStorage.ts";
import { addWire, parseStoredWires, removeWire } from "./wiring.ts";

export function useWiring(problemId: string) {
  // 서버 렌더에서는 저장값이 없으므로 null, 브라우저에서는 localStorage 값을 쓴다.
  const stored = useSyncExternalStore(
    subscribeWireStorage,
    () => readWireStorage(problemId),
    () => null,
  );
  const wires = useMemo(() => parseStoredWires(stored), [stored]);
  const [pending, setPending] = useState<TerminalRef | null>(null);

  const saveWires = useCallback(
    (next: Wire[]) => writeWireStorage(problemId, JSON.stringify(next)),
    [problemId],
  );

  const selectTerminal = useCallback(
    (terminal: TerminalRef) => {
      if (pending === null) {
        setPending(terminal);
        return;
      }
      if (pending !== terminal) saveWires(addWire(wires, pending, terminal));
      setPending(null);
    },
    [pending, saveWires, wires],
  );

  const deleteWire = useCallback(
    (wire: Wire) => saveWires(removeWire(wires, wire)),
    [saveWires, wires],
  );

  const undo = useCallback(() => saveWires(wires.slice(0, -1)), [saveWires, wires]);

  const reset = useCallback(() => {
    saveWires([]);
    setPending(null);
  }, [saveWires]);

  const cancelPending = useCallback(() => setPending(null), []);

  return { wires, pending, selectTerminal, deleteWire, undo, reset, cancelPending };
}
