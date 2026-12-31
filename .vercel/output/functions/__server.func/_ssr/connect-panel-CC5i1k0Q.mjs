import { s as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
import { D as useWallet, f as looksLikeAddress, p as mobileWalletLinks } from "./shell-DLDPZbzJ.mjs";
import { t as useSession } from "./store-B1XapZHo.mjs";
import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/connect-panel-CC5i1k0Q.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ConnectPanel() {
	const { ready, busy, error, connect, mobileStatus } = useWallet();
	const setManualAddress = useSession((s) => s.setManualAddress);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [localError, setLocalError] = (0, import_react.useState)(null);
	const [narrow, setNarrow] = (0, import_react.useState)(false);
	const links = mobileWalletLinks();
	(0, import_react.useEffect)(() => {
		const query = window.matchMedia("(max-width: 767px)");
		const apply = () => setNarrow(query.matches);
		apply();
		query.addEventListener("change", apply);
		return () => query.removeEventListener("change", apply);
	}, []);
	function submitAddress(event) {
		event.preventDefault();
		const next = draft.trim();
		if (!looksLikeAddress(next)) {
			setLocalError("Enter a Solana public address. SOLSCAN will only read it.");
			return;
		}
		setLocalError(null);
		setManualAddress(next);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "glass mt-5 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kicker",
				children: "Wallet"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-2 text-xl font-semibold",
				children: "Connect, then the scan starts"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm leading-relaxed text-muted",
				children: "Jupiter, Phantom, Solflare, Backpack, and other Wallet Standard wallets. The scan is read-only. SOLSCAN never asks for a seed phrase and never signs unless you review a separate cleanup."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn btn-primary mt-4 w-full",
				disabled: !ready || busy,
				onClick: () => connect(),
				children: busy ? "Waiting for approval…" : ready ? "Connect wallet" : "Starting wallet kit…"
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-amber",
				children: error
			}) : null,
			mobileStatus === "needs-project-id" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm leading-relaxed text-amber",
				children: "Jupiter Mobile and WalletConnect QR need VITE_REOWN_PROJECT_ID on the host. Injected wallets still connect. No project ID was invented."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "WalletConnect QR is available for Jupiter Mobile, Phantom, and Solflare. Approval returns you to this screen."
			}),
			narrow && links.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 grid gap-2 sm:grid-cols-2",
				children: links.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: link.href,
					className: "btn btn-ghost",
					children: link.name
				}, link.name))
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-5",
				onSubmit: submitAddress,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-sm text-muted",
						htmlFor: "public-address",
						children: "Or scan a public address"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "public-address",
						className: "field mt-2",
						value: draft,
						autoCapitalize: "off",
						autoCorrect: "off",
						spellCheck: false,
						placeholder: "Public key only",
						onChange: (event) => setDraft(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "btn btn-ghost mt-3 w-full",
						children: "Scan this address"
					}),
					localError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-amber",
						children: localError
					}) : null
				]
			})
		]
	});
}
export { ConnectPanel as t };
