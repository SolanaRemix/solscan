import { n as create, t as persist } from "../_libs/zustand.mjs";
// node_modules/.nitro/vite/services/ssr/assets/store-BaUgc9zO.js
var useSession = create()(persist((set) => ({
	manualAddress: null,
	history: [],
	setManualAddress: (manualAddress) => set({ manualAddress }),
	remember: (item) => set((state) => ({ history: [item, ...state.history.filter((row) => row.address !== item.address)].slice(0, 12) })),
	clearHistory: () => set({ history: [] })
}), {
	name: "solscan.v1",
	skipHydration: true,
	partialize: (state) => ({
		manualAddress: state.manualAddress,
		history: state.history
	})
}));
export { useSession as t };
