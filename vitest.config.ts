import { defineConfig } from "vitest/config"

export default defineConfig({
	test: {
		mockReset: true,
		clearMocks: true,
		restoreMocks: true,
		setupFiles: ["./tests/utils.ts"],

		experimental: {
			preParse: true,
			viteModuleRunner: false,
		},
	},
})
