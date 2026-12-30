import { n as create, t as persist } from "../_libs/zustand.mjs";
// node_modules/.nitro/vite/services/ssr/assets/store-B1XapZHo.js
var useSession = create()(persist((set) => ({
	manualAddress: null,
	history: [],
	watch: [],
	setManualAddress: (manualAddress) => set({ manualAddress }),
	remember: (item) => set((state) => ({ history: [item, ...state.history.filter((row) => row.address !== item.address)].slice(0, 12) })),
	clearHistory: () => set({ history: [] }),
	toggleWatch: (item) => set((state) => ({ watch: state.watch.some((row) => row.mint === item.mint) ? state.watch.filter((row) => row.mint !== item.mint) : [item, ...state.watch].slice(0, 40) }))
}), {
	name: "solscan.v1",
	skipHydration: true,
	partialize: (state) => ({
		manualAddress: state.manualAddress,
		history: state.history,
		watch: state.watch
	})
}));
export { useSession as t };
