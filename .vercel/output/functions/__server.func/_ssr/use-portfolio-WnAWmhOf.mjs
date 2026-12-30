import { s as __toESM } from "../_runtime.mjs";
import { a as money, l as unitPrice, o as short, s as signedPct } from "./shell-C139Jpwq.mjs";
import { d as previewPortfolio, p as scanPortfolio } from "./api-Cr4m0fPz.mjs";
import { t as Gauge } from "./gauge-BBsOl-R5.mjs";
import { n as require_react } from "../_libs/@emotion/react+[...].mjs";
import { S as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/use-portfolio-WnAWmhOf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function TokenIcon({ src, symbol }) {
	const [failed, setFailed] = (0, import_react.useState)(false);
	const safe = src && src.startsWith("https://") ? src : null;
	if (!safe || failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "grid size-10 shrink-0 place-items-center rounded-full border border-line bg-ink font-mono text-xs text-cyan",
		children: symbol.replace(/[^A-Za-z0-9]/g, "").slice(0, 2) || "?"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: safe,
		alt: "",
		width: 40,
		height: 40,
		referrerPolicy: "no-referrer",
		className: "size-10 shrink-0 rounded-full border border-line object-cover",
		onError: () => setFailed(true)
	});
}
function PortfolioSummary({ report, phase, error, onRefresh, compact, now, fetchedAt, preview }) {
	if (phase === "loading" && !report) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "glass mt-5 p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kicker scan-dot",
				children: "Scanning"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-2 text-xl font-semibold",
				children: "Reading the wallet"
			}),
			preview?.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-muted",
				children: [
					"Discovered ",
					preview.discovered,
					" assets (",
					preview.splMints,
					" SPL, ",
					preview.token2022Mints,
					" Token-2022). Pricing and security analysis are still running."
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "SOL balance, SPL and Token-2022 accounts, then logos, prices, and the SOLSCAN score. Nothing is signed."
			}),
			preview?.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-amber",
				children: preview.error
			}) : null
		]
	});
	if ((phase === "error" || report?.ok === false) && !report?.assets.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "glass mt-5 p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kicker",
				children: "Scan interrupted"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-2 text-xl font-semibold",
				children: "The portfolio could not be read"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-amber",
				children: error ?? report?.error ?? "RPC or market data failed."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn btn-primary mt-4",
				onClick: onRefresh,
				children: "Retry scan"
			})
		]
	});
	if (!report) return null;
	const score = report.portfolioScore;
	const shown = compact ? report.assets.slice(0, 6) : report.assets;
	const threats = report.assets.flatMap((asset) => asset.findings.filter((finding) => finding.severity === "CRITICAL" || finding.severity === "HIGH").map((finding) => ({
		asset,
		finding
	}))).slice(0, 4);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-5 grid gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "glass p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "kicker",
									children: "Portfolio value"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 font-mono text-3xl font-semibold",
									children: report.totals.pricedUsd == null ? "—" : money(report.totals.pricedUsd)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-muted",
									children: report.totals.changeReliable ? `24h ${signedPct(report.totals.change24hPct)}` : "24h change withheld until priced coverage is reliable"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-muted",
									children: score.classification
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
							value: score.value,
							label: score.status === "incomplete" ? "Incomplete" : score.status === "empty" ? "Empty" : "Security"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-faint",
						children: [
							"Confidence ",
							Math.round(score.confidence * 100),
							"% · coverage ",
							Math.round(score.coverage * 100),
							"%. A score is not a guarantee."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 grid grid-cols-3 gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
								label: "Discovered",
								value: String(report.coverage.discovered)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
								label: "Analyzed",
								value: String(report.coverage.analyzed)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
								label: "Remaining",
								value: String(report.coverage.remaining)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
								label: "Unpriced",
								value: String(report.coverage.unpriced),
								tone: report.coverage.unpriced ? "text-amber" : "text-fg"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
								label: "Unsupported",
								value: String(report.coverage.unsupported)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
								label: "Failed",
								value: String(report.coverage.failed.length),
								tone: report.coverage.failed.length ? "text-ember" : "text-fg"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Freshness, {
						report,
						now: now ?? Date.now(),
						fetchedAt: fetchedAt ?? null
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "btn btn-ghost",
							onClick: onRefresh,
							children: "Refresh"
						}), compact ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/portfolio",
							className: "btn btn-primary",
							children: "Full portfolio"
						}) : null]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-base font-semibold",
					children: "Threat alerts"
				}), threats.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 grid gap-2",
					children: threats.map(({ asset, finding }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/asset",
						search: { mint: asset.mint },
						className: "block text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: finding.severity === "CRITICAL" ? "font-semibold text-ember" : "font-semibold text-amber",
							children: finding.severity
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted",
							children: [
								" · ",
								asset.symbol,
								" · ",
								finding.evidence
							]
						})]
					}) }, `${asset.mint}-${finding.id}`))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "No critical or high findings in the analyzed set. Unknown is not the same as safe."
				})]
			}),
			score.status === "incomplete" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-amber/40 bg-ink px-3 py-3 text-sm text-amber",
				children: "INCOMPLETE ANALYSIS. Missing evidence is unknown, not safe."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssetList, { assets: shown }),
			compact && report.assets.length > shown.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/portfolio",
				className: "text-sm text-cyan",
				children: [report.assets.length - shown.length, " more analyzed assets"]
			}) : null,
			report.remaining.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-semibold",
						children: "Not analyzed this pass"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "These mints were discovered and left visible. They are not scored and they are not treated as safe."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 grid gap-1",
						children: report.remaining.slice(0, 8).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-2 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate font-mono text-muted",
								children: short(item.mint, 6, 6)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-faint",
								children: item.reason === "price-sample-cap" ? "Outside price sample" : "Analysis cap"
							})]
						}, item.mint))
					})
				]
			}) : null,
			!compact ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalletCard, { report }) : null,
			report.hiddenZeroAccounts > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-faint",
				children: [report.hiddenZeroAccounts, " zero-balance token accounts are hidden from holdings. They stay available in wallet forensics."]
			}) : null,
			report.coverage.failed.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-1 text-xs text-amber",
				children: report.coverage.failed.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					item.name,
					": ",
					item.detail
				] }, item.name))
			}) : null
		]
	});
}
function PortfolioBrowser({ report }) {
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [page, setPage] = (0, import_react.useState)(0);
	const filtered = (0, import_react.useMemo)(() => {
		return report.assets.filter((asset) => {
			if (filter === "review") return asset.score.value == null || asset.score.value < 75 || asset.alerts.high + asset.alerts.critical + asset.alerts.medium > 0;
			if (filter === "alerts") return asset.alerts.critical + asset.alerts.high > 0;
			if (filter === "nft") return asset.kind === "nft";
			if (filter === "unpriced") return asset.valueUsd == null;
			return true;
		});
	}, [filter, report.assets]);
	const size = 8;
	const pages = Math.max(1, Math.ceil(filtered.length / size));
	const safePage = Math.min(page, pages - 1);
	const slice = filtered.slice(safePage * size, safePage * size + size);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-2 overflow-x-auto pb-2",
				children: [
					["all", "All"],
					["review", "Review"],
					["alerts", "Alerts"],
					["nft", "NFTs"],
					["unpriced", "Unpriced"]
				].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: filter === id ? "btn btn-primary shrink-0" : "btn btn-ghost shrink-0",
					onClick: () => {
						setFilter(id);
						setPage(0);
					},
					children: label
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssetList, { assets: slice }),
			filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Nothing in this filter."
			}) : null,
			pages > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex items-center justify-between",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn btn-ghost",
						disabled: safePage === 0,
						onClick: () => setPage(safePage - 1),
						children: "Previous"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-mono text-xs text-faint",
						children: [
							safePage + 1,
							" / ",
							pages
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn btn-ghost",
						disabled: safePage >= pages - 1,
						onClick: () => setPage(safePage + 1),
						children: "Next"
					})
				]
			}) : null
		]
	});
}
function AssetList({ assets }) {
	if (!assets.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: "No assets in this view."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "grid gap-3",
		children: assets.map((asset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/asset",
			search: { mint: asset.mint },
			className: "glass flex gap-3 p-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TokenIcon, {
				src: asset.icon,
				symbol: asset.symbol
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate font-semibold",
							children: asset.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "shrink-0 font-mono text-sm",
							children: asset.valueUsd == null ? "UNPRICED" : money(asset.valueUsd)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-0.5 flex items-center justify-between gap-2 text-xs text-muted",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "truncate",
							children: [
								asset.symbol,
								" · ",
								asset.balanceUi ?? "—"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: asset.valueUsd == null ? "UNPRICED" : unitPrice(asset.price.usd) })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-1 flex items-center justify-between gap-2 text-xs text-faint",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: asset.price.freshness === "live" && asset.price.change24h != null ? `24h ${signedPct(asset.price.change24h)}` : "24h withheld" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDot, { asset })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-2 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScorePill, { asset }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted",
							children: asset.score.classification
						})]
					})
				]
			})]
		}) }, asset.mint))
	});
}
function ScorePill({ asset }) {
	const value = asset.score.value;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `font-mono text-xs ${value == null ? "text-faint" : value >= 75 ? "text-good" : value >= 50 ? "text-amber" : "text-ember"}`,
		children: value == null ? "INCOMPLETE" : value
	});
}
function AlertDot({ asset }) {
	if (asset.alerts.critical > 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "text-xs font-semibold text-ember",
		children: "Critical"
	});
	if (asset.alerts.high > 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "text-xs font-semibold text-ember",
		children: "High"
	});
	if (asset.alerts.medium > 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "text-xs text-amber",
		children: "Review"
	});
	if (asset.price.freshness === "unpriced") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "text-xs text-faint",
		children: "Unpriced"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "text-xs text-good",
		children: "Clear"
	});
}
function Metric({ label, value, tone = "text-fg" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-line bg-ink/80 px-2 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-xs text-faint",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `font-mono text-lg ${tone}`,
			children: value
		})]
	});
}
function Freshness({ report, now, fetchedAt }) {
	const next = fetchedAt == null ? null : Math.max(0, Math.ceil((fetchedAt + 6e4 - now) / 1e3));
	const priceAge = report.timing.priceObservedAt ? ageSeconds(report.timing.priceObservedAt, now) : null;
	const metaAge = report.timing.metadataObservedAt ? ageSeconds(report.timing.metadataObservedAt, now) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
		className: "mt-4 grid gap-1 text-xs text-faint sm:grid-cols-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
				label: "Last scan",
				value: new Date(report.checkedAt).toLocaleTimeString()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
				label: "Slot",
				value: report.slot == null ? "UNKNOWN" : String(report.slot)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
				label: "Price age",
				value: priceAge == null ? "UNKNOWN" : `${priceAge}s`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
				label: "Metadata age",
				value: metaAge == null ? "UNKNOWN" : `${metaAge}s`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
				label: "RPC",
				value: report.timing.rpcStatus
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
				label: "Next refresh",
				value: next == null ? "—" : `${next}s`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
				label: "Scan duration",
				value: `${Math.round(report.timing.durationMs / 100) / 10}s`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
				label: "Security",
				value: report.portfolioScore.status
			})
		]
	});
}
function ageSeconds(iso, now) {
	const delta = now - new Date(iso).getTime();
	if (!Number.isFinite(delta)) return null;
	return Math.max(0, Math.round(delta / 1e3));
}
function WalletCard({ report }) {
	const wallet = report.wallet;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "card p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-base font-semibold",
				children: "Wallet intelligence"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 break-all font-mono text-xs text-muted",
				children: report.address
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "mt-3 grid gap-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Age estimate",
						value: wallet.ageEstimate
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Sample",
						value: `${wallet.sampleSize} signatures, ${wallet.failedInSample} failed`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Concentration",
						value: wallet.concentration
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Denylist",
						value: wallet.maliciousExposure
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Programs",
						value: wallet.programsObserved.length ? wallet.programsObserved.map((item) => short(item, 4, 4)).join(", ") : "None outside the common set in this sample."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-xs leading-relaxed text-faint",
				children: wallet.programNote
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs leading-relaxed text-faint",
				children: wallet.ownershipNote
			})
		]
	});
}
function Row({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
		className: "text-xs text-faint",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
		className: "text-sm text-fg",
		children: value
	})] });
}
function AssetInvestigation({ asset }) {
	const [copied, setCopied] = (0, import_react.useState)(false);
	const actionable = asset.findings.filter((row) => row.severity !== "INFORMATIONAL");
	const notes = asset.findings.filter((row) => row.severity === "INFORMATIONAL");
	async function copyMint() {
		try {
			await navigator.clipboard.writeText(asset.mint);
			setCopied(true);
		} catch {
			setCopied(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "glass p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TokenIcon, {
							src: asset.icon,
							symbol: asset.symbol
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "truncate text-2xl font-semibold",
								children: asset.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted",
								children: [
									asset.symbol,
									" · ",
									asset.kind === "native" ? "Native SOL" : asset.program
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 font-mono text-3xl",
						children: asset.valueUsd == null ? "UNPRICED" : money(asset.valueUsd)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-muted",
						children: [
							asset.balanceUi ?? "Balance not in this scan",
							" · ",
							asset.price.freshness === "unpriced" ? "UNPRICED" : unitPrice(asset.price.usd),
							" · ",
							signedPct(asset.price.change24h)
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-faint",
						children: [
							"Price source ",
							asset.price.source,
							asset.price.blockId != null ? ` · block ${asset.price.blockId}` : "",
							" · ",
							asset.price.freshness,
							" · ",
							asset.price.observedAt
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-col gap-4 sm:flex-row sm:items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, {
							value: asset.score.value,
							label: "Score"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm text-muted",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-base font-semibold text-fg",
									children: asset.score.classification
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									"Confidence ",
									Math.round(asset.score.confidence * 100),
									"%"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									"Data coverage ",
									Math.round(asset.score.coverage * 100),
									"%"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-faint",
									children: "SOLSCAN score. Not a Jupiter organic score and not a promise of safety."
								})
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-semibold",
						children: "Identity"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 break-all font-mono text-xs",
						children: asset.mint
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap gap-2",
						children: [
							asset.kind !== "native" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "btn btn-ghost",
								onClick: () => void copyMint(),
								children: copied ? "Copied" : "Copy mint address"
							}) : null,
							asset.kind !== "native" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "btn btn-ghost",
								href: `https://explorer.solana.com/address/${asset.mint}`,
								target: "_blank",
								rel: "noreferrer",
								children: "Solana Explorer"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "btn btn-ghost",
								href: "https://explorer.solana.com/address/So11111111111111111111111111111111111111112",
								target: "_blank",
								rel: "noreferrer",
								children: "Wrapped SOL mint"
							}),
							asset.kind !== "native" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/scan",
								search: { q: asset.mint },
								className: "btn btn-primary",
								children: "Full investigation"
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "mt-4 grid gap-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Supply",
								value: asset.chain?.supplyUi ?? "UNKNOWN"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Mint authority",
								value: labelAuthority(asset.chain?.mintAuthority)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Freeze authority",
								value: labelAuthority(asset.chain?.freezeAuthority)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Holders",
								value: asset.metadata.holderCount == null ? "UNKNOWN" : asset.metadata.holderCount.toLocaleString()
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Top-holder share",
								value: asset.metadata.topHoldersPct == null ? "UNKNOWN" : `${asset.metadata.topHoldersPct.toFixed(1)}%`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Reported liquidity",
								value: asset.metadata.liquidityUsd == null ? "UNKNOWN" : money(asset.metadata.liquidityUsd)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Creator wallet",
								value: asset.metadata.devAddress ?? "UNKNOWN"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
								label: "Metadata",
								value: `${asset.metadata.status} · ${asset.metadata.source}`
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-base font-semibold",
					children: "Score breakdown"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 grid gap-2 sm:grid-cols-2",
					children: asset.score.breakdown.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-muted",
							children: row.status === "unknown" || row.score == null ? "UNKNOWN" : row.score
						})]
					}, row.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base font-semibold",
						children: "Evidence"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-3 grid gap-3",
						children: [actionable.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-sm text-muted",
							children: "No elevated findings in the data that was retrieved. Unknown categories stay unknown."
						}) : null, actionable.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-2xl border border-line px-3 py-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-semibold",
										children: titleFor(row.id)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: row.severity === "LOW" ? "text-xs text-muted" : "text-xs font-semibold text-ember",
										children: row.severity
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm leading-relaxed text-muted",
									children: row.evidence
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-xs text-faint",
									children: [
										row.source,
										" · confidence ",
										Math.round(row.confidence * 100),
										"% · ",
										row.action
									]
								})
							]
						}, row.id))]
					}),
					notes.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 grid gap-2",
						children: notes.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-xs leading-relaxed text-faint",
							children: row.evidence
						}, row.id))
					}) : null
				]
			})
		]
	});
}
function labelAuthority(value) {
	if (value === void 0) return "UNKNOWN";
	if (value === null) return "Revoked";
	return value;
}
function titleFor(id) {
	return {
		"mint-authority-active": "MINT AUTHORITY ACTIVE",
		"freeze-authority-active": "FREEZE AUTHORITY ACTIVE",
		"holders-extreme": "EXTREME HOLDER CONCENTRATION",
		"holders-high": "EXTREME HOLDER CONCENTRATION",
		"creator-repeat": "SUSPICIOUS CREATOR HISTORY",
		"liquidity-low": "LOW OR UNVERIFIED LIQUIDITY",
		"rug-pattern": "POSSIBLE RUG-PULL PATTERN",
		"wash-pattern": "POTENTIAL WASH TRADING",
		"abnormal-move": "ABNORMAL TRADING ACTIVITY",
		"meta-missing": "UNTRUSTED METADATA",
		"threat-denylist": "KNOWN MALICIOUS WALLET ASSOCIATION",
		"authority-issuer": "ISSUER AUTHORITY"
	}[id] ?? id.replaceAll("-", " ").toUpperCase();
}
var CACHE = /* @__PURE__ */ new Map();
var REFRESH_MS = 6e4;
function peekAsset(mint) {
	for (const entry of CACHE.values()) {
		const hit = entry.report.assets.find((asset) => asset.mint === mint);
		if (hit) return hit;
	}
	return null;
}
function usePortfolio(address) {
	const [report, setReport] = (0, import_react.useState)(null);
	const [preview, setPreview] = (0, import_react.useState)(null);
	const [phase, setPhase] = (0, import_react.useState)("idle");
	const [error, setError] = (0, import_react.useState)(null);
	const [tick, setTick] = (0, import_react.useState)(0);
	const [now, setNow] = (0, import_react.useState)(() => Date.now());
	const [fetchedAt, setFetchedAt] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const id = window.setInterval(() => setNow(Date.now()), 1e3);
		return () => window.clearInterval(id);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!address) {
			setReport(null);
			setPreview(null);
			setPhase("idle");
			setError(null);
			setFetchedAt(null);
			return;
		}
		let cancel = false;
		let timer = 0;
		setPreview(null);
		setError(null);
		setPhase("loading");
		const apply = (next, at) => {
			if (cancel) return;
			CACHE.set(address, {
				at,
				report: next
			});
			setReport(next);
			setFetchedAt(at);
			setPhase(next.ok ? "ready" : "error");
			setError(next.ok ? null : next.error ?? "Scan failed");
		};
		const run = async (force) => {
			const hit = CACHE.get(address);
			if (!force && hit && Date.now() - hit.at < REFRESH_MS) {
				apply(hit.report, hit.at);
				return;
			}
			setPhase((current) => current === "ready" ? current : "loading");
			setError(null);
			try {
				const discovered = await previewPortfolio({ data: { address } });
				if (cancel) return;
				setPreview(discovered);
				const next = await scanPortfolio({ data: { address } });
				apply(next, Date.now());
			} catch (err) {
				if (cancel) return;
				setPhase("error");
				setError(err instanceof Error ? err.message : "Scan failed");
			}
		};
		const arm = () => {
			window.clearTimeout(timer);
			if (document.visibilityState === "hidden") return;
			timer = window.setTimeout(() => {
				run(true).finally(() => {
					if (!cancel) arm();
				});
			}, REFRESH_MS);
		};
		run(tick > 0).finally(() => {
			if (!cancel) arm();
		});
		const onVisibility = () => {
			if (document.visibilityState === "hidden") {
				window.clearTimeout(timer);
				return;
			}
			const hit = CACHE.get(address);
			if (!hit || Date.now() - hit.at >= REFRESH_MS) {
				run(true).finally(() => {
					if (!cancel) arm();
				});
				return;
			}
			arm();
		};
		document.addEventListener("visibilitychange", onVisibility);
		return () => {
			cancel = true;
			window.clearTimeout(timer);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, [address, tick]);
	return {
		report,
		preview,
		phase,
		error,
		now,
		fetchedAt,
		refresh: () => {
			if (address) CACHE.delete(address);
			setTick((value) => value + 1);
		}
	};
}
export { usePortfolio as a, peekAsset as i, PortfolioBrowser as n, PortfolioSummary as r, AssetInvestigation as t };
