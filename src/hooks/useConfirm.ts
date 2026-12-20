"use client";

import { useCallback, useState } from "react";

export interface ConfirmState<T = string> {
  open: boolean;
  target: T | null;
}

export function useConfirm<T = string>() {
  const [state, setState] = useState<ConfirmState<T>>({
    open: false,
    target: null,
  });

  const requestConfirm = useCallback((target: T) => {
    setState({ open: true, target });
  }, []);

  const closeConfirm = useCallback(() => {
    setState({ open: false, target: null });
  }, []);

  return {
    isOpen: state.open,
    target: state.target,
    requestConfirm,
    closeConfirm,
  };
}
