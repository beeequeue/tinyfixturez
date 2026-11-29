import { Buffer } from "node:buffer"
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, statSync } from "node:fs"

import path from "pathe"
import { build, getFixtures, temp } from "tinyfixturez"
import { expect, it } from "vitest"

it("creates a temporary directory without a fixture instance", () => {
	const tempDir = temp()

	expect(tempDir).toBeInsideOsTempDir()
	expect(statSync(tempDir).isDirectory()).toBe(true)
})

it("builds files without a fixture instance", () => {
	const data = Buffer.from([0, 1, 255])
	const tempDir = build({
		"hello.txt": "Hello, world!",
		"fixture.json": { hello: "world" },
		"fixture.bin": data,
	})

	expect(tempDir).toBeInsideOsTempDir()
	expect(readFileSync(path.join(tempDir, "hello.txt"), "utf8")).toBe("Hello, world!")
	expect(readFileSync(path.join(tempDir, "fixture.json"), "utf8")).toBe('{\n  "hello": "world"\n}')
	expect(readFileSync(path.join(tempDir, "fixture.bin"))).toStrictEqual(data)
})

it("does not remove standalone directories when a fixture instance is disposed", () => {
	const tempDir = temp()
	const fixtures = getFixtures(import.meta.dirname)
	const fixtureDir = fixtures.build({})

	fixtures.dispose()

	expect(existsSync(fixtureDir)).toBe(false)
	expect(existsSync(tempDir)).toBe(true)
})

it("cleans up standalone directories on process exit", () => {
	const entry = JSON.stringify(import.meta.resolve("tinyfixturez"))
	const output = execFileSync(
		process.execPath,
		[
			"--input-type=module",
			"--eval",
			`import { build, temp } from ${entry};
			process.stdout.write(build({ "hello.txt": "Hello!" }) + "\\n" + temp());`,
		],
		{ encoding: "utf8" },
	)
	const dirs = output.split("\n")

	expect(dirs).toHaveLength(2)
	expect(dirs.filter((dir) => existsSync(dir))).toStrictEqual([])
})
