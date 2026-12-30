import { s as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
import { n as useUnifiedWallet, r as useUnifiedWalletContext, t as UnifiedWalletProvider } from "../_libs/@jup-ag/wallet-adapter.mjs";
import { t as useSession } from "./store-BaUgc9zO.mjs";
import { c as subscribeWalletError, o as WalletStateContext, s as reportWalletError } from "./router-By0uEXgQ.mjs";
import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/wallet-kit-live-D6DbC26m.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Bridge({ children, mobileStatus }) {
	const wallet = useUnifiedWallet();
	const modal = useUnifiedWalletContext();
	const [error, setError] = (0, import_react.useState)(null);
	const clearManual = useSession((s) => s.setManualAddress);
	const previous = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => subscribeWalletError(setError), []);
	const address = wallet.publicKey?.toBase58() ?? null;
	(0, import_react.useEffect)(() => {
		if (address && address !== previous.current) clearManual(null);
		previous.current = address;
	}, [address, clearManual]);
	const sign = wallet.signTransaction;
	const signTransaction = sign ? async (tx) => {
		return await sign(tx);
	} : null;
	const value = {
		ready: true,
		wallet: wallet.connected ? address : null,
		walletName: wallet.wallet?.adapter.name ?? null,
		busy: wallet.connecting,
		error,
		mobileStatus,
		connect: () => {
			setError(null);
			modal.setShowModal(true);
		},
		disconnect: async () => {
			try {
				await wallet.disconnect();
				setError(null);
			} catch (err) {
				setError(err instanceof Error ? err.message : "Could not disconnect.");
			}
		},
		signTransaction: wallet.connected ? signTransaction : null
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalletStateContext.Provider, {
		value,
		children
	});
}
function walletConfig() {
	const origin = window.location.origin;
	return {
		autoConnect: true,
		env: "mainnet-beta",
		theme: "dark",
		lang: "en",
		metadata: {
			name: "SOLSCAN",
			description: "Independent Solana security intelligence. Non-custodial.",
			url: origin,
			iconUrls: [`${origin}/favicon.svg`]
		},
		walletlistExplanation: { href: "https://dev.jup.ag/docs/tool-kits/wallet-kit/" },
		notificationCallback: {
			onConnect: () => reportWalletError(null),
			onConnecting: () => reportWalletError(null),
			onDisconnect: () => reportWalletError(null),
			onNotInstalled: (props) => {
				reportWalletError(`${props.walletName} is not available in this browser.`);
			}
		}
	};
}
function WalletKitLive({ children }) {
	const [Reown, setReown] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BaseShell, {
		mobileStatus: "needs-project-id",
		children
	});
}
function BaseShell({ children, mobileStatus }) {
	const wallets = (0, import_react.useMemo)(() => [], []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnifiedWalletProvider, {
		wallets,
		config: walletConfig(),
		localStorageKey: "solscan.wallet",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bridge, {
			mobileStatus,
			children
		})
	});
}
export { WalletKitLive };
