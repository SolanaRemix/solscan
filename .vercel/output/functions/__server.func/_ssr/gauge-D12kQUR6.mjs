import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/gauge-D12kQUR6.js
var import_jsx_runtime = require_jsx_runtime();
function Gauge({ value, label, pending, compact }) {
	const shown = value ?? 0;
	const radius = 42;
	const circ = 2 * Math.PI * radius;
	const dash = value == null ? 0 : shown / 100 * circ;
	const tone = value == null ? "var(--color-faint)" : value >= 75 ? "var(--color-good)" : value >= 50 ? "var(--color-amber)" : "var(--color-ember)";
	const size = compact ? "size-24" : "size-36";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `relative mx-auto grid place-items-center ${size}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 100 100",
				className: `${size} -rotate-90`,
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "50",
					cy: "50",
					r: radius,
					fill: "none",
					stroke: "var(--color-line)",
					strokeWidth: "7"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "50",
					cy: "50",
					r: radius,
					fill: "none",
					stroke: tone,
					strokeWidth: "7",
					strokeLinecap: "round",
					strokeDasharray: `${dash} ${circ}`,
					className: "gauge-arc"
				})]
			}),
			pending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sweep pointer-events-none absolute inset-3 rounded-full border border-violet/40" }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `font-mono font-semibold text-fg ${compact ? "text-xl" : "text-3xl"}`,
					children: value == null ? "—" : value
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-3 text-xs leading-tight text-muted",
					children: label
				})]
			})
		]
	});
}
export { Gauge as t };
