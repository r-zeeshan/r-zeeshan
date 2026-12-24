import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

// v5, the house. Tokens live in src/index.css and are documented in docs/design/v5/DESIGN.md.
export default {
	content: ["./index.html", "./src/**/*.{ts,tsx}"],
	theme: {
		extend: {
			colors: {
				night: { DEFAULT: "var(--night)", 2: "var(--night-2)" },
				day: "var(--day)",
				white: "var(--white)",
				ink: { DEFAULT: "var(--ink)", 2: "var(--ink-2)" },
				cut: "var(--cut)",
				brick: "var(--brick)",
				lamp: "var(--lamp)",
			},
			fontFamily: {
				sans: ["'Schibsted Grotesk Variable'", "'Helvetica Neue'", "Arial", "sans-serif"],
				display: ["'Young Serif'", "Georgia", "serif"],
			},
		},
	},
	plugins: [
		// Every hover style is gated behind a real pointer.
		plugin(({ addVariant }) => {
			addVariant("hov", "@media (hover: hover) and (pointer: fine) { &:hover }");
		}),
	],
} satisfies Config;
