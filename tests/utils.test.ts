import os from "node:os"

import path from "pathe"
import { describe, expect, it } from "vitest"

describe(".toBeInsideOsTempDir()", () => {
	it("supports promise assertions and negation in the temp directory matcher", async () => {
		const fixturePath = path.join(os.tmpdir(), "fixture.txt")

		await expect(Promise.resolve(fixturePath)).resolves.toBeInsideOsTempDir()
		expect(() => expect(fixturePath).not.toBeInsideOsTempDir()).toThrow(/not to be inside/)
	})
})
