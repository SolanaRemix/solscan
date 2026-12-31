import { s as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
import { C as submitCleanup, D as useWallet, O as when, S as sol, b as short, h as prepareCleanup, t as Shell, u as fetchWallet } from "./shell-DLDPZbzJ.mjs";
import { t as SearchForm } from "./search-hfOesWO1.mjs";
import { t as useSession } from "./store-B1XapZHo.mjs";
import { i as NETWORK_FEE_LAMPORTS } from "./known-CG8QtSLK.mjs";
import { n as Route$1 } from "./router-DggBFtnb.mjs";
// node_modules/.nitro/vite/services/ssr/assets/wallet-pKyYDuY5.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
async function signCloseTransaction(args) {
	const { Buffer } = await import("buffer");
	const web3 = await import("../_libs/@jup-ag/wallet-adapter.mjs").then((n) => n.s);
	const tx = new web3.Transaction();
	const owner = new web3.PublicKey(args.owner);
	tx.feePayer = owner;
	tx.recentBlockhash = args.blockhash;
	for (const account of args.accounts) tx.add(new web3.TransactionInstruction({
		programId: new web3.PublicKey(account.programId),
		keys: [
			{
				pubkey: new web3.PublicKey(account.pubkey),
				isSigner: false,
				isWritable: true
			},
			{
				pubkey: owner,
				isSigner: false,
				isWritable: true
			},
			{
				pubkey: owner,
				isSigner: true,
				isWritable: false
			}
		],
		data: Buffer.from([9])
	}));
	const signed = await args.signTransaction(tx);
	return Buffer.from(signed.serialize()).toString("base64");
}
function WalletPage() {
	const { address } = Route$1.useSearch();
	const { wallet, signTransaction } = useWallet();
	const remember = useSession((s) => s.remember);
	const [report, setReport] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [selected, setSelected] = (0, import_react.useState)([]);
	const [plan, setPlan] = (0, import_react.useState)(null);
	const [previewing, setPreviewing] = (0, import_react.useState)(false);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [result, setResult] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!address) {
			setReport(null);
			return;
		}
		let dead = false;
		setReport(null);
		setSelected([]);
		setPlan(null);
		setResult(null);
		setLoading(true);
		setError(null);
		fetchWallet({ data: { address } }).then((data) => {
			if (dead || data.address !== address) return;
			setReport(data);
			setSelected(data.emptyAccounts.map((row) => row.pubkey));
			if (data.ok) remember({
				address: data.address,
				kind: "wallet",
				label: short(data.address, 4, 4),
				score: null,
				band: "Wallet",
				at: Date.now()
			});
		}).catch((err) => {
			if (!dead) setError(err instanceof Error ? err.message : "Wallet scan failed");
		}).finally(() => {
			if (!dead) setLoading(false);
		});
		return () => {
			dead = true;
		};
	}, [address, remember]);
	async function preview() {
		if (!report) return;
		setPreviewing(true);
		setResult(null);
		try {
			const next = await prepareCleanup({ data: {
				owner: report.address,
				accounts: selected
			} });
			setPlan(next);
		} catch (err) {
			setPlan(null);
			setResult(err instanceof Error ? err.message : "Preview failed");
		} finally {
			setPreviewing(false);
		}
	}
	async function signAndSend() {
		if (!plan?.blockhash || !signTransaction || !report) return;
		if (wallet !== report.address) {
			setResult("Connect the wallet that owns these accounts. SOLSCAN will not ask a different wallet to sign.");
			return;
		}
		setSubmitting(true);
		setResult(null);
		try {
			const tx = await signCloseTransaction({
				owner: report.address,
				blockhash: plan.blockhash,
				accounts: plan.accounts,
				signTransaction
			});
			const sent = await submitCleanup({ data: { tx } });
			if (!sent.ok) setResult(sent.error ?? "The transaction was not confirmed.");
			else setResult(`Confirmed (${sent.confirmation}). Signature ${sent.signature}`);
		} catch (err) {
			setResult(err instanceof Error ? err.message : "Signing was cancelled or failed.");
		} finally {
			setSubmitting(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "kicker",
			children: "Wallet forensics"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-2 text-2xl font-semibold",
			children: "Public wallet profile"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 max-w-xl text-sm text-muted",
			children: "Read-only until you explicitly preview and sign a close. SOLSCAN never holds keys and never sells tokens."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchForm, {
				initial: address,
				to: "/wallet",
				placeholder: "Wallet address",
				param: "address"
			})
		}),
		wallet ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/wallet",
			search: { address: wallet },
			className: "mt-3 inline-flex text-sm text-cyan",
			children: "Scan connected wallet"
		}) : null,
		loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-sm text-cyan",
			children: "Reading balance, token accounts, and a short signature window…"
		}) : null,
		error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-sm text-ember",
			children: error
		}) : null,
		report && report.address === address ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-4 flex flex-col gap-4",
			children: [
				!report.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-ember",
					children: [report.error, " No fake balance was substituted."]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "grid gap-3 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "SOL",
							value: report.sol == null ? "UNKNOWN" : report.sol.toFixed(4)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Token accounts",
							value: report.tokenAccountCount == null ? "UNKNOWN" : String(report.tokenAccountCount)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Empty accounts",
							value: String(report.emptyCount)
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "card p-4 text-sm text-muted",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: report.historyNote }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2",
							children: "Program-level exposure: UNKNOWN. Inner instructions were not decoded."
						}),
						report.accountOwner ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 break-all",
							children: ["Account owner: ", report.accountOwner]
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-semibold",
						children: "Recommendations"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 grid gap-2",
						children: report.recommendations.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-xl border border-line px-3 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-sm font-semibold",
								children: item.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted",
								children: item.detail
							})]
						}, item.id))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-semibold",
							children: "Holdings sample"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs text-faint",
							children: [
								"Largest ",
								report.holdings.length,
								" of ",
								report.nonZeroCount ?? "unknown",
								" non-zero accounts.",
								report.holdingsTruncated ? " The rest were not authority-checked." : ""
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-3 grid gap-2",
							children: [report.holdings.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center justify-between gap-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/scan",
									search: { q: row.mint },
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block font-mono text-xs text-cyan",
										children: short(row.mint, 6, 6)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs text-faint",
										children: [
											row.recognized ? "recognized" : "unlisted",
											" · mint ",
											row.mintAuthority === void 0 ? "UNKNOWN" : row.mintAuthority ? "active" : "revoked",
											" · freeze",
											" ",
											row.freezeAuthority === void 0 ? "UNKNOWN" : row.freezeAuthority ? "active" : "revoked"
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono text-xs",
									children: row.uiAmount ?? "amount unknown"
								})]
							}, row.mint)), report.holdings.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-sm text-muted",
								children: "No non-zero holdings in the response."
							}) : null]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-semibold",
						children: "Recent signatures"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 grid gap-2",
						children: report.signatures.slice(0, 8).map((sig) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between gap-3 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "truncate font-mono text-cyan",
								href: `https://explorer.solana.com/tx/${sig.signature}`,
								target: "_blank",
								rel: "noreferrer",
								children: short(sig.signature, 8, 6)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-faint",
								children: sig.err ? "failed" : when(sig.blockTime)
							})]
						}, sig.signature))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-semibold",
							children: "Optional rent cleanup"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm text-muted",
							children: [
								report.emptyCount,
								" empty account(s). Estimated recoverable rent ",
								sol(report.recoverableLamports),
								" SOL.",
								report.emptyTruncated ? " Showing the first 40. Re-scan after those close to see the rest." : ""
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "mt-3 grid gap-2 text-sm sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									"Network fee estimate: ",
									sol(NETWORK_FEE_LAMPORTS),
									" SOL"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									"SOLSCAN service fee: ",
									sol(0),
									" SOL"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: "Fee wallet: not configured" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									"Net if the estimate holds: ",
									sol(report.recoverableLamports - NETWORK_FEE_LAMPORTS),
									" SOL"
								] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 grid max-h-64 gap-2 overflow-auto",
							children: report.emptyAccounts.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center gap-3 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										className: "size-5",
										checked: selected.includes(row.pubkey),
										onChange: () => setSelected((current) => current.includes(row.pubkey) ? current.filter((id) => id !== row.pubkey) : [...current, row.pubkey].slice(0, 12))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono",
										children: short(row.pubkey, 6, 6)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "ml-auto text-muted",
										children: [sol(row.lamports), " SOL"]
									})
								]
							}, row.pubkey))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs text-faint",
							children: "At most 12 accounts per signature. Service fee is zero until a treasury exists."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-col gap-2 sm:flex-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "btn btn-ghost",
								disabled: !selected.length || previewing,
								onClick: () => void preview(),
								children: previewing ? "Simulating…" : "Preview transaction"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "btn btn-primary",
								disabled: !plan?.simulation?.ok || submitting || wallet !== report.address,
								onClick: () => void signAndSend(),
								children: submitting ? "Waiting for wallet…" : "Sign and submit"
							})]
						}),
						wallet !== report.address ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs text-amber",
							children: "Signing stays disabled until the connected wallet matches this address."
						}) : null,
						plan ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 rounded-xl border border-line bg-ink p-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: plan.simulation?.ok ? "Simulation succeeded." : "Simulation did not succeed." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-muted",
									children: [
										"Close ",
										plan.accounts.length,
										" account(s). Recover ",
										sol(plan.recoverableLamports),
										" SOL. Service fee ",
										sol(plan.serviceFeeLamports),
										" SOL. Estimated network fee ",
										sol(plan.networkFeeLamports),
										" SOL. Estimated net ",
										sol(plan.netLamports),
										" SOL."
									]
								}),
								plan.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-ember",
									children: plan.error
								}) : null,
								plan.rejected.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-2 text-xs text-faint",
									children: plan.rejected.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
										short(row.pubkey),
										" — ",
										row.reason
									] }, row.pubkey))
								}) : null,
								plan.simulation?.logs.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
									className: "mt-2 overflow-auto text-xs text-faint",
									children: plan.simulation.logs.join("\n")
								}) : null
							]
						}) : null,
						result ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 break-all text-sm text-muted",
							children: result
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Sources"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 grid gap-1 text-xs text-muted",
						children: report.sources.map((source) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							source.name,
							": ",
							source.status,
							source.detail ? ` — ${source.detail}` : ""
						] }, source.name))
					})]
				})
			]
		}) : null
	] });
}
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "card px-3 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-xs text-faint",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-1 font-mono text-lg",
			children: value
		})]
	});
}
export { WalletPage as component };
