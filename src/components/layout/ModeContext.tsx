"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type RenderMode = "3d" | "2d";

const STORAGE_KEY = "tfp_render_mode";

interface ModeContextValue {
  readonly mode: RenderMode;
  readonly isLiteMode: boolean;
  readonly setMode: (next: RenderMode) => void;
  readonly toggleMode: () => void;
}

const ModeContext = createContext<ModeContextValue>({
  mode: "2d",
  isLiteMode: true,
  setMode: () => undefined,
  toggleMode: () => undefined,
});

export function ModeProvider({ children }: { readonly children: ReactNode }) {
  // Default to Mode Hemat 2D so low-end phones and weak networks load zero heavy effects.
  const [mode, setModeState] = useState<RenderMode>("2d");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "2d" || saved === "3d") {
        setModeState(saved);
      }
    } catch {
      // Ignore storage access restriction in private/in-app browsers
    }
  }, []);

  const setMode = useCallback((next: RenderMode) => {
    setModeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage quota / restriction
    }
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((prev) => {
      const next: RenderMode = prev === "3d" ? "2d" : "3d";
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage quota / restriction
      }
      return next;
    });
  }, []);

  return (
    <ModeContext.Provider
      value={{ mode, isLiteMode: mode === "2d", setMode, toggleMode }}
    >
      {children}
    </ModeContext.Provider>
  );
}

export function useRenderMode(): ModeContextValue {
  return useContext(ModeContext);
}
