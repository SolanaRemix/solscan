import { create } from "zustand";
import { persist } from "zustand/middleware";

export type HistoryItem = {
  address: string;
  kind: "token" | "wallet" | "nft";
  label: string;
  score: number | null;
  band: string;
  at: number;
};

export type WatchItem = {
  mint: string;
  symbol: string;
  name: string;
};

type Session = {
  manualAddress: string | null;
  history: HistoryItem[];
  watch: WatchItem[];
  setManualAddress: (address: string | null) => void;
  remember: (item: HistoryItem) => void;
  clearHistory: () => void;
  toggleWatch: (item: WatchItem) => void;
};

export const useSession = create<Session>()(
  persist(
    (set) => ({
      manualAddress: null,
      history: [],
      watch: [],
      setManualAddress: (manualAddress) => set({ manualAddress }),
      remember: (item) =>
        set((state) => ({
          history: [item, ...state.history.filter((row) => row.address !== item.address)].slice(0, 12),
        })),
      clearHistory: () => set({ history: [] }),
      toggleWatch: (item) =>
        set((state) => ({
          watch: state.watch.some((row) => row.mint === item.mint)
            ? state.watch.filter((row) => row.mint !== item.mint)
            : [item, ...state.watch].slice(0, 40),
        })),
    }),
    {
      name: "solscan.v1",
      skipHydration: true,
      partialize: (state) => ({ manualAddress: state.manualAddress, history: state.history, watch: state.watch }),
    },
  ),
);
